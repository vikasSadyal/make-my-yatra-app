import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LiveWebsiteView } from '../../components/LiveWebsiteView';
import { ScreenShell } from '../../components/ScreenShell';
import {
  CabsPanel,
  FlightsPanel,
  GeneralServicePanel,
  HotelsPanel,
} from '../../components/ServiceSearchForms';
import { TravelCard } from '../../components/TravelCard';
import { COLORS, FONTS } from '../../constants/theme';
import {
  getCachedCatalog,
  getSavedPackageIds,
  toggleSavedPackageId,
} from '../../db/offlineStore';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../hooks/useTheme';

const SERVICE_CONFIG = {
  flights: {
    title: 'Flights',
    category: 'flights',
    liveUrl: 'https://makesmyyatra.com/flights/',
    loadingBg: '#EAE8F8',
    description:
      'Domestic & international flights connecting metros, hills & global cities.',
  },
  hotels: {
    title: 'Hotels',
    category: 'hotels',
    liveUrl: 'https://makesmyyatra.com/hotels/',
    loadingBg: COLORS.surface,
    description:
      'Book verified hotels, resorts, heritage stays and budget homestays across India.',
  },
  villas: {
    title: 'Villas & Homestays',
    category: 'hotels',
    liveUrl: 'https://makesmyyatra.com/hotels/?property_type=Homestay',
    loadingBg: COLORS.surface,
    description:
      'Explore private villas, cozy homestays and scenic retreats across India.',
  },
  hourly: {
    title: 'Hourly Stays',
    category: 'hotels',
    liveUrl: 'https://makesmyyatra.com/hotels/',
    loadingBg: COLORS.surface,
    description:
      'Short-duration transit stays and hourly rooms near airports & stations.',
  },
  'outstation-cabs': {
    title: 'Outstation Cabs',
    category: 'cabs',
    tripType: 'ONE_WAY',
    liveUrl: 'https://makesmyyatra.com/cabs/',
    loadingBg: COLORS.surface,
    description: 'Reliable one-way and round-trip intercity & hill cabs.',
  },
  'airport-cabs': {
    title: 'Airport Cabs & Rentals',
    category: 'cabs',
    tripType: 'AIRPORT',
    liveUrl: 'https://makesmyyatra.com/cabs/',
    loadingBg: COLORS.surface,
    description: 'Airport transfers & hourly city rental packages.',
  },
  packages: {
    title: 'Holiday Packages',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/',
    mobileTabKey: 'packages',
    loadingBg: COLORS.surface,
    description:
      'Explore curated holiday packages, sightseeing tours & custom trips.',
  },
  trains: {
    title: 'Trains',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/',
    mobileTabKey: 'trains',
    loadingBg: COLORS.surface,
    description:
      'Train reservations and railway connectivity across India, including toy trains.',
  },
  tours: {
    title: 'Tours & Attractions',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/',
    mobileTabKey: 'tours',
    loadingBg: COLORS.surface,
    description: 'Sightseeing tours, adventure activities & popular attractions.',
  },
  getaways: {
    title: 'Nearby Getaways',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/',
    mobileTabKey: 'getaways',
    loadingBg: COLORS.surface,
    description: 'Plan weekend retreats and scenic escapes across India.',
  },
  gifts: {
    title: 'Gift Cards',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/',
    loadingBg: COLORS.surface,
    description: 'Share travel gift cards and promo deals like WELCOME10.',
  },
  forex: {
    title: 'Forex Card & Currency',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/',
    loadingBg: COLORS.surface,
    description: 'Check travel currency rates and international trip packages.',
  },
  insurance: {
    title: 'Travel Insurance',
    category: 'all',
    liveUrl: 'https://makesmyyatra.com/support-request/',
    loadingBg: COLORS.surface,
    description: 'Protect domestic and international trips with 24×7 support.',
  },
};

/**
 * Dedicated service screen rendering live makesmyyatra.com pages when online,
 * with automatic silent fallback to local SQLite data when disconnected.
 */
