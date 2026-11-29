package com.lumabyte.luma.mobile.store

import android.content.Context
import com.lumabyte.luma.mobile.host.HostConnections
import com.lumabyte.luma.mobile.host.ServerAddress

class Session(context: Context) {

    val settings = AppSettings(context)
    private val credentials = CredentialStore(context)

    val server: ServerAddress?
        get() = settings.server

    val credential: String?
        get() = credentials.load()

    val isSignedIn: Boolean
        get() = server != null && credential != null

    fun connections(): HostConnections = HostConnections(settings.pinnedFingerprint)

    fun signIn(server: ServerAddress, credential: String, hostName: String, userName: String?, pinnedFingerprint: String?) {
        credentials.save(credential)
        settings.signIn(server, hostName, userName, pinnedFingerprint)
    }

    fun signOut() {
        credentials.clear()
        settings.clear()
    }
}
