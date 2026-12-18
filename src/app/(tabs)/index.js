import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { OfferCardsStrip } from '../../components/OfferCardsStrip';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, FONTS } from '../../constants/theme';
import { COMPANY_INFO, TRAVEL_CATALOG } from '../../data/travelData';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../hooks/useTheme';
import { useTravelerProfile } from '../../hooks/useTravelerProfile';
import { syncCatalogWithFallback } from '../../services/travelApi';
import { notifySuccess, tapLight } from '../../utils/haptics';

const HERO_MOUNTAINS = require('../../../assets/hero-mountains.jpg');

const SEARCH_SHORTCUTS = [
  {
    id: 'sc-manali',
    title: 'Hotels & Homestays in Manali',
    subtitle: 'Mountain stays • Pine Valley & Mall Road',
    icon: 'business-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'hotels' } },
  },
  {
    id: 'sc-shimla',
    title: 'Resorts & Cabs in Shimla',
    subtitle: 'Hill stays & Una/Chandigarh cab routes',
    icon: 'car-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'outstation-cabs' } },
  },
  {
    id: 'sc-goa',
    title: 'Hotels in Goa & Jaipur',
    subtitle: 'Boutique coastal & heritage stays',
    icon: 'bed-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'hotels' } },
  },
  {
    id: 'sc-flights',
    title: 'Domestic & International Flights',
    subtitle: 'DEL, IXC, KUU, DXB, IST, LON, NYC',
    icon: 'airplane-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'flights' } },
  },
];

const ALL_SUGGESTIONS = [
  ...SEARCH_SHORTCUTS,
  ...TRAVEL_CATALOG.map((item) => ({
    id: item.id,
    title: item.title,
    subtitle: item.subtitle,
    searchKey: `${item.title} ${item.subtitle}`.toLowerCase(),
    icon:
      item.category === 'flights'
        ? 'airplane-outline'
        : item.category === 'hotels'
          ? 'business-outline'
          : 'car-outline',
    route: {
      pathname: '/package/[id]',
      params: { id: item.id, customTitle: item.title },
    },
  })),
].map((entry) => ({
  ...entry,
  searchKey: entry.searchKey || `${entry.title} ${entry.subtitle}`.toLowerCase(),
}));

const TOP_TILES = [
  {
    id: 'flights',
    label: 'Flights',
    icon: 'airplane-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'flights' } },
  },
  {
    id: 'hotels',
    label: 'Hotels',
    icon: 'business-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'hotels' } },
  },
  {
    id: 'packages',
    label: 'Holiday\nPackages',
    icon: 'palm-tree',
    iconSet: 'mci',
    route: { pathname: '/packages', params: { category: 'all' } },
  },
  {
    id: 'trains',
    label: 'Trains',
    icon: 'train-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'trains' } },
  },
];

const GRID_TILES = [
  {
    id: 'airport-cabs',
    label: 'Airport\nCabs & Rentals',
    icon: 'car-sport-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'airport-cabs' } },
  },
  {
    id: 'villas',
    label: 'Villas &\nHomestays',
    icon: 'home-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'villas' } },
  },
  {
    id: 'outstation-cabs',
    label: 'Outstation\nCabs',
    icon: 'car-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'outstation-cabs' } },
  },
  {
    id: 'forex',
    label: 'Forex Card\n& Currency',
    icon: 'cash-outline',
    route: '/settings',
  },
  {
    id: 'tours',
    label: 'Tours &\nAttractions',
    icon: 'compass-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'tours' } },
  },
  {
    id: 'hourly',
    label: 'Hourly\nStays',
    icon: 'time-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'hourly' } },
  },
  {
    id: 'insurance',
    label: 'Travel\nInsurance',
    icon: 'shield-checkmark-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'insurance' } },
  },
  {
    id: 'getaways',
    label: 'Nearby\nGetaways',
    icon: 'map-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'getaways' } },
  },
  {
    id: 'gifts',
    label: 'Gift Cards',
    icon: 'gift-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'gifts' } },
  },
  {
    id: 'flight-status',
    label: 'Flight\nStatus',
    icon: 'airplane-outline',
    route: { pathname: '/service/[tab]', params: { tab: 'flights' } },
  },
  {
    id: 'pnr-status',
    label: 'PNR Status',
    icon: 'receipt-outline',
    route: '/trips',
  },
];

