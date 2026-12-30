package com.lumabyte.luma.wear.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.wear.WatchApplication
import com.lumabyte.luma.wear.chat.ConversationSummary
import com.lumabyte.luma.wear.host.ConversationApi
import com.lumabyte.luma.wear.host.HostAccess
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class HomeViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as WatchApplication
    private val recentState = MutableStateFlow<Loadable<List<ConversationSummary>>>(Loadable.Loading)
    private val keptState = MutableStateFlow(app.prefs.conversationsShared)

    val recent: StateFlow<Loadable<List<ConversationSummary>>> = recentState

    val conversationsKept: StateFlow<Boolean> = keptState

    fun refresh() {
        val access = HostAccess.of(app.session) ?: return
        viewModelScope.launch {
            try {
                val conversations = withContext(Dispatchers.IO) { ConversationApi(access).recent() }
                keptState.value = true
                recentState.value = Loadable.Ready(conversations)
            } catch (err: HostError) {
                when (err.status) {
                    SIGNED_OUT -> return@launch app.forgetSignIn()
                    NOT_SHARED -> keptState.value = false
                    else -> recentState.value = Loadable.Failed(err.message ?: "")
                }
            }
            app.prefs.conversationsShared = keptState.value
        }
    }

    companion object {
        private const val NOT_SHARED = 403
        private const val SIGNED_OUT = 401
    }
}
