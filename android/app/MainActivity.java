package com.azraqtrips.app;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import android.Manifest;
import android.speech.RecognizerIntent;
import org.json.JSONObject;

public final class MainActivity extends Activity {
  private static final String HOME="https://www.azraqtrips.com/";
  private WebView web;
  private ProgressBar progress;
  private LinearLayout retry;
  private ValueCallback<Uri[]> picker;
  private PermissionRequest microphone;
  private String failed;
  private boolean main(Uri u) {
    return u!=null && ("www.azraqtrips.com".equals(u.getAuthority()) || "azraqtrips.com".equals(u.getAuthority())) && "https".equals(u.getScheme());
  }
  private boolean trusted(Uri u) {
    return main(u) || ("https".equals(u.getScheme()) && ("flights.azraqtrips.com".equals(u.getAuthority()) || "hotel.azraqtrips.com".equals(u.getAuthority())));
  }
  private void external(Uri u) {
    String s=u.getScheme();
    if(!("https".equals(s)||"mailto".equals(s)||"tel".equals(s)||"whatsapp".equals(s)||"geo".equals(s)))return;
    try {startActivity(new Intent(Intent.ACTION_VIEW,u).addCategory(Intent.CATEGORY_BROWSABLE));}
    catch(ActivityNotFoundException e){Toast.makeText(this,"No app available for this link",Toast.LENGTH_SHORT).show();}
  }
  private void offline(Uri u) {
    failed=trusted(u)?u.toString():HOME;
    retry.setVisibility(View.VISIBLE);
    progress.setVisibility(View.GONE);
  }
  public void onCreate(Bundle state) {
    super.onCreate(state);
    FrameLayout root=new FrameLayout(this);
    root.setBackgroundColor(Color.WHITE);
    if(Build.VERSION.SDK_INT>=35)root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener(){
      public WindowInsets onApplyWindowInsets(View v,WindowInsets i){
        android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
        v.setPadding(a.left,a.top,a.right,a.bottom);return WindowInsets.CONSUMED;
      }
    });
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    getWindow().setStatusBarColor(Color.WHITE); getWindow().setNavigationBarColor(Color.WHITE);
    web=new WebView(this);root.addView(web);
    progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
    root.addView(progress,new FrameLayout.LayoutParams(-1,(int)(4*getResources().getDisplayMetrics().density),Gravity.TOP));
    retry=new LinearLayout(this);retry.setBackgroundColor(Color.WHITE);retry.setOrientation(LinearLayout.VERTICAL);retry.setGravity(Gravity.CENTER);
    TextView title=new TextView(this);title.setText("Azraq Trips");title.setTextColor(0xff071a33);title.setTextSize(26);retry.addView(title);
    TextView note=new TextView(this);note.setText("Unable to load this page. Check your connection.");note.setPadding(24,30,24,30);retry.addView(note);
    Button again=new Button(this);again.setText("Try again");retry.addView(again);
    again.setOnClickListener(new View.OnClickListener(){public void onClick(View v){web.loadUrl(failed);}});
    root.addView(retry);retry.setVisibility(View.GONE);setContentView(root);
    WebSettings settings=web.getSettings();
    settings.setUserAgentString(settings.getUserAgentString()+" AzraqAndroid/1.1");
    settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
    settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    settings.setMediaPlaybackRequiresUserGesture(false);
    CookieManager.getInstance().setAcceptCookie(true);
    web.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
        Uri uri=r.getUrl();
        if(r.isForMainFrame() && main(uri) && "/android-login".equals(uri.getPath())){
          external(Uri.parse(HOME+"?android-login=1"));
          return true;
        }
        if("azraqvoice".equals(uri.getScheme())){
          if(r.isForMainFrame() && r.hasGesture() && w.getUrl()!=null && main(Uri.parse(w.getUrl()))){
            Intent voice=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            voice.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            voice.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"bn".equals(uri.getHost())?"bn-BD":"en-US");
            voice.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);
            try {startActivityForResult(voice,9);}
            catch(ActivityNotFoundException e){speechResult(null,true);}
          }
          return true;
        }
        if(!r.isForMainFrame()||trusted(r.getUrl()))return false;
        external(r.getUrl());return true;
      }
      public void onPageStarted(WebView w,String url,android.graphics.Bitmap icon){
        retry.setVisibility(View.GONE);
        if(microphone!=null){microphone.deny();microphone=null;}
      }
      public void onReceivedError(WebView w,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())offline(r.getUrl());}
      public void onReceivedHttpError(WebView w,WebResourceRequest r,WebResourceResponse e){if(r.isForMainFrame()&&e.getStatusCode()>=500)offline(r.getUrl());}
    });
    web.setWebChromeClient(new WebChromeClient(){
      public void onProgressChanged(WebView w,int n){progress.setProgress(n);progress.setVisibility(n==100?View.GONE:View.VISIBLE);}
      public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams f){
        if(w.getUrl()==null||!trusted(Uri.parse(w.getUrl())))return false;
        if(picker!=null)picker.onReceiveValue(null);
        picker=cb;
        try {startActivityForResult(f.createIntent().addCategory(Intent.CATEGORY_OPENABLE),7);}
        catch(ActivityNotFoundException e){picker=null;cb.onReceiveValue(null);}
        return true;
      }
      public void onPermissionRequest(PermissionRequest p){
        if(!main(p.getOrigin())||microphone!=null||!java.util.Arrays.asList(p.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){p.deny();return;}
        if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)p.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else {microphone=p;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},8);}
      }
      public void onPermissionRequestCanceled(PermissionRequest p){if(p==microphone)microphone=null;}
    });
    web.setDownloadListener(new DownloadListener(){public void onDownloadStart(String url,String agent,String disposition,String mime,long size){external(Uri.parse(url));}});
    if(state==null||web.restoreState(state)==null)web.loadUrl(HOME);
  }
  public void onRequestPermissionsResult(int code,String[] permissions,int[] result){
    super.onRequestPermissionsResult(code,permissions,result);
    if(code==8&&microphone!=null){
      if(result.length>0&&result[0]==PackageManager.PERMISSION_GRANTED)microphone.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
      else microphone.deny();
      microphone=null;
    }
  }
  private void speechResult(String text,boolean unavailable){
    if(web.getUrl()==null || !main(Uri.parse(web.getUrl())))return;
    String script="if(location.origin==='https://www.azraqtrips.com'||location.origin==='https://azraqtrips.com')"+
      "window.dispatchEvent(new CustomEvent('azraq-dictation',{detail:{text:"+JSONObject.quote(text==null?"":text)+",unavailable:"+unavailable+"}}))";
    web.evaluateJavascript(script,null);
  }
  protected void onActivityResult(int code,int result,Intent data){
    super.onActivityResult(code,result,data);
    if(code==9){
      java.util.ArrayList<String> matches=result==RESULT_OK&&data!=null?data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS):null;
      speechResult(matches!=null&&!matches.isEmpty()?matches.get(0):null,false);
    }
    if(code==7&&picker!=null){
      Uri[] items=WebChromeClient.FileChooserParams.parseResult(result,data);
      if(items!=null)for(Uri item:items)if(!"content".equals(item.getScheme())){items=null;break;}
      picker.onReceiveValue(items);picker=null;
    }
  }
  protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);web.saveState(b);}
  public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
  protected void onPause(){web.onPause();CookieManager.getInstance().flush();super.onPause();}
  protected void onResume(){super.onResume();web.onResume();}
  protected void onDestroy(){if(picker!=null)picker.onReceiveValue(null);web.destroy();super.onDestroy();}
}
