package com.bharattycoon.chaitoipo

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import com.bharattycoon.chaitoipo.audio.SoundController
import com.bharattycoon.chaitoipo.game.TycoonEngine
import com.bharattycoon.chaitoipo.ui.BharatGameOverlays
import com.bharattycoon.chaitoipo.ui.BharatScene3DView

class MainActivity : ComponentActivity() {
    private lateinit var soundController: SoundController
    private lateinit var tycoonEngine: TycoonEngine

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        soundController = SoundController(applicationContext)
        tycoonEngine = TycoonEngine(applicationContext, soundController)

        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Color(0xFFFF6B00),
                    secondary = Color(0xFFFFB703),
                    background = Color(0xFF1A0F0A)
                )
            ) {
                Box(modifier = Modifier.fillMaxSize()) {
                    BharatScene3DView(
                        engineController = tycoonEngine,
                        modifier = Modifier.fillMaxSize()
                    )
                    BharatGameOverlays(engine = tycoonEngine)
                }
            }
        }
    }

    override fun onPause() {
        super.onPause()
        tycoonEngine.persistSave()
    }

    override fun onDestroy() {
        super.onDestroy()
        soundController.release()
    }
}
