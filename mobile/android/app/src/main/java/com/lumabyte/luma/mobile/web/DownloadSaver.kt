package com.lumabyte.luma.mobile.web

import android.app.DownloadManager
import android.content.ContentValues
import android.content.Context
import android.net.Uri
import android.provider.MediaStore
import android.webkit.CookieManager
import android.webkit.URLUtil
import com.lumabyte.luma.mobile.host.ServerAddress

class DownloadSaver(private val context: Context, private val server: ServerAddress, private val credential: String) {

    fun enqueue(url: String, contentDisposition: String?, mimeType: String?) {
        val name = URLUtil.guessFileName(url, contentDisposition, mimeType)
        val request = DownloadManager.Request(Uri.parse(url))
            .setTitle(name)
            .setMimeType(mimeType)
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalPublicDir(android.os.Environment.DIRECTORY_DOWNLOADS, name)
        if (server.isSameOrigin(url)) {
            request.addRequestHeader("Authorization", "Bearer $credential")
            CookieManager.getInstance().getCookie(url)?.let { request.addRequestHeader("Cookie", it) }
        }
        context.getSystemService(DownloadManager::class.java).enqueue(request)
    }

    fun saveBytes(bytes: ByteArray, fileName: String, mimeType: String?): String {
        val name = safeName(fileName)
        val values = ContentValues().apply {
            put(MediaStore.Downloads.DISPLAY_NAME, name)
            put(MediaStore.Downloads.MIME_TYPE, mimeType ?: "application/octet-stream")
            put(MediaStore.Downloads.IS_PENDING, 1)
        }
        val resolver = context.contentResolver
        val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: throw IllegalStateException("Downloads is not available.")
        resolver.openOutputStream(uri)?.use { it.write(bytes) }
        values.clear()
        values.put(MediaStore.Downloads.IS_PENDING, 0)
        resolver.update(uri, values, null, null)
        return name
    }

    companion object {
        const val MAX_IN_PAGE_BYTES = 64 * 1024 * 1024

        fun safeName(fileName: String): String {
            val cleaned = fileName.substringAfterLast('/').substringAfterLast('\\').replace(Regex("[\\u0000-\\u001f<>:\"|?*]"), "_").trim()
            return cleaned.ifEmpty { "download" }.take(120)
        }
    }
}
