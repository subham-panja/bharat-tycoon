package com.bharattycoon.chaitoipo.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.SoundPool

class SoundController(private val context: Context) {
    private var bgmPlayer: MediaPlayer? = null
    private var currentBgmAsset: String? = null
    private val sfxCache = mutableMapOf<String, Int>()
    private val soundPool: SoundPool

    var bgmEnabled: Boolean = true
        set(value) {
            field = value
            if (!value) {
                bgmPlayer?.pause()
            } else {
                bgmPlayer?.start()
            }
        }

    var sfxEnabled: Boolean = true

    init {
        val attrs = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_GAME)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        soundPool = SoundPool.Builder()
            .setMaxStreams(10)
            .setAudioAttributes(attrs)
            .build()

        preloadCommonSfx()
    }

    private fun preloadCommonSfx() {
        val essential = listOf(
            "audio/sfx/sfx_ui_tap.ogg",
            "audio/sfx/sfx_ui_error.ogg",
            "audio/sfx/sfx_chai_pour.ogg",
            "audio/sfx/sfx_customer_happy.ogg",
            "audio/sfx/sfx_customer_angry.ogg",
            "audio/sfx/sfx_cash_pickup.ogg",
            "audio/sfx/sfx_cash_stack_big.ogg",
            "audio/sfx/sfx_pad_drain_tick.ogg",
            "audio/sfx/sfx_pad_unlock_pop.ogg",
            "audio/sfx/sfx_hire_staff.ogg",
            "audio/sfx/sfx_vip_horn.ogg",
            "audio/sfx/sfx_festival_diwali.ogg",
            "audio/sfx/sfx_investor_van.ogg",
            "audio/sfx/sfx_deal_success.ogg",
            "audio/sfx/sfx_deal_miss.ogg",
            "audio/sfx/sfx_ipo_bell_ring.ogg",
            "audio/sfx/sfx_zone_unlock_fanfare.ogg"
        )
        essential.forEach { path -> loadSfx(path) }
    }

    private fun loadSfx(assetPath: String): Int? {
        sfxCache[assetPath]?.let { return it }
        return try {
            context.assets.openFd(assetPath).use { fd ->
                val id = soundPool.load(fd, 1)
                sfxCache[assetPath] = id
                id
            }
        } catch (_: Exception) {
            null
        }
    }

    fun playBgm(assetPath: String) {
        if (currentBgmAsset == assetPath && bgmPlayer != null) {
            if (bgmEnabled && bgmPlayer?.isPlaying == false) {
                bgmPlayer?.start()
            }
            return
        }
        stopBgm()
        currentBgmAsset = assetPath
        try {
            val fd = context.assets.openFd(assetPath)
            val player = MediaPlayer().apply {
                setDataSource(fd.fileDescriptor, fd.startOffset, fd.length)
                fd.close()
                isLooping = true
                setVolume(0.45f, 0.45f)
                prepare()
                if (bgmEnabled) start()
            }
            bgmPlayer = player
        } catch (_: Exception) {
            bgmPlayer = null
        }
    }

    fun stopBgm() {
        bgmPlayer?.run {
            try {
                if (isPlaying) stop()
            } catch (_: Exception) {
            }
            release()
        }
        bgmPlayer = null
        currentBgmAsset = null
    }

    fun playSfx(assetPath: String, volume: Float = 0.9f) {
        if (!sfxEnabled) return
        val id = loadSfx(assetPath) ?: return
        soundPool.play(id, volume, volume, 1, 0, 1.0f)
    }

    fun release() {
        stopBgm()
        soundPool.release()
    }
}