const DRAWER_LINKS = [
  { id: 'home', label: 'Home', icon: 'home-outline', action: 'close' },
  {
    id: 'list-property',
    label: 'List Your Property',
    icon: 'business-outline',
    route: { pathname: '/portal/[slug]', params: { slug: 'list-property' } },
  },
  {
    id: 'mmy-sathi',
    label: 'MMY Sathi',
    icon: 'key-outline',
    route: { pathname: '/portal/[slug]', params: { slug: 'mmy-sathi' } },
  },
  {
    id: 'customer-login',
    label: 'Customer Sign In',
    icon: 'person-circle-outline',
    route: '/login',
  },
  {
    id: 'my-trips',
    label: 'My Trips (Offline & Live)',
    icon: 'briefcase-outline',
    route: '/trips',
  },
  {
    id: 'about-us',
    label: 'About Us',
    icon: 'information-circle-outline',
    route: { pathname: '/portal/[slug]', params: { slug: 'about-us' } },
  },
  {
    id: 'refund-policy',
    label: 'Refund Policy',
    icon: 'document-text-outline',
    route: { pathname: '/portal/[slug]', params: { slug: 'refund-policy' } },
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'settings-outline',
    route: '/settings',
  },
];

/**
 * Website-matched Native Home Screen routing dynamically between
 * offline-capable native screens and live WebView service flows.
 */
