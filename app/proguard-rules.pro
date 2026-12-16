# Keep line numbers so a crash stack trace stays readable in the release log.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# The WebView is created in code (AndroidView factory); nothing is reflective,
# but WebView subclasses are instantiated by the framework in some paths.
-keep class * extends android.webkit.WebView { *; }
-keep class * extends android.webkit.WebViewClient { *; }
-keep class * extends android.webkit.WebChromeClient { *; }

# org.json is part of the platform and stays untouched.
-dontwarn org.slf4j.impl.StaticLoggerBinder
