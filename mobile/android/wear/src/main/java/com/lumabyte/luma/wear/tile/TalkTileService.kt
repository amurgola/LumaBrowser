package com.lumabyte.luma.wear.tile

import android.content.ComponentName
import androidx.wear.protolayout.ActionBuilders
import androidx.wear.protolayout.ModifiersBuilders
import androidx.wear.protolayout.TimelineBuilders
import androidx.wear.protolayout.material3.ColorScheme
import androidx.wear.protolayout.material3.MaterialScope
import androidx.wear.protolayout.material3.primaryLayout
import androidx.wear.protolayout.material3.text
import androidx.wear.protolayout.material3.textEdgeButton
import androidx.wear.protolayout.types.argb
import androidx.wear.protolayout.types.layoutString
import androidx.wear.tiles.Material3TileService
import androidx.wear.tiles.RequestBuilders
import androidx.wear.tiles.TileBuilders
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.ui.WatchActivity

class TalkTileService : Material3TileService(allowDynamicTheme = false, defaultColorScheme = LUMA_COLORS) {

    override suspend fun MaterialScope.tileResponse(requestParams: RequestBuilders.TileRequest): TileBuilders.Tile {
        val layout = primaryLayout(
            titleSlot = { text(getString(R.string.app_name).layoutString) },
            mainSlot = { text(getString(R.string.tile_prompt).layoutString) },
            bottomSlot = { textEdgeButton(onClick = startTalking(), labelContent = { text(getString(R.string.talk).layoutString) }) },
        )
        return TileBuilders.Tile.Builder().setTileTimeline(TimelineBuilders.Timeline.fromLayoutElement(layout)).build()
    }

    private fun startTalking(): ModifiersBuilders.Clickable {
        val activity = ActionBuilders.AndroidActivity.Builder()
            .setPackageName(packageName)
            .setClassName(ComponentName(this, WatchActivity.TALK_ALIAS).className)
            .build()
        return ModifiersBuilders.Clickable.Builder().setId("talk").setOnClick(ActionBuilders.LaunchAction.Builder().setAndroidActivity(activity).build()).build()
    }

    companion object {
        private val LUMA_COLORS = ColorScheme(
            primary = 0xFFF59034.argb,
            onPrimary = 0xFF1A1206.argb,
            onSurface = 0xFFE6E9F2.argb,
            onSurfaceVariant = 0xFF8A95AD.argb,
            background = 0xFF000000.argb,
            onBackground = 0xFFE6E9F2.argb,
        )
    }
}
