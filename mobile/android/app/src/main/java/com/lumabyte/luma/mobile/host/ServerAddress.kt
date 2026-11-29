package com.lumabyte.luma.mobile.host

import java.net.URI

data class ServerAddress(val scheme: String, val host: String, val port: Int) {

    enum class Privacy { HTTPS, LAN_HTTP, PUBLIC_HTTP }

    val baseUrl: String
        get() {
            val defaultPort = if (scheme == HTTPS) 443 else 80
            val hostPart = if (host.contains(':')) "[$host]" else host
            return if (port == defaultPort || port == -1) "$scheme://$hostPart" else "$scheme://$hostPart:$port"
        }

    val privacy: Privacy
        get() = when {
            scheme == HTTPS -> Privacy.HTTPS
            isLocalNetworkHost(host) -> Privacy.LAN_HTTP
            else -> Privacy.PUBLIC_HTTP
        }

    fun resolve(path: String): String = baseUrl + (if (path.startsWith("/")) path else "/$path")

    fun isSameOrigin(url: String): Boolean {
        val other = parseUri(url) ?: return false
        val otherScheme = other.scheme?.lowercase() ?: return false
        val otherPort = if (other.port == -1) defaultPortOf(otherScheme) else other.port
        val ownPort = if (port == -1) defaultPortOf(scheme) else port
        return otherScheme == scheme && other.host.equals(host, ignoreCase = true) && otherPort == ownPort
    }

    companion object {
        const val HTTPS = "https"
        const val HTTP = "http"

        fun parse(input: String): ServerAddress? {
            val text = input.trim().trimEnd('/')
            if (text.isEmpty() || text.contains(' ')) return null
            val withScheme = if (text.contains("://")) text else "${guessScheme(text)}://$text"
            val uri = parseUri(withScheme) ?: return null
            val scheme = uri.scheme?.lowercase() ?: return null
            if (scheme != HTTP && scheme != HTTPS) return null
            val host = uri.host?.trim('[', ']')?.lowercase() ?: return null
            if (host.isEmpty()) return null
            val port = if (uri.port == -1) defaultPortOf(scheme) else uri.port
            return ServerAddress(scheme, host, port)
        }

        fun isLocalNetworkHost(host: String): Boolean {
            val name = host.lowercase().trim('[', ']')
            if (name == "localhost" || !name.contains('.') && !name.contains(':')) return true
            if (LOCAL_SUFFIXES.any { name.endsWith(it) }) return true
            if (name.contains(':')) return name == "::1" || name.startsWith("fd") || name.startsWith("fc") || name.startsWith("fe80")
            val octets = name.split('.').map { it.toIntOrNull() ?: return false }
            if (octets.size != 4 || octets.any { it !in 0..255 }) return false
            val (a, b) = octets
            return a == 10 || a == 127 || (a == 172 && b in 16..31) || (a == 192 && b == 168) ||
                (a == 169 && b == 254) || (a == 100 && b in 64..127)
        }

        private val LOCAL_SUFFIXES = listOf(".local", ".lan", ".home.arpa", ".internal", ".localdomain")

        private fun guessScheme(text: String): String {
            val hostPart = text.substringBefore('/').substringBeforeLast(':').trim('[', ']')
            return if (isLocalNetworkHost(hostPart)) HTTP else HTTPS
        }

        private fun defaultPortOf(scheme: String): Int = if (scheme == HTTPS) 443 else 80

        private fun parseUri(text: String): URI? = try {
            URI(text)
        } catch (_: Exception) {
            null
        }
    }
}
