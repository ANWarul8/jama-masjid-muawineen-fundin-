// Pure Node.js generator for a complete, ready-to-build Native Android APK (Kotlin + WebView + FCM + Lockscreen IncomingCall)
// Uses standard PKZip STORE format with CRC32 (zero external npm dependencies).

interface ZipEntryInput {
  name: string;
  content: string | Buffer;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoreZip(entries: ZipEntryInput[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/^\/+/, ''), 'utf-8');
    const dataBuf = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf-8');
    const crc = crc32(dataBuf);

    // Local File Header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(0, 8); // compression method: 0 = STORE
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra len

    localParts.push(localHeader, nameBuf, dataBuf);

    // Central Directory Header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(0, 10); // STORE
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // relative offset of local header

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // EOCD signature
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // disk where CD starts
  eocd.writeUInt16LE(entries.length, 8); // entries on disk
  eocd.writeUInt16LE(entries.length, 10); // total entries
  eocd.writeUInt32LE(centralSize, 12); // size of central dir
  eocd.writeUInt32LE(offset, 16); // offset of central dir
  eocd.writeUInt16LE(0, 20); // comment len

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function sanitizeBaseUrl(rawUrl: string): string {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[a-zA-Z0-9._:-]+$/.test(trimmed)) {
    return trimmed;
  }
  return 'https://masjid-app.example.com';
}

