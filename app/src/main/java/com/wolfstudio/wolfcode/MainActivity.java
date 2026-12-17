package com.wolfstudio.wolfcode;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import java.io.*;
import java.net.URL;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String ORIGIN="https://wolfcode.invalid";
    private static final int SAVE=11, PICK=12;
    private final ExecutorService workers=Executors.newFixedThreadPool(2);
    private WebView web;
    private WebMessagePort port;
    private int pickId;
    private int saveId;
    private byte[] pending;


    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        web=new WebView(this);
        web.setBackgroundColor(0xff101219);
        final WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setImportantForAutofill(android.view.View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                Uri uri=req.getUrl();
                if("https".equals(uri.getScheme()) && "wolfcode.invalid".equals(uri.getAuthority())
                   && "GET".equals(req.getMethod()) && uri.getPath()!=null && uri.getPath().matches("/[a-z]+\\.(js|css|html|svg|txt|ttf)")){
                    String path=uri.getPath().substring(1);
                    String type=path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":
                      path.endsWith(".html")?"text/html":path.endsWith(".ttf")?"font/ttf":
                      path.endsWith(".svg")?"image/svg+xml":"text/plain";
                    try {
                        return new WebResourceResponse(type,"UTF-8",getAssets().open(path));
                    } catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",null,new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request){return request.isForMainFrame()||!"about".equals(request.getUrl().getScheme());}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
            @Override public void onPageFinished(WebView v,String url){
                if(port!=null||!(ORIGIN+"/index.html").equals(url)||!url.equals(v.getUrl()))return;
                // A transferable channel targets only the bundled top page. No Java
                // interface is injected into arbitrary user projects or child frames.
                WebMessagePort[] pair=v.createWebMessageChannel();port=pair[0];
                port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
                    @Override public void onMessage(WebMessagePort p,WebMessage m){
                        handle(m.getData());
                    }
                });
                v.postWebMessage(new WebMessage("wolfcode.port",new WebMessagePort[]{pair[1]}),Uri.parse(ORIGIN));
            }
        });
        setContentView(web);
        web.loadUrl(ORIGIN+"/index.html");
    }
    private void handle(String s){
        int key=-1;
        try{
            JSONObject j=new JSONObject(s);key=j.getInt("id");final int id=key;
            switch(j.getString("op")){
                case "copy":
                    ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
                    cm.setPrimaryClip(ClipData.newPlainText("WolfCode prompt",j.getString("text")));
                    answer(id,"OK",null);break;
                case "pick":
                    pickId=id;
                    Intent open=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
                    open.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,true);
                    startActivityForResult(open,PICK);break;
                case "export":
                    if(pending!=null){answer(id,null,"An export is already open.");break;}
                    pending=Base64.decode(j.getString("data"),Base64.DEFAULT);saveId=id;
                    Intent out=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                    out.setType("application/zip").putExtra(Intent.EXTRA_TITLE,j.getString("filename"));
                    startActivityForResult(out,SAVE);break;
                case "agent":
                    workers.execute(()->agent(id,j));break;
                default:answer(id,null,"Unknown operation.");
            }
        }catch(Exception e){if(saveId==key)pending=null;answer(key,null,"Android could not complete that action.");}
    }
    private void answer(final int id,final String value,final String error){
        runOnUiThread(()->{
            if(port==null)return;
            try{
                JSONObject res=new JSONObject().put("id",id).put(error==null?"value":"error",error==null?value:error);
                port.postMessage(new WebMessage(res.toString()));
            }catch(Exception ignored){}
        });
    }
    private void agent(int id,JSONObject j){
        HttpsURLConnection http=null;
        try {
            URL url=new URL(j.getString("url"));
            if(!"https".equals(url.getProtocol())||url.getUserInfo()!=null||url.getQuery()!=null||url.getRef()!=null)
                throw new IOException();
            byte[] data=j.getJSONObject("body").toString().getBytes("UTF-8");
            if(data.length>1000000)throw new IOException();
            http=(HttpsURLConnection)url.openConnection();http.setInstanceFollowRedirects(false);
            http.setUseCaches(false);http.setConnectTimeout(15000);http.setReadTimeout(110000);
            http.setDoOutput(true);http.setRequestMethod("POST");
            http.setRequestProperty("Content-Type","application/json");http.setRequestProperty("Accept","application/json");
            String token=j.optString("token","");
            if(token.length()>0)http.setRequestProperty("Authorization","Bearer "+token);
            http.setFixedLengthStreamingMode(data.length);
            try(OutputStream out=http.getOutputStream()){out.write(data);}
            int status=http.getResponseCode();
            if(status<200||status>=300){answer(id,null,"Agent returned HTTP "+status+". Check the URL, model and credentials.");return;}
            try(InputStream in=http.getInputStream();ByteArrayOutputStream buffer=new ByteArrayOutputStream()){
                byte[] chunk=new byte[8192];int len;
                while((len=in.read(chunk))!=-1){
                    if(buffer.size()+len>2000000){answer(id,null,"Agent response exceeds 2 MB.");return;}
                    buffer.write(chunk,0,len);
                }
                answer(id,buffer.toString("UTF-8"),null);
            }
        }catch(Exception e){answer(id,null,"Could not reach this agent. Check your HTTPS endpoint and network.");}
        finally{if(http!=null)http.disconnect();}
    }
    @Override public void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        if(req==PICK){
            Uri[] files=null;
            if(result==RESULT_OK&&data!=null){
                if(data.getClipData()!=null){
                    ClipData clip=data.getClipData();files=new Uri[clip.getItemCount()];
                    for(int i=0;i<files.length;i++)files[i]=clip.getItemAt(i).getUri();
                }else if(data.getData()!=null)files=new Uri[]{data.getData()};
                if(files!=null)for(Uri f:files)if(f==null||!"content".equals(f.getScheme())){files=null;break;}
            }
            if(files==null||files.length>120){answer(pickId,null,files==null?"Import cancelled.":"Choose up to 120 files.");return;}
            final Uri[] selected=files;
            final int id=pickId;
            workers.execute(()->readSelected(id,selected));
        }else if(req==SAVE&&pending!=null){
            final byte[] payload=pending;pending=null;final int id=saveId;
            if(result!=RESULT_OK||data==null||data.getData()==null){answer(id,null,"Export cancelled.");return;}
            final Uri file=data.getData();
            if(!"content".equals(file.getScheme())){answer(id,null,"Invalid destination.");return;}
            workers.execute(()->{
                try(OutputStream stream=getContentResolver().openOutputStream(file,"wt")){stream.write(payload);}
                catch(Exception e){answer(id,null,"Could not write the ZIP.");return;}
                answer(id,"Project ZIP saved.",null);
            });
        }
    }
    private void readSelected(int id,Uri[] uris){
        try{
            org.json.JSONArray result=new org.json.JSONArray();
            int total=0;
            for(Uri uri:uris){
                String name="import.txt";
                String col=android.provider.OpenableColumns.DISPLAY_NAME;
                try(android.database.Cursor cursor=getContentResolver().query(uri,new String[]{col},null,null,null)){
                    if(cursor!=null&&cursor.moveToFirst()&&!cursor.isNull(0))name=cursor.getString(0);
                }
                try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream buffer=new ByteArrayOutputStream()){
                    byte[] chunk=new byte[8192];int n;
                    while((n=in.read(chunk))!=-1){
                        total+=n;
                        if(total>2400000){answer(id,null,"Choose a smaller archive or fewer files.");return;}
                        buffer.write(chunk,0,n);
                    }
                    result.put(new JSONObject().put("name",name).put("bytes",Base64.encodeToString(buffer.toByteArray(),Base64.NO_WRAP)));
                }
            }
            answer(id,result.toString(),null);
        }catch(Exception ex){answer(id,null,"Could not read the selected files.");}
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.wolfBack ? window.wolfBack() : false",s->{
            if(!"true".equals(s))MainActivity.super.onBackPressed();
        });
    }
    @Override protected void onPause(){web.evaluateJavascript("window.save && window.save()",null);web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){
        workers.shutdownNow();if(port!=null){port.close();port=null;}web.destroy();super.onDestroy();
    }
}
