package com.nadirinfograph.dzagent

import android.app.PendingIntent
import android.content.Intent
import android.os.Build
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

/**
 * The single native playback owner for direct audio, radio streams and DZ Tube
 * background-audio URLs. MediaSessionService publishes the system media
 * notification while playback is active.
 */
@androidx.media3.common.util.UnstableApi
class DZMediaSessionService : MediaSessionService() {
    private var player: ExoPlayer? = null
    private var mediaSession: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val exo = ExoPlayer.Builder(this)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .setSeekBackIncrementMs(SEEK_INCREMENT_MS)
            .setSeekForwardIncrementMs(SEEK_INCREMENT_MS)
            .build()
        exo.setAudioAttributes(AudioAttributes.DEFAULT, true)
        player = exo
        mediaSession = MediaSession.Builder(this, exo)
            .setSessionActivity(
                PendingIntent.getActivity(
                    this, 0,
                    Intent(this, ComposeActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )
            )
            .build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = mediaSession

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_PLAY -> {
                val url = intent.getStringExtra(EXTRA_URL)
                if (url.isNullOrBlank() || !url.startsWith("https://", ignoreCase = true)) {
                    stopPlayback()
                    return START_NOT_STICKY
                }
                val title = intent.getStringExtra(EXTRA_TITLE).orEmpty().ifBlank { "DZ AGENT" }
                val source = intent.getStringExtra(EXTRA_SOURCE).orEmpty()
                val metadata = MediaMetadata.Builder()
                    .setTitle(title)
                    .setArtist(source.ifBlank { "DZ AGENT" })
                    .build()
                val item = MediaItem.Builder()
                    .setUri(url)
                    .setMediaMetadata(metadata)
                    .build()
                player?.apply {
                    stop()
                    clearMediaItems()
                    setMediaItem(item)
                    prepare()
                    play()
                }
                sendState(title, true)
            }
            ACTION_PAUSE -> {
                player?.pause()
                sendState(currentTitle(), false)
            }
            ACTION_RESUME -> {
                player?.play()
                sendState(currentTitle(), true)
            }
            ACTION_SEEK_BACK -> {
                player?.seekBack()
                sendState(currentTitle(), player?.isPlaying == true)
            }
            ACTION_SEEK_FORWARD -> {
                player?.seekForward()
                sendState(currentTitle(), player?.isPlaying == true)
            }
            ACTION_STOP -> stopPlayback()
        }
        return START_NOT_STICKY
    }

    private fun currentTitle(): String =
        player?.mediaMetadata?.title?.toString().orEmpty().ifBlank { "DZ AGENT" }

    private fun sendState(title: String, playing: Boolean) {
        sendBroadcast(
            Intent(ACTION_STATE).setPackage(packageName)
                .putExtra(EXTRA_TITLE, title)
                .putExtra(EXTRA_PLAYING, playing)
        )
    }

    private fun stopPlayback() {
        player?.stop()
        player?.clearMediaItems()
        sendState("", false)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
        stopSelf()
    }

    override fun onDestroy() {
        mediaSession?.release()
        mediaSession = null
        player?.release()
        player = null
        super.onDestroy()
    }

    companion object {
        private const val SEEK_INCREMENT_MS = 15_000L
        const val ACTION_PLAY = "com.nadirinfograph.dzagent.media.PLAY"
        const val ACTION_PAUSE = "com.nadirinfograph.dzagent.media.PAUSE"
        const val ACTION_RESUME = "com.nadirinfograph.dzagent.media.RESUME"
        const val ACTION_SEEK_BACK = "com.nadirinfograph.dzagent.media.SEEK_BACK"
        const val ACTION_SEEK_FORWARD = "com.nadirinfograph.dzagent.media.SEEK_FORWARD"
        const val ACTION_STOP = "com.nadirinfograph.dzagent.media.STOP"
        const val ACTION_STATE = "com.nadirinfograph.dzagent.media.STATE"
        const val EXTRA_URL = "media_url"
        const val EXTRA_TITLE = "media_title"
        const val EXTRA_SOURCE = "media_source"
        const val EXTRA_PLAYING = "media_playing"
    }
}
