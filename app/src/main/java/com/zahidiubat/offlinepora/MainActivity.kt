package com.zahidiubat.offlinepora

import android.app.Application
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.zahidiubat.offlinepora.core.BookInfo
import com.zahidiubat.offlinepora.ui.BookScreen
import com.zahidiubat.offlinepora.ui.DownloadsScreen
import com.zahidiubat.offlinepora.ui.PoraColors
import com.zahidiubat.offlinepora.ui.PoraTheme
import com.zahidiubat.offlinepora.ui.ReaderScreen
import com.zahidiubat.offlinepora.ui.SearchScreen
import com.zahidiubat.offlinepora.ui.SettingsScreen
import com.zahidiubat.offlinepora.ui.ShelfScreen

class OfflinePoraApp : Application() {
    lateinit var controller: AppController
        private set

    override fun onCreate() {
        super.onCreate()
        controller = AppController(this)
    }
}

/** Simple back-stack route. */
sealed interface Route {
    data object Shelf : Route
    data class Book(val bookIndex: Int) : Route
    data class Reader(val key: String, val part: String) : Route
    data object Search : Route
    data object Downloads : Route
    data object Settings : Route
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val controller = (application as OfflinePoraApp).controller
        setContent {
            PoraTheme {
                Surface(modifier = Modifier.fillMaxSize(), color = PoraColors.Cream) {
                    PoraNav(controller)
                }
            }
        }
    }
}

@Composable
private fun PoraNav(controller: AppController) {
    val stack = remember { mutableStateListOf<Route>(Route.Shelf) }
    val current = stack.last()

    fun push(r: Route) {
        if (stack.last() != r) stack.add(r)
    }

    fun pop(): Boolean {
        if (stack.size > 1) {
            stack.removeAt(stack.lastIndex)
            return true
        }
        return false
    }

    // system back pops the stack; on the shelf it exits normally
    BackHandler(enabled = stack.size > 1) { pop() }

    AnimatedContent(
        targetState = current,
        transitionSpec = {
            val forward = depth(targetState) >= depth(initialState)
            if (forward) {
                (slideInHorizontally(tween(280)) { it / 3 } + fadeIn(tween(220))) togetherWith
                    (slideOutHorizontally(tween(240)) { -it / 5 } + fadeOut(tween(180)))
            } else {
                (slideInHorizontally(tween(260)) { -it / 4 } + fadeIn(tween(220))) togetherWith
                    (slideOutHorizontally(tween(240)) { it / 3 } + fadeOut(tween(180)))
            }
        },
        label = "nav",
        modifier = Modifier.fillMaxSize(),
    ) { route ->
        when (route) {
            is Route.Shelf -> ShelfScreen(
                controller = controller,
                onOpenBook = { b: BookInfo -> push(Route.Book(b.index)) },
                onOpenSearch = { push(Route.Search) },
                onOpenDownloads = { push(Route.Downloads) },
                onOpenSettings = { push(Route.Settings) },
            )
            is Route.Book -> {
                val book = controller.catalog?.bookByIndex?.get(route.bookIndex)
                if (book == null) {
                    LaunchedEffect(Unit) { pop() }
                } else {
                    BookScreen(
                        controller = controller,
                        book = book,
                        onBack = { pop() },
                        onOpenChapter = { ch, part ->
                            if (ch.key.isNotEmpty()) push(Route.Reader(ch.key, part))
                        },
                    )
                }
            }
            is Route.Reader -> {
                val ch = controller.catalog?.chapterByKey?.get(route.key)
                if (ch == null) {
                    LaunchedEffect(Unit) { pop() }
                } else {
                    ReaderScreen(
                        controller = controller,
                        chapter = ch,
                        startPart = route.part,
                        onBack = { pop() },
                    )
                }
            }
            is Route.Search -> SearchScreen(
                controller = controller,
                onBack = { pop() },
                onOpen = { key, part ->
                    if (key.isNotEmpty()) {
                        // search results open the reader directly on that part
                        val ch = controller.catalog?.chapterByKey?.get(key)
                        if (ch != null) push(Route.Reader(key, part))
                    }
                },
            )
            is Route.Downloads -> DownloadsScreen(
                controller = controller,
                onBack = { pop() },
                onOpen = { key, part -> if (key.isNotEmpty()) push(Route.Reader(key, part)) },
            )
            is Route.Settings -> SettingsScreen(controller = controller, onBack = { pop() })
        }
    }
}

private fun depth(r: Route): Int = when (r) {
    is Route.Shelf -> 0
    is Route.Book -> 1
    is Route.Reader -> 2
    is Route.Search -> 2
    is Route.Downloads -> 2
    is Route.Settings -> 2
}
