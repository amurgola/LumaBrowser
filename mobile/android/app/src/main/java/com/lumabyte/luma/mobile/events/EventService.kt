package com.lumabyte.luma.mobile.events

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import com.lumabyte.luma.mobile.store.Session
import java.util.concurrent.Semaphore
import java.util.concurrent.TimeUnit

class EventService : Service() {

    private lateinit var session: Session
    private lateinit var notifier: EventNotifier
    private lateinit var watcher: NetworkWatcher
    private val policy = ReconnectPolicy()
    private val wake = Semaphore(0)
    @Volatile private var running = false
    @Volatile private var client: EventStreamClient? = null
    private var worker: Thread? = null
    private val main = Handler(Looper.getMainLooper())
    @Volatile private var statusText = CONNECTING

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        session = Session(this)
        notifier = EventNotifier(this)
        notifier.ensureChannels()
        startForeground(EventNotifier.STATUS_ID, notifier.status(CONNECTING), ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
        watcher = NetworkWatcher(this, onAvailable = { onNetworkAvailable() }, onLost = { client?.cancel() })
        watcher.start()
        startWorker()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }
        if (intent?.action == ACTION_RECONNECT) onNetworkAvailable()
        return START_STICKY
    }

    override fun onDestroy() {
        running = false
        main.removeCallbacksAndMessages(null)
        client?.cancel()
        wake.release()
        watcher.stop()
        super.onDestroy()
    }

    private fun startWorker() {
        running = true
        worker = Thread({ loop() }, "luma-events").apply { isDaemon = true; start() }
    }

    private fun loop() {
        while (running) {
            if (!session.isSignedIn) return stopFromWorker(null)
            if (!watcher.hasNetwork) {
                showStatus(ReconnectPolicy.WAITING)
                waitFor(Long.MAX_VALUE)
                continue
            }
            val outcome = connectOnce()
            if (!running) return
            when (val decision = policy.after(outcome)) {
                is ReconnectPolicy.Decision.Stop -> return stopFromWorker(decision.status, signedOut = outcome is StreamOutcome.SignedOut)
                is ReconnectPolicy.Decision.RetryIn -> {
                    showStatus("${decision.status} in ${decision.delayMs / 1000} s")
                    waitFor(decision.delayMs)
                }
            }
        }
    }

    private fun connectOnce(): StreamOutcome {
        val server = session.server ?: return StreamOutcome.SignedOut
        val credential = session.credential ?: return StreamOutcome.SignedOut
        val stream = EventStreamClient(server, credential, session.connections())
        client = stream
        return stream.runOnce(session.settings.lastEventId, onOpen = { showStatus(CONNECTED) }) { event ->
            session.settings.lastEventId = event.id
            policy.connected()
            notifier.post(event)
        }
    }

    private fun showStatus(text: String) {
        statusText = text
        notifier.updateStatus(text)
        main.postDelayed({ if (running && statusText == text) notifier.updateStatus(text) }, STATUS_SETTLE_MS)
    }

    private fun onNetworkAvailable() {
        policy.networkReturned()
        client?.cancel()
        wake.release()
    }

    private fun waitFor(delayMs: Long) {
        if (delayMs == Long.MAX_VALUE) wake.acquireUninterruptibly() else wake.tryAcquire(delayMs, TimeUnit.MILLISECONDS)
        wake.drainPermits()
    }

    private fun stopFromWorker(status: String?, signedOut: Boolean = false) {
        if (signedOut) session.signOut()
        running = false
        stopForeground(if (status == null) STOP_FOREGROUND_REMOVE else STOP_FOREGROUND_DETACH)
        if (status != null) notifier.updateStatus(status, ongoing = false)
        stopSelf()
    }

    companion object {
        const val ACTION_STOP = "com.lumabyte.luma.mobile.STOP_EVENTS"
        const val ACTION_RECONNECT = "com.lumabyte.luma.mobile.RECONNECT_EVENTS"
        const val CONNECTING = "Connecting"
        const val CONNECTED = "Connected. Notifications are on."
        private const val STATUS_SETTLE_MS = 1_500L

        fun start(context: Context) {
            context.startForegroundService(Intent(context, EventService::class.java))
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, EventService::class.java))
        }
    }
}
