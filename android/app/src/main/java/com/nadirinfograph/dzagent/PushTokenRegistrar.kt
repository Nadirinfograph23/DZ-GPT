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

    fun register(context: Context, fcmToken: String) {
        if (fcmToken.isBlank()) return
        val user = FirebaseAuth.getInstance().currentUser ?: return
        user.getIdToken(false)
            .addOnSuccessListener { result ->
                val idToken = result.token ?: return@addOnSuccessListener
                executor.execute {
                    var connection: HttpURLConnection? = null
                    try {
                        connection = (URL(ENDPOINT).openConnection() as HttpURLConnection).apply {
                            requestMethod = "POST"
                            connectTimeout = 15000
                            readTimeout = 15000
                            doOutput = true
                            setRequestProperty("Authorization", "Bearer $idToken")
                            setRequestProperty("Content-Type", "application/json; charset=utf-8")
                            setRequestProperty("Accept", "application/json")
                        }
                        val payload = JSONObject().put("token", fcmToken).put("platform", "android")
                        connection.outputStream.use { it.write(payload.toString().toByteArray(Charsets.UTF_8)) }
                        val status = connection.responseCode
                        if (status in 200..299) {
                            context.getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
                                .edit().putBoolean("push-token-registered", true).apply()
                        } else {
                            Log.w("DZAgentPush", "Token registration rejected (HTTP $status)")
                        }
                    } catch (error: Exception) {
                        Log.w("DZAgentPush", "Token registration unavailable", error)
                    } finally {
                        connection?.disconnect()
                    }
                }
            }
            .addOnFailureListener { error ->
                Log.w("DZAgentPush", "Could not obtain Firebase identity token", error)
            }
    }
}