export default function ServiceScreen() {
  const { tab } = useLocalSearchParams();
  const { isOnline } = useNetworkStatus();
  const { isDark, colors } = useTheme();
  const { isSignedIn } = useCustomerAuth();
  const key = typeof tab === 'string' && SERVICE_CONFIG[tab] ? tab : 'packages';
  const cfg = SERVICE_CONFIG[key];

  const [catalog] = useState(() => getCachedCatalog().items);
  const [savedIds, setSavedIds] = useState(() => getSavedPackageIds());
  const visibleSavedIds = isSignedIn ? savedIds : [];
  const [searchTerm, setSearchTerm] = useState('');
  const [flightRegion, setFlightRegion] = useState('all');
  const [originCity, setOriginCity] = useState('Chandigarh, India');
  const [liveFailed, setLiveFailed] = useState(false);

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

  if (isOnline && !liveFailed && cfg.liveUrl) {
    let extraJs = '';
    if (cfg.mobileTabKey) {
      extraJs = `setTimeout(function(){ if (typeof mobileTab === 'function') mobileTab('${cfg.mobileTabKey}'); }, 300);`;
    } else if (cfg.category === 'hotels') {
      extraJs = `
        (function() {
          var mapFrame = document.getElementById('modalMapFrame');
          if (mapFrame && mapFrame.parentElement && !document.getElementById('mmyOpenMapsBtn')) {
            var btn = document.createElement('a');
            btn.id = 'mmyOpenMapsBtn';
            btn.textContent = '📍 Open in Google Maps';
            btn.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:8px 12px;border-radius:10px;background:#eaf6f0;border:1px solid #cde9dc;color:#278b70;font-weight:700;font-size:12px;text-decoration:none;';
            btn.href = 'https://www.google.com/maps/search/?api=1&query=India';
            btn.onclick = function(e) {
              var nameEl = document.getElementById('modalHotelName');
              var cityEl = document.getElementById('modalHotelCity');
              var q = ((nameEl ? nameEl.innerText : '') + ' ' + (cityEl ? cityEl.innerText : 'India')).trim();
              btn.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
            };
            mapFrame.parentElement.insertAdjacentElement('afterend', btn);
          }
        })();
      `;
    }

    return (
      <SafeAreaView
        style={[styles.liveContainer, { backgroundColor: colors.surface }]}
        edges={['left', 'right', 'bottom']}
      >
        <Stack.Screen options={{ title: cfg.title }} />
        <LiveWebsiteView
          url={cfg.liveUrl}
          loadingBg={isDark ? colors.surface : cfg.loadingBg}
          extraInjectedJs={extraJs}
          onErrorFallback={() => setLiveFailed(true)}
        />
      </SafeAreaView>
    );
  }

  const handleToggleSave = (id) => {
    if (!isSignedIn) {
      router.push('/login');
      return;
    }
    setSavedIds(toggleSavedPackageId(id));
  };

  const shortOrigin = originCity.split(',')[0].trim() || 'Chandigarh';
  const originLabel = shortOrigin.toLowerCase().includes('delhi')
    ? 'New Delhi (DEL)'
    : shortOrigin.toLowerCase().includes('mumbai')
      ? 'Mumbai (BOM)'
      : shortOrigin.toLowerCase().includes('kullu')
        ? 'Kullu (KUU)'
        : shortOrigin.toLowerCase().includes('chandigarh')
          ? 'Chandigarh (IXC)'
          : shortOrigin;

  const baseItems =
    cfg.category === 'all'
      ? catalog
      : catalog
          .filter((item) => {
            if (item.category !== cfg.category) return false;
            if (key === 'flights') {
              if (
                item.destination &&
                item.destination.toLowerCase().includes(shortOrigin.toLowerCase())
              ) {
                return false;
              }
              if (flightRegion !== 'all') {
                return (item.region || 'domestic') === flightRegion;
              }
            }
            return true;
          })
          .map((item) =>
            key === 'flights' && item.destination
              ? { ...item, title: `${originLabel} → ${item.destination}` }
              : item
          );

  const tokens = searchTerm
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length > 1 && tok !== 'india');

  const matchingItems =
    tokens.length === 0
      ? baseItems
      : baseItems.filter((item) => {
          const text = `${item.title} ${item.subtitle}`.toLowerCase();
          return tokens.some((tok) => text.includes(tok));
        });

  return (
    <ScreenShell>
      <Stack.Screen options={{ title: cfg.title }} />

      {key === 'flights' ? (
        <FlightsPanel
          onSearch={setSearchTerm}
          onOriginChange={setOriginCity}
          isOnline={isOnline}
        />
      ) : cfg.category === 'cabs' ? (
        <CabsPanel
          initialTripType={cfg.tripType}
          onSearch={setSearchTerm}
          isOnline={isOnline}
        />
      ) : cfg.category === 'hotels' ? (
        <HotelsPanel
          title={cfg.title}
          description={cfg.description}
          onSearch={setSearchTerm}
          isOnline={isOnline}
        />
      ) : (
        <GeneralServicePanel
          title={cfg.title}
          description={cfg.description}
          onSearch={setSearchTerm}
        />
      )}

      <Text style={[styles.sectionHeading, { color: colors.ink }]}>
        {key === 'flights'
          ? `Popular destinations from ${shortOrigin} (${matchingItems.length})`
          : `Available ${cfg.title} (${matchingItems.length})`}
      </Text>

      {key === 'flights' ? (
        <View style={styles.regionRow}>
          {[
            { id: 'all', label: 'All Routes' },
            { id: 'domestic', label: 'Domestic (India)' },
            { id: 'international', label: 'International' },
          ].map((opt) => {
            const active = flightRegion === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setFlightRegion(opt.id)}
                style={[
                  styles.regionChip,
                  { backgroundColor: colors.card, borderColor: colors.line },
                  active && {
                    backgroundColor: colors.goldSoftBg,
                    borderColor: colors.goldBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.regionText,
                    { color: colors.muted },
                    active && {
                      fontFamily: FONTS.extraBold,
                      color: colors.goldDark,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {matchingItems.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.muted }]}>
          No saved matches for &quot;{searchTerm}&quot;.
        </Text>
      ) : (
        matchingItems.map((item) => (
          <TravelCard
            key={item.id}
            item={item}
            isSaved={visibleSavedIds.includes(item.id)}
            onToggleSave={handleToggleSave}
          />
        ))
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  liveContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  sectionHeading: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
    marginTop: 2,
  },
  regionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  regionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
  },
  regionChipActive: {
    backgroundColor: COLORS.goldSoftBg,
    borderColor: COLORS.goldBorder,
  },
  regionText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.muted,
  },
  regionTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.goldDark,
  },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.muted,
    paddingVertical: 10,
  },
});

