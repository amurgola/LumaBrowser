package com.lumabyte.luma.mobile.connect

import android.app.Activity
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.View
import android.widget.LinearLayout
import android.widget.TextView
import com.lumabyte.luma.mobile.R
import com.lumabyte.luma.mobile.discovery.DiscoveredHost
import com.lumabyte.luma.mobile.discovery.DiscoveredHosts
import com.lumabyte.luma.mobile.discovery.HostDiscovery
import com.lumabyte.luma.mobile.discovery.LocalSubnets
import com.lumabyte.luma.mobile.discovery.NsdHostDiscovery
import com.lumabyte.luma.mobile.discovery.ServiceRecord

class NearbyHosts(
    private val activity: Activity,
    private val list: LinearLayout,
    private val status: TextView,
    private val onPick: (DiscoveredHost) -> Unit,
    private val discovery: HostDiscovery = NsdHostDiscovery(activity),
) : HostDiscovery.Listener {

    private var hosts = DiscoveredHosts()
    private val main = Handler(Looper.getMainLooper())
    private val noneYet = Runnable { if (hosts.rows().isEmpty()) showStatus(R.string.nearby_none) }

    fun start() {
        hosts = DiscoveredHosts(localSubnets()::contains)
        render()
        if (!onLocalNetwork()) return showStatus(R.string.nearby_no_wifi)
        showStatus(R.string.nearby_searching)
        discovery.start(this)
        main.postDelayed(noneYet, NONE_FOUND_AFTER_MS)
    }

    fun stop() {
        main.removeCallbacks(noneYet)
        discovery.stop()
    }

    override fun onFound(record: ServiceRecord) {
        if (hosts.found(record)) render()
    }

    override fun onLost(serviceName: String) {
        if (hosts.lost(serviceName)) render()
    }

    override fun onUnavailable(reason: String) {
        main.removeCallbacks(noneYet)
        if (hosts.rows().isEmpty()) showStatus(R.string.nearby_unavailable)
    }

    private fun render() {
        list.removeAllViews()
        val rows = hosts.rows()
        for (host in rows) list.addView(rowFor(host))
        list.visibility = if (rows.isEmpty()) View.GONE else View.VISIBLE
        if (rows.isNotEmpty()) status.visibility = View.GONE
        else if (status.visibility == View.GONE) showStatus(R.string.nearby_searching)
    }

    private fun rowFor(host: DiscoveredHost): View {
        val row = LinearLayout(activity)
        row.orientation = LinearLayout.VERTICAL
        row.setPadding(0, dp(10), 0, dp(10))
        row.isClickable = true
        row.isFocusable = true
        row.contentDescription = host.name
        val ripple = TypedValue()
        activity.theme.resolveAttribute(android.R.attr.selectableItemBackground, ripple, true)
        row.setBackgroundResource(ripple.resourceId)
        row.addView(text(host.name, R.color.text_primary, 16f))
        row.addView(text(host.detail, R.color.text_secondary, 13f))
        row.setOnClickListener { onPick(host) }
        return row
    }

    private fun text(value: String, color: Int, sizeSp: Float): TextView = TextView(activity).apply {
        text = value
        setTextColor(activity.getColor(color))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
    }

    private fun showStatus(textRes: Int) {
        status.setText(textRes)
        status.visibility = View.VISIBLE
    }

    private fun onLocalNetwork(): Boolean {
        val connectivity = activity.getSystemService(ConnectivityManager::class.java)
        val caps = connectivity.getNetworkCapabilities(connectivity.activeNetwork) ?: return false
        return caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
    }

    private fun localSubnets(): LocalSubnets {
        val connectivity = activity.getSystemService(ConnectivityManager::class.java)
        val links = connectivity.getLinkProperties(connectivity.activeNetwork)?.linkAddresses.orEmpty()
        return LocalSubnets(links.mapNotNull { link -> link.address.hostAddress?.let { Pair(it, link.prefixLength) } })
    }

    private fun dp(value: Int): Int = (value * activity.resources.displayMetrics.density).toInt()

    companion object {
        const val NONE_FOUND_AFTER_MS = 6_000L
    }
}
