package com.lumabyte.luma.mobile.web

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView
import com.lumabyte.luma.mobile.host.ServerAddress

class HostChromeClient(private val activity: Activity, private val server: ServerAddress) : WebChromeClient() {

    private var pendingFiles: ValueCallback<Array<Uri>>? = null
    private var pendingPermission: PermissionRequest? = null

    override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
        pendingFiles?.onReceiveValue(null)
        pendingFiles = callback
        return try {
            activity.startActivityForResult(params.createIntent(), FILE_REQUEST)
            true
        } catch (_: Exception) {
            pendingFiles = null
            false
        }
    }

    override fun onPermissionRequest(request: PermissionRequest) {
        if (!server.isSameOrigin(request.origin.toString())) return request.deny()
        val wanted = request.resources.filter { it in MEDIA_RESOURCES }
        if (wanted.isEmpty()) return request.deny()
        val missing = androidPermissionsFor(wanted.toTypedArray()).filter { activity.checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isEmpty()) return request.grant(wanted.toTypedArray())
        pendingPermission = request
        activity.requestPermissions(missing.toTypedArray(), PERMISSION_REQUEST)
    }

    fun onFileResult(resultCode: Int, data: Intent?) {
        pendingFiles?.onReceiveValue(FileChooserParams.parseResult(resultCode, data))
        pendingFiles = null
    }

    fun onPermissionResult() {
        val request = pendingPermission ?: return
        pendingPermission = null
        val granted = request.resources.filter { it in MEDIA_RESOURCES }.filter { resource ->
            androidPermissionsFor(arrayOf(resource)).all { activity.checkSelfPermission(it) == PackageManager.PERMISSION_GRANTED }
        }
        if (granted.isEmpty()) request.deny() else request.grant(granted.toTypedArray())
    }

    private fun androidPermissionsFor(resources: Array<String>): List<String> = resources.mapNotNull {
        when (it) {
            PermissionRequest.RESOURCE_AUDIO_CAPTURE -> Manifest.permission.RECORD_AUDIO
            PermissionRequest.RESOURCE_VIDEO_CAPTURE -> Manifest.permission.CAMERA
            else -> null
        }
    }.distinct()

    companion object {
        const val FILE_REQUEST = 41
        const val PERMISSION_REQUEST = 42
        private val MEDIA_RESOURCES = setOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE, PermissionRequest.RESOURCE_VIDEO_CAPTURE)
    }
}
