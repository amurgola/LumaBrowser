package com.lumabyte.luma.mobile.web

import android.app.Activity
import android.webkit.JavascriptInterface

class VoiceStageBridge(private val activity: Activity, private val onStage: (Boolean) -> Unit) {

    @JavascriptInterface
    fun stage(open: Boolean) {
        activity.runOnUiThread { onStage(open) }
    }

    companion object {
        const val BRIDGE_NAME = "LumaAndroidVoice"
    }
}
