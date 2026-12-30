package com.lumabyte.luma.wear.complication

import android.app.PendingIntent
import android.content.Intent
import android.graphics.drawable.Icon
import androidx.wear.watchface.complications.data.ComplicationData
import androidx.wear.watchface.complications.data.ComplicationType
import androidx.wear.watchface.complications.data.MonochromaticImage
import androidx.wear.watchface.complications.data.MonochromaticImageComplicationData
import androidx.wear.watchface.complications.data.PlainComplicationText
import androidx.wear.watchface.complications.data.ShortTextComplicationData
import androidx.wear.watchface.complications.datasource.ComplicationRequest
import androidx.wear.watchface.complications.datasource.SuspendingComplicationDataSourceService
import com.lumabyte.luma.mobile.shared.R as SharedR
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.ui.WatchActivity

class TalkComplicationService : SuspendingComplicationDataSourceService() {

    override suspend fun onComplicationRequest(request: ComplicationRequest): ComplicationData? = dataFor(request.complicationType)

    override fun getPreviewData(type: ComplicationType): ComplicationData? = dataFor(type)

    private fun dataFor(type: ComplicationType): ComplicationData? {
        val label = PlainComplicationText.Builder(getString(R.string.talk)).build()
        val description = PlainComplicationText.Builder(getString(R.string.complication_description)).build()
        val mark = MonochromaticImage.Builder(Icon.createWithResource(this, SharedR.drawable.ic_luma_mark)).build()
        return when (type) {
            ComplicationType.MONOCHROMATIC_IMAGE -> MonochromaticImageComplicationData.Builder(mark, description).setTapAction(startTalking()).build()
            ComplicationType.SHORT_TEXT -> ShortTextComplicationData.Builder(label, description).setMonochromaticImage(mark).setTapAction(startTalking()).build()
            else -> null
        }
    }

    private fun startTalking(): PendingIntent {
        val intent = Intent(WatchActivity.ACTION_TALK).setClass(this, WatchActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        return PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }
}
