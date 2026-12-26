package com.quoterbackflip.bubblebreaker;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.util.Base64;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.inputmethod.InputMethodManager;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.URL;
import java.util.Collections;

/** Hülle um die Oberfläche in assets/. Holt Quellen-Daten nativ, weil nicht jede Seite das aus einer Web-Ansicht erlaubt. */
public class MainActivity extends Activity {
    // Von Google für App-Inhalte reservierte Adresse; gibt eingebetteten Playern einen gültigen Absender.
    private static final String HOST = "appassets.androidplatform.net";
    private static final int MAX_BYTES = 8 * 1024 * 1024;

    private FrameLayout root;
    private WebView web;
    private View fullView;
    private WebChromeClient.CustomViewCallback fullCallback;
    private boolean ready;
    private String pendingShare;
    private WebMessagePort port;
    private AppUpdateManager updates;
    private Support support;
    private boolean tv;
    private ConnectivityManager net;
    private ConnectivityManager.NetworkCallback netWatch;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        updates = AppUpdateManagerFactory.create(this);
        support = new Support(this, script -> { if (ready) web.evaluateJavascript(script, null); });
        tv = getPackageManager().hasSystemFeature(PackageManager.FEATURE_LEANBACK);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xFF1B1030);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1B1030);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                if (fullView != null) v.setPadding(0, 0, 0, 0); else v.setPadding(i.left, i.top, i.right, i.bottom);
            }
            return insets;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(true);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        // Ab Android 16 ruft das System onBackPressed() nicht mehr auf.
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        watchNet();
        takeShare(getIntent());
        web.loadUrl("https://" + HOST + "/index.html" + (tv ? "?tv" : ""));
        web.requestFocus();
    }

    /** Meldet der Oberfläche, ob es eine Verbindung gibt; von allein weiß die Web-Ansicht das nicht zuverlässig. */
    private void watchNet() {
        net = getSystemService(ConnectivityManager.class);
        web.setNetworkAvailable(net.getActiveNetwork() != null);
        netWatch = new ConnectivityManager.NetworkCallback() {
            @Override public void onAvailable(Network n) { tell(true); }
            @Override public void onLost(Network n) { tell(false); }
            private void tell(boolean on) { runOnUiThread(() -> { if (netWatch != null) web.setNetworkAvailable(on); }); }
        };
        net.registerDefaultNetworkCallback(netWatch);
    }

    private void takeShare(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return;
        String t = i.getStringExtra(Intent.EXTRA_TEXT);
        if (t == null) return;
        i.setAction(Intent.ACTION_MAIN);
        pendingShare = t;
        flushShare();
    }

    private void flushShare() {
        if (!ready || pendingShare == null) return;
        web.evaluateJavascript("BB.share(" + JSONObject.quote(pendingShare) + ")", null);
        pendingShare = null;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        takeShare(i);
    }

    private void openOutside(Uri u) {
        if (tv) return; // Fernseher haben keinen Browser
        String scheme = u.getScheme();
        if ("mailto".equals(scheme)) {
            try { startActivity(new Intent(Intent.ACTION_SENDTO, u)); }
            catch (ActivityNotFoundException e) { Toast.makeText(this, u.getSchemeSpecificPart().split("\\?")[0], Toast.LENGTH_LONG).show(); }
            return;
        }
        if (!"https".equals(scheme) && !"http".equals(scheme)) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
    }

    /** Leitung zur eigenen Seite. Geht gezielt an unsere Adresse, eingebettete Player bekommen sie nicht. */
    private void openPort() {
        WebMessagePort[] ports = web.createWebMessageChannel();
        port = ports[0];
        port.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override
            public void onMessage(WebMessagePort p, WebMessage message) { share(message.getData()); }
        });
        web.postWebMessage(new WebMessage("bb-port", new WebMessagePort[]{ports[1]}), Uri.parse("https://" + HOST));
    }

    private String versionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (PackageManager.NameNotFoundException e) { return ""; }
    }

    /** Neuere Version im Play Store? Dann zeigt die Oberfläche einen Hinweis. Außerhalb des Play Stores passiert nichts. */
    private void checkUpdate() {
        updates.getAppUpdateInfo().addOnSuccessListener(info -> {
            if (ready) web.evaluateJavascript("BB.update(" + (info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE) + ")", null);
        });
    }

    private void startUpdate(boolean onlyResume) {
        updates.getAppUpdateInfo().addOnSuccessListener(info -> {
            int state = info.updateAvailability();
            if (state == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS || !onlyResume && state == UpdateAvailability.UPDATE_AVAILABLE)
                if (info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) updates.startUpdateFlow(info, this, AppUpdateOptions.defaultOptions(AppUpdateType.IMMEDIATE));
                else if (!onlyResume) openStore();
        }).addOnFailureListener(e -> { if (!onlyResume) openStore(); });
    }

    /** Geht das Aktualisieren in der App nicht, dann eben auf der Seite im Play Store. */
    private void openStore() {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + getPackageName())).setPackage("com.android.vending")); } catch (ActivityNotFoundException ignored) { }
    }

    @Override
    protected void onResume() {
        super.onResume();
        startUpdate(true);
        // „Zurück“ legt die App nur in den Hintergrund, deshalb bei jeder Rückkehr nachsehen und nicht nur beim Start
        if (ready) { support.refresh(); checkUpdate(); }
    }

    private void share(String json) {
        try {
            JSONObject o = new JSONObject(json);
            if (o.has("update")) { startUpdate(false); return; }
            if (o.has("keyboard")) { getSystemService(InputMethodManager.class).showSoftInput(web, 0); return; }
            if (o.has("tip")) { support.buy(o.getString("tip")); return; }
            if (!o.has("image")) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, o.getString("text")), null)); return; }
            byte[] jpg = Base64.decode(o.getString("image"), Base64.DEFAULT);
            try (FileOutputStream out = new FileOutputStream(CardProvider.file(this))) { out.write(jpg); }
            Uri uri = CardProvider.uri(this);
            Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg")
                .putExtra(Intent.EXTRA_STREAM, uri)
                .putExtra(Intent.EXTRA_TEXT, o.getString("text"))
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(ClipData.newRawUri("", uri));
            startActivity(Intent.createChooser(i, null));
        } catch (Exception ignored) { }
    }

    /** Medientasten der Fernbedienung. Pfeile, OK und Zurück kommen von selbst in der Oberfläche an. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        String k = tv && ready ? mediaKey(e.getKeyCode()) : null;
        if (k == null) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_DOWN && (e.getRepeatCount() == 0 || k.equals("fwd") || k.equals("rew"))) web.evaluateJavascript("BB.key('" + k + "')", null);
        return true;
    }

    private static String mediaKey(int code) {
        switch (code) {
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return "toggle";
            case KeyEvent.KEYCODE_MEDIA_PLAY: return "play";
            case KeyEvent.KEYCODE_MEDIA_PAUSE: case KeyEvent.KEYCODE_MEDIA_STOP: return "pause";
            case KeyEvent.KEYCODE_MEDIA_NEXT: case KeyEvent.KEYCODE_CHANNEL_UP: return "next";
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS: case KeyEvent.KEYCODE_CHANNEL_DOWN: return "prev";
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: return "fwd";
            case KeyEvent.KEYCODE_MEDIA_REWIND: return "rew";
            default: return null;
        }
    }

    private class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!r.isForMainFrame()) return !"https".equals(u.getScheme());
            if (HOST.equals(u.getHost())) return false;
            openOutside(u);
            return true;
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            if (!ready) openPort();
            ready = true;
            web.evaluateJavascript("BB.version(" + JSONObject.quote(versionName()) + ")", null);
            flushShare();
            checkUpdate();
            support.show();
            support.refresh();
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String p = u.getPath() == null ? "" : u.getPath();
            if (p.equals("/proxy")) {
                // Der Kopf fehlt bei allem, was nicht unsere eigene Seite ist.
                return "1".equals(r.getRequestHeaders().get("X-BB")) ? proxy(u.getQueryParameter("u")) : answer(403, "Forbidden");
            }
            String type = p.equals("/index.html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : null;
            if (type == null) return answer(404, "Not Found");
            try { return new WebResourceResponse(type, "utf-8", getAssets().open(p.substring(1))); }
            catch (IOException e) { return answer(404, "Not Found"); }
        }
    }

    private static WebResourceResponse answer(int code, String reason) {
        return new WebResourceResponse("text/plain", "utf-8", code, reason, Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse proxy(String address) {
        try {
            URL url = new URL(address);
            for (int hop = 0; hop < 6; hop++) {
                if (!"https".equals(url.getProtocol())) return answer(400, "Bad Request");
                // Keine Geräte im eigenen Netz ansprechen.
                for (InetAddress a : InetAddress.getAllByName(url.getHost()))
                    if (a.isSiteLocalAddress() || a.isLoopbackAddress() || a.isLinkLocalAddress() || a.isAnyLocalAddress()) return answer(400, "Bad Request");
                HttpURLConnection c = (HttpURLConnection) url.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(10000);
                c.setReadTimeout(15000);
                c.setRequestProperty("User-Agent", "BubbleBreaker/1.0 (Android)");
                c.setRequestProperty("Accept-Language", "de,en;q=0.7");
                // Ohne Antwort auf die Cookie-Frage zeigt YouTube in der EU nur eine Hinweisseite: „Alle ablehnen“.
                if (url.getHost().equals("www.youtube.com")) c.setRequestProperty("Cookie", "SOCS=CAI");
                try {
                    int code = c.getResponseCode();
                    String to = c.getHeaderField("Location");
                    if (code >= 300 && code < 400 && to != null) { url = new URL(url, to); continue; }
                    if (code < 200 || code >= 300) return answer(code >= 400 ? code : 502, "Upstream");
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    try (InputStream in = c.getInputStream()) {
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            out.write(buf, 0, n);
                            if (out.size() > MAX_BYTES) return answer(502, "Too Large");
                        }
                    }
                    return new WebResourceResponse("text/plain", "utf-8", 200, "OK", Collections.emptyMap(), new ByteArrayInputStream(out.toByteArray()));
                } finally { c.disconnect(); }
            }
        } catch (Exception ignored) { }
        return answer(502, "Bad Gateway");
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onShowCustomView(View view, CustomViewCallback cb) {
            if (fullView != null) { cb.onCustomViewHidden(); return; }
            fullView = view;
            fullCallback = cb;
            web.setVisibility(View.GONE);
            root.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
            bars(false);
        }

        @Override
        public void onHideCustomView() {
            if (fullView == null) return;
            root.removeView(fullView);
            fullView = null;
            web.setVisibility(View.VISIBLE);
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
            bars(true);
            fullCallback.onCustomViewHidden();
            fullCallback = null;
        }

        @Override
        public boolean onCreateWindow(WebView v, boolean dialog, boolean gesture, Message msg) {
            if (!gesture) return false;
            // Neue Fenster nur benutzen, um die Adresse zu erfahren und im Browser zu öffnen.
            WebView tmp = new WebView(MainActivity.this);
            tmp.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                    openOutside(r.getUrl());
                    w.post(w::destroy);
                    return true;
                }
            });
            ((WebView.WebViewTransport) msg.obj).setWebView(tmp);
            msg.sendToTarget();
            return true;
        }
    }

    @SuppressWarnings("deprecation")
    private void bars(boolean show) {
        if (show) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                if (show) c.show(WindowInsets.Type.systemBars()); else c.hide(WindowInsets.Type.systemBars());
            }
            root.requestApplyInsets();
        } else {
            getWindow().getDecorView().setSystemUiVisibility(show ? 0 :
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { goBack(); }

    private void goBack() {
        web.evaluateJavascript("BB.back()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @Override
    protected void onStop() {
        super.onStop();
        web.evaluateJavascript("BB.pause()", null);
    }

    @Override
    protected void onDestroy() {
        ready = false;
        net.unregisterNetworkCallback(netWatch);
        netWatch = null;
        support.close();
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
