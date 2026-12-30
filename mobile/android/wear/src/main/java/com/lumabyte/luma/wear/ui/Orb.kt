package com.lumabyte.luma.wear.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.BlurredEdgeTreatment
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min
import com.lumabyte.luma.wear.voice.VoicePhase
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sin

@Composable
fun Orb(phase: VoicePhase, level: Float, modifier: Modifier = Modifier) {
    val color by animateColorAsState(colorOf(phase), tween(COLOR_MS), label = "orb colour")
    val breath by rememberInfiniteTransition(label = "orb").animateFloat(BREATH_LOW, BREATH_HIGH, infiniteRepeatable(tween(BREATH_MS, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "breath")
    val shown = shownLevel(phase, level)
    if (phase == VoicePhase.PAUSED || phase == VoicePhase.UNAVAILABLE) {
        return Canvas(modifier) { drawCircle(LumaTheme.TextMuted, size.minDimension * CORE_SHARE / 2, style = Stroke(1.75.dp.toPx())) }
    }
    val working = phase == VoicePhase.THINKING || phase == VoicePhase.CONNECTING
    BoxWithConstraints(modifier, contentAlignment = Alignment.Center) {
        val orbRadius = min(maxWidth, maxHeight) / 2
        Canvas(Modifier.requiredSize((orbRadius * HALO_REACH + HALO_BLUR * 2) * 2).blur(HALO_BLUR, BlurredEdgeTreatment.Unbounded)) {
            drawCircle(color.copy(alpha = 0.10f + shown * 0.22f), orbRadius.toPx() * (0.78f + shown * 0.55f))
        }
        Canvas(Modifier.fillMaxSize()) {
            drawCircle(color.copy(alpha = if (working) breath else 1f), size.minDimension * CORE_SHARE / 2 * (0.9f + shown * 0.5f))
        }
    }
}

private fun colorOf(phase: VoicePhase) = when (phase) {
    VoicePhase.SPEAKING -> LumaTheme.Success
    VoicePhase.THINKING, VoicePhase.CONNECTING -> LumaTheme.TextSecondary
    else -> LumaTheme.Accent
}

@Composable
private fun shownLevel(phase: VoicePhase, level: Float): Float {
    val heard by rememberUpdatedState(level)
    val current by rememberUpdatedState(phase)
    var shown by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) {
        while (true) {
            val nanos = withFrameNanos { it }
            val rms = when (current) {
                VoicePhase.LISTENING, VoicePhase.HEARING -> heard
                VoicePhase.SPEAKING -> 0.06f + 0.05f * abs(sin(nanos / 1e6 / PULSE_MS)).toFloat()
                else -> 0f
            }
            shown = max((rms * LEVEL_GAIN).coerceIn(0f, 1f), shown * (1 - LEVEL_FALL))
        }
    }
    return shown
}

private const val LEVEL_GAIN = 6f
private const val LEVEL_FALL = 0.12f
private const val PULSE_MS = 140.0
private const val CORE_SHARE = 0.56f
private const val BREATH_LOW = 0.45f
private const val BREATH_HIGH = 0.9f
private const val BREATH_MS = 750
private const val COLOR_MS = 300
private const val HALO_REACH = 1.33f
private val HALO_BLUR = 7.dp
