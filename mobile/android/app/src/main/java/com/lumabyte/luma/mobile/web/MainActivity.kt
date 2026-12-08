package com.lumabyte.luma.mobile.web

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.WindowManager
import android.webkit.URLUtil
import android.webkit.WebView
import android.widget.Button
import android.window.OnBackInvokedDispatcher
import com.lumabyte.luma.mobile.R
import com.lumabyte.luma.mobile.connect.ConnectActivity
import com.lumabyte.luma.mobile.events.EventService
import com.lumabyte.luma.mobile.host.HostApi
import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.mobile.host.ServerAddress
import com.lumabyte.luma.mobile.settings.SettingsActivity
import com.lumabyte.luma.mobile.store.Session
import org.json.JSONObject
import java.util.concurrent.Executors

class MainActivity : Activity() {

    private lateinit var session: Session
    private lateinit var server: ServerAddress
    private lateinit var links: DeepLinks
    private lateinit var webView: WebView
    private lateinit var chrome: HostChromeClient
    private lateinit var dashboardButton: Button
    private lateinit var cover: PageCover
    private val mainHandler = Handler(Looper.getMainLooper())
    private var signedInToPage = false
    private var certificateWarned = false
    private var pendingPath = DeepLinks.CHAT_PATH
    private val background = Executors.newSingleThreadExecutor()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        session = Session(this)
        val address = session.server
        val credential = session.credential
        if (address == null || credential == null) return openConnectScreen()
        server = address
        links = DeepLinks(server)
        pendingPath = DeepLinks.launchPath(intent.action, intent.getStringExtra(EXTRA_PATH)) ?: DeepLinks.CHAT_PATH
        setContentView(R.layout.activity_main)
        setupBar()
        setupWebView(credential)
        setupBack()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        DeepLinks.launchPath(intent.action, intent.getStringExtra(EXTRA_PATH))?.let { navigate(it) }
    }

    override fun onResume() {
        super.onResume()
        if (!::webView.isInitialized) return
        AppVisibility.chatVisible = isChatPage(webView.url)
        session.credential?.let { refreshSharedFeatures(it) }
    }

    override fun onPause() {
        AppVisibility.chatVisible = false
        super.onPause()
    }

    override fun onStop() {
        if (::webView.isInitialized && isChatPage(webView.url)) dispatchPageEvent(STOP_VOICE_EVENT, null)
        if (::webView.isInitialized) showVoiceStage(false)
        super.onStop()
    }

    override fun onDestroy() {
        mainHandler.removeCallbacksAndMessages(null)
        background.shutdownNow()
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }

    @Deprecated("Activity results for the web view's file picker")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == HostChromeClient.FILE_REQUEST) chrome.onFileResult(resultCode, data)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == HostChromeClient.PERMISSION_REQUEST) chrome.onPermissionResult()
    }

    @Deprecated("Back on Android 10 to 12; 13 and later use the OnBackInvokedCallback")
    override fun onBackPressed() {
        if (!::webView.isInitialized) return super.onBackPressed()
        handleBack { if (webView.canGoBack()) webView.goBack() else super.onBackPressed() }
    }

    private fun handleBack(otherwise: () -> Unit) {
        if (!isChatPage(webView.url)) return otherwise()
        webView.evaluateJavascript(BACK_SCRIPT) { result -> if (result != "true") otherwise() }
    }

    private fun navigate(path: String) {
        val safe = DeepLinks.safePath(path)
        if (!signedInToPage) {
            pendingPath = safe
            return
        }
        val conversation = links.conversationOf(safe)
        val onChat = isChatPage(webView.url)
        when {
            conversation != null && onChat -> dispatchPageEvent(OPEN_CONVERSATION_EVENT, JSONObject().put("conversationId", conversation))
            DeepLinks.isVoice(safe) && onChat -> dispatchPageEvent(START_VOICE_EVENT, null)
            else -> {
                showVoiceStage(false)
                cover.cover()
                webView.loadUrl(links.urlFor(safe))
            }
        }
    }

    private fun dispatchPageEvent(name: String, detail: JSONObject?) {
        val init = if (detail == null) "" else ", { detail: $detail }"
        webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('$name'$init))", null)
    }

    private fun setupBar() {
        findViewById<Button>(R.id.chatButton).setOnClickListener { navigate(DeepLinks.CHAT_PATH) }
        dashboardButton = findViewById(R.id.dashboardButton)
        dashboardButton.setOnClickListener { navigate(DeepLinks.DASHBOARD_PATH) }
        dashboardButton.visibility = if (session.settings.dashboardShared) View.VISIBLE else View.GONE
        findViewById<Button>(R.id.settingsButton).setOnClickListener { startActivity(Intent(this, SettingsActivity::class.java)) }
    }

    private fun setupWebView(credential: String) {
        webView = findViewById(R.id.webView)
        val signIn = WebSignIn(server, credential, session.settings.hostName)
        chrome = HostChromeClient(this, server)
        configure(webView)
        setupCover()
        webView.webChromeClient = chrome
        webView.webViewClient = HostWebViewClient(server, session.settings.pinnedFingerprint, signIn,
            onSignedIn = { view ->
                signedInToPage = true
                view.loadUrl(links.urlFor(pendingPath))
            },
            onPageShown = { url -> onPageShown(url) },
            onCertificateRejected = { showCertificateChanged() },
            onLoadFailed = { cover.onLoadFailed() },
        )
        setupDownloads(credential)
        signIn.writeCookie()
        cover.cover()
        webView.loadUrl(signIn.bootstrapUrl)
    }

    private fun setupCover() {
        val coverView = findViewById<View>(R.id.pageCover)
        cover = PageCover(
            setCovered = { covered -> coverView.visibility = if (covered) View.VISIBLE else View.GONE },
            schedule = { delayMs, run -> mainHandler.postDelayed(run, delayMs) },
        )
        webView.addJavascriptInterface(PageReadyBridge(this) { cover.onPageReady() }, PageReadyBridge.BRIDGE_NAME)
        webView.addJavascriptInterface(VoiceStageBridge(this) { open -> showVoiceStage(open) }, VoiceStageBridge.BRIDGE_NAME)
    }

    private fun showVoiceStage(open: Boolean) {
        if (isFinishing) return
        val visibility = if (open) View.GONE else View.VISIBLE
        findViewById<View>(R.id.bar).visibility = visibility
        findViewById<View>(R.id.barDivider).visibility = visibility
        if (open) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    private fun onPageShown(url: String) {
        val chatPage = isChatPage(url)
        AppVisibility.chatVisible = chatPage
        if (!chatPage) return cover.onPageShown(chatPage = false, signalsReady = false)
        webView.evaluateJavascript(READY_PROBE) { result -> cover.onPageShown(chatPage = true, signalsReady = result == "true") }
    }

    private fun configure(view: WebView) {
        if (applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0) WebView.setWebContentsDebuggingEnabled(true)
        view.setBackgroundColor(getColor(R.color.bg_root))
        val settings = view.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.setSupportMultipleWindows(false)
        settings.userAgentString = "${settings.userAgentString} LumaBrowserAndroid/1"
    }

    private fun setupDownloads(credential: String) {
        val saver = DownloadSaver(this, server, credential)
        val inPage = InPageDownloads(this, saver)
        webView.addJavascriptInterface(inPage, InPageDownloads.BRIDGE_NAME)
        webView.setDownloadListener { url, _, contentDisposition, mimeType, _ ->
            val name = URLUtil.guessFileName(url, contentDisposition, mimeType)
            if (url.startsWith("blob:") || url.startsWith("data:")) inPage.start(webView, url, name, mimeType)
            else saver.enqueue(url, contentDisposition, mimeType)
        }
    }

    private fun setupBack() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
        onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT) {
            handleBack { if (webView.canGoBack()) webView.goBack() else finish() }
        }
    }

    private fun refreshSharedFeatures(credential: String) {
        val api = HostApi(server, session.connections())
        background.execute {
            try {
                val client = api.client(credential)
                session.settings.setShared(client.notifications, client.dashboard)
                runOnUiThread { applySharedFeatures(client.notifications, client.dashboard) }
            } catch (err: HostError) {
                if (err.status == 401) runOnUiThread { openConnectScreen() }
                if (err.untrustedCertificate) runOnUiThread { showCertificateChanged() }
            }
        }
    }

    private fun applySharedFeatures(notifications: Boolean, dashboard: Boolean) {
        if (isFinishing) return
        dashboardButton.visibility = if (dashboard) View.VISIBLE else View.GONE
        if (!notifications) return EventService.stop(this)
        askForNotificationPermission()
        EventService.start(this)
    }

    private fun showCertificateChanged() {
        if (certificateWarned || isFinishing) return
        certificateWarned = true
        android.app.AlertDialog.Builder(this)
            .setTitle(R.string.certificate_changed_title)
            .setMessage(R.string.certificate_changed)
            .setPositiveButton(R.string.bar_settings) { _, _ -> startActivity(Intent(this, SettingsActivity::class.java)) }
            .setNegativeButton(android.R.string.cancel, null)
            .show()
    }

    private fun askForNotificationPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return
        requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), NOTIFICATION_REQUEST)
    }

    private fun isChatPage(url: String?): Boolean {
        if (url == null || !server.isSameOrigin(url)) return false
        val path = android.net.Uri.parse(url).path.orEmpty()
        return path == "" || path == DeepLinks.CHAT_PATH || path == "/index.html"
    }

    private fun openConnectScreen() {
        startActivity(Intent(this, ConnectActivity::class.java))
        finish()
    }

    companion object {
        const val EXTRA_PATH = "com.lumabyte.luma.mobile.PATH"
        private const val OPEN_CONVERSATION_EVENT = "luma-open-conversation"
        private const val START_VOICE_EVENT = "luma-start-voice"
        private const val STOP_VOICE_EVENT = "luma-stop-voice"
        private const val NOTIFICATION_REQUEST = 43
        private const val BACK_SCRIPT = "typeof window.LumaHandleBack === 'function' && window.LumaHandleBack() === true"
        private const val READY_PROBE = "!!document.getElementById('boot-view')"
    }
}
