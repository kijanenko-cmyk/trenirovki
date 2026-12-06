package ua.trenirovki.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.StrictMode;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

// Приложение «Тренировки»: открывает веб-приложение во весь экран
public class MainActivity extends Activity {
private static final String HOME = "https://kijanenko-cmyk.github.io/trenirovki/";
private WebView web;

@Override
protected void onCreate(Bundle state) {
super.onCreate(state);
StrictMode.setVmPolicy(new StrictMode.VmPolicy.Builder().build());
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
web.addJavascriptInterface(new Bridge(), "AndroidApp");
setContentView(web);
if (state != null) web.restoreState(state); else web.loadUrl(HOME);
}

// Сохраняет картинку в Галерею (папка «Pictures/Тренировки») и возвращает её адрес
private Uri savePng(String b64) throws Exception {
byte[] data = Base64.decode(b64, Base64.DEFAULT);
String name = "Расписание_" + System.currentTimeMillis() + ".png";
if (Build.VERSION.SDK_INT >= 29) {
ContentValues v = new ContentValues();
v.put(MediaStore.Images.Media.DISPLAY_NAME, name);
v.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Тренировки");
Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
OutputStream o = getContentResolver().openOutputStream(uri);
o.write(data); o.close();
return uri;
}
File dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
if (dir == null) dir = getCacheDir();
File f = new File(dir, name);
FileOutputStream o = new FileOutputStream(f);
o.write(data); o.close();
return Uri.fromFile(f);
}

private void say(final String msg) {
runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show(); } });
}

private void send(final Intent i) {
runOnUiThread(new Runnable() { public void run() {
try { startActivity(Intent.createChooser(i, "Отправить")); } catch (Exception e) { say("Не удалось открыть"); }
} });
}

// Функции, доступные странице: AndroidApp.shareImage / saveImage / shareText / copy
public class Bridge {
@JavascriptInterface
public void shareImage(String b64, String text) {
try {
Uri uri = savePng(b64);
Intent i = new Intent(Intent.ACTION_SEND);
i.setType("image/png");
i.putExtra(Intent.EXTRA_STREAM, uri);
if (text != null && text.length() > 0) i.putExtra(Intent.EXTRA_TEXT, text);
i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
send(i);
} catch (Exception e) { say("Не удалось подготовить картинку"); }
}

@JavascriptInterface
public boolean saveImage(String b64) {
try { savePng(b64); return true; } catch (Exception e) { return false; }
}

@JavascriptInterface
public void shareText(String text) {
Intent i = new Intent(Intent.ACTION_SEND);
i.setType("text/plain");
i.putExtra(Intent.EXTRA_TEXT, text);
final Intent tg = new Intent(i); tg.setPackage("org.telegram.messenger");
final Intent all = i;
runOnUiThread(new Runnable() { public void run() {
try { startActivity(tg); } catch (Exception e) { send(all); }
} });
}

@JavascriptInterface
public void copy(String text) {
ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
cm.setPrimaryClip(ClipData.newPlainText("Расписание", text));
}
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
