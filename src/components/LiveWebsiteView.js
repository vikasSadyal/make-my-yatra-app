import { useCallback, useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  Animated,
  BackHandler,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS, FONTS } from '../constants/theme';
import { COMPANY_INFO } from '../data/travelData';
import { useTheme } from '../hooks/useTheme';
import { WebsiteSkeleton } from './WebsiteSkeleton';

const EXTERNAL_SCHEMES = [
  'tel:',
  'mailto:',
  'sms:',
  'whatsapp:',
  'upi:',
  'tez:',
  'phonepe:',
  'paytmmp:',
  'intent:',
  'geo:',
];

function isExternalActionUrl(url) {
  if (!url) return false;
  const lower = url.toLowerCase();
  if (EXTERNAL_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
    return true;
  }
  if (
    lower.startsWith('https://wa.me/') ||
    lower.startsWith('https://api.whatsapp.com/') ||
    lower.startsWith('https://maps.app.goo.gl/')
  ) {
    return true;
  }
  return (
    (lower.startsWith('https://www.google.com/maps') ||
      lower.startsWith('https://maps.google.com/')) &&
    !lower.includes('output=embed')
  );
}

function stripHash(rawUrl) {
  if (!rawUrl) return '';
  const idx = rawUrl.indexOf('#');
  return idx >= 0 ? rawUrl.slice(0, idx) : rawUrl;
}

/**
 * Resilient WebView wrapper with shimmer Skeleton UI, slow-network warning,
 * auto-reconnect recovery, offline fallback switch, and native deep-linking.
 */
