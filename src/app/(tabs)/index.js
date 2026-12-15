import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { TravelCard } from '../../components/TravelCard';
import { COLORS, SPACING } from '../../constants/theme';
import { COMPANY_INFO, TRAVEL_CATALOG } from '../../data/travelData';

const QUICK_SERVICES = [
  { id: 'cabs', label: 'Cabs', subtitle: 'Outstation & local' },
  { id: 'hotels', label: 'Hotels', subtitle: 'Stays & homestays' },
  { id: 'flights', label: 'Flights', subtitle: 'Domestic tickets' },
];

/**
 * Customer Home / Explore tab with search and quick service shortcuts.
 */
export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  const trimmed = searchQuery.trim().toLowerCase();
  const featuredItems = TRAVEL_CATALOG.filter((item) => {
    if (!trimmed) {
      return (
        item.id === 'cab-una-chd' ||
        item.id === 'hotel-manali-pine' ||
        item.id === 'flight-del-ixc'
      );
    }
    return (
      item.title.toLowerCase().includes(trimmed) ||
      item.subtitle.toLowerCase().includes(trimmed)
    );
  });

  const openCategory = (categoryId) => {
    router.push({ pathname: '/packages', params: { category: categoryId } });
  };

  return (
    <ScreenShell>
      {/* Hero Banner */}
      <View style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>{COMPANY_INFO.headquarters}</Text>
        <Text style={styles.heroTitle}>{COMPANY_INFO.tagline}</Text>
        <Text style={styles.heroSubtitle}>
          Book Himachal cabs, verified hotels, and flights — with your trips
          readable even without mobile signal.
        </Text>
      </View>

      {/* Search Box */}
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search Manali, Chandigarh, Shimla, Goa..."
        placeholderTextColor={COLORS.textMuted}
        style={styles.searchInput}
      />

      {/* Quick Service Buttons */}
      <View style={styles.quickRow}>
        {QUICK_SERVICES.map((service) => (
          <Pressable
            key={service.id}
            onPress={() => openCategory(service.id)}
            style={styles.quickCard}
          >
            <Text style={styles.quickTitle}>{service.label}</Text>
            <Text style={styles.quickSub}>{service.subtitle}</Text>
          </Pressable>
        ))}
      </View>

      {/* Promo Card */}
      <View style={styles.promoBox}>
        <Text style={styles.promoTitle}>
          First Booking Offer: Code {COMPANY_INFO.promoCode}
        </Text>
        <Text style={styles.promoSubtitle}>
          Plus Early Bird & Long Stay deals across Himachal and pan-India stays.
        </Text>
      </View>

      {/* Featured / Filtered Results */}
      <Text style={styles.sectionHeading}>
        {trimmed ? 'Matching Results' : 'Popular Routes & Stays'}
      </Text>
      {featuredItems.length === 0 ? (
        <Text style={styles.emptyText}>
          No matching routes found for &quot;{searchQuery}&quot;. Try Manali,
          Una, or Delhi.
        </Text>
      ) : (
        featuredItems.map((item) => <TravelCard key={item.id} item={item} />)
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: SPACING.cardRadius,
    padding: 18,
  },
  heroEyebrow: {
    color: '#BAE6FD',
    fontSize: 12,
    fontWeight: '600',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  heroSubtitle: {
    color: '#E2E8F0',
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },
  searchInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  quickSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  promoBox: {
    backgroundColor: COLORS.accentSoft,
    borderColor: COLORS.accentBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  promoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.warningText,
  },
  promoSubtitle: {
    fontSize: 12,
    color: '#7C2D12',
    marginTop: 3,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    paddingVertical: 12,
  },
});
