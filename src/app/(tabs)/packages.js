import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { TravelCard } from '../../components/TravelCard';
import { COLORS } from '../../constants/theme';
import { TRAVEL_CATALOG } from '../../data/travelData';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'cabs', label: 'Cabs' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'flights', label: 'Flights' },
];

/**
 * Filterable catalog of Cabs, Hotels, and Flights with Save/Bookmark toggle.
 */
export default function PackagesScreen() {
  const params = useLocalSearchParams();
  const [savedIds, setSavedIds] = useState([]);

  const activeCategory =
    typeof params.category === 'string' &&
    CATEGORIES.some((cat) => cat.id === params.category)
      ? params.category
      : 'all';

  const selectCategory = (categoryId) => {
    router.setParams({ category: categoryId });
  };

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredItems =
    activeCategory === 'all'
      ? TRAVEL_CATALOG
      : TRAVEL_CATALOG.filter((item) => item.category === activeCategory);

  return (
    <ScreenShell>
      {/* Category Filter Chips */}
      <View style={styles.chipRow}>
        {CATEGORIES.map((category) => {
          const isSelected = activeCategory === category.id;
          return (
            <Pressable
              key={category.id}
              onPress={() => selectCategory(category.id)}
              style={[styles.chip, isSelected && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, isSelected && styles.chipTextActive]}
              >
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.summaryText}>
        Showing {filteredItems.length} options • {savedIds.length} saved
      </Text>

      {filteredItems.map((item) => (
        <TravelCard
          key={item.id}
          item={item}
          isSaved={savedIds.includes(item.id)}
          onToggleSave={toggleSave}
        />
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  summaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
