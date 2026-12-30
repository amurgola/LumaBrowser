package com.lumabyte.luma.wear.ui

import android.app.Application
import android.os.SystemClock
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.lumabyte.luma.mobile.host.HostApi
import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.mobile.host.ServerAddress
import com.lumabyte.luma.wear.WatchApplication
import com.lumabyte.luma.wear.chat.ChatThread
import com.lumabyte.luma.wear.host.ChatApi
import com.lumabyte.luma.wear.host.ConversationApi
import com.lumabyte.luma.wear.host.HostAccess
import com.lumabyte.luma.wear.host.VoiceApi
import com.lumabyte.luma.wear.network.WifiLink
import com.lumabyte.luma.wear.presence.ConversationPresence
import com.lumabyte.luma.wear.voice.HostVoice
import com.lumabyte.luma.wear.voice.PcmPlayer
import com.lumabyte.luma.wear.voice.SpeechOutput
import com.lumabyte.luma.wear.voice.VoicePhase
import com.lumabyte.luma.wear.voice.VoiceSession
import com.lumabyte.luma.wear.voice.VoiceView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class VoiceViewModel(application: Application, savedState: SavedStateHandle) : AndroidViewModel(application) {

    private val app = application as WatchApplication
    private val conversationId: String? = savedState.get<String>(CONVERSATION_ARG)?.ifEmpty { null }
    private val conversationModel: String? = savedState.get<String>(MODEL_ARG)?.ifEmpty { null }
    private val sessionScope = CoroutineScope(SupervisorJob() + Dispatchers.Default.limitedParallelism(1))
    private val wifi = WifiLink(app)
    private val presence = ConversationPresence(app)
    private val viewState = MutableStateFlow(VoiceView())
    private val levelState = MutableStateFlow(0f)
    private var session: VoiceSession? = null
    private var speech: SpeechOutput? = null
    private var started = false
    private var awake = true
    @Volatile private var restingSinceMs: Long? = null

    val view: StateFlow<VoiceView> = viewState
    val level: StateFlow<Float> = levelState

    val restedTooLong: Boolean
        get() = restingSinceMs?.let { SystemClock.elapsedRealtime() - it > REST_LIMIT_MS } ?: false

    fun start() {
        if (started) return
        started = true
        viewModelScope.launch {
            val access = HostAccess.of(app.session) ?: return@launch
            val server = app.session.server ?: return@launch
            reachDirectly(server)
            val created = buildSession(access, conversationsKept(server, access))
            session = created
            presence.show()
            sessionScope.launch { created.view.collect { showView(it) } }
            sessionScope.launch { created.level.collect { levelState.value = it } }
            created.setAwake(awake)
            created.start()
        }
    }

    fun setAwake(awake: Boolean) {
        this.awake = awake
        session?.setAwake(awake)
    }

    fun interrupt() {
        session?.interrupt()
    }

    fun leave() {
        awake = false
        session?.leave()
    }

    override fun onCleared() {
        session?.end()
        speech?.release()
        sessionScope.cancel()
        presence.hide()
        wifi.release()
    }

    private suspend fun reachDirectly(server: ServerAddress) {
        if (!wifi.throughPhone) return
        wifi.acquire(if (ServerAddress.isLocalNetworkHost(server.host)) WIFI_WAIT_MS else 0L)
    }

    private suspend fun conversationsKept(server: ServerAddress, access: HostAccess): Boolean = withContext(Dispatchers.IO) {
        try {
            HostApi(server, app.session.connections()).client(access.credential).conversations.also { app.prefs.conversationsShared = it }
        } catch (err: HostError) {
            if (err.status == SIGNED_OUT) app.forgetSignIn()
            app.prefs.conversationsShared
        }
    }

    private fun buildSession(access: HostAccess, kept: Boolean): VoiceSession {
        val voice = VoiceApi(access)
        val thread = ChatThread(ChatApi(access), kept, conversationId.takeIf { kept }, conversationModel)
        val titling = ConversationApi(access).takeIf { kept && conversationId == null }
        val output = SpeechOutput(voice, PcmPlayer(app))
        speech = output
        return VoiceSession(sessionScope, HostVoice(voice, thread, titling, app.background), app.newMicrophone(), output, SystemClock::elapsedRealtime)
    }

    private fun showView(view: VoiceView) {
        if (view.phase != VoicePhase.PAUSED) restingSinceMs = null
        else if (restingSinceMs == null) restingSinceMs = SystemClock.elapsedRealtime()
        viewState.value = view
    }

    companion object {
        const val CONVERSATION_ARG = "conversation"
        const val MODEL_ARG = "model"
        private const val SIGNED_OUT = 401
        private const val WIFI_WAIT_MS = 8_000L
        private const val REST_LIMIT_MS = 3 * 60 * 1000L
    }
}
