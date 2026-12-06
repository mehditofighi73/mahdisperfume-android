import { forwardRef, useImperativeHandle, useRef } from "react";
import { Linking } from "react-native";
import WebView from "react-native-webview";
import { parseCartBridgeMessage, shouldOpenNativeMiniCart, type CartBridgeStatus, type StoreWebSurfaceHandle } from "@/lib/store-web";

const cartToggleScript = `
(function () {
  if (location.protocol !== 'https:' || location.hostname.toLowerCase() !== 'mahdisperfume.com') return;
  var attempts = 0;
  var finished = false;
  function report(status) {
    if (finished) return;
    finished = true;
    if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mahdisperfume.cart', status: status }));
    }
  }
  function isOpen(button, panel) {
    var expanded = button && button.getAttribute('aria-expanded') === 'true';
    var visible = panel && panel.getAttribute('aria-hidden') === 'false';
    return Boolean(expanded || visible);
  }
  var timer = setInterval(function () {
    attempts += 1;
    var button = document.querySelector('#elementor-menu-cart__toggle_button');
    var panel = document.querySelector('.elementor-menu-cart__container');
    if (!button && attempts >= 20) {
      clearInterval(timer);
      report('unavailable');
      return;
    }
    if (button && attempts === 1 && !isOpen(button, panel)) button.click();
    if (button && isOpen(button, panel)) {
      clearInterval(timer);
      report('opened');
      return;
    }
    if (attempts >= 24) {
      clearInterval(timer);
      report('not-open');
    }
  }, 250);
})();
true;
`;

function nativeEnhancementScript(keepCartHeader: boolean): string {
  const safeChromeRules = keepCartHeader
    ? ".elementor-location-footer{display:none!important}"
    : ".elementor-location-header,.elementor-location-footer{display:none!important}";
  return `
(function(){
  if(location.protocol !== 'https:' || location.hostname.toLowerCase() !== 'mahdisperfume.com') return;
  var css='html,body{background:#F8F5EF!important;overscroll-behavior:none!important;-webkit-overflow-scrolling:touch!important}body{margin:0!important;-webkit-tap-highlight-color:transparent!important}*{-webkit-user-select:none!important;user-select:none!important}input,textarea,select,option,[contenteditable="true"],.woocommerce form,.elementor-menu-cart__main{-webkit-user-select:text!important;user-select:text!important}'+${JSON.stringify(safeChromeRules)};
  function apply(){var style=document.getElementById('mahdisperfume-native-style');if(!style){style=document.createElement('style');style.id='mahdisperfume-native-style';(document.head||document.documentElement).appendChild(style)}if(style.textContent!==css)style.textContent=css;}
  apply();
  new MutationObserver(apply).observe(document.documentElement,{childList:true,subtree:true});
})();
true;
`;
}

type Props = {
  uri: string;
  openCartOnLoad: boolean;
  onLoadStart: () => void;
  onLoadEnd: () => void;
  onError: () => void;
  onCartOpenStatus?: (status: CartBridgeStatus) => void;
};

export const StoreWebSurface = forwardRef<StoreWebSurfaceHandle, Props>(function StoreWebSurface(
  { uri, openCartOnLoad, onLoadStart, onLoadEnd, onError, onCartOpenStatus },
  ref,
) {
  const cartBridgeStarted = useRef(false);
  const canGoBack = useRef(false);
  const webViewRef = useRef<WebView<object> | null>(null);

  useImperativeHandle(ref, () => ({
    goBack() {
      if (!canGoBack.current) return false;
      webViewRef.current?.goBack();
      return true;
    },
  }), []);

  return (
    <WebView
      ref={webViewRef}
      source={{ uri }}
      style={{ flex: 1, backgroundColor: "#F8F5EF" }}
      javaScriptEnabled
      domStorageEnabled
      sharedCookiesEnabled
      thirdPartyCookiesEnabled
      setSupportMultipleWindows={false}
      originWhitelist={["https://*", "about:blank"]}
      injectedJavaScriptBeforeContentLoaded={nativeEnhancementScript(openCartOnLoad)}
      onShouldStartLoadWithRequest={(request) => {
        if (request.url.startsWith("tel:") || request.url.startsWith("mailto:")) {
          void Linking.openURL(request.url).catch(() => undefined);
          return false;
        }
        // Keep HTTPS redirects (including payment providers) available to checkout.
        return request.url.startsWith("https://") || request.url === "about:blank";
      }}
      onNavigationStateChange={(navigation) => { canGoBack.current = navigation.canGoBack; }}
      onLoadStart={onLoadStart}
      onLoadEnd={({ nativeEvent }) => {
        onLoadEnd();
        if (shouldOpenNativeMiniCart(openCartOnLoad, cartBridgeStarted.current, nativeEvent.url)) {
          cartBridgeStarted.current = true;
          setTimeout(() => webViewRef.current?.injectJavaScript(cartToggleScript), 500);
        }
      }}
      onError={onError}
      onMessage={({ nativeEvent }) => {
        const status = parseCartBridgeMessage(nativeEvent.data);
        if (status) onCartOpenStatus?.(status);
      }}
      onHttpError={({ nativeEvent }) => {
        if (nativeEvent.statusCode >= 500) onError();
      }}
      allowsBackForwardNavigationGestures
      startInLoadingState={false}
      cacheEnabled
    />
  );
});
