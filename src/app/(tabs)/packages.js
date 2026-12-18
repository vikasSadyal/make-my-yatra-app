import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OfferCardsStrip } from '../../components/OfferCardsStrip';
import { ScreenShell } from '../../components/ScreenShell';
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
import { syncCatalogWithFallback } from '../../services/travelApi';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'cabs', label: 'Cabs' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'flights', label: 'Flights' },
  { id: 'saved', label: 'Saved' },
];

/**
 * Filterable catalog with pull-to-refresh sync and SQLite-backed Save persistence.
 */
export default function PackagesScreen() {
  const params = useLocalSearchParams();
  const { isOnline } = useNetworkStatus();
  const { colors } = useTheme();
  const { isSignedIn } = useCustomerAuth();
  const [catalog, setCatalog] = useState(() => getCachedCatalog().items);
  const [savedIds, setSavedIds] = useState(() => getSavedPackageIds());
  const [refreshing, setRefreshing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const visibleSavedIds = isSignedIn ? savedIds : [];

  const activeCategory =
    typeof params.category === 'string' &&
    CATEGORIES.some((cat) => cat.id === params.category)
      ? params.category
      : 'all';

  const selectCategory = (categoryId) => {
    router.setParams({ category: categoryId });
  };

  const handleToggleSave = (id) => {
    if (!isSignedIn) {
      router.push('/login');
      return;
    }
    setSavedIds(toggleSavedPackageId(id));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    const result = await syncCatalogWithFallback(isOnline);
    setCatalog(result.items);
    setSyncMessage(
      result.source === 'offline-cache'
        ? 'Showing saved phone catalog'
        : `Updated at ${result.lastSyncedAt}`
    );
    setRefreshing(false);
  };

  const filteredItems = catalog.filter((item) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'saved') return visibleSavedIds.includes(item.id);
    return item.category === activeCategory;
  });

  return (
    <ScreenShell refreshing={refreshing} onRefresh={handleRefresh}>
      <Text style={[styles.offersTitle, { color: colors.ink }]}>
        Active Website Offers
      </Text>
      <OfferCardsStrip />

      {/* Category Filter Chips matching .mmy-tab & .mmy-tab.act */}
      <View style={styles.chipRow}>
        {CATEGORIES.map((category) => {
          const isSelected = activeCategory === category.id;
          return (
            <Pressable
              key={category.id}
              onPress={() => selectCategory(category.id)}
              style={[
                styles.chip,
                { backgroundColor: colors.card, borderColor: colors.line },
                isSelected && {
                  backgroundColor: colors.goldSoftBg,
                  borderColor: colors.goldBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: colors.muted },
                  isSelected && {
                    fontFamily: FONTS.extraBold,
                    color: colors.goldDark,
                  },
                ]}
              >
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.summaryText, { color: colors.muted }]}>
        {filteredItems.length} options • {visibleSavedIds.length} saved
        {syncMessage ? ` • ${syncMessage}` : ' • Pull down to refresh'}
      </Text>

      {filteredItems.length === 0 ? (
        <Text style={[styles.emptyText, { color: colors.muted }]}>
          {activeCategory === 'saved' && !isSignedIn
            ? 'Sign in with your Make My Yatra account to view saved trips and packages.'
            : 'No saved packages yet. Tap Save on any cab, hotel, or flight to keep it handy.'}
        </Text>
      ) : (
        filteredItems.map((item) => (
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
  offersTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
  },
  chip: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
  },
  chipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.muted,
  },
  chipTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.goldDark,
  },
  summaryText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.muted,
  },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.muted,
    paddingVertical: 14,
  },
});
