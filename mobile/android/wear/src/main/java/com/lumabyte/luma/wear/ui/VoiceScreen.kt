package com.lumabyte.luma.wear.ui

import android.view.HapticFeedbackConstants
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleStartEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.wear.compose.foundation.AmbientMode
import androidx.wear.compose.foundation.AmbientTickEffect
import androidx.wear.compose.foundation.rememberAmbientModeManager
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.voice.VoicePhase
import com.lumabyte.luma.wear.voice.VoiceView
import kotlinx.coroutines.delay

@Composable
fun VoiceScreen(viewModel: VoiceViewModel, onExpire: () -> Unit) {
    val view by viewModel.view.collectAsStateWithLifecycle()
    val level by viewModel.level.collectAsStateWithLifecycle()
    MicrophoneGate(onGranted = viewModel::start) {
        FollowWrist(viewModel, onExpire)
        KeepScreenOn(view.phase)
        PhaseHaptics(view.phase)
        ScreenScaffold {
            Conversation(view, level, onTap = viewModel::interrupt)
        }
    }
}

@Composable
private fun FollowWrist(viewModel: VoiceViewModel, onExpire: () -> Unit) {
    val ambient = rememberAmbientModeManager()
    val wristDown = ambient.currentAmbientMode is AmbientMode.Ambient
    LaunchedEffect(wristDown) {
        if (!wristDown && viewModel.restedTooLong) onExpire() else viewModel.setAwake(!wristDown)
    }
    ambient.AmbientTickEffect { if (viewModel.restedTooLong) onExpire() }
    LifecycleStartEffect(Unit) {
        viewModel.setAwake(!wristDown)
        onStopOrDispose { viewModel.leave() }
    }
}

@Composable
private fun KeepScreenOn(phase: VoicePhase) {
    var justStartedListening by remember { mutableStateOf(false) }
    LaunchedEffect(phase) {
        justStartedListening = phase == VoicePhase.LISTENING
        if (justStartedListening) {
            delay(LISTEN_AWAKE_MS)
            justStartedListening = false
        }
    }
    val exchange = phase == VoicePhase.HEARING || phase == VoicePhase.THINKING || phase == VoicePhase.SPEAKING || phase == VoicePhase.CONNECTING
    val view = LocalView.current
    DisposableEffect(exchange || justStartedListening) {
        view.keepScreenOn = exchange || justStartedListening
        onDispose { view.keepScreenOn = false }
    }
}

@Composable
private fun PhaseHaptics(phase: VoicePhase) {
    val view = LocalView.current
    LaunchedEffect(phase) {
        when (phase) {
            VoicePhase.LISTENING -> view.performHapticFeedback(HapticFeedbackConstants.GESTURE_START)
            VoicePhase.THINKING -> view.performHapticFeedback(HapticFeedbackConstants.CONFIRM)
            VoicePhase.UNAVAILABLE -> view.performHapticFeedback(HapticFeedbackConstants.REJECT)
            else -> Unit
        }
    }
}

@Composable
private fun Conversation(view: VoiceView, level: Float, onTap: () -> Unit) {
    val noRipple = remember { MutableInteractionSource() }
    val words = view.reply.ifEmpty { view.heard }
    val crowded = words.isNotEmpty() || view.notice.isNotEmpty()
    val orbSize by animateDpAsState(if (crowded) ORB_SIZE_WITH_WORDS else ORB_SIZE, label = "orb")
    Box(Modifier.fillMaxSize().clickable(noRipple, indication = null, onClick = onTap)) {
        Column(Modifier.fillMaxSize().padding(horizontal = 30.dp), Arrangement.Center, Alignment.CenterHorizontally) {
            Orb(view.phase, level, Modifier.size(orbSize))
            Text(stringResource(labelOf(view.phase)), modifier = Modifier.padding(top = 6.dp), color = LumaTheme.TextPrimary, style = if (crowded) LumaType.Title else LumaType.Status)
            if (view.notice.isNotEmpty()) Callout(view.notice, failure = view.phase != VoicePhase.UNAVAILABLE, modifier = Modifier.padding(top = 6.dp))
            else if (words.isNotEmpty()) Words(words)
        }
        if (view.phase == VoicePhase.THINKING || view.phase == VoicePhase.SPEAKING) {
            Text(stringResource(R.string.voice_tap_hint), modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = 10.dp), color = LumaTheme.TextMuted, style = LumaType.Meta)
        }
    }
}

@Composable
private fun Words(words: String) {
    val scroll = rememberScrollState()
    LaunchedEffect(words) { scroll.scrollTo(scroll.maxValue) }
    Box(Modifier.fillMaxWidth().padding(top = 4.dp).heightIn(max = WORDS_HEIGHT).verticalScroll(scroll)) {
        Text(words, modifier = Modifier.fillMaxWidth(), textAlign = TextAlign.Center, style = LumaType.Body, color = LumaTheme.TextSecondary)
    }
}

private fun labelOf(phase: VoicePhase): Int = when (phase) {
    VoicePhase.CONNECTING -> R.string.voice_connecting
    VoicePhase.LISTENING, VoicePhase.HEARING -> R.string.voice_listening
    VoicePhase.THINKING -> R.string.voice_thinking
    VoicePhase.SPEAKING -> R.string.voice_speaking
    VoicePhase.PAUSED -> R.string.voice_paused
    VoicePhase.UNAVAILABLE -> R.string.voice_unavailable
}

private val ORB_SIZE = 120.dp
private val ORB_SIZE_WITH_WORDS = 64.dp
private val WORDS_HEIGHT = 62.dp
private const val LISTEN_AWAKE_MS = 20_000L
