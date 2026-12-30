package app.xvii.life;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;

/** XVII in a window of its own: the website, which keeps itself up to date and works offline after the first visit. */
public class Main extends Activity {
  static final String SITE = "xvii-ochre.vercel.app", HOME = "https://" + SITE + "/";
  /** Version 1 kept everything under this made-up address. Its page is opened once more, only to hand that over. */
  static final String OLD = "appassets.xvii", MOVE = "https://" + OLD + "/index.html";
  static final int OPEN = 1, SAVE = 2;
  WebView web; ValueCallback<Uri[]> picked; String pending; boolean clear;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this); web.setBackgroundColor(0xff030d08); setContentView(web);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(true);
    web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Bridge(), "XVIIAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!OLD.equals(r.getUrl().getHost())) return null;
        String p = "/index.html".equals(r.getUrl().getPath()) ? "<!DOCTYPE html><html style='background:#030d08'><script>var t='';try{t=localStorage.getItem('xvii.v1')||''}catch(e){}XVIIAndroid.hand(t)</script></html>" : "";
        return new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream(p.getBytes()));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        Uri u = Uri.parse(url); if ("https".equals(u.getScheme()) && SITE.equals(u.getHost())) return false;
        if (url.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* no browser */ }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (!r.isForMainFrame()) return; clear = true;
        v.loadDataWithBaseURL(null, "<!DOCTYPE html><meta name=viewport content='width=device-width'><body style='background:#030d08;color:#ecfff3;font:18px/1.5 serif;display:grid;place-content:center;text-align:center;height:90vh;margin:24px'><p style='font-size:34px;margin:0'>XVII</p><p>The first visit needs the internet.<br>After that, XVII opens offline too.</p><p><a style='color:#7dff9f;padding:16px;display:inline-block' href='" + HOME + "'>Try again</a></p>", "text/html", "utf-8", null);
      }
      @Override public void onPageFinished(WebView v, String url) { if (clear && url.startsWith(HOME)) { clear = false; v.clearHistory(); } }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picked != null) picked.onReceiveValue(null); picked = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*");
        try { startActivityForResult(i, OPEN); } catch (ActivityNotFoundException e) { picked = null; cb.onReceiveValue(null); }
        return true;
      }
    });
    if (!getPreferences(MODE_PRIVATE).getBoolean("moved", false)) web.loadUrl(MOVE);
    else if (b == null || web.restoreState(b) == null) web.loadUrl(wanted(getIntent()));
  }
  /** An invite link opens here. The changing number makes the page start afresh, so it sees the invite. */
  String wanted(Intent i) { Uri u = i == null ? null : i.getData(); return u != null && "https".equals(u.getScheme()) && SITE.equals(u.getHost()) && u.getFragment() != null ? HOME + "?" + System.currentTimeMillis() + "#" + u.getEncodedFragment() : HOME; }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i.getData() == null) return; setIntent(i); if (getPreferences(MODE_PRIVATE).getBoolean("moved", false)) web.loadUrl(wanted(i)); }
  File old() { return new File(getFilesDir(), "v1.json"); }

  class Bridge {
    /** From the old page: what version 1 had saved. Kept in a file until the website says it has it. */
    @JavascriptInterface public void hand(final String text) {
      if (getPreferences(MODE_PRIVATE).getBoolean("moved", false)) return;
      try { if (text != null && text.length() > 0) { FileOutputStream o = new FileOutputStream(old()); o.write(text.getBytes("UTF-8")); o.close(); } }
      catch (IOException e) { runOnUiThread(new Runnable() { public void run() { say("Not enough space to open XVII"); } }); return; }
      getPreferences(MODE_PRIVATE).edit().putBoolean("moved", true).commit();
      runOnUiThread(new Runnable() { public void run() { clear = true; web.loadUrl(wanted(getIntent())); } });
    }
    @JavascriptInterface public String old() {
      File f = Main.this.old(); if (!f.exists()) return "";
      try { DataInputStream i = new DataInputStream(new FileInputStream(f)); byte[] b = new byte[(int) f.length()]; i.readFully(b); i.close(); return new String(b, "UTF-8"); } catch (IOException e) { return ""; }
    }
    @JavascriptInterface public void kept() { Main.this.old().delete(); }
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
  @Override protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
