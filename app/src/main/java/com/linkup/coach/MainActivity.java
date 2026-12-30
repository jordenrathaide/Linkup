package com.linkup.coach;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

/** Hosts the app screen (assets/index.html) and gives it phone features. */
public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.setBackgroundColor(getColor(R.color.bg));
        web.addJavascriptInterface(new Phone(), "Phone");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                // Links open in the real browser, never inside the app.
                if ("https".equals(r.getUrl().getScheme())) {
                    startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl()));
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        ReminderReceiver.scheduleDaily(this);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("goBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private void reply(int id, boolean ok, String text) {
        send("onAi", id, ok, text);
    }

    private void send(String callback, int id, boolean ok, String text) {
        runOnUiThread(() -> {
            if (!isDestroyed()) {
                web.evaluateJavascript(
                        callback + "(" + id + "," + ok + "," + JSONObject.quote(text) + ")", null);
            }
        });
    }

    /** Methods the screen can call as Phone.xxx(). */
    class Phone {
        @JavascriptInterface
        public String load() {
            return ReminderReceiver.prefs(MainActivity.this).getString("state", "");
        }

        @JavascriptInterface
        public void save(String json) {
            ReminderReceiver.prefs(MainActivity.this).edit().putString("state", json).apply();
        }

        @JavascriptInterface
        public void reminder(String days, int hour, int minute) {
            ReminderReceiver.prefs(MainActivity.this).edit()
                    .putString("days", days).putInt("hour", hour).putInt("minute", minute).commit();
            ReminderReceiver.scheduleDaily(MainActivity.this);
            if (Build.VERSION.SDK_INT >= 33 && !days.isEmpty()
                    && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                            != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(
                        new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1));
            }
        }

        @JavascriptInterface
        public void timer(String at) {
            ReminderReceiver.scheduleTimer(MainActivity.this, Long.parseLong(at));
        }

        @JavascriptInterface
        public void feed(int id, String url) {
            new Thread(() -> fetchFeed(id, url)).start();
        }

        @JavascriptInterface
        public void ask(int id, String url, String key, String body) {
            new Thread(() -> request(id, url, key, body)).start();
        }
    }

    /** Downloads a public news feed. No key or personal data is sent. */
    private void fetchFeed(int id, String url) {
        HttpURLConnection con = null;
        try {
            if (!url.startsWith("https://")) throw new java.io.IOException("https only");
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setConnectTimeout(15000);
            con.setReadTimeout(20000);
            con.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) LinkUp/1.1");
            boolean ok = con.getResponseCode() == 200;
            send("onFeed", id, ok, ok ? read(con.getInputStream()) : "");
        } catch (Exception e) {
            send("onFeed", id, false, "");
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private void request(int id, String url, String key, String body) {
        HttpURLConnection con = null;
        try {
            if (!url.startsWith("https://")) {
                reply(id, false, "The address must start with https://");
                return;
            }
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setRequestMethod("POST");
            con.setInstanceFollowRedirects(false); // never forward the key elsewhere
            con.setConnectTimeout(15000);
            con.setReadTimeout(90000);
            con.setDoOutput(true);
            con.setRequestProperty("Content-Type", "application/json");
            con.setRequestProperty("Authorization", "Bearer " + key);
            try (OutputStream out = con.getOutputStream()) {
                out.write(body.getBytes(StandardCharsets.UTF_8));
            }
            int code = con.getResponseCode();
            boolean ok = code >= 200 && code < 300;
            String text = read(ok ? con.getInputStream() : con.getErrorStream());
            reply(id, ok, ok ? text : "HTTP " + code);
        } catch (Exception e) {
            reply(id, false, "No connection");
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private static String read(InputStream in) throws java.io.IOException {
        if (in == null) return "";
        try (InputStream s = in; ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            for (int n; (n = s.read(buf)) > 0; ) {
                out.write(buf, 0, n);
                if (out.size() > 8_000_000) throw new java.io.IOException("Too large");
            }
            return new String(out.toByteArray(), StandardCharsets.UTF_8);
        }
    }
}
