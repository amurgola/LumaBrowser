package com.lumabyte.luma.wear.voice

import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.wear.host.StreamLines
import com.lumabyte.luma.wear.host.SynthesisEvent
import com.lumabyte.luma.wear.host.SynthesisFrames
import com.lumabyte.luma.wear.host.VoiceApi
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.takeWhile
import kotlinx.coroutines.launch
import java.util.concurrent.atomic.AtomicInteger
import kotlin.math.max

class SpeechOutput(private val voice: VoiceApi, private val player: PcmPlayer) : Speaker {

    private sealed interface Clip {
        class Audio(val pcm: ByteArray, val sampleRate: Int, val opensSentence: Boolean) : Clip
        data object SentenceEnd : Clip
    }

    override var onAudioStart: (() -> Unit)? = null
    override var onIdle: (() -> Unit)? = null

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val generation = AtomicInteger(0)
    private val unspoken = AtomicInteger(0)
    @Volatile private var sentences = Channel<String>(Channel.UNLIMITED)
    private var work: Job = startWork()

    override val busy: Boolean
        get() = unspoken.get() > 0

    override fun say(sentence: String) {
        if (!player.hasOutput) return
        unspoken.incrementAndGet()
        sentences.trySend(sentence)
    }

    override fun stop() {
        generation.incrementAndGet()
        work.cancel()
        unspoken.set(0)
        player.silence()
        work = startWork()
    }

    fun release() {
        generation.incrementAndGet()
        scope.cancel()
        player.silence()
        player.release()
    }

    private fun startWork(): Job {
        val mine = generation.get()
        val queued = Channel<String>(Channel.UNLIMITED)
        val clips = Channel<Clip>(Channel.UNLIMITED)
        sentences = queued
        return scope.launch {
            launch { for (sentence in queued) synthesize(sentence, clips) }
            launch { for (clip in clips) play(clip, mine) }
        }
    }

    private suspend fun synthesize(sentence: String, clips: Channel<Clip>) {
        var opensSentence = true
        try {
            StreamLines.of { voice.synthesize(sentence) }
                .takeWhile { line ->
                    val event = SynthesisFrames.parse(line)
                    if (event is SynthesisEvent.Audio) {
                        clips.send(Clip.Audio(event.pcm, event.sampleRate, opensSentence))
                        opensSentence = false
                    }
                    event !is SynthesisEvent.Done && event !is SynthesisEvent.Failed
                }
                .collect {}
        } catch (_: HostError) {
        }
        clips.send(Clip.SentenceEnd)
    }

    private fun play(clip: Clip, mine: Int) {
        val wanted = { generation.get() == mine }
        when (clip) {
            is Clip.Audio -> {
                if (clip.opensSentence && wanted()) onAudioStart?.invoke()
                player.write(clip.pcm, clip.sampleRate, wanted)
            }
            Clip.SentenceEnd -> endSentence(wanted)
        }
    }

    private fun endSentence(wanted: () -> Boolean) {
        if (!wanted()) return
        if (unspoken.updateAndGet { max(0, it - 1) } > 0) return player.pause(SENTENCE_GAP_MS, wanted)
        player.drain(wanted)
        if (wanted() && unspoken.get() == 0) onIdle?.invoke()
    }

    companion object {
        private const val SENTENCE_GAP_MS = 120
    }
}
