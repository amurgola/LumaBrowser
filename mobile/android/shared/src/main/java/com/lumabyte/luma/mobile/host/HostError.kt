package com.lumabyte.luma.mobile.host

class HostError(message: String, val status: Int = 0, val untrustedCertificate: Boolean = false, val code: String? = null) : Exception(message)
