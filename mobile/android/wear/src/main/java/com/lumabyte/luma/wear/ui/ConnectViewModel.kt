package com.lumabyte.luma.wear.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.WatchApplication
import com.lumabyte.luma.wear.link.PhoneAnswer
import com.lumabyte.luma.wear.link.PhoneLink
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

class ConnectViewModel(application: Application) : AndroidViewModel(application) {

    private val app = application as WatchApplication
    private val statusState = MutableStateFlow(app.getString(R.string.connect_asking))
    private val busyState = MutableStateFlow(true)

    val status: StateFlow<String> = statusState
    val busy: StateFlow<Boolean> = busyState

    fun askPhone() {
        busyState.value = true
        statusState.value = app.getString(R.string.connect_asking)
        viewModelScope.launch {
            val failure = failureOf(PhoneLink(app).askForSignIn())
            busyState.value = false
            if (failure == null) app.signInChanged() else statusState.value = failure
        }
    }

    private fun failureOf(answer: PhoneAnswer): String? = when (answer) {
        is PhoneAnswer.SignedIn -> if (answer.handoff.applyTo(app.session)) null else app.getString(R.string.connect_no_phone)
        PhoneAnswer.SignedOut -> app.getString(R.string.connect_phone_signed_out)
        PhoneAnswer.NoPhone -> app.getString(R.string.connect_no_phone)
    }
}
