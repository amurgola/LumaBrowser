package com.lumabyte.luma.wear.link

import android.content.Context
import com.google.android.gms.wearable.Wearable
import com.lumabyte.luma.mobile.link.SessionHandoff
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withTimeoutOrNull

class PhoneLink(private val context: Context) {

    suspend fun askForSignIn(): PhoneAnswer = try {
        withTimeoutOrNull(ASK_TIMEOUT_MS) { askNearbyPhones() } ?: PhoneAnswer.NoPhone
    } catch (_: Exception) {
        PhoneAnswer.NoPhone
    }

    private suspend fun askNearbyPhones(): PhoneAnswer {
        var answer: PhoneAnswer = PhoneAnswer.NoPhone
        for (phone in Wearable.getNodeClient(context).connectedNodes.await().filter { it.isNearby }) {
            val reply = try {
                Wearable.getMessageClient(context).sendRequest(phone.id, SessionHandoff.REQUEST_PATH, ByteArray(0)).await()
            } catch (_: Exception) {
                continue
            }
            val handoff = SessionHandoff.decode(reply)
            if (handoff != null) return PhoneAnswer.SignedIn(handoff)
            answer = PhoneAnswer.SignedOut
        }
        return answer
    }

    companion object {
        private const val ASK_TIMEOUT_MS = 8_000L
    }
}
