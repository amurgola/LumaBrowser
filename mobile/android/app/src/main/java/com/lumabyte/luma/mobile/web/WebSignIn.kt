package com.lumabyte.luma.mobile.web

import android.webkit.CookieManager
import android.webkit.WebView
import com.lumabyte.luma.mobile.host.ServerAddress
import org.json.JSONObject

class WebSignIn(private val server: ServerAddress, private val credential: String, private val hostName: String) {

    val bootstrapUrl: String
        get() = server.resolve(BOOTSTRAP_PATH)

    fun isBootstrap(url: String?): Boolean = url != null && url.substringBefore('?') == bootstrapUrl

    fun writeCookie() {
        val cookies = CookieManager.getInstance()
        cookies.setAcceptCookie(true)
        cookies.setCookie(server.baseUrl, "$COOKIE=${java.net.URLEncoder.encode(credential, "UTF-8")}; path=/; max-age=31536000; SameSite=Strict")
        cookies.flush()
    }

    fun writeStorage(view: WebView, next: () -> Unit) {
        val token = JSONObject.quote(credential)
        val name = JSONObject.quote(hostName)
        view.evaluateJavascript("localStorage.setItem('$TOKEN_KEY', $token); localStorage.setItem('$HOST_KEY', $name); 'ok'") { next() }
    }

    companion object {
        const val BOOTSTRAP_PATH = "/robots.txt"
        const val TOKEN_KEY = "luma.web.token"
        const val HOST_KEY = "luma.web.host"
        const val COOKIE = "luma_share_token"
    }
}
