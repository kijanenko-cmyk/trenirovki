package ua.trenirovki.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

// Приложение «Тренировки»: открывает веб-приложение во весь экран
public class MainActivity extends Activity {
private static final String HOME = "https://kijanenko-cmyk.github.io/trenirovki/";
private WebView web;

@Override
protected void onCreate(Bundle state) {
super.onCreate(state);
getWindow().setStatusBarColor(Color.parseColor("#45335a"));
getWindow().setNavigationBarColor(Color.parseColor("#f7f5fa"));
web = new WebView(this);
WebSettings s = web.getSettings();
s.setJavaScriptEnabled(true);
s.setDomStorageEnabled(true);
s.setDatabaseEnabled(true);
s.setCacheMode(WebSettings.LOAD_DEFAULT);
s.setMediaPlaybackRequiresUserGesture(false);
web.setWebChromeClient(new WebChromeClient());
web.setWebViewClient(new WebViewClient() {
@Override
public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
String u = r.getUrl().toString();
if (u.startsWith(HOME)) return false;
try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
return true;
}
});
setContentView(web);
if (state != null) web.restoreState(state); else web.loadUrl(HOME);
}

@Override
protected void onSaveInstanceState(Bundle out) {
super.onSaveInstanceState(out);
web.saveState(out);
}

@Override
public void onBackPressed() {
if (web.canGoBack()) web.goBack(); else super.onBackPressed();
}
}
