package com.lumabyte.luma.wear.debug

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import com.lumabyte.luma.mobile.host.HostApi
import com.lumabyte.luma.mobile.host.HostConnections
import com.lumabyte.luma.mobile.host.HostTransport
import com.lumabyte.luma.mobile.host.ServerAddress
import com.lumabyte.luma.wear.WatchApplication
import kotlin.concurrent.thread

class DebugSignInReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val app = context.applicationContext as WatchApplication
        val pending = goAsync()
        thread {
            try {
                when {
                    intent.hasExtra("toneMicrophone") -> return@thread useToneMicrophone(app, intent.getLongExtra("toneMicrophone", 4_000L))
                    intent.getBooleanExtra("signOut", false) -> app.forgetSignIn()
                    else -> {
                        signIn(app, intent)
                        app.signInChanged()
                    }
                }
            } catch (err: Exception) {
                Log.e(TAG, "sign-in failed: ${err.message}")
            } finally {
                pending.finish()
            }
        }
    }

    private fun signIn(app: WatchApplication, intent: Intent) {
        val typed = ServerAddress.parse(intent.getStringExtra("address").orEmpty()) ?: throw IllegalArgumentException("not a host address")
        val resolved = HostTransport().resolve(typed, null)
        val pairing = HostApi(resolved.server, HostConnections(resolved.pinnedFingerprint)).pair(intent.getStringExtra("secret").orEmpty(), "Watch: ${Build.MODEL}")
        app.session.signIn(resolved.server, pairing.token, pairing.hostName, pairing.user, resolved.pinnedFingerprint)
        Log.i(TAG, "signed in to ${resolved.server.baseUrl} as ${pairing.user ?: "a paired device"}")
    }

    private fun useToneMicrophone(app: WatchApplication, quietMs: Long) {
        app.newMicrophone = { ToneMicrophone(quietMs) }
        Log.i(TAG, "voice conversations now hear a tone every $quietMs ms")
    }

    companion object {
        private const val TAG = "LumaDebugSignIn"
    }
}
