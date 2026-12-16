import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FONTS } from '../constants/theme';
import { SITE_OFFERS } from '../data/travelData';

/**
 * Renders the 4 official offers from makesmyyatra.com in a horizontal card strip.
 */
export function OfferCardsStrip() {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {SITE_OFFERS.map((offer) => (
        <Pressable
          key={offer.id}
          onPress={() => router.push(offer.route)}
          style={[
            styles.card,
            {
              backgroundColor: offer.accentBg,
              borderColor: offer.accentBorder,
            },
          ]}
        >
          <Text style={styles.emoji}>{offer.emoji}</Text>
          <View style={styles.body}>
            <Text style={[styles.badge, { color: offer.badgeText }]}>
              {offer.badge}
            </Text>
            <Text style={styles.title}>{offer.title}</Text>
            <Text style={styles.subtitle}>{offer.subtitle}</Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 10,
    paddingVertical: 2,
  },
  card: {
    width: 268,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  emoji: {
    fontSize: 28,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  badge: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: '#0f172a',
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: '#475569',
    lineHeight: 16,
  },
});