export function buildAndroidApkProjectZip(appBaseUrl: string): Buffer {
  const safeBaseUrl = sanitizeBaseUrl(appBaseUrl);

  const files: ZipEntryInput[] = [
    {
      name: 'README.txt',
      content: `====================================================================
JAMA MASJID DAHARPUR - NATIVE ANDROID APK COMPANION PROJECT (KOTLIN)
====================================================================

Yeh ready-to-build Android Studio project aapki web app (${safeBaseUrl})
ko ek Native Android APK me convert karta hai, jisse:
  1. GROUP VIDEO CALLS (WhatsApp ki tarah):
     - App bilkul band (killed) hone par bhi,
     - Mobile ki screen OFF aur pocket me hone par bhi,
     direct full-screen lockscreen call screen aur Phone Ringtone loud bajti hai!
  2. REAL-TIME 5-MIN PRE-NAMAZ ALARMS (Urdu Fazilat & Hadith):
     - Exact Android AlarmManager + Boot Restore + FCM backup se
       app band hone par bhi har Namaz se 5 minute pehle notification
       aur pure Urdu Fazilat & Hadith voice automatically bajti hai!
  3. BACKGROUND AUDIO, DOWNLOADS & NATIVE PRINT/PDF:
     - Uninterrupted Taqreer / Namaz voice playback (mediaPlaybackRequiresUserGesture = false),
       direct APK/PDF downloads via Android DownloadManager, and native
       Android PrintManager dialog for Khutbat-e-Shaheed, Taqreer & Ledgers!

APK BANANE KE 5 ASAAN QADAM:
1. Is ZIP ko extract karein aur folder ko Android Studio (Giraffe / Jellyfish / Koala ya naya) me open karein.
2. Apne Firebase Console (Project: caramel-era-dlxdt ya apna project) me Android App add karein:
   - Package Name: com.daharpur.masjid
   - Download karke 'google-services.json' file ko 'app/google-services.json' me paste karein.
3. Server side par FCM Push bhejne ke liye Firebase Project Settings -> Service Accounts ->
   Generate New Private Key se JSON download karein aur server environment variable
   'FCM_SERVICE_ACCOUNT_JSON' me set karein.
4. Android Studio me: Build -> Build Bundle(s) / APK(s) -> Build APK(s) click karein
   (ya terminal me './gradlew assembleDebug' chalayein).
5. Tayyar 'app-debug.apk' ko mobile me install karein. Pehli baar open karne par
   Notifications, Exact Alarms aur Battery Unrestricted allow karein — bas!
`,
    },
    {
      name: 'settings.gradle.kts',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "MasjidCallApp"
include(":app")
`,
    },
    {
      name: 'gradle.properties',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      name: 'build.gradle.kts',
      content: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
    id("com.google.gms.google-services") version "4.4.2" apply false
}
`,
    },
    {
      name: 'app/build.gradle.kts',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.gms.google-services")
}

android {
    namespace = "com.daharpur.masjid"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.daharpur.masjid"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
        buildConfigField("String", "APP_BASE_URL", "\\"${safeBaseUrl}\\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.webkit:webkit:1.11.0")
    implementation(platform("com.google.firebase:firebase-bom:33.5.1"))
    implementation("com.google.firebase:firebase-messaging-ktx")
}
`,
    },
    {
      name: 'app/proguard-rules.pro',
      content: `# Keep Masjid WebView JS interface and Firebase Messaging classes
-keepclassmembers class com.daharpur.masjid.MainActivity$MasjidAndroidBridge { *; }
`,
    },
    {
      name: 'app/src/main/AndroidManifest.xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.USE_FULL_SCREEN_INTENT" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_PHONE_CALL" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />

    <application
        android:allowBackup="true"
        android:icon="@android:drawable/ic_menu_call"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.MasjidCall"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".IncomingCallActivity"
            android:exported="false"
            android:launchMode="singleInstance"
            android:excludeFromRecents="true"
            android:showWhenLocked="true"
            android:turnScreenOn="true"
            android:screenOrientation="portrait"
            android:theme="@style/Theme.MasjidCall.FullScreen" />

        <service
            android:name=".IncomingCallService"
            android:exported="false"
            android:foregroundServiceType="phoneCall" />

        <service
            android:name=".NamazAlarmService"
            android:exported="false"
            android:foregroundServiceType="mediaPlayback" />

        <receiver
            android:name=".NamazAlarmReceiver"
            android:exported="true">
            <intent-filter>
                <action android:name="com.daharpur.masjid.ACTION_NAMAZ_ALARM" />
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>

        <service
            android:name=".MasjidMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
    </application>
</manifest>
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/TokenUploader.kt',
      content: `package com.daharpur.masjid

import android.os.Build
import org.json.JSONObject
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

object TokenUploader {
    fun upload(token: String) {
        if (token.length < 20) return
        thread {
            try {
                val url = URL("\${BuildConfig.APP_BASE_URL}/api/native/register-token")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    connectTimeout = 8000
                    readTimeout = 8000
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json")
                }
                val body = JSONObject().apply {
                    put("fcmToken", token)
                    put("deviceLabel", "\${Build.MANUFACTURER} \${Build.MODEL}".take(80))
                }.toString()
                OutputStreamWriter(conn.outputStream).use { it.write(body) }
                conn.responseCode
                conn.disconnect()
            } catch (_: Exception) {
                // Retry automatically on next launch or token refresh
            }
        }
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/MainActivity.kt',
      content: `package com.daharpur.masjid

import android.Manifest
import android.annotation.SuppressLint
import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.Settings
import org.json.JSONObject
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.URLUtil
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.google.firebase.messaging.FirebaseMessaging

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var latestFcmToken: String? = null
    private var pendingWebPermissionRequest: PermissionRequest? = null
    private val downloadHandler = Handler(Looper.getMainLooper())
    private val trackedVideoDownloads = mutableSetOf<Long>()
    private var videoDownloadReceiverRegistered = false
    private var videoProgressPollScheduled = false

    private val videoDownloadReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != DownloadManager.ACTION_DOWNLOAD_COMPLETE) return
            val id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L)
            if (id <= 0L || !trackedVideoDownloads.contains(id)) return
            trackedVideoDownloads.remove(id)
            emitVideoDownloadStatus(id, isFinal = true)
        }
    }

    private val videoProgressPoller = object : Runnable {
        override fun run() {
            videoProgressPollScheduled = false
            val snapshot = trackedVideoDownloads.toList()
            for (id in snapshot) {
                emitVideoDownloadStatus(id, isFinal = false)
            }
            if (trackedVideoDownloads.isNotEmpty()) {
                videoProgressPollScheduled = true
                downloadHandler.postDelayed(this, 850L)
            }
        }
    }

    private fun scheduleVideoProgressPoll() {
        if (!videoProgressPollScheduled && trackedVideoDownloads.isNotEmpty()) {
            videoProgressPollScheduled = true
            downloadHandler.postDelayed(videoProgressPoller, 500L)
        }
    }

    private fun emitVideoDownloadStatus(downloadId: Long, isFinal: Boolean) {
        try {
            val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val query = DownloadManager.Query().setFilterById(downloadId)
            dm.query(query)?.use { cursor ->
                if (!cursor.moveToFirst()) return
                val statusIdx = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                val soFarIdx = cursor.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)
                val totalIdx = cursor.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)
                val reasonIdx = cursor.getColumnIndex(DownloadManager.COLUMN_REASON)

                val status = if (statusIdx >= 0) cursor.getInt(statusIdx) else DownloadManager.STATUS_PENDING
                val soFar = if (soFarIdx >= 0) cursor.getLong(soFarIdx) else 0L
                val total = if (totalIdx >= 0) cursor.getLong(totalIdx) else -1L
                val reason = if (reasonIdx >= 0) cursor.getInt(reasonIdx) else 0

                val stateStr = when (status) {
                    DownloadManager.STATUS_SUCCESSFUL -> "complete"
                    DownloadManager.STATUS_FAILED -> "error"
                    DownloadManager.STATUS_PAUSED -> "paused"
                    DownloadManager.STATUS_RUNNING -> "downloading"
                    else -> "pending"
                }

                if (status == DownloadManager.STATUS_SUCCESSFUL || status == DownloadManager.STATUS_FAILED) {
                    trackedVideoDownloads.remove(downloadId)
                }

                val payload = JSONObject().apply {
                    put("downloadId", downloadId.toString())
                    put("status", stateStr)
                    put("downloadedBytes", if (soFar > 0L) soFar else 0L)
                    put("totalBytes", if (total > 0L) total else 0L)
                    put("reason", reason)
                    put("isFinal", isFinal || stateStr == "complete" || stateStr == "error")
                }.toString()

                val escaped = payload.replace("\\\\", "\\\\\\\\").replace("'", "\\\\'")
                runOnUiThread {
                    if (this@MainActivity::webView.isInitialized) {
                        webView.evaluateJavascript(
                            "window.__MASJID_VIDEO_DOWNLOAD_EVENT__ && window.__MASJID_VIDEO_DOWNLOAD_EVENT__('\$escaped');",
                            null
                        )
                    }
                }
            }
        } catch (_: Exception) {
        }
    }

    private val permLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {
        val pending = pendingWebPermissionRequest ?: return@registerForActivityResult
        pendingWebPermissionRequest = null
        grantPermittedWebResources(pending)
    }

    private fun grantPermittedWebResources(request: PermissionRequest) {
        val allowed = mutableListOf<String>()
        for (res in request.resources) {
            when (res) {
                PermissionRequest.RESOURCE_VIDEO_CAPTURE -> {
                    if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        allowed.add(res)
                    }
                }
                PermissionRequest.RESOURCE_AUDIO_CAPTURE -> {
                    if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        allowed.add(res)
                    }
                }
                else -> allowed.add(res)
            }
        }
        runOnUiThread {
            try {
                if (allowed.isNotEmpty()) {
                    request.grant(allowed.toTypedArray())
                } else {
                    request.deny()
                }
            } catch (_: Exception) {
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)

        requestCallAndMediaPermissions()
        promptBatteryOptimizationBypassOnce()
        registerFcmDeviceToken()
        if (!videoDownloadReceiverRegistered) {
            val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                registerReceiver(videoDownloadReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
            } else {
                registerReceiver(videoDownloadReceiver, filter)
            }
            videoDownloadReceiverRegistered = true
        }

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowContentAccess = true
            allowFileAccess = true
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            cacheMode = WebSettings.LOAD_DEFAULT
            userAgentString = "\$userAgentString MasjidAndroidAPK/1.0"
        }

        // Handle direct APK / PDF / media downloads using native Android DownloadManager
        webView.setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            try {
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    val fileName = URLUtil.guessFileName(url, contentDisposition, mimeType)
                    val request = DownloadManager.Request(Uri.parse(url)).apply {
                        if (!mimeType.isNullOrBlank()) setMimeType(mimeType)
                        val cookies = CookieManager.getInstance().getCookie(url)
                        if (!cookies.isNullOrBlank()) addRequestHeader("cookie", cookies)
                        addRequestHeader("User-Agent", userAgent)
                        setTitle(fileName)
                        setDescription("Downloading \$fileName")
                        setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                        setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName)
                        allowScanningByMediaScanner()
                    }
                    val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                    dm.enqueue(request)
                    Toast.makeText(this, "Downloading \$fileName...", Toast.LENGTH_SHORT).show()
                } else {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                }
            } catch (_: Exception) {
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                } catch (_: Exception) {
                }
            }
        }

        webView.addJavascriptInterface(MasjidAndroidBridge(), "MasjidAndroidBridge")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest?) {
                if (request == null) return
                runOnUiThread {
                    val needed = mutableListOf<String>()
                    if (request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE) &&
                        ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED
                    ) {
                        needed.add(Manifest.permission.CAMERA)
                    }
                    if (request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE) &&
                        ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED
                    ) {
                        needed.add(Manifest.permission.RECORD_AUDIO)
                    }

                    if (needed.isEmpty()) {
                        grantPermittedWebResources(request)
                    } else {
                        pendingWebPermissionRequest?.let { prev ->
                            try { prev.deny() } catch (_: Exception) {}
                        }
                        pendingWebPermissionRequest = request
                        permLauncher.launch(needed.toTypedArray())
                    }
                }
            }

            override fun onPermissionRequestCanceled(request: PermissionRequest?) {
                if (pendingWebPermissionRequest == request) {
                    pendingWebPermissionRequest = null
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val target = request?.url ?: return false
                val host = target.host ?: ""
                if (host.isNotEmpty() && BuildConfig.APP_BASE_URL.contains(host)) {
                    return false
                }
                startActivity(Intent(Intent.ACTION_VIEW, target))
                return true
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                val tok = latestFcmToken ?: return
                val escaped = tok.replace("\\\\", "\\\\\\\\").replace("'", "\\\\'")
                view?.evaluateJavascript(
                    "window.__MASJID_REGISTER_FCM_TOKEN__ && window.__MASJID_REGISTER_FCM_TOKEN__('\$escaped', '\${Build.MODEL.replace("'", "")}');",
                    null
                )
            }
        }

        loadUrlFromIntent(intent)
    }

    inner class MasjidAndroidBridge {
        @android.webkit.JavascriptInterface
        fun syncNamazAlarms(payloadJson: String) {
            NamazAlarmScheduler.saveAndScheduleFromJson(applicationContext, payloadJson)
        }

        @android.webkit.JavascriptInterface
        fun isNativeApk(): Boolean = true

        @android.webkit.JavascriptInterface
        fun printPage(jobName: String?) {
            runOnUiThread {
                try {
                    val pm = getSystemService(Context.PRINT_SERVICE) as? PrintManager ?: return@runOnUiThread
                    val safeName = (jobName ?: "").trim().ifBlank { getString(R.string.app_name) }
                    val adapter = webView.createPrintDocumentAdapter(safeName)
                    pm.print(safeName, adapter, PrintAttributes.Builder().build())
                } catch (_: Exception) {
                    Toast.makeText(this@MainActivity, "Print dialog unavailable", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @android.webkit.JavascriptInterface
        fun downloadVideo(url: String?, fileName: String?, mimeType: String?, title: String?): String {
            return try {
                val safeUrl = (url ?: "").trim()
                if (!safeUrl.startsWith("https://") && !safeUrl.startsWith("http://")) {
                    return JSONObject().put("ok", false).put("error", "INVALID_URL").toString()
                }
                val rawName = (fileName ?: "poetry-video.mp4")
                    .replace("\\\\", "/")
                    .substringAfterLast("/")
                    .replace(Regex("[^a-zA-Z0-9._-]"), "-")
                    .trim('-', '.')
                    .take(96)
                val safeFileName = when {
                    rawName.isBlank() -> "poetry-video.mp4"
                    rawName.lowercase().endsWith(".mp4") -> rawName
                    else -> "\$rawName.mp4"
                }
                val safeMime = (mimeType ?: "video/mp4").trim().ifBlank { "video/mp4" }
                val safeTitle = (title ?: safeFileName).trim().ifBlank { safeFileName }.take(80)

                val request = DownloadManager.Request(Uri.parse(safeUrl)).apply {
                    setMimeType(safeMime)
                    val cookies = CookieManager.getInstance().getCookie(safeUrl)
                    if (!cookies.isNullOrBlank()) addRequestHeader("cookie", cookies)
                    setTitle(safeTitle)
                    setDescription("Downloading 9:16 video...")
                    setAllowedOverMetered(true)
                    setAllowedOverRoaming(true)
                    setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, safeFileName)
                    allowScanningByMediaScanner()
                }

                val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                val downloadId = dm.enqueue(request)
                trackedVideoDownloads.add(downloadId)
                scheduleVideoProgressPoll()
                runOnUiThread {
                    Toast.makeText(this@MainActivity, "Downloading \$safeFileName...", Toast.LENGTH_SHORT).show()
                }
                JSONObject()
                    .put("ok", true)
                    .put("downloadId", downloadId.toString())
                    .put("fileName", safeFileName)
                    .toString()
            } catch (e: Exception) {
                JSONObject()
                    .put("ok", false)
                    .put("error", e.message ?: "DOWNLOAD_MANAGER_FAILED")
                    .toString()
            }
        }

        @android.webkit.JavascriptInterface
        fun cancelVideoDownload(downloadIdStr: String?): Boolean {
            return try {
                val id = downloadIdStr?.toLongOrNull() ?: return false
                trackedVideoDownloads.remove(id)
                val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
                dm.remove(id) > 0
            } catch (_: Exception) {
                false
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        loadUrlFromIntent(intent)
    }

    private fun loadUrlFromIntent(intent: Intent?) {
        val joinMeeting = intent?.getBooleanExtra("joinMeeting", false) == true
        val playNamazAlert = intent?.getStringExtra("playNamazAlert") ?: ""
        val dayIndex = intent?.getIntExtra("dayIndex", 0) ?: 0
        val targetUrl = when {
            joinMeeting -> "\${BuildConfig.APP_BASE_URL}/?joinMeeting=1"
            playNamazAlert.isNotBlank() -> "\${BuildConfig.APP_BASE_URL}/?playNamazAlert=\$playNamazAlert&day=\$dayIndex"
            else -> BuildConfig.APP_BASE_URL
        }
        webView.loadUrl(targetUrl)
    }

    private fun registerFcmDeviceToken() {
        FirebaseMessaging.getInstance().token.addOnSuccessListener { token ->
            if (!token.isNullOrBlank()) {
                latestFcmToken = token
                TokenUploader.upload(token)
            }
        }
    }

    private fun requestCallAndMediaPermissions() {
        val needed = mutableListOf(
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            needed.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        val missing = needed.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            permLauncher.launch(missing.toTypedArray())
        }
    }

    private fun promptBatteryOptimizationBypassOnce() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) return
        val prefs = getSharedPreferences("masjid_apk_prefs", MODE_PRIVATE)
        if (prefs.getBoolean("battery_asked", false)) return
        val pm = getSystemService(PowerManager::class.java) ?: return
        if (!pm.isIgnoringBatteryOptimizations(packageName)) {
            prefs.edit().putBoolean("battery_asked", true).apply()
            try {
                val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:\$packageName")
                }
                startActivity(intent)
            } catch (_: Exception) {
            }
        }
    }

    override fun onDestroy() {
        downloadHandler.removeCallbacks(videoProgressPoller)
        if (videoDownloadReceiverRegistered) {
            try {
                unregisterReceiver(videoDownloadReceiver)
            } catch (_: Exception) {
            }
            videoDownloadReceiverRegistered = false
        }
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (this::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/NamazAlarmScheduler.kt',
      content: `package com.daharpur.masjid

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray
import org.json.JSONObject

object NamazAlarmScheduler {
    private const val PREFS_NAME = "masjid_namaz_alarms_v1"
    private const val KEY_JSON = "schedule_json"
    private const val KEY_LAST_REQUEST_CODES = "request_codes"
    const val ACTION_NAMAZ_ALARM = "com.daharpur.masjid.ACTION_NAMAZ_ALARM"

    fun saveAndScheduleFromJson(context: Context, payloadJson: String) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putString(KEY_JSON, payloadJson).apply()
        scheduleAllFromStoredJson(context, payloadJson)
    }

    fun rescheduleSavedAlarms(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_JSON, null) ?: return
        scheduleAllFromStoredJson(context, raw)
    }

    private fun scheduleAllFromStoredJson(context: Context, payloadJson: String) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

        // Cancel previously registered alarms cleanly
        val prevCodesRaw = prefs.getString(KEY_LAST_REQUEST_CODES, "") ?: ""
        for (codeStr in prevCodesRaw.split(",")) {
            val code = codeStr.toIntOrNull() ?: continue
            val cancelIntent = Intent(context, NamazAlarmReceiver::class.java).apply {
                action = ACTION_NAMAZ_ALARM
            }
            val pi = PendingIntent.getBroadcast(
                context,
                code,
                cancelIntent,
                PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
            )
            if (pi != null) {
                alarmManager.cancel(pi)
                pi.cancel()
            }
        }

        val root = try {
            JSONObject(payloadJson)
        } catch (_: Exception) {
            return
        }

        val enabled = root.optBoolean("enabled", true)
        if (!enabled) {
            prefs.edit().putString(KEY_LAST_REQUEST_CODES, "").apply()
            return
        }

        val items = root.optJSONArray("items") ?: JSONArray()
        val now = System.currentTimeMillis()
        val activeCodes = mutableListOf<Int>()

        for (i in 0 until items.length()) {
            val item = items.optJSONObject(i) ?: continue
            val triggerAtMs = item.optLong("triggerAtMs", 0L)
            if (triggerAtMs <= now + 3_000L) continue

            val prayerKey = item.optString("prayerKey", "fajr")
            val dateKey = item.optString("dateKey", "")
            val dayIndex = item.optInt("dayIndex", 0)
            val title = item.optString("title", "Namaz Reminder (5 min left)")
            val body = item.optString("body", "5 minutes remaining for Namaz — Urdu Fazilat & Hadith")
            val voiceUrl = item.optString(
                "voiceUrl",
                "/api/namaz-voice?prayerKey=\$prayerKey&language=ur&day=\$dayIndex&v=3"
            )

            val requestCode = (("\${dateKey}_\${prayerKey}").hashCode() and 0x7fffffff) % 900000 + 10000
            activeCodes.add(requestCode)

            val intent = Intent(context, NamazAlarmReceiver::class.java).apply {
                action = ACTION_NAMAZ_ALARM
                putExtra("prayerKey", prayerKey)
                putExtra("dateKey", dateKey)
                putExtra("dayIndex", dayIndex)
                putExtra("title", title)
                putExtra("body", body)
                putExtra("voiceUrl", voiceUrl)
            }
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                requestCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent)
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent)
                } else {
                    alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAtMs, pendingIntent)
                }
            } catch (_: Exception) {
                // Non-fatal fallback
            }
        }

        prefs.edit().putString(KEY_LAST_REQUEST_CODES, activeCodes.joinToString(",")).apply()
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/NamazAlarmReceiver.kt',
      content: `package com.daharpur.masjid

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.PowerManager
import androidx.core.content.ContextCompat

class NamazAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED -> {
                NamazAlarmScheduler.rescheduleSavedAlarms(context)
            }
            NamazAlarmScheduler.ACTION_NAMAZ_ALARM -> {
                val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
                val wl = pm?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "masjid:NamazAlarmWake")
                wl?.acquire(20_000L)

                val serviceIntent = Intent(context, NamazAlarmService::class.java).apply {
                    action = NamazAlarmService.ACTION_PLAY_NAMAZ_URDU
                    putExtra("prayerKey", intent.getStringExtra("prayerKey") ?: "fajr")
                    putExtra("dateKey", intent.getStringExtra("dateKey") ?: "")
                    putExtra("dayIndex", intent.getIntExtra("dayIndex", 0))
                    putExtra("title", intent.getStringExtra("title") ?: "Namaz Reminder (5 min left)")
                    putExtra("body", intent.getStringExtra("body") ?: "Urdu Fazilat & Hadith")
                    putExtra("voiceUrl", intent.getStringExtra("voiceUrl") ?: "")
                }
                ContextCompat.startForegroundService(context, serviceIntent)
            }
        }
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/NamazAlarmService.kt',
      content: `package com.daharpur.masjid

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.speech.tts.TextToSpeech
import androidx.core.app.NotificationCompat
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import kotlin.concurrent.thread

