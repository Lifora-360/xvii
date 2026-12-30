package app.xvii.life;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.Collections;

/** XVII in a window of its own. The page ships inside the app; every request to anywhere else is refused. */
public class Main extends Activity {
  static final String HOST = "appassets.xvii", HOME = "https://" + HOST + "/index.html";
  static final int OPEN = 1, SAVE = 2;
  WebView web; ValueCallback<Uri[]> picked; String pending;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    
    web = new WebView(this); web.setBackgroundColor(0xff030d08); setContentView(web);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(true);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Bridge(), "XVIIAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); String sc = u.getScheme();
        if ("data".equals(sc) || "blob".equals(sc) || "content".equals(sc)) return null;
        String p = u.getPath();
        if (HOST.equals(u.getHost()) && ("/index.html".equals(p) || "/".equals(p))) try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); } catch (IOException e) { /* falls through */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (HOST.equals(Uri.parse(url).getHost())) return false;
        if (url.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (ActivityNotFoundException e) { /* no browser */ }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picked != null) picked.onReceiveValue(null); picked = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*");
        try { startActivityForResult(i, OPEN); } catch (ActivityNotFoundException e) { picked = null; cb.onReceiveValue(null); }
        return true;
      }
    });
    if (b == null || web.restoreState(b) == null) web.loadUrl(HOME);
  }

  class Bridge {
    @JavascriptInterface public void save(final String name, final String text) {
      runOnUiThread(new Runnable() { public void run() {
        pending = text; Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("application/json"); i.putExtra(Intent.EXTRA_TITLE, name);
        try { startActivityForResult(i, SAVE); } catch (ActivityNotFoundException e) { say("No place to save files was found"); }
      } });
    }
  }
  void say(String t) { Toast.makeText(this, t, Toast.LENGTH_SHORT).show(); }

  @Override protected void onActivityResult(int req, int res, Intent d) {
    Uri u = res == RESULT_OK && d != null ? d.getData() : null;
    if (req == OPEN && picked != null) { picked.onReceiveValue(u == null ? null : new Uri[]{u}); picked = null; }
    if (req == SAVE && u != null && pending != null) try { OutputStream o = getContentResolver().openOutputStream(u, "w"); o.write(pending.getBytes("UTF-8")); o.close(); say("Backup saved"); } catch (Exception e) { say("The backup could not be saved"); }
    if (req == SAVE) pending = null;
  }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
