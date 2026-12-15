import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

/**
 * Reusable card to render any cab route, hotel stay, or flight option.
 */
export function TravelCard({ item, isSaved, onToggleSave }) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
        <Text style={styles.price}>{item.price}</Text>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      <View style={styles.footerRow}>
        <Text style={styles.offlineHint} numberOfLines={2}>
          {item.offlineNote}
        </Text>
        {onToggleSave ? (
          <Pressable
            onPress={() => onToggleSave(item.id)}
            style={[styles.saveButton, isSaved && styles.saveButtonActive]}
          >
            <Text style={[styles.saveText, isSaved && styles.saveTextActive]}>
              {isSaved ? 'Saved' : 'Save'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 19,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  offlineHint: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  saveButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  saveButtonActive: {
    backgroundColor: COLORS.primary,
  },
  saveText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  saveTextActive: {
    color: '#FFFFFF',
  },
});
