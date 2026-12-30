package com.lumabyte.luma.mobile.settings

import android.app.Activity
import android.app.AlertDialog
import android.app.role.RoleManager
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.PowerManager
import android.provider.Settings
import android.view.View
import android.webkit.CookieManager
import android.webkit.WebStorage
import android.widget.Button
import android.widget.LinearLayout
import android.widget.Switch
import android.widget.TextView
import com.lumabyte.luma.mobile.R
import com.lumabyte.luma.mobile.connect.ConnectActivity
import com.lumabyte.luma.mobile.events.EventKind
import com.lumabyte.luma.mobile.events.EventService
import com.lumabyte.luma.mobile.store.Session
import com.lumabyte.luma.mobile.watch.WatchLink
import com.lumabyte.luma.mobile.web.WebSignOut

class SettingsActivity : Activity() {

    private lateinit var session: Session

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)
        session = Session(this)
        showHost()
        buildKindSwitches()
        findViewById<Button>(R.id.batteryButton).setOnClickListener { askBatteryExemption() }
        findViewById<Button>(R.id.systemNotificationsButton).setOnClickListener { openSystemNotificationSettings() }
        findViewById<Button>(R.id.assistantButton).setOnClickListener { openAssistantSettings() }
        findViewById<Button>(R.id.watchButton).setOnClickListener { connectWatch() }
        findViewById<Button>(R.id.signOutButton).setOnClickListener { confirmSignOut() }
    }

    override fun onResume() {
        super.onResume()
        showBatteryState()
        showAssistantState()
    }

    private fun showHost() {
        val settings = session.settings
        val who = settings.userName?.let { getString(R.string.settings_signed_in_as, it) } ?: getString(R.string.settings_paired_device)
        findViewById<TextView>(R.id.hostText).text = getString(R.string.settings_host, settings.hostName, settings.server?.baseUrl.orEmpty(), who)
        val shared = if (settings.notificationsShared) R.string.settings_notifications_on else R.string.settings_notifications_off
        findViewById<TextView>(R.id.sharedText).setText(shared)
        findViewById<TextView>(R.id.transportText).text = transportText()
    }

    private fun transportText(): String {
        val settings = session.settings
        val pin = settings.pinnedFingerprint
        return when {
            pin != null -> getString(R.string.settings_transport_pinned, pin)
            settings.server?.privacy == com.lumabyte.luma.mobile.host.ServerAddress.Privacy.HTTPS -> getString(R.string.settings_transport_https)
            else -> getString(R.string.settings_transport_plain)
        }
    }

    private fun buildKindSwitches() {
        val container = findViewById<LinearLayout>(R.id.kindList)
        for (kind in EventKind.entries) {
            val toggle = Switch(this)
            toggle.text = kind.label
            toggle.isChecked = session.settings.isKindShown(kind.wire)
            toggle.setOnCheckedChangeListener { _, checked -> session.settings.setKindShown(kind.wire, checked) }
            container.addView(toggle)
        }
    }

    private fun showBatteryState() {
        val ignoring = getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(packageName)
        findViewById<TextView>(R.id.batteryText).setText(if (ignoring) R.string.settings_battery_exempt else R.string.settings_battery_optimised)
        findViewById<Button>(R.id.batteryButton).visibility = if (ignoring) View.GONE else View.VISIBLE
    }

    private fun askBatteryExemption() {
        val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName"))
        try {
            startActivity(intent)
        } catch (_: Exception) {
            startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
        }
    }

    private fun showAssistantState() {
        val roles = getSystemService(RoleManager::class.java)
        val held = roles != null && roles.isRoleAvailable(RoleManager.ROLE_ASSISTANT) && roles.isRoleHeld(RoleManager.ROLE_ASSISTANT)
        findViewById<TextView>(R.id.assistantText).setText(if (held) R.string.settings_assistant_on else R.string.settings_assistant_off)
    }

    private fun openAssistantSettings() {
        try {
            startActivity(Intent(Settings.ACTION_VOICE_INPUT_SETTINGS))
        } catch (_: Exception) {
            startActivity(Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS))
        }
    }

    private fun connectWatch() {
        val status = findViewById<TextView>(R.id.watchText)
        WatchLink(this).tellWatches { watches ->
            status.setText(if (watches > 0) R.string.settings_watch_sent else R.string.settings_watch_none)
        }
    }

    private fun openSystemNotificationSettings() {
        startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName))
    }

    private fun confirmSignOut() {
        val wipe = booleanArrayOf(false)
        AlertDialog.Builder(this)
            .setTitle(R.string.settings_sign_out_title)
            .setMultiChoiceItems(arrayOf(getString(R.string.settings_sign_out_wipe)), wipe) { _, _, checked -> wipe[0] = checked }
            .setPositiveButton(R.string.settings_sign_out) { _, _ -> signOut(wipe[0]) }
            .setNegativeButton(android.R.string.cancel, null)
            .show()
    }

    private fun signOut(wipeChats: Boolean) {
        val server = session.server
        EventService.stop(this)
        session.signOut()
        WatchLink(this).tellWatches()
        if (wipeChats || server == null) {
            CookieManager.getInstance().removeAllCookies(null)
            WebStorage.getInstance().deleteAllData()
            openConnectScreen()
        } else {
            WebSignOut(this, server).run { openConnectScreen() }
        }
    }

    private fun openConnectScreen() {
        startActivity(Intent(this, ConnectActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK or Intent.FLAG_ACTIVITY_NEW_TASK))
        finish()
    }
}
