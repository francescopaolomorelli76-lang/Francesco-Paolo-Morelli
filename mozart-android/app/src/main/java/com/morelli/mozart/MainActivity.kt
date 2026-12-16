package com.morelli.mozart

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import androidx.activity.result.IntentSenderRequest
import com.google.android.play.core.appupdate.AppUpdateInfo
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.UpdateAvailability
import java.io.File
import java.io.FileOutputStream

/**
 * Mozart per Android: la stessa web-app di iPad/iPhone (versione Store) in una WebView.
 * Contenuto servito da https://appassets.androidplatform.net/ (stesso "indirizzo" a ogni avvio: i dati restano).
 * NON ancora provata su dispositivo: vedi mozart-android/README.md.
 */
class MainActivity : AppCompatActivity() {
    private lateinit var web: WebView
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var pendingRequest: PermissionRequest? = null
    private val outFiles = HashMap<String, File>()
    private val outStreams = HashMap<String, FileOutputStream>()

    private val chooser = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val data = r.data
        val result: Array<Uri>? = if (r.resultCode == RESULT_OK && data != null) {
            val clip = data.clipData
            if (clip != null) Array(clip.itemCount) { clip.getItemAt(it).uri } else data.data?.let { arrayOf(it) }
        } else null
        fileCallback?.onReceiveValue(result)
        fileCallback = null
    }

    // Aggiornamento in app (Google Play): l'app chiede a Play se esiste una versione nuova; l'utente decide col pulsante "Aggiorna"
    private var updateInfo: AppUpdateInfo? = null
    private val updateLauncher = registerForActivityResult(ActivityResultContracts.StartIntentSenderForResult()) { }

    private fun checkUpdate() {
        try {
            AppUpdateManagerFactory.create(this).appUpdateInfo
                .addOnSuccessListener { info ->
                    updateInfo = if (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE &&
                        info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) info else null
                }
                .addOnFailureListener { updateInfo = null }
        } catch (_: Exception) { updateInfo = null }
    }

    private val permissions = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
        pendingRequest?.let { answer(it) }
        pendingRequest = null
    }

    private fun needed(req: PermissionRequest): List<String> {
        val list = ArrayList<String>()
        for (res in req.resources) {
            if (res == PermissionRequest.RESOURCE_AUDIO_CAPTURE) list.add(Manifest.permission.RECORD_AUDIO)
            if (res == PermissionRequest.RESOURCE_VIDEO_CAPTURE) list.add(Manifest.permission.CAMERA)
        }
        return list
    }

    private fun answer(req: PermissionRequest) {
        val ok = req.resources.filter { res ->
            when (res) {
                PermissionRequest.RESOURCE_AUDIO_CAPTURE -> granted(Manifest.permission.RECORD_AUDIO)
                PermissionRequest.RESOURCE_VIDEO_CAPTURE -> granted(Manifest.permission.CAMERA)
                else -> false
            }
        }
        if (ok.isEmpty()) req.deny() else req.grant(ok.toTypedArray())
    }

    private fun granted(p: String) = ContextCompat.checkSelfPermission(this, p) == PackageManager.PERMISSION_GRANTED

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        File(cacheDir, "share").deleteRecursively()
        web = WebView(this)
        setContentView(web)
        // Android 15 (targetSdk 35) disegna sotto le barre di sistema: lascia lo spazio per barra di stato, navigazione e tastiera
        ViewCompat.setOnApplyWindowInsetsListener(web) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            WindowInsetsCompat.CONSUMED
        }
        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) WebView.setWebContentsDebuggingEnabled(true)

        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = false
            setSupportZoom(false)
            builtInZoomControls = false
        }
        web.setBackgroundColor(0xFF000000.toInt())
        web.addJavascriptInterface(Bridge(), "MozartAndroid")
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == "appassets.androidplatform.net") return false
                try { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } catch (_: Exception) {}
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    val missing = needed(request).filter { !granted(it) }
                    if (missing.isEmpty()) answer(request) else { pendingRequest = request; permissions.launch(missing.toTypedArray()) }
                }
            }

            override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                return try { chooser.launch(params.createIntent()); true } catch (_: Exception) { fileCallback = null; false }
            }
        }
        // Indietro: chiude prima le finestre di Mozart, poi esce
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("(function(){try{var m=document.querySelector('.modal');if(m&&typeof closeLayers==='function'){closeLayers();return 'ok'}}catch(e){}return 'no'})()") { r ->
                    if (r == null || !r.contains("ok")) finish()
                }
            }
        })
        checkUpdate()
        web.loadUrl("https://appassets.androidplatform.net/assets/web/index.html")
    }

    override fun onPause() { super.onPause(); web.onPause() }
    override fun onResume() { super.onResume(); web.onResume(); checkUpdate() }

    /** Ponte per salvare/condividere file (backup, PDF annotati), tenere lo schermo acceso e scrivere a FPM. */
    inner class Bridge {
        @JavascriptInterface fun fileBegin(id: String, name: String) {
            val f = File(File(cacheDir, "share").apply { mkdirs() }, name.replace("/", "-"))
            outFiles[id] = f
            outStreams[id] = FileOutputStream(f)
        }

        @JavascriptInterface fun fileChunk(id: String, data: String): Boolean = try {
            outStreams[id]?.write(Base64.decode(data, Base64.DEFAULT)) ?: throw IllegalStateException()
            true
        } catch (_: Exception) { false }

        @JavascriptInterface fun fileShare(id: String, mime: String) {
            outStreams.remove(id)?.close()
            val f = outFiles.remove(id) ?: return
            runOnUiThread {
                val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", f)
                val send = Intent(Intent.ACTION_SEND).apply {
                    type = if (mime.isEmpty()) "*/*" else mime
                    putExtra(Intent.EXTRA_STREAM, uri)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                startActivity(Intent.createChooser(send, null))
            }
        }

        @JavascriptInterface fun updateAvailable(): Boolean = updateInfo != null

        @JavascriptInterface fun startUpdate() {
            runOnUiThread {
                val info = updateInfo ?: return@runOnUiThread
                try {
                    AppUpdateManagerFactory.create(this@MainActivity).startUpdateFlowForResult(
                        info, updateLauncher, AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build())
                } catch (_: Exception) {
                    // se Play non risponde, apre la pagina di Mozart sul Play Store
                    try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$packageName"))) } catch (_: Exception) {}
                }
            }
        }

        @JavascriptInterface fun keepAwake(on: Boolean) {
            runOnUiThread {
                if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
        }

        @JavascriptInterface fun mail(to: String, subject: String, body: String) {
            runOnUiThread {
                val i = Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:")).apply {
                    putExtra(Intent.EXTRA_EMAIL, arrayOf(to))
                    putExtra(Intent.EXTRA_SUBJECT, subject)
                    putExtra(Intent.EXTRA_TEXT, body)
                }
                try { startActivity(i) } catch (_: Exception) {}
            }
        }
    }
}
