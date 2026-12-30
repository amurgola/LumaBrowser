package com.lumabyte.luma.wear.link

import com.lumabyte.luma.mobile.link.SessionHandoff

sealed interface PhoneAnswer {
    class SignedIn(val handoff: SessionHandoff) : PhoneAnswer
    data object SignedOut : PhoneAnswer
    data object NoPhone : PhoneAnswer
}
