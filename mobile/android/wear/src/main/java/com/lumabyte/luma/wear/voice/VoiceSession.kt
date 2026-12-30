package com.lumabyte.luma.wear.voice

import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.wear.chat.ChatStreamEvent
import com.lumabyte.luma.wear.chat.ReplyText
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.channels.BufferOverflow
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class VoiceSession(
    private val scope: CoroutineScope,
    private val host: VoiceHost,
    private val microphone: Microphone,
    private val speaker: Speaker,
    private val clock: () -> Long,
) {

    private val detector = VoiceActivityDetector()
    private val chunker = SpeechStreamChunker()
    private val replyText = ReplyText()
    private val frames = Channel<ShortArray>(FRAME_BACKLOG, BufferOverflow.DROP_OLDEST)
    private val viewState = MutableStateFlow(VoiceView())
    private val levelState = MutableStateFlow(0f)

    private var started = false
    private var awake = true
    private var microphoneOn = false
    private var transcribing = false
    private var replyOver = false
    private var answering: Job? = null

    val view: StateFlow<VoiceView> = viewState

    val level: StateFlow<Float> = levelState

    fun start() {
        scope.launch { begin() }
    }

    fun setAwake(awake: Boolean) {
        scope.launch { if (awake) wake() else rest() }
    }

    fun interrupt() {
        scope.launch {
            if (!isBusy()) return@launch
            cancelAnswer()
            listen()
        }
    }

    fun leave() {
        scope.launch {
            awake = false
            if (isBusy()) quietAnswer()
            closeMicrophone()
            if (phase() != VoicePhase.CONNECTING && phase() != VoicePhase.UNAVAILABLE) show(VoicePhase.PAUSED)
        }
    }

    fun end() {
        microphone.stop()
        speaker.stop()
    }

    private suspend fun begin() {
        if (started) return
        started = true
        speaker.onAudioStart = { scope.launch { onAudioStart() } }
        speaker.onIdle = { scope.launch { finishAnswerIfSpoken() } }
        scope.launch { for (frame in frames) onFrame(frame) }
        val refusal = unavailableReason()
        if (refusal != null) return showUnavailable(refusal)
        scope.launch { runCatching { host.prewarm() } }
        listen()
    }

    private suspend fun unavailableReason(): String? = try {
        val readiness = host.readiness()
        when {
            !readiness.shared -> NOT_SHARED
            !readiness.ready -> NOT_SET_UP
            else -> null
        }
    } catch (err: HostError) {
        reasonOf(err)
    }

    private fun wake() {
        awake = true
        if (phase() == VoicePhase.PAUSED) listen() else if (isBusy()) openMicrophone()
    }

    private fun rest() {
        awake = false
        closeMicrophone()
        if (phase() == VoicePhase.LISTENING || phase() == VoicePhase.HEARING) show(VoicePhase.PAUSED)
    }

    private fun listen() {
        replyOver = false
        chunker.reset()
        levelState.value = 0f
        if (!awake) {
            closeMicrophone()
            return show(VoicePhase.PAUSED)
        }
        if (openMicrophone()) show(VoicePhase.LISTENING)
    }

    private fun openMicrophone(): Boolean {
        if (microphoneOn) return true
        detector.reset()
        try {
            microphone.start { frame -> frames.trySend(frame) }
        } catch (err: MicrophoneUnavailable) {
            showUnavailable(err.message ?: NO_MICROPHONE)
            return false
        }
        microphoneOn = true
        return true
    }

    private fun closeMicrophone() {
        if (!microphoneOn) return
        microphone.stop()
        microphoneOn = false
        detector.reset()
        levelState.value = 0f
    }

    private fun onFrame(frame: ShortArray) {
        if (!microphoneOn || transcribing) return
        val phase = phase()
        if (phase != VoicePhase.LISTENING && phase != VoicePhase.HEARING && phase != VoicePhase.THINKING) return
        levelState.value = if (isBusy()) 0f else WavEncoder.rms(frame)
        when (detector.process(frame, clock(), speaking = isBusy())) {
            VoiceActivityDetector.Event.START -> hearUser()
            VoiceActivityDetector.Event.END -> endUtterance()
            null -> Unit
        }
    }

    private fun hearUser() {
        if (isBusy()) cancelAnswer()
        viewState.value = VoiceView(VoicePhase.HEARING)
    }

    private fun endUtterance() {
        val utterance = detector.takeUtterance() ?: return
        transcribing = true
        levelState.value = 0f
        show(VoicePhase.THINKING)
        answering = scope.launch { answer(utterance.frames) }
    }

    private suspend fun answer(utterance: List<ShortArray>) {
        val heard = try {
            host.transcribe(WavEncoder.encode(utterance, VoiceActivityDetector.SAMPLE_RATE))
        } catch (err: HostError) {
            transcribing = false
            return afterFailedRecognition(err)
        }
        transcribing = false
        if (!HeardText.isSpeech(heard)) return listen()
        replyText.clear()
        viewState.value = VoiceView(VoicePhase.THINKING, heard = heard)
        try {
            host.reply(heard).collect { event -> onReplyEvent(event) }
        } catch (err: HostError) {
            return afterFailedAnswer(err)
        }
        replyOver = true
        chunker.flush().forEach { speaker.say(it) }
        finishAnswerIfSpoken()
    }

    private fun onReplyEvent(event: ChatStreamEvent) {
        replyText.accept(event)
        if (event !is ChatStreamEvent.Delta && event !is ChatStreamEvent.Rollback) return
        viewState.value = viewState.value.copy(reply = SpeechText.readable(replyText.text))
        if (event is ChatStreamEvent.Delta) chunker.push(event.text).forEach { speaker.say(it) }
    }

    private fun onAudioStart() {
        if (phase() == VoicePhase.THINKING && !transcribing) show(VoicePhase.SPEAKING)
    }

    private fun finishAnswerIfSpoken() {
        if (!isBusy() || !replyOver || speaker.busy) return
        answering = null
        listen()
    }

    private fun afterFailedRecognition(err: HostError) {
        if (err.code in SETUP_CODES || err.status == SIGNED_OUT) return showUnavailable(reasonOf(err))
        listen()
    }

    private fun afterFailedAnswer(err: HostError) {
        speaker.stop()
        if (err.status == SIGNED_OUT) return showUnavailable(reasonOf(err))
        listen()
        viewState.value = viewState.value.copy(notice = err.message ?: ANSWER_FAILED)
    }

    private fun cancelAnswer() {
        quietAnswer()
        scope.launch { runCatching { host.stopReply() } }
    }

    private fun quietAnswer() {
        answering?.cancel()
        answering = null
        transcribing = false
        replyOver = false
        speaker.stop()
        chunker.reset()
    }

    private fun showUnavailable(reason: String) {
        closeMicrophone()
        viewState.value = VoiceView(VoicePhase.UNAVAILABLE, notice = reason)
    }

    private fun reasonOf(err: HostError): String = when {
        err.status == SIGNED_OUT -> SIGNED_OUT_NOTICE
        err.code in SETUP_CODES -> NOT_SET_UP
        else -> err.message ?: HOST_UNREACHABLE
    }

    private fun show(phase: VoicePhase) {
        viewState.value = viewState.value.copy(phase = phase)
    }

    private fun phase(): VoicePhase = viewState.value.phase

    private fun isBusy(): Boolean = phase() == VoicePhase.THINKING || phase() == VoicePhase.SPEAKING

    companion object {
        const val NOT_SHARED = "Voice is not shared with this watch. Allow Voice for your user in Settings, Sharing on your computer."
        const val NOT_SET_UP = "Voice conversation is not set up on your computer yet. Tap the microphone in its chat once to install it."
        const val SIGNED_OUT_NOTICE = "This watch is signed out. Open LumaBrowser on your phone to connect it again."
        const val NO_MICROPHONE = "The microphone could not be opened."
        const val HOST_UNREACHABLE = "Your computer could not be reached."
        const val ANSWER_FAILED = "The answer could not be completed."
        private const val SIGNED_OUT = 401
        private const val FRAME_BACKLOG = 64
        private val SETUP_CODES = setOf("NO_STT_MODEL", "STT_RUNTIME_MISSING", "NO_TTS_MODEL", "TTS_RUNTIME_MISSING", "VOICE_UNAVAILABLE")
    }
}
