package com.lumabyte.luma.wear.ui

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.getValue
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.lumabyte.luma.wear.WatchApplication
import kotlinx.coroutines.flow.MutableStateFlow

class WatchActivity : ComponentActivity() {

    private val talkRequests = MutableStateFlow(0)

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        if (savedInstanceState == null && wantsTalk(intent, firstOpen = true)) talkRequests.value += 1
        setContent {
            val requests by talkRequests.collectAsStateWithLifecycle()
            WatchApp(requests, onClose = ::finish)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        if (wantsTalk(intent, firstOpen = false)) talkRequests.value += 1
    }

    private fun wantsTalk(intent: Intent?, firstOpen: Boolean): Boolean = when {
        intent?.component?.className == TALK_ALIAS -> true
        intent?.action in TALK_ACTIONS -> true
        intent?.action == Intent.ACTION_MAIN -> firstOpen && (application as WatchApplication).prefs.listenOnOpen
        else -> false
    }

    companion object {
        const val ACTION_TALK = "com.lumabyte.luma.wear.TALK"
        const val TALK_ALIAS = "com.lumabyte.luma.wear.ui.Talk"
        private val TALK_ACTIONS = setOf(ACTION_TALK, Intent.ACTION_ASSIST, Intent.ACTION_VOICE_COMMAND, "android.intent.action.VOICE_ASSIST")
    }
}