export function LiveWebsiteView({
  url,
  loadingBg,
  skeletonVariant,
  extraInjectedJs = '',
  handleHardwareBack = true,
  onErrorFallback,
}) {
  const { colors } = useTheme();
  const resolvedBg = loadingBg || colors.surface;
  const initialVariant =
    skeletonVariant || (url.includes('/flights') ? 'flights' : 'page');
  const webViewRef = useRef(null);
  const hasRevealedOnceRef = useRef(false);
  const lastBaseUrlRef = useRef(stripHash(url));
  const revealSafetyTimerRef = useRef(null);
  const slowTimerRef = useRef(null);
  const [skeletonOpacity] = useState(() => new Animated.Value(1));

  const [showSkeleton, setShowSkeleton] = useState(true);
  const [activeVariant, setActiveVariant] = useState(initialVariant);
  const [isSlowNetwork, setIsSlowNetwork] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [hasError, setHasError] = useState(false);

  const clearTimers = useCallback(() => {
    if (revealSafetyTimerRef.current) {
      clearTimeout(revealSafetyTimerRef.current);
      revealSafetyTimerRef.current = null;
    }
    if (slowTimerRef.current) {
      clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  }, []);

  const revealPage = useCallback(() => {
    clearTimers();
    hasRevealedOnceRef.current = true;
    setIsSlowNetwork(false);
    Animated.timing(skeletonOpacity, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setShowSkeleton(false);
      }
    });
  }, [clearTimers, skeletonOpacity]);

  const armTimers = useCallback(() => {
    clearTimers();
    setIsSlowNetwork(false);
    slowTimerRef.current = setTimeout(() => {
      setIsSlowNetwork(true);
    }, 4500);
    revealSafetyTimerRef.current = setTimeout(revealPage, 8000);
  }, [clearTimers, revealPage]);

  useEffect(() => {
    const startTimer = setTimeout(armTimers, 0);
    return () => {
      clearTimeout(startTimer);
      clearTimers();
    };
  }, [armTimers, clearTimers]);

  // Auto-recover when connectivity returns after an error
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;
      if (online && hasError) {
        setHasError(false);
        hasRevealedOnceRef.current = false;
        skeletonOpacity.stopAnimation();
        skeletonOpacity.setValue(1);
        setShowSkeleton(true);
        armTimers();
        webViewRef.current?.reload();
      }
    });
    return () => unsubscribe();
  }, [armTimers, hasError, skeletonOpacity]);

  // Android hardware back button navigates inside WebView history
  useEffect(() => {
    if (!handleHardwareBack) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack, handleHardwareBack]);

  const injectedBeforeLoad = `
    (function() {
      try {
        if (!window.location || window.location.protocol === 'about:') return;
        document.cookie = "tpwl_cookie_accepted=true;path=/;max-age=31536000";
        function postWhenPainted() {
          try {
            var banner = document.getElementById('tpwl-cookie-banner');
            if (banner) banner.style.display = 'none';
            ${extraInjectedJs}
            if (window.ReactNativeWebView) {
              requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                  window.ReactNativeWebView.postMessage('mmy_page_painted');
                });
              });
            }
          } catch (e) {}
        }
        function onLoaded() {
          try {
            var searchBox = document.getElementById('tpwl-search');
            if (!searchBox) {
              postWhenPainted();
              return;
            }
            function hasSearchInputs() {
              return Boolean(searchBox.querySelector('input, button, [role="combobox"]')) && searchBox.offsetHeight > 50;
            }
            if (hasSearchInputs()) {
              postWhenPainted();
              return;
            }
            var observer = new MutationObserver(function() {
              if (hasSearchInputs()) {
                observer.disconnect();
                postWhenPainted();
              }
            });
            observer.observe(searchBox, { childList: true, subtree: true });
            setTimeout(function() {
              observer.disconnect();
              postWhenPainted();
            }, 4500);
          } catch (e) {
            postWhenPainted();
          }
        }
        if (document.readyState === 'complete') {
          onLoaded();
        } else {
          window.addEventListener('load', onLoaded, { once: true });
        }
      } catch (e) {}
    })();
    true;
  `;

  const handleLoadStart = ({ nativeEvent }) => {
    const nextBase = stripHash(nativeEvent?.url || '');
    if (!nextBase || nextBase === 'about:blank') return;

    if (!hasRevealedOnceRef.current) {
      lastBaseUrlRef.current = nextBase;
      return;
    }

    if (nextBase === lastBaseUrlRef.current) return;
    lastBaseUrlRef.current = nextBase;

    const isHome =
      nextBase === 'https://makesmyyatra.com/' ||
      nextBase === 'https://makesmyyatra.com';
    const isFlights = nextBase.includes('/flights');
    setActiveVariant(isHome ? 'home' : isFlights ? 'flights' : 'page');
    skeletonOpacity.stopAnimation();
    skeletonOpacity.setValue(1);
    setShowSkeleton(true);
    armTimers();
  };

  const handleRetry = () => {
    clearTimers();
    setHasError(false);
    hasRevealedOnceRef.current = false;
    setActiveVariant(initialVariant);
    skeletonOpacity.stopAnimation();
    skeletonOpacity.setValue(1);
    setShowSkeleton(true);
    armTimers();
    webViewRef.current?.reload();
  };

  if (hasError) {
    return (
      <View style={[styles.errorWrap, { backgroundColor: colors.surface }]}>
        <Text style={[styles.errorTitle, { color: colors.ink }]}>
          Weak or Offline Connection
        </Text>
        <Text style={[styles.errorText, { color: colors.muted }]}>
          Unable to load the live page right now. You can retry, switch to
          saved offline details, or call 24×7 support.
        </Text>
        <View style={styles.errorActions}>
          <Pressable
            onPress={handleRetry}
            style={[styles.retryBtn, { backgroundColor: colors.blue }]}
          >
            <Text style={styles.retryBtnText}>Retry</Text>
          </Pressable>
          {onErrorFallback ? (
            <Pressable
              onPress={onErrorFallback}
              style={[
                styles.offlineBtn,
                {
                  backgroundColor: colors.goldSoftBg,
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <Text
                style={[styles.offlineBtnText, { color: colors.goldDark }]}
              >
                Use Offline Mode
              </Text>
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
          style={styles.callLink}
        >
          <Text style={[styles.callLinkText, { color: colors.blue }]}>
            Call 24×7 Support: {COMPANY_INFO.phone}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: resolvedBg }]}>
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        cacheEnabled
        cacheMode="LOAD_DEFAULT"
        allowsBackForwardNavigationGestures
        pullToRefreshEnabled
        setSupportMultipleWindows={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        injectedJavaScriptBeforeContentLoaded={injectedBeforeLoad}
        onMessage={(event) => {
          if (event.nativeEvent.data === 'mmy_page_painted') {
            revealPage();
          }
        }}
        onNavigationStateChange={(navState) => {
          setCanGoBack(Boolean(navState.canGoBack));
        }}
        onShouldStartLoadWithRequest={(request) => {
          if (isExternalActionUrl(request.url)) {
            Linking.openURL(request.url).catch(() => {});
            return false;
          }
          return true;
        }}
        onLoadStart={handleLoadStart}
        onLoadEnd={() => {
          if (!lastBaseUrlRef.current.includes('/flights')) {
            revealPage();
          }
        }}
        onError={() => {
          clearTimers();
          setHasError(true);
          if (onErrorFallback) onErrorFallback();
        }}
        onHttpError={(event) => {
          if (event.nativeEvent.statusCode >= 500) {
            clearTimers();
            setHasError(true);
            if (onErrorFallback) onErrorFallback();
          }
        }}
      />

      {showSkeleton ? (
        <Animated.View
          pointerEvents={isSlowNetwork ? 'box-none' : 'none'}
          style={[
            styles.skeletonOverlay,
            { opacity: skeletonOpacity, backgroundColor: resolvedBg },
          ]}
        >
          <WebsiteSkeleton variant={activeVariant} backgroundColor={resolvedBg} />
          {isSlowNetwork ? (
            <View
              style={[
                styles.slowBanner,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <Text style={[styles.slowTitle, { color: colors.ink }]}>
                Slow network detected…
              </Text>
              <View style={styles.slowActions}>
                {onErrorFallback ? (
                  <Pressable
                    onPress={onErrorFallback}
                    style={[styles.slowBtn, { backgroundColor: colors.blue }]}
                  >
                    <Text style={styles.slowBtnText}>Use Offline View</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
                  style={[
                    styles.slowCallBtn,
                    {
                      backgroundColor: colors.goldSoftBg,
                      borderColor: colors.goldBorder,
                    },
                  ]}
                >
                  <Text
                    style={[styles.slowCallText, { color: colors.goldDark }]}
                  >
                    Call Support
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  skeletonOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  slowBanner: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    shadowColor: '#1b2a4a',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    gap: 10,
  },
  slowTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.ink,
    textAlign: 'center',
  },
  slowActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  slowBtn: {
    backgroundColor: COLORS.blue,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  slowBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  slowCallBtn: {
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  slowCallText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.goldDark,
  },
  errorWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.surface,
    gap: 10,
  },
  errorTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  errorText: {
    fontFamily: FONTS.medium,
    fontSize: 13.5,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  retryBtn: {
    backgroundColor: COLORS.blue,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
  },
  retryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  offlineBtn: {
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  offlineBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.goldDark,
  },
  callLink: {
    marginTop: 8,
    padding: 6,
  },
  callLinkText: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.blue,
  },
});
