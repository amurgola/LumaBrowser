package com.lumabyte.luma.mobile.web

import android.content.Context
import android.webkit.CookieManager
import android.webkit.WebView
import android.webkit.WebViewClient
import com.lumabyte.luma.mobile.host.ServerAddress

class WebSignOut(private val context: Context, private val server: ServerAddress) {

    fun run(done: () -> Unit) {
        CookieManager.getInstance().removeAllCookies(null)
        val view = WebView(context)
        var finished = false
        val finish = {
            if (!finished) {
                finished = true
                view.destroy()
                done()
            }
        }
        view.settings.javaScriptEnabled = true
        view.settings.domStorageEnabled = true
        view.webViewClient = object : WebViewClient() {
            override fun onPageFinished(page: WebView, url: String?) {
                page.evaluateJavascript("localStorage.removeItem('${WebSignIn.TOKEN_KEY}'); 'ok'") { finish() }
            }
        }
        view.loadUrl(server.resolve(WebSignIn.BOOTSTRAP_PATH))
        view.postDelayed({ finish() }, TIMEOUT_MS)
    }

    companion object {
        private const val TIMEOUT_MS = 5_000L
    }
}
