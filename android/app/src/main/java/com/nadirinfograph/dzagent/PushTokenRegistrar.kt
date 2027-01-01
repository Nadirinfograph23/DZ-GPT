package com.nadirinfograph.dzagent

import android.content.Context
import android.util.Log
import com.google.firebase.auth.FirebaseAuth
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

object PushTokenRegistrar {
    private val executor = Executors.newSingleThreadExecutor()
    private const val ENDPOINT = "https://dzagent.app/api/dz-agent/push/register"
    private const val TAG = "DZAgentPush"
    private const val MAX_ATTEMPTS = 3

    fun register(context: Context, fcmToken: String) {
        if (fcmToken.isBlank()) return
        val appContext = context.applicationContext
        val user = FirebaseAuth.getInstance().currentUser ?: return
        user.getIdToken(false)
            .addOnSuccessListener { result ->
                val idToken = result.token ?: return@addOnSuccessListener
                executor.execute {
                    for (attempt in 1..MAX_ATTEMPTS) {
                        var connection: HttpURLConnection? = null
                        try {
                            connection = (URL(ENDPOINT).openConnection() as HttpURLConnection).apply {
                                requestMethod = "POST"
                                connectTimeout = 12000
                                readTimeout = 12000
                                doOutput = true
                                setRequestProperty("Authorization", "Bearer $idToken")
                                setRequestProperty("Content-Type", "application/json; charset=utf-8")
                                setRequestProperty("Accept", "application/json")
                            }
                            val payload = JSONObject().put("token", fcmToken).put("platform", "android")
                            connection.outputStream.use { it.write(payload.toString().toByteArray(Charsets.UTF_8)) }
                            val status = connection.responseCode
                            if (status in 200..299) {
                                appContext.getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
                                    .edit()
                                    .putBoolean("push-token-registered", true)
                                    .putString("push-registered-token", fcmToken)
                                    .apply()
                                Log.i(TAG, "FCM token registered")
                                return@execute
                            }
                            Log.w(TAG, "Token registration rejected (HTTP $status)")
                            if (status in 400..499 && status != 429) return@execute
                        } catch (error: Exception) {
                            Log.w(TAG, "Token registration attempt $attempt failed", error)
                        } finally {
                            connection?.disconnect()
                        }
                        if (attempt < MAX_ATTEMPTS) {
                            try {
                                Thread.sleep(1000L shl (attempt - 1))
                            } catch (_: InterruptedException) {
                                Thread.currentThread().interrupt()
                                return@execute
                            }
                        }
                    }
                    Log.w(TAG, "FCM registration deferred after $MAX_ATTEMPTS attempts")
                }
            }
            .addOnFailureListener { error ->
                Log.w(TAG, "Could not obtain Firebase identity token", error)
            }
    }
}
