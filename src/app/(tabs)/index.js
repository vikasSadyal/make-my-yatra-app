import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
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
import { CURRENCIES } from '../../constants/currency';
import { COLORS, FONTS } from '../../constants/theme';
import { COMPANY_INFO } from '../../data/travelData';
import { useCurrency } from '../../hooks/useCurrency';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { syncCatalogWithFallback } from '../../services/travelApi';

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
    action: 'currency',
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
    route: { pathname: '/portal/[slug]', params: { slug: 'customer-login' } },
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
];

/**
 * Website-matched Native Home Screen routing dynamically between
 * offline-capable native screens and live WebView service flows.
 */
export default function HomeScreen() {
  const { isOnline } = useNetworkStatus();
  const { currency, updateCurrency } = useCurrency();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await syncCatalogWithFallback(isOnline);
    setRefreshing(false);
  };

  const handleSearchSubmit = () => {
    const q = searchQuery.trim().toLowerCase();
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
      {/* Top 24x7 Support Strip + Currency + Signal Dot */}
      <View style={styles.supportStrip}>
        <Pressable
          onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
          style={styles.supportLink}
        >
          <Ionicons name="call-outline" size={13} color={COLORS.emeraldText} />
          <Text style={styles.supportText}>
            24×7 Traveler Support: {COMPANY_INFO.phone}
          </Text>
        </Pressable>

        <View style={styles.stripRight}>
          <Pressable
            onPress={() => setCurrencyOpen(true)}
            style={styles.currencyChip}
          >
            <Text style={styles.currencyText}>{currency}</Text>
            <Ionicons name="chevron-down" size={11} color={COLORS.ink} />
          </Pressable>
          <View
            style={[
              styles.signalDot,
              isOnline ? styles.signalOnline : styles.signalOffline,
            ]}
          />
        </View>
      </View>

      {/* Mobile Header Row matching makesmyyatra.com */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Pressable
            onPress={() => setMenuOpen(true)}
            style={styles.menuButton}
            accessibilityLabel="Open menu"
          >
            <Ionicons name="menu" size={26} color={COLORS.ink} />
            <View style={styles.menuDot} />
          </Pressable>
          <LinearGradient
            colors={[COLORS.pillGradStart, COLORS.pillGradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.mmyPill}
          >
            <Text style={styles.mmyEmoji}>⛰️</Text>
            <Text style={styles.mmyPillText}>MMY</Text>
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
            <Text style={styles.sathiText}>MMY Sathi</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/trips')}
            style={styles.tripsPill}
          >
            <Text style={styles.tripsPillText}>My Trips</Text>
          </Pressable>
        </View>
      </View>

      {/* Blue-Outlined Search Box */}
      <View style={styles.searchBar}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearchSubmit}
          placeholder="Explore your next adventure in India..."
          placeholderTextColor="#8a93a3"
          returnKeyType="search"
          style={styles.searchInput}
        />
        <Pressable
          onPress={handleSearchSubmit}
          style={styles.searchIconBtn}
          accessibilityLabel="Search travel options"
        >
          <Ionicons name="search-outline" size={19} color={COLORS.searchIconRing} />
        </Pressable>
      </View>

      {/* 4 Top Featured Cream-Gold Tiles */}
      <View style={styles.topTilesRow}>
        {TOP_TILES.map((tile) => (
          <Pressable
            key={tile.id}
            onPress={() => router.push(tile.route)}
            style={styles.topTileWrap}
          >
            <LinearGradient
              colors={[COLORS.tileGradStart, COLORS.tileGradEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.topTile}
            >
              {tile.iconSet === 'mci' ? (
                <MaterialCommunityIcons
                  name={tile.icon}
                  size={28}
                  color={COLORS.goldDark}
                />
              ) : (
                <Ionicons name={tile.icon} size={27} color={COLORS.goldDark} />
              )}
              <Text style={styles.topTileLabel}>{tile.label}</Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>

      {/* 11-Tile Service Grid Container + Bottom Notch */}
      <View style={styles.gridWrapper}>
        <View style={styles.gridCard}>
          {GRID_TILES.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                if (item.action === 'currency') {
                  setCurrencyOpen(true);
                  return;
                }
                router.push(item.route);
              }}
              style={styles.gridCell}
            >
              <Ionicons name={item.icon} size={23} color={COLORS.goldDark} />
              <Text style={styles.gridLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.notch}>
          <Ionicons name="chevron-up" size={15} color={COLORS.gold} />
        </View>
      </View>

      {/* Original Offers matching makesmyyatra.com/#offerCards */}
      <View style={styles.offersHeader}>
        <Text style={styles.offersHeading}>Offers</Text>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/packages', params: { category: 'all' } })
          }
        >
          <Text style={styles.viewAllText}>View All</Text>
        </Pressable>
      </View>

      <OfferCardsStrip />

      {/* Hamburger Side Menu Modal */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeader}>
              <LinearGradient
                colors={[COLORS.pillGradStart, COLORS.pillGradEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.mmyPill}
              >
                <Text style={styles.mmyEmoji}>⛰️</Text>
                <Text style={styles.mmyPillText}>Makes My Yatra</Text>
              </LinearGradient>
              <Pressable
                onPress={() => setMenuOpen(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={22} color={COLORS.ink} />
              </Pressable>
            </View>

            {DRAWER_LINKS.map((link) => (
              <Pressable
                key={link.id}
                onPress={() => {
                  setMenuOpen(false);
                  if (link.route) {
                    router.push(link.route);
                  }
                }}
                style={styles.drawerItem}
              >
                <Ionicons name={link.icon} size={20} color={COLORS.blue} />
                <Text style={styles.drawerLabel}>{link.label}</Text>
              </Pressable>
            ))}

            <View style={styles.drawerFooter}>
              <Text style={styles.drawerFooterText}>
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

      {/* Currency Picker Modal */}
      <Modal
        visible={currencyOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCurrencyOpen(false)}
      >
        <View style={styles.currencyBackdrop}>
          <View style={styles.currencyModal}>
            <Text style={styles.currencyModalTitle}>Select Currency</Text>
            {CURRENCIES.map((item) => {
              const selected = item.code === currency;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => {
                    updateCurrency(item.code);
                    setCurrencyOpen(false);
                  }}
                  style={[
                    styles.currencyOption,
                    selected && styles.currencyOptionActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.currencyOptionText,
                      selected && styles.currencyOptionTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={COLORS.blue}
                    />
                  ) : null}
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setCurrencyOpen(false)}
              style={styles.currencyCancel}
            >
              <Text style={styles.currencyCancelText}>Close</Text>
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
    fontFamily: FONTS.bold,
    fontSize: 14.5,
    color: COLORS.ink,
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
});
