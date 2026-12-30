package com.lumabyte.luma.wear

import android.app.Application
import com.lumabyte.luma.mobile.store.Session
import com.lumabyte.luma.wear.voice.MicCapture
import com.lumabyte.luma.wear.voice.Microphone
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class WatchApplication : Application() {

    val session: Session by lazy { Session(this) }
    val prefs: WatchPrefs by lazy { WatchPrefs(this) }
    val background: CoroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    var newMicrophone: () -> Microphone = { MicCapture() }

    private val signInVersion = MutableStateFlow(0)
    val signInChanges: StateFlow<Int> = signInVersion

    fun signInChanged() {
        signInVersion.value += 1
    }

    fun forgetSignIn() {
        session.signOut()
        prefs.clear()
        signInChanged()
    }
}
