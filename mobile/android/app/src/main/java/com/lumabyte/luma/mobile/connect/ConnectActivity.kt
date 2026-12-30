package com.lumabyte.luma.mobile.connect

import android.app.Activity
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.TextView
import com.lumabyte.luma.mobile.R
import com.lumabyte.luma.mobile.host.HostApi
import com.lumabyte.luma.mobile.watch.WatchLink
import com.lumabyte.luma.mobile.host.HostConnections
import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.mobile.host.HostTransport
import com.lumabyte.luma.mobile.host.ServerAddress
import com.lumabyte.luma.mobile.store.Session
import com.lumabyte.luma.mobile.web.MainActivity
import java.util.concurrent.Executors

class ConnectActivity : Activity() {

    private lateinit var serverInput: EditText
    private lateinit var secretInput: EditText
    private lateinit var warningText: TextView
    private lateinit var consentBox: CheckBox
    private lateinit var certificateText: TextView
    private lateinit var trustBox: CheckBox
    private lateinit var connectButton: Button
    private lateinit var statusText: TextView
    private var offeredFingerprint: String? = null
    private lateinit var nearby: NearbyHosts
    private val background = Executors.newSingleThreadExecutor()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_connect)
        bindViews()
        serverInput.addTextChangedListener(AddressWatcher())
        connectButton.setOnClickListener { connect() }
        nearby = NearbyHosts(this, findViewById(R.id.nearbyList), findViewById(R.id.nearbyStatus), onPick = { pick(it) })
    }

    override fun onResume() {
        super.onResume()
        nearby.start()
    }

    override fun onPause() {
        nearby.stop()
        super.onPause()
    }

    private fun pick(host: com.lumabyte.luma.mobile.discovery.DiscoveredHost) {
        serverInput.setText(host.address)
        showStatus(getString(R.string.nearby_picked, host.name))
        secretInput.requestFocus()
    }

    override fun onDestroy() {
        background.shutdownNow()
        super.onDestroy()
    }

    private fun bindViews() {
        serverInput = findViewById(R.id.serverInput)
        secretInput = findViewById(R.id.secretInput)
        warningText = findViewById(R.id.warningText)
        consentBox = findViewById(R.id.consentBox)
        certificateText = findViewById(R.id.certificateText)
        trustBox = findViewById(R.id.trustBox)
        connectButton = findViewById(R.id.connectButton)
        statusText = findViewById(R.id.statusText)
    }

    private fun connect() {
        val server = ServerAddress.parse(serverInput.text.toString())
        val secret = secretInput.text.toString().trim()
        if (server == null) return showStatus(getString(R.string.connect_bad_address))
        if (secret.isEmpty()) return showStatus(getString(R.string.connect_need_secret))
        val pin = if (trustBox.isChecked) offeredFingerprint else null
        setBusy(true)
        background.execute { signIn(server, secret, pin) }
    }

    private fun signIn(server: ServerAddress, secret: String, pinnedFingerprint: String?) {
        try {
            val resolved = HostTransport().resolve(server, pinnedFingerprint)
            if (!resolved.info.enabled) throw HostError(getString(R.string.connect_sharing_off))
            if (resolved.server.privacy != ServerAddress.Privacy.HTTPS && !consentBox.isChecked) {
                runOnUiThread { setBusy(false); showPrivacyWarning(resolved.server, needConsent = true) }
                return
            }
            val api = HostApi(resolved.server, HostConnections(resolved.pinnedFingerprint))
            if (!resolved.encryptedByHost && !api.servesWebClient()) throw HostError(getString(R.string.connect_no_web_client))
            val pairing = api.pair(secret, "Android: ${Build.MANUFACTURER} ${Build.MODEL}")
            val client = api.client(pairing.token)
            val session = Session(this)
            session.signIn(resolved.server, pairing.token, pairing.hostName, client.user ?: pairing.user, resolved.pinnedFingerprint)
            session.settings.setShared(client.notifications, client.dashboard)
            WatchLink(this).tellWatches()
            runOnUiThread { openMain() }
        } catch (err: HostError) {
            if (err.untrustedCertificate) offerCertificate(server) else runOnUiThread { setBusy(false); showStatus(err.message ?: "") }
        }
    }

    private fun offerCertificate(server: ServerAddress) {
        val captured = try {
            HostConnections.captureCertificate(server.resolve("/sharing/info"))
        } catch (err: Exception) {
            null
        }
        runOnUiThread {
            setBusy(false)
            if (captured == null) return@runOnUiThread showStatus(getString(R.string.connect_tls_failed))
            offeredFingerprint = captured.first
            certificateText.text = getString(R.string.connect_certificate, captured.second, captured.first)
            certificateText.visibility = View.VISIBLE
            trustBox.visibility = View.VISIBLE
            trustBox.isChecked = false
            showStatus(getString(R.string.connect_confirm_certificate))
        }
    }

    private fun showPrivacyWarning(server: ServerAddress, needConsent: Boolean) {
        val text = when (server.privacy) {
            ServerAddress.Privacy.HTTPS -> null
            ServerAddress.Privacy.LAN_HTTP -> getString(R.string.connect_warning_lan)
            ServerAddress.Privacy.PUBLIC_HTTP -> getString(R.string.connect_warning_public)
        }
        warningText.text = text.orEmpty()
        warningText.visibility = if (text == null) View.GONE else View.VISIBLE
        consentBox.visibility = warningText.visibility
        if (needConsent) showStatus(getString(R.string.connect_accept_warning))
    }

    private fun openMain() {
        startActivity(Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK or Intent.FLAG_ACTIVITY_NEW_TASK))
        finish()
    }

    private fun setBusy(busy: Boolean) {
        connectButton.isEnabled = !busy
        connectButton.text = getString(if (busy) R.string.connect_busy else R.string.connect_button)
        if (busy) statusText.visibility = View.GONE
    }

    private fun showStatus(text: String) {
        statusText.text = text
        statusText.visibility = if (text.isEmpty()) View.GONE else View.VISIBLE
    }

    private inner class AddressWatcher : TextWatcher {
        override fun afterTextChanged(text: Editable?) {
            consentBox.isChecked = false
            offeredFingerprint = null
            certificateText.visibility = View.GONE
            trustBox.visibility = View.GONE
            warningText.visibility = View.GONE
            consentBox.visibility = View.GONE
        }
        override fun beforeTextChanged(text: CharSequence?, start: Int, count: Int, after: Int) {}
        override fun onTextChanged(text: CharSequence?, start: Int, before: Int, count: Int) {}
    }
}
