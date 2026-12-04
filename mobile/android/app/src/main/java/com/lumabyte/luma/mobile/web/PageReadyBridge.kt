package com.lumabyte.luma.mobile.web

import android.app.Activity
import android.webkit.JavascriptInterface

class PageReadyBridge(private val activity: Activity, private val onReady: () -> Unit) {

    @JavascriptInterface
    fun ready() {
        activity.runOnUiThread(onReady)
    }

    companion object {
        const val BRIDGE_NAME = "LumaAndroidPage"
    }
}
