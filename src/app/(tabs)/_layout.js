import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../../constants/theme';
import { useTheme } from '../../hooks/useTheme';
import { tapSelection } from '../../utils/haptics';

const NAV_TABS = [
  { key: 'index', label: 'Home', icon: 'home-outline' },
  { key: 'trips', label: 'My Trips', icon: 'briefcase-outline' },
  { key: 'packages', label: 'Offers', icon: 'pricetag-outline' },
  { key: 'cabs', label: 'Cabs', icon: 'car-outline' },
];

/**
 * Custom floating dark pill + separate Help MMY circular FAB matching makesmyyatra.com.
 */
function WebsiteFloatingBar({ state }) {
  const insets = useSafeAreaInsets();
  const activeRoute = state.routes[state.index]?.name;

  const handleTabPress = (tabKey) => {
    tapSelection();
    if (tabKey === 'cabs') {
      router.push({
        pathname: '/service/[tab]',
        params: { tab: 'outstation-cabs' },
      });
      return;
    }
    if (tabKey === 'packages') {
      router.push({ pathname: '/packages', params: { category: 'all' } });
      return;
    }
    router.navigate(`/${tabKey === 'index' ? '' : tabKey}`);
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.barContainer,
        { bottom: Math.max(10, insets.bottom + 6) },
      ]}
    >
      {/* Left Floating Dark Pill */}
      <View style={styles.pillNav}>
        {NAV_TABS.map((tab) => {
          const isFocused = activeRoute === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => handleTabPress(tab.key)}
              style={[styles.pillItem, isFocused && styles.pillItemActive]}
            >
              <Ionicons
                name={tab.icon}
                size={20}
                color={isFocused ? COLORS.goldBright : '#FFFFFF'}
              />
              <Text
                style={[
                  styles.pillLabel,
                  isFocused && styles.pillLabelActive,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Right Circular Help MMY FAB */}
      <Pressable
        onPress={() => {
          tapSelection();
          router.navigate('/support');
        }}
      >
        <LinearGradient
          colors={['#2b4a8a', '#0e1b3d']}
          start={{ x: 0.2, y: 0.2 }}
          end={{ x: 0.9, y: 0.9 }}
          style={[
            styles.helpFab,
            activeRoute === 'support' && styles.helpFabActive,
          ]}
        >
          <Ionicons name="headset-outline" size={22} color="#FFFFFF" />
          <Text style={styles.helpFabText}>Help MMY</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

/**
 * Bottom tab navigator with website-matched floating bar and clean sub-screen headers.
 */
export default function TabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <WebsiteFloatingBar {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerShadowVisible: false,
        headerTintColor: colors.ink,
        headerTitleStyle: {
          fontFamily: FONTS.extraBold,
          fontSize: 18,
          color: colors.ink,
        },
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="index" options={{ headerShown: false }} />
      <Tabs.Screen name="trips" options={{ headerTitle: 'My Trips' }} />
      <Tabs.Screen
        name="packages"
        options={{ headerTitle: 'Offers & Packages' }}
      />
      <Tabs.Screen
        name="support"
        options={{ headerTitle: 'Help & Policies' }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  barContainer: {
    position: 'absolute',
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pillNav: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(40, 36, 30, 0.94)',
    borderRadius: 34,
    paddingVertical: 6,
    paddingHorizontal: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  pillItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: 26,
  },
  pillItemActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  pillLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10.5,
    color: '#FFFFFF',
  },
  pillLabelActive: {
    color: COLORS.goldBright,
  },
  helpFab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    shadowColor: '#0e1b3d',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  helpFabActive: {
    borderColor: COLORS.goldBright,
  },
  helpFabText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9.5,
    color: '#FFFFFF',
  },
});