class NamazAlarmService : Service() {

    companion object {
        const val CHANNEL_ID = "masjid_namaz_5min_v1"
        const val NOTIF_ID = 7865
        const val ACTION_PLAY_NAMAZ_URDU = "com.daharpur.masjid.ACTION_PLAY_NAMAZ_URDU"
        const val ACTION_STOP_NAMAZ_URDU = "com.daharpur.masjid.ACTION_STOP_NAMAZ_URDU"
    }

    private var player: MediaPlayer? = null
    private var tts: TextToSpeech? = null
    private val mainHandler = Handler(Looper.getMainLooper())
    private val safetyStopRunnable = Runnable { stopPlaybackAndSelf() }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP_NAMAZ_URDU) {
            stopPlaybackAndSelf()
            return START_NOT_STICKY
        }

        val prayerKey = intent?.getStringExtra("prayerKey") ?: "fajr"
        val dateKey = intent?.getStringExtra("dateKey") ?: ""
        val dayIndex = intent?.getIntExtra("dayIndex", 0) ?: 0
        val isTest = intent?.getBooleanExtra("isTest", false) == true
        val title = intent?.getStringExtra("title") ?: "Namaz Reminder (5 min left)"
        val body = intent?.getStringExtra("body") ?: "Urdu Fazilat & Hadith"
        val voiceUrlPath = intent?.getStringExtra("voiceUrl")
            ?: "/api/namaz-voice?prayerKey=\$prayerKey&language=ur&day=\$dayIndex&v=3"

        // Deduplicate between local AlarmManager and backup FCM push for the same prayer
        if (!isTest && dateKey.isNotBlank()) {
            val prefs = getSharedPreferences("masjid_namaz_sent_v1", MODE_PRIVATE)
            val dedupeKey = "\${dateKey}_\${prayerKey}"
            val prevTs = prefs.getLong(dedupeKey, 0L)
            if (prevTs > 0L && System.currentTimeMillis() - prevTs < 30 * 60 * 1000L) {
                stopSelf()
                return START_NOT_STICKY
            }
            prefs.edit().putLong(dedupeKey, System.currentTimeMillis()).apply()
        }

        createNamazChannel()
        startForeground(NOTIF_ID, buildNamazNotification(title, body, prayerKey, dayIndex))

        mainHandler.removeCallbacks(safetyStopRunnable)
        mainHandler.postDelayed(safetyStopRunnable, 90_000L)

        playUrduFazilatAudio(voiceUrlPath, title, body)
        return START_NOT_STICKY
    }

    private fun createNamazChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (nm.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "5-Min Pre-Namaz Urdu Fazilat Alarms",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Real-time 5-minute pre-Namaz Urdu Fazilat & Hadith alerts"
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 400, 150, 400, 150, 600)
            setSound(null, null) // Service plays pure Urdu Fazilat WAV directly on Alarm stream
        }
        nm.createNotificationChannel(channel)
    }

    private fun buildNamazNotification(
        title: String,
        body: String,
        prayerKey: String,
        dayIndex: Int
    ): Notification {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra("playNamazAlert", prayerKey)
            putExtra("dayIndex", dayIndex)
        }
        val openPending = PendingIntent.getActivity(
            this,
            201,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val stopPending = PendingIntent.getService(
            this,
            202,
            Intent(this, NamazAlarmService::class.java).apply { action = ACTION_STOP_NAMAZ_URDU },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openPending)
            .addAction(android.R.drawable.ic_media_pause, "Stop Audio", stopPending)
            .setAutoCancel(true)
            .build()
    }

    private fun playUrduFazilatAudio(voiceUrlPath: String, fallbackTitle: String, fallbackBody: String) {
        thread {
            try {
                val fullUrl = if (voiceUrlPath.startsWith("http")) {
                    voiceUrlPath
                } else {
                    "\${BuildConfig.APP_BASE_URL}\$voiceUrlPath"
                }
                val cacheFile = File(cacheDir, "namaz_urdu_\${fullUrl.hashCode()}.wav")
                if (!cacheFile.exists() || cacheFile.length() < 1000L) {
                    val conn = (URL(fullUrl).openConnection() as HttpURLConnection).apply {
                        connectTimeout = 8000
                        readTimeout = 15000
                    }
                    if (conn.responseCode in 200..299) {
                        conn.inputStream.use { input ->
                            FileOutputStream(cacheFile).use { output ->
                                input.copyTo(output)
                            }
                        }
                    }
                    conn.disconnect()
                }

                if (cacheFile.exists() && cacheFile.length() > 1000L) {
                    mainHandler.post {
                        try {
                            player?.release()
                            player = MediaPlayer().apply {
                                setAudioAttributes(
                                    AudioAttributes.Builder()
                                        .setUsage(AudioAttributes.USAGE_ALARM)
                                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                        .build()
                                )
                                setDataSource(cacheFile.absolutePath)
                                setOnCompletionListener { stopPlaybackAndSelf() }
                                setOnErrorListener { _, _, _ ->
                                    speakOfflineUrduFallback("\$fallbackTitle. \$fallbackBody")
                                    true
                                }
                                prepare()
                                start()
                            }
                        } catch (_: Exception) {
                            speakOfflineUrduFallback("\$fallbackTitle. \$fallbackBody")
                        }
                    }
                    return@thread
                }
            } catch (_: Exception) {
                // Offline fallback below
            }

            mainHandler.post {
                speakOfflineUrduFallback("\$fallbackTitle. \$fallbackBody")
            }
        }
    }

    private fun speakOfflineUrduFallback(text: String) {
        try {
            tts?.shutdown()
            tts = TextToSpeech(applicationContext) { status ->
                if (status == TextToSpeech.SUCCESS) {
                    tts?.language = Locale("ur", "PK")
                    tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "namaz_urdu_tts")
                    mainHandler.postDelayed(safetyStopRunnable, 22_000L)
                } else {
                    stopPlaybackAndSelf()
                }
            }
        } catch (_: Exception) {
            stopPlaybackAndSelf()
        }
    }

    private fun stopPlaybackAndSelf() {
        mainHandler.removeCallbacks(safetyStopRunnable)
        try {
            player?.stop()
            player?.release()
        } catch (_: Exception) {
        }
        player = null
        try {
            tts?.stop()
            tts?.shutdown()
        } catch (_: Exception) {
        }
        tts = null
        stopForeground(STOP_FOREGROUND_DETACH)
        stopSelf()
    }

    override fun onDestroy() {
        try { player?.release() } catch (_: Exception) {}
        try { tts?.shutdown() } catch (_: Exception) {}
        super.onDestroy()
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/MasjidMessagingService.kt',
      content: `package com.daharpur.masjid

import android.content.Context
import android.content.Intent
import android.os.PowerManager
import androidx.core.content.ContextCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class MasjidMessagingService : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        TokenUploader.upload(token)
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val data = message.data
        val type = data["type"] ?: return

        if (type == "meeting_started") {
            val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
            val wl = pm?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "masjid:IncomingCallWake")
            wl?.acquire(15_000L)

            val serviceIntent = Intent(this, IncomingCallService::class.java).apply {
                action = IncomingCallService.ACTION_START_RING
                putExtra("meetingId", data["meetingId"] ?: "")
                putExtra("title", data["title"] ?: "Masjid Video Meeting")
                putExtra("hostName", data["hostName"] ?: "Sadar / Khazanchi")
            }
            ContextCompat.startForegroundService(this, serviceIntent)
        } else if (type == "meeting_ended") {
            val stopIntent = Intent(this, IncomingCallService::class.java).apply {
                action = IncomingCallService.ACTION_DECLINE
            }
            startService(stopIntent)
        } else if (type == "namaz_alert") {
            val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
            val wl = pm?.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "masjid:NamazFcmWake")
            wl?.acquire(20_000L)

            val namazIntent = Intent(this, NamazAlarmService::class.java).apply {
                action = NamazAlarmService.ACTION_PLAY_NAMAZ_URDU
                putExtra("prayerKey", data["prayerKey"] ?: "fajr")
                putExtra("dateKey", data["dateKey"] ?: "")
                putExtra("dayIndex", data["dayIndex"]?.toIntOrNull() ?: 0)
                putExtra("isTest", data["isTest"] == "true")
                putExtra("title", data["title"] ?: "Namaz Reminder (5 min left)")
                putExtra("body", data["body"] ?: "Urdu Fazilat & Hadith")
                putExtra("voiceUrl", data["voiceUrl"] ?: "")
            }
            ContextCompat.startForegroundService(this, namazIntent)
        }
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/IncomingCallService.kt',
      content: `package com.daharpur.masjid

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat

class IncomingCallService : Service() {

    companion object {
        const val CHANNEL_ID = "masjid_incoming_call_v1"
        const val NOTIF_ID = 7861
        const val ACTION_START_RING = "com.daharpur.masjid.ACTION_START_RING"
        const val ACTION_ANSWER = "com.daharpur.masjid.ACTION_ANSWER"
        const val ACTION_DECLINE = "com.daharpur.masjid.ACTION_DECLINE"
    }

    private var player: MediaPlayer? = null
    private var vibrator: Vibrator? = null
    private val autoStopHandler = Handler(Looper.getMainLooper())
    private val autoStopRunnable = Runnable { stopRingingAndSelf() }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_DECLINE -> {
                stopRingingAndSelf()
                return START_NOT_STICKY
            }
            ACTION_ANSWER -> {
                stopRingingAndSelf()
                val mainIntent = Intent(this, MainActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    putExtra("joinMeeting", true)
                }
                startActivity(mainIntent)
                return START_NOT_STICKY
            }
            ACTION_START_RING, null -> {
                val title = intent?.getStringExtra("title") ?: "Masjid Video Meeting"
                val hostName = intent?.getStringExtra("hostName") ?: "Sadar / Khazanchi"
                val meetingId = intent?.getStringExtra("meetingId") ?: ""
                createCallChannel()
                startForeground(NOTIF_ID, buildCallNotification(title, hostName, meetingId))
                startLoudRingtoneAndVibration()
                autoStopHandler.removeCallbacks(autoStopRunnable)
                autoStopHandler.postDelayed(autoStopRunnable, 40_000L)
                return START_NOT_STICKY
            }
        }
        return START_NOT_STICKY
    }

    private fun createCallChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (nm.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Incoming Masjid Video Calls",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Full-screen lockscreen incoming call ringtone"
            lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 800, 300, 800, 300)
            setSound(null, null) // Service manages loudspeaker Ringtone playback directly
        }
        nm.createNotificationChannel(channel)
    }

    private fun buildCallNotification(title: String, hostName: String, meetingId: String): Notification {
        val fullScreenIntent = Intent(this, IncomingCallActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra("title", title)
            putExtra("hostName", hostName)
            putExtra("meetingId", meetingId)
        }
        val fullScreenPending = PendingIntent.getActivity(
            this,
            101,
            fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val answerPending = PendingIntent.getService(
            this,
            102,
            Intent(this, IncomingCallService::class.java).apply { action = ACTION_ANSWER },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val declinePending = PendingIntent.getService(
            this,
            103,
            Intent(this, IncomingCallService::class.java).apply { action = ACTION_DECLINE },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_menu_call)
            .setContentTitle(title)
            .setContentText("\$hostName - Live Video Call")
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setFullScreenIntent(fullScreenPending, true)
            .addAction(android.R.drawable.ic_menu_call, "Join Call", answerPending)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Decline", declinePending)
            .build()
    }

    private fun startLoudRingtoneAndVibration() {
        try {
            player?.release()
            val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            player = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                )
                setDataSource(applicationContext, uri)
                isLooping = true
                prepare()
                start()
            }
        } catch (_: Exception) {
        }

        try {
            val pattern = longArrayOf(0, 800, 300, 800, 300)
            vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                vm.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator?.vibrate(VibrationEffect.createWaveform(pattern, 0))
            } else {
                @Suppress("DEPRECATION")
                vibrator?.vibrate(pattern, 0)
            }
        } catch (_: Exception) {
        }
    }

    private fun stopRingingAndSelf() {
        autoStopHandler.removeCallbacks(autoStopRunnable)
        try {
            player?.stop()
            player?.release()
        } catch (_: Exception) {
        }
        player = null
        try {
            vibrator?.cancel()
        } catch (_: Exception) {
        }
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        try {
            player?.release()
        } catch (_: Exception) {
        }
        try {
            vibrator?.cancel()
        } catch (_: Exception) {
        }
        super.onDestroy()
    }
}
`,
    },
    {
      name: 'app/src/main/java/com/daharpur/masjid/IncomingCallActivity.kt',
      content: `package com.daharpur.masjid

