import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { getGoogleMapsUrl } from '../data/travelData';
import { useCurrency } from '../hooks/useCurrency';

/**
 * Reusable card styled like makesmyyatra.com cards; tapping opens /package/[id].
 */
export function TravelCard({ item, isSaved, onToggleSave }) {
  const { formatPrice } = useCurrency();

  const openDetail = () => {
    router.push({
      pathname: '/package/[id]',
      params: { id: item.id, customTitle: item.title },
    });
  };

  return (
    <Pressable onPress={openDetail} style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      {item.category === 'hotels' ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            Linking.openURL(getGoogleMapsUrl(item.title, item.mapQuery));
          }}
          style={styles.mapButton}
        >
          <Ionicons
            name="location-outline"
            size={15}
            color={COLORS.emeraldText}
          />
          <Text style={styles.mapButtonText}>View on Google Maps</Text>
        </Pressable>
      ) : null}

      <View style={styles.footerRow}>
        <Text style={styles.offlineHint} numberOfLines={2}>
          {item.offlineNote}
        </Text>
        <View style={styles.actionsRow}>
          {onToggleSave ? (
            <Pressable
              onPress={(event) => {
                event.stopPropagation();
                onToggleSave(item.id);
              }}
              style={[styles.saveButton, isSaved && styles.saveButtonActive]}
            >
              <Text style={[styles.saveText, isSaved && styles.saveTextActive]}>
                {isSaved ? 'Saved' : 'Save'}
              </Text>
            </Pressable>
          ) : null}
          <Text style={styles.bookLink}>Book →</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: COLORS.line,
    shadowColor: '#1f2d3d',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.goldDark,
  },
  price: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.blue,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.ink,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 4,
    lineHeight: 19,
  },
  mapButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
  },
  mapButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.emeraldText,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  offlineHint: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.muted,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.blue,
  },
  saveButtonActive: {
    backgroundColor: COLORS.blue,
  },
  saveText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.blue,
  },
  saveTextActive: {
    color: '#FFFFFF',
  },
  bookLink: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.goldDark,
  },
});
