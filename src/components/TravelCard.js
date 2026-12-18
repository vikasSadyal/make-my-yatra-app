import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONTS, SPACING } from '../constants/theme';
import { getGoogleMapsUrl } from '../data/travelData';
import { useCurrency } from '../hooks/useCurrency';
import { useTheme } from '../hooks/useTheme';
import { tapLight, tapSelection } from '../utils/haptics';

/**
 * Reusable card styled like makesmyyatra.com cards; tapping opens /package/[id].
 */
export function TravelCard({ item, isSaved, onToggleSave }) {
  const { formatPrice } = useCurrency();
  const { colors } = useTheme();

  const openDetail = () => {
    tapLight();
    router.push({
      pathname: '/package/[id]',
      params: { id: item.id, customTitle: item.title },
    });
  };

  return (
    <Pressable
      onPress={openDetail}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.line },
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: colors.goldSoftBg,
              borderColor: colors.pillBorder,
            },
          ]}
        >
          <Text style={[styles.badgeText, { color: colors.goldDark }]}>
            {item.badge}
          </Text>
        </View>
        <Text style={[styles.price, { color: colors.blue }]}>
          {formatPrice(item.price)}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.ink }]}>{item.title}</Text>
      <Text style={[styles.subtitle, { color: colors.muted }]}>
        {item.subtitle}
      </Text>

      {item.category === 'hotels' ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation();
            tapLight();
            Linking.openURL(getGoogleMapsUrl(item.title, item.mapQuery));
          }}
          style={[
            styles.mapButton,
            {
              backgroundColor: colors.emeraldBg,
              borderColor: colors.emeraldBorder,
            },
          ]}
        >
          <Ionicons
            name="location-outline"
            size={15}
            color={colors.emeraldText}
          />
          <Text style={[styles.mapButtonText, { color: colors.emeraldText }]}>
            View on Google Maps
          </Text>
        </Pressable>
      ) : null}

      <View style={[styles.footerRow, { borderTopColor: colors.line }]}>
        <Text
          style={[styles.offlineHint, { color: colors.muted }]}
          numberOfLines={2}
        >
          {item.offlineNote}
        </Text>
        <View style={styles.actionsRow}>
          {onToggleSave ? (
            <Pressable
              onPress={(event) => {
                event.stopPropagation();
                tapSelection();
                onToggleSave(item.id);
              }}
              style={[
                styles.saveButton,
                { borderColor: colors.blue },
                isSaved && { backgroundColor: colors.blue },
              ]}
            >
              <Text
                style={[
                  styles.saveText,
                  { color: isSaved ? '#FFFFFF' : colors.blue },
                ]}
              >
                {isSaved ? 'Saved' : 'Save'}
              </Text>
            </Pressable>
          ) : null}
          <Text style={[styles.bookLink, { color: colors.goldDark }]}>
            Book →
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: SPACING.cardRadius,
    padding: 16,
    marginBottom: 2,
    borderWidth: 1,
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
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  price: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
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
    borderWidth: 1,
  },
  mapButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  offlineHint: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 11.5,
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
  },
  saveText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  bookLink: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
  },
});
