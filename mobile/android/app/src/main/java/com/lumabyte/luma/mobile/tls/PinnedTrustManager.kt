package com.lumabyte.luma.mobile.tls

import java.security.KeyStore
import java.security.cert.CertificateException
import java.security.cert.X509Certificate
import javax.net.ssl.TrustManagerFactory
import javax.net.ssl.X509TrustManager

class PinnedTrustManager(private val pinnedFingerprint: String?) : X509TrustManager {

    private val system: X509TrustManager = systemTrustManager()

    override fun checkServerTrusted(chain: Array<out X509Certificate>, authType: String) {
        try {
            system.checkServerTrusted(chain, authType)
        } catch (err: CertificateException) {
            val leaf = chain.firstOrNull() ?: throw err
            if (!CertificateFingerprint.matches(leaf.encoded, pinnedFingerprint)) throw err
        }
    }

    override fun checkClientTrusted(chain: Array<out X509Certificate>, authType: String) {
        system.checkClientTrusted(chain, authType)
    }

    override fun getAcceptedIssuers(): Array<X509Certificate> = system.acceptedIssuers

    companion object {
        fun systemTrustManager(): X509TrustManager {
            val factory = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm())
            factory.init(null as KeyStore?)
            return factory.trustManagers.filterIsInstance<X509TrustManager>().first()
        }
    }
}
