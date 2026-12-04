package app.clima.tempo;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.GeolocationPermissions;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String APP_SCHEME = "https";
    private static final String APP_HOST = "clima.local";
    private static final String APP_ORIGIN = APP_SCHEME + "://" + APP_HOST;
    private static final String WWW_PREFIX = "/assets/www/";
    private static final String APP_URL = APP_ORIGIN + WWW_PREFIX + "index.html";
    private static final int LOCATION_REQUEST = 7;

    private static final Map<String, String> MIME_TYPES = new HashMap<>();

    static {
        MIME_TYPES.put("html", "text/html");
        MIME_TYPES.put("css", "text/css");
        MIME_TYPES.put("js", "application/javascript");
        MIME_TYPES.put("webmanifest", "application/manifest+json");
        MIME_TYPES.put("json", "application/json");
        MIME_TYPES.put("png", "image/png");
        MIME_TYPES.put("svg", "image/svg+xml");
    }

    private WebView webView;
    private GeolocationPermissions.Callback locationCallback;
    private String locationOrigin;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);

        getWindow().setStatusBarColor(Color.parseColor("#080B14"));
        getWindow().setNavigationBarColor(Color.parseColor("#080B14"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#080B14"));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setGeolocationEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setLoadWithOverviewMode(false);
        settings.setUseWideViewPort(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null || !APP_SCHEME.equals(uri.getScheme()) || !APP_HOST.equals(uri.getHost())) {
                    return null;
                }

                String assetPath = resolveAssetPath(uri.getPath());
                if (assetPath == null) {
                    return notFoundResponse();
                }

                try {
                    InputStream stream = getAssets().open(assetPath);
                    String mimeType = mime(assetPath);
                    return new WebResourceResponse(
                            mimeType,
                            encoding(mimeType),
                            200,
                            "OK",
                            null,
                            stream);
                } catch (IOException error) {
                    return notFoundResponse();
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return true;

                String scheme = uri.getScheme();
                if (APP_SCHEME.equals(scheme) && APP_HOST.equals(uri.getHost())) {
                    return false;
                }

                if ("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception error) {
                        /* sem app para abrir o link */
                    }
                }
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (!isAppOrigin(origin)) {
                    callback.invoke(origin, false, false);
                    return;
                }

                if (hasLocationPermission()) {
                    callback.invoke(origin, true, false);
                    return;
                }

                clearPendingLocationCallback();
                locationCallback = callback;
                locationOrigin = origin;
                requestPermissions(
                        new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION},
                        LOCATION_REQUEST);
            }
        });

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    () -> {
                        if (webView != null && webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            finish();
                        }
                    });
        }

        setContentView(webView);
        webView.loadUrl(APP_URL);
    }

    private static String resolveAssetPath(String rawPath) {
        if (rawPath == null) return null;
        String path = rawPath.equals("/assets/www") ? WWW_PREFIX + "index.html" : rawPath;
        if (!path.startsWith(WWW_PREFIX)) return null;

        String relative = path.substring(WWW_PREFIX.length());
        if (relative.isEmpty()) relative = "index.html";
        if (relative.indexOf('\\') >= 0 || relative.indexOf('\0') >= 0) return null;

        String[] segments = relative.split("/");
        for (String segment : segments) {
            if (segment.isEmpty() || ".".equals(segment) || "..".equals(segment)) {
                return null;
            }
        }
        return "www/" + relative;
    }

    private static WebResourceResponse notFoundResponse() {
        byte[] body = "Arquivo não encontrado".getBytes(StandardCharsets.UTF_8);
        return new WebResourceResponse(
                "text/plain",
                "UTF-8",
                404,
                "Not Found",
                null,
                new ByteArrayInputStream(body));
    }

    private static boolean isAppOrigin(String origin) {
        if (origin == null) return false;
        Uri parsed = Uri.parse(origin);
        return APP_SCHEME.equals(parsed.getScheme()) && APP_HOST.equals(parsed.getHost());
    }

    private boolean hasLocationPermission() {
        if (Build.VERSION.SDK_INT < 23) return true;
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void clearPendingLocationCallback() {
        if (locationCallback != null) {
            locationCallback.invoke(locationOrigin, false, false);
            locationCallback = null;
            locationOrigin = null;
        }
    }

    private static String mime(String path) {
        int dot = path.lastIndexOf('.');
        if (dot < 0 || dot == path.length() - 1) return "application/octet-stream";
        String ext = path.substring(dot + 1).toLowerCase(Locale.ROOT);
        String resolved = MIME_TYPES.get(ext);
        return resolved != null ? resolved : "application/octet-stream";
    }

    private static String encoding(String mimeType) {
        if ("image/png".equals(mimeType) || "application/octet-stream".equals(mimeType)) {
            return null;
        }
        return "UTF-8";
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.evaluateJavascript("window.climaPause && window.climaPause();", null);
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            webView.evaluateJavascript("window.climaResume && window.climaResume();", null);
        }
    }

    @Override
    protected void onDestroy() {
        clearPendingLocationCallback();
        if (webView != null) {
            webView.stopLoading();
            if (webView.getParent() instanceof ViewGroup) {
                ((ViewGroup) webView.getParent()).removeView(webView);
            }
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode != LOCATION_REQUEST || locationCallback == null) return;
        boolean granted = false;
        for (int result : results) {
            if (result == PackageManager.PERMISSION_GRANTED) {
                granted = true;
                break;
            }
        }
        GeolocationPermissions.Callback callback = locationCallback;
        String origin = locationOrigin;
        locationCallback = null;
        locationOrigin = null;
        callback.invoke(origin, granted, false);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