export default function HomeScreen() {
  const { isOnline } = useNetworkStatus();
  const { colors } = useTheme();
  const { profile, updateProfile } = useTravelerProfile();
  const { user, isSignedIn } = useCustomerAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [draftEmail, setDraftEmail] = useState(profile.email);

  const handleRefresh = async () => {
    setRefreshing(true);
    await syncCatalogWithFallback(isOnline);
    setRefreshing(false);
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const autocompleteSuggestions = trimmedQuery
    ? ALL_SUGGESTIONS.filter((entry) =>
        entry.searchKey.includes(trimmedQuery)
      ).slice(0, 5)
    : [];

  const openSuggestion = (route) => {
    tapLight();
    setSearchQuery('');
    router.push(route);
  };

  const openProfileEditor = () => {
    tapLight();
    setDraftName(profile.name);
    setDraftPhone(profile.phone);
    setDraftEmail(profile.email);
    setMenuOpen(false);
    setProfileOpen(true);
  };

  const handleSaveProfile = () => {
    updateProfile({
      name: draftName,
      phone: draftPhone,
      email: draftEmail,
    });
    notifySuccess();
    setProfileOpen(false);
  };

  const handleSearchSubmit = () => {
    tapLight();
    if (autocompleteSuggestions.length > 0) {
      openSuggestion(autocompleteSuggestions[0].route);
      return;
    }
    const q = trimmedQuery;
    if (q.includes('flight')) {
      router.push({ pathname: '/service/[tab]', params: { tab: 'flights' } });
    } else if (q.includes('cab') || q.includes('taxi')) {
      router.push({
        pathname: '/service/[tab]',
        params: { tab: 'outstation-cabs' },
      });
    } else if (q.includes('hotel') || q.includes('stay') || q.includes('villa')) {
      router.push({ pathname: '/service/[tab]', params: { tab: 'hotels' } });
    } else {
      router.push({ pathname: '/packages', params: { category: 'all' } });
    }
  };

  return (
    <ScreenShell topSafe refreshing={refreshing} onRefresh={handleRefresh}>
      {/* Top 24x7 Support Strip + Signal Dot */}
      <View style={styles.supportStrip}>
        <Pressable
          onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
          style={styles.supportLink}
        >
          <Ionicons name="call-outline" size={13} color={colors.emeraldText} />
          <Text
            style={[styles.supportText, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            24×7 Traveler Support: {COMPANY_INFO.phone}
          </Text>
        </Pressable>

        <View
          style={[
            styles.signalDot,
            isOnline ? styles.signalOnline : styles.signalOffline,
          ]}
        />
      </View>

      {/* Mobile Header Row matching makesmyyatra.com */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Pressable
            onPress={() => {
              tapLight();
              setMenuOpen(true);
            }}
            style={styles.menuButton}
            accessibilityLabel="Open menu"
          >
            <Ionicons name="menu" size={26} color={colors.ink} />
            <View
              style={[styles.menuDot, { borderColor: colors.surface }]}
            />
          </Pressable>
          <LinearGradient
            colors={[colors.pillGradStart, colors.pillGradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.mmyPill, { borderColor: colors.pillBorder }]}
          >
            <Text style={styles.mmyEmoji}>⛰️</Text>
            <Text style={[styles.mmyPillText, { color: colors.ink }]}>MMY</Text>
          </LinearGradient>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/portal/[slug]',
                params: { slug: 'mmy-sathi' },
              })
            }
          >
            <Text style={[styles.sathiText, { color: colors.blue }]}>
              MMY Sathi
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/trips')}
            style={[styles.tripsPill, { backgroundColor: colors.bizBg }]}
          >
            <Text style={[styles.tripsPillText, { color: colors.bizText }]}>
              My Trips
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Blue-Outlined Search Box + Instant Autocomplete */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.card,
              borderColor: colors.searchBorder,
            },
          ]}
        >
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            placeholder="Explore your next adventure in India..."
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.ink }]}
          />
          {searchQuery ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={styles.clearSearchBtn}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleSearchSubmit}
            style={[
              styles.searchIconBtn,
              { borderColor: colors.searchIconRing },
            ]}
            accessibilityLabel="Search travel options"
          >
            <Ionicons
              name="search-outline"
              size={19}
              color={colors.searchIconRing}
            />
          </Pressable>
        </View>

        {autocompleteSuggestions.length > 0 ? (
          <View
            style={[
              styles.autocompleteBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.primaryBorder,
              },
            ]}
          >
            {autocompleteSuggestions.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => openSuggestion(item.route)}
                style={[
                  styles.autocompleteRow,
                  { borderBottomColor: colors.line },
                ]}
              >
                <Ionicons name={item.icon} size={17} color={colors.blue} />
                <View style={styles.autocompleteTextWrap}>
                  <Text
                    style={[styles.autocompleteTitle, { color: colors.ink }]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[styles.autocompleteSub, { color: colors.muted }]}
                    numberOfLines={1}
                  >
                    {item.subtitle}
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={14} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {/* 4 Top Featured Cream-Gold Tiles */}
      <View style={styles.topTilesRow}>
        {TOP_TILES.map((tile) => (
          <Pressable
            key={tile.id}
            onPress={() => {
              tapLight();
              router.push(tile.route);
            }}
            style={styles.topTileWrap}
          >
            <LinearGradient
              colors={[colors.tileGradStart, colors.tileGradEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={[styles.topTile, { borderColor: colors.tileBorder }]}
            >
              {tile.iconSet === 'mci' ? (
                <MaterialCommunityIcons
                  name={tile.icon}
                  size={28}
                  color={colors.goldDark}
                />
              ) : (
                <Ionicons name={tile.icon} size={27} color={colors.goldDark} />
              )}
              <Text style={[styles.topTileLabel, { color: colors.ink }]}>
                {tile.label}
              </Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>

      {/* 11-Tile Service Grid Container + Bottom Notch */}
      <View style={styles.gridWrapper}>
        <View
          style={[
            styles.gridCard,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          {GRID_TILES.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                tapLight();
                router.push(item.route);
              }}
              style={styles.gridCell}
            >
              <Ionicons name={item.icon} size={23} color={colors.goldDark} />
              <Text style={[styles.gridLabel, { color: colors.textSecondary }]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <View
          style={[
            styles.notch,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <Ionicons name="chevron-up" size={15} color={colors.gold} />
        </View>
      </View>

      {/* Original Offers matching makesmyyatra.com/#offerCards */}
      <View style={styles.offersHeader}>
        <Text style={[styles.offersHeading, { color: colors.ink }]}>Offers</Text>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/packages', params: { category: 'all' } })
          }
        >
          <Text style={[styles.viewAllText, { color: colors.blue }]}>
            View All
          </Text>
        </Pressable>
      </View>

      <OfferCardsStrip />

      {/* Himachal & North India Visual Banner (cached locally for offline beauty) */}
      <Pressable
        onPress={() => {
          tapLight();
          router.push({ pathname: '/service/[tab]', params: { tab: 'hotels' } });
        }}
      >
        <View style={styles.heroBanner}>
          <Image
            source={HERO_MOUNTAINS}
            resizeMode="cover"
            style={StyleSheet.absoluteFillObject}
          />
          <LinearGradient
            colors={['rgba(15, 23, 42, 0.08)', 'rgba(15, 23, 42, 0.78)']}
            style={styles.heroOverlay}
          >
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>HIMACHAL &amp; NORTH INDIA</Text>
            </View>
            <Text style={styles.heroTitle}>
              Manali, Shimla &amp; Hill Route Stays
            </Text>
            <Text style={styles.heroSub}>
              Verified mountain homestays &amp; cabs • Tap to explore
            </Text>
          </LinearGradient>
        </View>
      </Pressable>

      {/* Hamburger Side Menu Modal */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[styles.drawerCard, { backgroundColor: colors.surface }]}
          >
            <View style={styles.drawerHeader}>
              <LinearGradient
                colors={[colors.pillGradStart, colors.pillGradEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.mmyPill, { borderColor: colors.pillBorder }]}
              >
                <Text style={styles.mmyEmoji}>⛰️</Text>
                <Text style={[styles.mmyPillText, { color: colors.ink }]}>
                  Makes My Yatra
                </Text>
              </LinearGradient>
              <Pressable
                onPress={() => setMenuOpen(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={22} color={colors.ink} />
              </Pressable>
            </View>

            <Pressable
              onPress={openProfileEditor}
              style={[
                styles.profileDrawerCard,
                {
                  backgroundColor: colors.primaryLight,
                  borderColor: colors.primaryBorder,
                },
              ]}
            >
              <Ionicons
                name="person-circle"
                size={28}
                color={colors.blue}
              />
              <View style={styles.profileDrawerText}>
                <Text
                  style={[styles.profileDrawerName, { color: colors.ink }]}
                >
                  {isSignedIn
                    ? user?.name || profile.name || 'Signed In Customer'
                    : profile.name || 'Saved Traveler Profile'}
                </Text>
                <Text
                  style={[
                    styles.profileDrawerSub,
                    {
                      color: isSignedIn
                        ? colors.emeraldText
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {isSignedIn
                    ? `Signed in • ${user?.email || user?.phone || profile.phone || 'Tap to edit details'}`
                    : profile.phone
                      ? `${profile.phone} • Tap to edit`
                      : 'Save Name & Phone for 1-tap booking'}
                </Text>
              </View>
              <Ionicons name="create-outline" size={16} color={colors.muted} />
            </Pressable>

            {DRAWER_LINKS.map((link) => (
              <Pressable
                key={link.id}
                onPress={() => {
                  tapLight();
                  setMenuOpen(false);
                  if (link.route) {
                    router.push(link.route);
                  }
                }}
                style={[styles.drawerItem, { borderBottomColor: colors.line }]}
              >
                <Ionicons name={link.icon} size={20} color={colors.blue} />
                <Text style={[styles.drawerLabel, { color: colors.ink }]}>
                  {link.id === 'customer-login' && isSignedIn
                    ? 'Customer Account'
                    : link.label}
                </Text>
              </Pressable>
            ))}

            <View style={styles.drawerFooter}>
              <Text style={[styles.drawerFooterText, { color: colors.muted }]}>
                {COMPANY_INFO.headquarters} • {COMPANY_INFO.phone}
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.backdropTap}
            onPress={() => setMenuOpen(false)}
          />
        </View>
      </Modal>

      {/* Saved Traveler Profile Modal */}
      <Modal
        visible={profileOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileOpen(false)}
      >
        <View style={styles.currencyBackdrop}>
          <View
            style={[styles.profileModal, { backgroundColor: colors.card }]}
          >
            <Text style={[styles.currencyModalTitle, { color: colors.ink }]}>
              Traveler Profile
            </Text>
            <Text style={[styles.profileHelper, { color: colors.muted }]}>
              Saved locally on your phone to pre-fill booking and callback forms.
            </Text>
            <TextInput
              value={draftName}
              onChangeText={setDraftName}
              placeholder="Full Name"
              placeholderTextColor={colors.muted}
              style={[
                styles.profileInput,
                {
                  color: colors.ink,
                  backgroundColor: colors.background,
                  borderColor: colors.inputBorder,
                },
              ]}
            />
            <TextInput
              value={draftPhone}
              onChangeText={setDraftPhone}
              placeholder="Mobile Number (+91 ...)"
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
              style={[
                styles.profileInput,
                {
                  color: colors.ink,
                  backgroundColor: colors.background,
                  borderColor: colors.inputBorder,
                },
              ]}
            />
            <TextInput
              value={draftEmail}
              onChangeText={setDraftEmail}
              placeholder="Email Address (optional)"
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              style={[
                styles.profileInput,
                {
                  color: colors.ink,
                  backgroundColor: colors.background,
                  borderColor: colors.inputBorder,
                },
              ]}
            />
            <Pressable
              onPress={handleSaveProfile}
              style={[styles.saveProfileBtn, { backgroundColor: colors.blue }]}
            >
              <Text style={styles.saveProfileBtnText}>Save Profile</Text>
            </Pressable>
            <Pressable
              onPress={() => setProfileOpen(false)}
              style={styles.currencyCancel}
            >
              <Text style={[styles.currencyCancelText, { color: colors.muted }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  supportStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 2,
  },
  supportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  supportText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  stripRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  currencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.background,
  },
  currencyText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.ink,
  },
  signalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  signalOnline: {
    backgroundColor: '#16a34a',
  },
  signalOffline: {
    backgroundColor: '#d97706',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  menuButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuDot: {
    position: 'absolute',
    top: 2,
    right: 1,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#e11d48',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  mmyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
  },
  mmyEmoji: {
    fontSize: 15,
    lineHeight: 18,
  },
  mmyPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: '#1b1d22',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sathiText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.blue,
  },
  tripsPill: {
    backgroundColor: COLORS.bizBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tripsPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12.5,
    color: COLORS.bizText,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.searchBorder,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 6,
    gap: 8,
    shadowColor: COLORS.searchBorder,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.ink,
    paddingVertical: 8,
  },
  searchIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: COLORS.searchIconRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTilesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  topTileWrap: {
    flex: 1,
  },
  topTile: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 88,
    borderWidth: 1,
    borderColor: '#ecdcb3',
  },
  topTileLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.ink,
    textAlign: 'center',
    lineHeight: 14,
  },
  gridWrapper: {
    alignItems: 'center',
  },
  gridCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingVertical: 16,
    paddingHorizontal: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
  },
  gridCell: {
    width: '25%',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  gridLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: '#2b2f38',
    textAlign: 'center',
    lineHeight: 14.5,
  },
  notch: {
    marginTop: -1,
    width: 64,
    height: 22,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  offersHeading: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  viewAllText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.blue,
  },
  modalBackdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  drawerCard: {
    width: '78%',
    maxWidth: 320,
    backgroundColor: COLORS.surface,
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 24,
    gap: 6,
  },
  backdropTap: {
    flex: 1,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  closeBtn: {
    padding: 6,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  drawerLabel: {
    flex: 1,
    fontFamily: FONTS.bold,
    fontSize: 14.5,
    color: COLORS.ink,
  },
  themeActionText: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
  },
  drawerFooter: {
    marginTop: 'auto',
    paddingTop: 14,
  },
  drawerFooterText: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.muted,
  },
  currencyBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  currencyModal: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    gap: 8,
  },
  currencyModalTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.ink,
    marginBottom: 4,
  },
  currencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  currencyOptionActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.blue,
  },
  currencyOptionText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.ink,
  },
  currencyOptionTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.blue,
  },
  currencyCancel: {
    marginTop: 4,
    alignItems: 'center',
    paddingVertical: 10,
  },
  currencyCancelText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: COLORS.muted,
  },
  searchWrap: {
    gap: 6,
  },
  clearSearchBtn: {
    padding: 4,
  },
  autocompleteBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cfe2fb',
    overflow: 'hidden',
  },
  autocompleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  autocompleteTextWrap: {
    flex: 1,
    gap: 1,
  },
  autocompleteTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.ink,
  },
  autocompleteSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
  },
  heroBanner: {
    height: 146,
    borderRadius: 18,
    overflow: 'hidden',
  },
  heroOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
    gap: 4,
  },
  heroPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(245, 197, 66, 0.92)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 2,
  },
  heroPillText: {
    fontFamily: FONTS.extraBold,
    fontSize: 9.5,
    color: '#1b1d22',
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  heroSub: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#e2e8f0',
  },
  profileDrawerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#cfe2fb',
  },
  profileDrawerText: {
    flex: 1,
    gap: 1,
  },
  profileDrawerName: {
    fontFamily: FONTS.extraBold,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  profileDrawerSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  profileModal: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
  profileHelper: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 17,
  },
  profileInput: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.ink,
    backgroundColor: COLORS.background,
  },
  saveProfileBtn: {
    marginTop: 4,
    backgroundColor: COLORS.blue,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveProfileBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
