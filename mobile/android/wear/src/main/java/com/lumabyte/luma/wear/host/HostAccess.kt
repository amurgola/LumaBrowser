package com.lumabyte.luma.wear.host

import com.lumabyte.luma.mobile.host.HostRequests
import com.lumabyte.luma.mobile.store.Session

class HostAccess(val requests: HostRequests, val credential: String) {

    companion object {
        fun of(session: Session): HostAccess? {
            val server = session.server ?: return null
            val credential = session.credential ?: return null
            return HostAccess(HostRequests(server, session.connections()), credential)
        }
    }
}
