import { useRef } from "react";
import { Linking } from "react-native";
import WebView from "react-native-webview";
import { parseCartBridgeMessage, type CartBridgeStatus } from "@/lib/store-web";

const CART_TOGGLE_SCRIPT = `
(function () {
  var attempts = 0;
  var timer = setInterval(function () {
    attempts += 1;
    var button = document.querySelector('#elementor-menu-cart__toggle_button');
    if (button) {
      clearInterval(timer);
      button.click();
      if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mahdisperfume.cart', status: 'attempted' }));
      }
    } else if (attempts >= 20) {
      clearInterval(timer);
      if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'mahdisperfume.cart', status: 'unavailable' }));
      }
    }
  }, 250);
})();
true;
`;

type Props = {
  uri: string;
  openCartOnLoad: boolean;
  onLoadStart: () => void;
  onLoadEnd: () => void;
  onError: () => void;
  onCartOpenStatus?: (status: CartBridgeStatus) => void;
};

export function StoreWebSurface({ uri, openCartOnLoad, onLoadStart, onLoadEnd, onError, onCartOpenStatus }: Props) {
  const cartOpened = useRef(false);
  const webViewRef = useRef<WebView<object> | null>(null);

  return (
    <WebView
      source={{ uri }}
      style={{ flex: 1, backgroundColor: "#F8F5EF" }}
      javaScriptEnabled
      domStorageEnabled
      sharedCookiesEnabled
      thirdPartyCookiesEnabled
      setSupportMultipleWindows={false}
      originWhitelist={["https://*", "about:blank"]}
      onShouldStartLoadWithRequest={(request) => {
        if (request.url.startsWith("tel:") || request.url.startsWith("mailto:")) {
          void Linking.openURL(request.url).catch(() => undefined);
          return false;
        }
        return request.url.startsWith("https://") || request.url === "about:blank";
      }}
      onLoadStart={onLoadStart}
      onLoadEnd={() => {
        onLoadEnd();
        if (openCartOnLoad && !cartOpened.current) {
          cartOpened.current = true;
          setTimeout(() => {
            // Opens the WooCommerce mini-cart already wired into the store's own header.
            // The store owns cart content and session cookies; nothing is copied into app storage.
            webViewRef.current?.injectJavaScript(CART_TOGGLE_SCRIPT);
          }, 500);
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
      ref={webViewRef}
      allowsBackForwardNavigationGestures
      startInLoadingState={false}
      cacheEnabled
    />
  );
}
