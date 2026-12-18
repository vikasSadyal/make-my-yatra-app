import { useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import NetInfo from '@react-native-community/netinfo';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LiveWebsiteView } from '../../components/LiveWebsiteView';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { COMPANY_INFO, PORTAL_PAGES } from '../../data/travelData';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../hooks/useTheme';

/**
 * Portal & policy screen loading live makesmyyatra.com pages when online,
 * with local cached details if disconnected.
 */
export default function PortalPageScreen() {
  const { slug } = useLocalSearchParams();
  const { isOnline } = useNetworkStatus();
  const { colors } = useTheme();
  const [liveFailed, setLiveFailed] = useState(false);
  const page = typeof slug === 'string' ? PORTAL_PAGES[slug] : null;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;
      if (online) {
        setLiveFailed(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (!page) {
    return (
      <ScreenShell>
        <Text style={styles.title}>Page not found</Text>
        <Pressable onPress={() => router.back()} style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>Back to Home</Text>
        </Pressable>
      </ScreenShell>
    );
  }

  if (isOnline && !liveFailed) {
    return (
      <SafeAreaView
        style={[styles.liveContainer, { backgroundColor: colors.surface }]}
        edges={['left', 'right', 'bottom']}
      >
        <Stack.Screen options={{ title: page.title }} />
        <LiveWebsiteView
          url={page.url}
          onErrorFallback={() => setLiveFailed(true)}
        />
      </SafeAreaView>
    );
  }

  return (
    <ScreenShell>
      <Stack.Screen options={{ title: page.title }} />

      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.title, { color: colors.ink }]}>{page.title}</Text>
        <Text style={[styles.subtitle, { color: colors.goldDark }]}>
          {page.subtitle}
        </Text>

        <View style={styles.listBox}>
          {page.highlights.map((point) => (
            <View key={point} style={styles.pointRow}>
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={colors.emeraldText}
                style={styles.pointIcon}
              />
              <Text style={[styles.pointText, { color: colors.textSecondary }]}>
                {point}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
          style={[styles.callBtn, { backgroundColor: colors.blue }]}
        >
          <Text style={styles.callBtnText}>Call {COMPANY_INFO.phone}</Text>
        </Pressable>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  liveContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    gap: 12,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.ink,
  },
  subtitle: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.goldDark,
  },
  listBox: {
    gap: 10,
    paddingVertical: 4,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  pointIcon: {
    marginTop: 2,
  },
  pointText: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  callBtn: {
    backgroundColor: COLORS.blue,
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 4,
  },
  callBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
  },
  secondaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.blue,
  },
});

