package com.lumabyte.luma.mobile.web

import android.content.Intent
import android.net.Uri
import android.net.http.SslError
import android.webkit.SslErrorHandler
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import com.lumabyte.luma.mobile.host.ServerAddress
import com.lumabyte.luma.mobile.tls.CertificateFingerprint

class HostWebViewClient(
    private val server: ServerAddress,
    private val pinnedFingerprint: String?,
    private val signIn: WebSignIn,
    private val onSignedIn: (WebView) -> Unit,
    private val onPageShown: (String) -> Unit,
    private val onCertificateRejected: () -> Unit,
    private val onLoadFailed: () -> Unit,
) : WebViewClient() {

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url.toString()
        if (server.isSameOrigin(url) || url.startsWith("about:")) return false
        openOutside(view, request.url)
        return true
    }

    override fun onPageFinished(view: WebView, url: String?) {
        if (signIn.isBootstrap(url)) {
            signIn.writeStorage(view) { onSignedIn(view) }
            return
        }
        if (url != null) onPageShown(url)
    }

    override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
        val certificate = error.certificate?.x509Certificate
        val pinned = certificate != null && server.isSameOrigin(error.url) && CertificateFingerprint.matches(certificate.encoded, pinnedFingerprint)
        if (pinned) return handler.proceed()
        handler.cancel()
        if (server.isSameOrigin(error.url)) onCertificateRejected()
    }

    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
        if (!request.isForMainFrame) return
        onLoadFailed()
        if (error.errorCode == ERROR_FAILED_SSL_HANDSHAKE && server.isSameOrigin(request.url.toString())) onCertificateRejected()
    }

    private fun openOutside(view: WebView, uri: Uri) {
        val scheme = uri.scheme?.lowercase()
        if (scheme != "http" && scheme != "https" && scheme != "mailto" && scheme != "tel") return
        try {
            view.context.startActivity(Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: Exception) {
        }
    }
}
