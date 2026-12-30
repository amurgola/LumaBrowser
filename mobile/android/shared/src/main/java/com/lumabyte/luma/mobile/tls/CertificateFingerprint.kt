package com.lumabyte.luma.mobile.tls

import java.security.MessageDigest

object CertificateFingerprint {

    fun of(der: ByteArray): String =
        MessageDigest.getInstance("SHA-256").digest(der).joinToString(":") { "%02X".format(it.toInt() and 0xff) }

    fun normalize(text: String?): String? {
        val hex = text.orEmpty().filter { it.isLetterOrDigit() }.uppercase()
        if (hex.length != 64 || hex.any { it !in "0123456789ABCDEF" }) return null
        return hex.chunked(2).joinToString(":")
    }

    fun matches(der: ByteArray, pinned: String?): Boolean {
        val pin = normalize(pinned) ?: return false
        return of(der) == pin
    }
}
