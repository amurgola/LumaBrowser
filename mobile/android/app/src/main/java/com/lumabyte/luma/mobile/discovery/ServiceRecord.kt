package com.lumabyte.luma.mobile.discovery

data class ServiceRecord(val serviceName: String, val addresses: List<String>, val port: Int, val txt: Map<String, String>)
