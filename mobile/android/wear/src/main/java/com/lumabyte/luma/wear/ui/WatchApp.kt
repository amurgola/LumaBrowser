package com.lumabyte.luma.wear.ui

import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.navArgument
import androidx.wear.compose.material3.AppScaffold
import androidx.wear.compose.navigation.SwipeDismissableNavHost
import androidx.wear.compose.navigation.composable
import androidx.wear.compose.navigation.rememberSwipeDismissableNavController
import com.lumabyte.luma.wear.WatchApplication
import com.lumabyte.luma.wear.chat.ConversationSummary

@Composable
fun WatchApp(talkRequests: Int, onClose: () -> Unit) {
    val app = LocalContext.current.applicationContext as WatchApplication
    val signInVersion by app.signInChanges.collectAsStateWithLifecycle()
    LumaTheme.Apply {
        AppScaffold {
            if (signInVersion >= 0 && !app.session.isSignedIn) ConnectScreen(viewModel())
            else Screens(app, talkRequests, onClose)
        }
    }
}

@Composable
private fun Screens(app: WatchApplication, talkRequests: Int, onClose: () -> Unit) {
    val navigation = rememberSwipeDismissableNavController()
    LaunchedEffect(talkRequests) { if (talkRequests > 0) navigation.talk(null) }
    SwipeDismissableNavHost(navigation, startDestination = HOME) {
        composable(HOME) {
            HomeScreen(
                viewModel(),
                hostName = app.session.settings.hostName,
                onTalk = { navigation.talk(null) },
                onOpen = { navigation.navigate("$CONVERSATION/${Uri.encode(it.id)}?$TITLE=${Uri.encode(it.title)}&$MODEL=${Uri.encode(it.modelRef.orEmpty())}&$CONTINUABLE=${it.canContinue}") },
                onSettings = { navigation.navigate(SETTINGS) },
            )
        }
        composable("$VOICE?$ID={$ID}&$MODEL={$MODEL}", arguments = listOf(textArgument(ID), textArgument(MODEL))) {
            VoiceScreen(viewModel(), onExpire = onClose)
        }
        composable(
            "$CONVERSATION/{$ID}?$TITLE={$TITLE}&$MODEL={$MODEL}&$CONTINUABLE={$CONTINUABLE}",
            arguments = listOf(textArgument(ID), textArgument(TITLE), textArgument(MODEL), navArgument(CONTINUABLE) { type = NavType.BoolType; defaultValue = false }),
        ) { entry ->
            val arguments = entry.arguments
            val summary = ConversationSummary(arguments?.getString(ID).orEmpty(), arguments?.getString(TITLE).orEmpty(), arguments?.getString(MODEL)?.ifEmpty { null }, 0L, arguments?.getBoolean(CONTINUABLE) == true)
            ConversationScreen(viewModel(), summary.title, onTalk = if (summary.canContinue) ({ navigation.talk(summary) }) else null)
        }
        composable(SETTINGS) { SettingsScreen() }
    }
}

private fun NavHostController.talk(conversation: ConversationSummary?) {
    navigate("$VOICE?$ID=${Uri.encode(conversation?.id.orEmpty())}&$MODEL=${Uri.encode(conversation?.modelRef.orEmpty())}") {
        popUpTo("$VOICE?$ID={$ID}&$MODEL={$MODEL}") { inclusive = true }
    }
}

private fun textArgument(name: String) = navArgument(name) {
    type = NavType.StringType
    defaultValue = ""
}

private const val HOME = "home"
private const val VOICE = "voice"
private const val CONVERSATION = "conversation"
private const val SETTINGS = "settings"
private const val ID = VoiceViewModel.CONVERSATION_ARG
private const val MODEL = VoiceViewModel.MODEL_ARG
private const val TITLE = "title"
private const val CONTINUABLE = "continuable"
