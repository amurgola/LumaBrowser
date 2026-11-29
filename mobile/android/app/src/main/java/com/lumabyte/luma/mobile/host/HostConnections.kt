package com.lumabyte.luma.mobile.host

import com.lumabyte.luma.mobile.tls.CertificateFingerprint
import com.lumabyte.luma.mobile.tls.PinnedTrustManager
import java.net.HttpURLConnection
import java.net.URL
import java.security.cert.X509Certificate
import javax.net.ssl.HostnameVerifier
import javax.net.ssl.HttpsURLConnection
import javax.net.ssl.SSLContext
import javax.net.ssl.X509TrustManager

class HostConnections(private val pinnedFingerprint: String?) {

    fun open(url: String, connectTimeoutMs: Int = CONNECT_TIMEOUT_MS, readTimeoutMs: Int = READ_TIMEOUT_MS): HttpURLConnection {
        val connection = URL(url).openConnection() as HttpURLConnection
        connection.connectTimeout = connectTimeoutMs
        connection.readTimeout = readTimeoutMs
        connection.useCaches = false
        if (connection is HttpsURLConnection) applyPin(connection)
        return connection
    }

    private fun applyPin(connection: HttpsURLConnection) {
        val context = SSLContext.getInstance("TLS")
        context.init(null, arrayOf(PinnedTrustManager(pinnedFingerprint)), null)
        connection.sslSocketFactory = context.socketFactory
        val defaultVerifier = HttpsURLConnection.getDefaultHostnameVerifier()
        connection.hostnameVerifier = HostnameVerifier { host, session ->
            defaultVerifier.verify(host, session) || session.peerCertificates.firstOrNull()?.let { CertificateFingerprint.matches(it.encoded, pinnedFingerprint) } == true
        }
    }

    companion object {
        const val CONNECT_TIMEOUT_MS = 15_000
        const val READ_TIMEOUT_MS = 30_000

        fun captureCertificate(url: String): Pair<String, String> {
            var leaf: X509Certificate? = null
            val recorder = object : X509TrustManager {
                override fun checkServerTrusted(chain: Array<out X509Certificate>, authType: String) {
                    leaf = chain.firstOrNull()
                }
                override fun checkClientTrusted(chain: Array<out X509Certificate>, authType: String) {}
                override fun getAcceptedIssuers(): Array<X509Certificate> = emptyArray()
            }
            val context = SSLContext.getInstance("TLS")
            context.init(null, arrayOf(recorder), null)
            val connection = URL(url).openConnection() as HttpsURLConnection
            connection.sslSocketFactory = context.socketFactory
            connection.hostnameVerifier = HostnameVerifier { _, _ -> true }
            connection.connectTimeout = CONNECT_TIMEOUT_MS
            connection.readTimeout = CONNECT_TIMEOUT_MS
            try {
                connection.requestMethod = "HEAD"
                connection.connect()
            } finally {
                connection.disconnect()
            }
            val cert = leaf ?: throw IllegalStateException("The server sent no certificate.")
            return CertificateFingerprint.of(cert.encoded) to cert.subjectX500Principal.name
        }
    }
}