import android.app.KeyguardManager
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class IncomingCallActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                    WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            )
        }

        setContentView(R.layout.activity_incoming_call)

        val title = intent?.getStringExtra("title") ?: "Masjid Committee Video Call"
        val hostName = intent?.getStringExtra("hostName") ?: "Sadar / Khazanchi"

        findViewById<TextView>(R.id.tvMeetingTitle).text = title
        findViewById<TextView>(R.id.tvHostName).text = hostName

        findViewById<Button>(R.id.btnAnswerCall).setOnClickListener {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val km = getSystemService(KeyguardManager::class.java)
                km?.requestDismissKeyguard(this, null)
            }
            startService(Intent(this, IncomingCallService::class.java).apply {
                action = IncomingCallService.ACTION_ANSWER
            })
            finish()
        }

        findViewById<Button>(R.id.btnDeclineCall).setOnClickListener {
            startService(Intent(this, IncomingCallService::class.java).apply {
                action = IncomingCallService.ACTION_DECLINE
            })
            finish()
        }
    }
}
`,
    },
    {
      name: 'app/src/main/res/layout/activity_incoming_call.xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:gravity="center_horizontal"
    android:background="#022C22"
    android:padding="28dp">

    <View
        android:layout_width="1dp"
        android:layout_height="0dp"
        android:layout_weight="1" />

    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="LIVE VIDEO CALL"
        android:textColor="#34D399"
        android:textSize="13sp"
        android:textStyle="bold"
        android:letterSpacing="0.12" />

    <TextView
        android:id="@+id/tvMeetingTitle"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:gravity="center"
        android:text="Masjid Video Meeting"
        android:textColor="#FFFFFF"
        android:textSize="24sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/tvHostName"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:gravity="center"
        android:text="Sadar / Khazanchi"
        android:textColor="#A7F3D0"
        android:textSize="16sp" />

    <View
        android:layout_width="1dp"
        android:layout_height="0dp"
        android:layout_weight="1.2" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal"
        android:gravity="center"
        android:layout_marginBottom="24dp">

        <Button
            android:id="@+id/btnDeclineCall"
            android:layout_width="0dp"
            android:layout_height="60dp"
            android:layout_weight="1"
            android:layout_marginEnd="12dp"
            android:backgroundTint="#E11D48"
            android:text="Decline"
            android:textColor="#FFFFFF"
            android:textStyle="bold"
            android:textSize="16sp" />

        <Button
            android:id="@+id/btnAnswerCall"
            android:layout_width="0dp"
            android:layout_height="60dp"
            android:layout_weight="1"
            android:layout_marginStart="12dp"
            android:backgroundTint="#10B981"
            android:text="Join Call"
            android:textColor="#022C22"
            android:textStyle="bold"
            android:textSize="16sp" />
    </LinearLayout>
</LinearLayout>
`,
    },
    {
      name: 'app/src/main/res/values/strings.xml',
      content: `<resources>
    <string name="app_name">Masjid Daharpur</string>
</resources>
`,
    },
    {
      name: 'app/src/main/res/values/themes.xml',
      content: `<resources>
    <style name="Theme.MasjidCall" parent="Theme.Material3.DayNight.NoActionBar" />
    <style name="Theme.MasjidCall.FullScreen" parent="Theme.Material3.Dark.NoActionBar">
        <item name="android:windowFullscreen">true</item>
    </style>
</resources>
`,
    },
  ];

  return buildStoreZip(files);
}
