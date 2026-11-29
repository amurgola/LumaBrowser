package com.lumabyte.luma.mobile.web

import android.app.Activity
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast
import org.json.JSONObject

class InPageDownloads(
    private val activity: Activity,
    private val saver: DownloadSaver,
    private val tickets: DownloadTickets = DownloadTickets(),
) {

    fun start(view: WebView, url: String, fileName: String, mimeType: String?) {
        val ticket = JSONObject.quote(tickets.issue())
        val script = """
            (function(){
              var ticket = $ticket;
              fetch(${JSONObject.quote(url)}).then(function(r){ return r.blob(); }).then(function(blob){
                var reader = new FileReader();
                reader.onloadend = function(){
                  var text = String(reader.result || '');
                  $BRIDGE_NAME.save(ticket, text.substring(text.indexOf(',') + 1), ${JSONObject.quote(fileName)}, blob.type || ${JSONObject.quote(mimeType ?: "")});
                };
                reader.readAsDataURL(blob);
              }).catch(function(e){ $BRIDGE_NAME.failed(ticket, String(e)); });
            })();
        """.trimIndent()
        view.evaluateJavascript(script, null)
    }

    @JavascriptInterface
    fun save(ticket: String?, base64: String, fileName: String, mimeType: String) {
        if (!tickets.consume(ticket)) return
        if (base64.length > DownloadSaver.MAX_IN_PAGE_BYTES / 3 * 4) return toast("That file is too large to save from the page.")
        try {
            val name = saver.saveBytes(Base64.decode(base64, Base64.DEFAULT), fileName, mimeType.ifEmpty { null })
            toast("Saved $name to Downloads")
        } catch (err: Exception) {
            toast("Could not save the file: ${err.message}")
        }
    }

    @JavascriptInterface
    fun failed(ticket: String?, message: String) {
        if (!tickets.consume(ticket)) return
        toast("Could not save the file: $message")
    }

    private fun toast(text: String) {
        activity.runOnUiThread { Toast.makeText(activity, text, Toast.LENGTH_SHORT).show() }
    }

    companion object {
        const val BRIDGE_NAME = "LumaDownloads"
    }
}
