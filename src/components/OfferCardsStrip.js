import { useEffect, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FONTS } from '../constants/theme';
import { SITE_OFFERS } from '../data/travelData';
import { useTheme } from '../hooks/useTheme';
import { notifySuccess, tapLight } from '../utils/haptics';

/**
 * Renders the 4 official offers from makesmyyatra.com with dark-mode support
 * and one-tap coupon copy.
 */
export function OfferCardsStrip() {
  const { isDark, colors } = useTheme();
  const [copiedId, setCopiedId] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOfferPress = async (offer) => {
    if (offer.promoCode) {
      await Clipboard.setStringAsync(offer.promoCode);
      notifySuccess();
      setCopiedId(offer.id);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedId(null), 2200);
      return;
    }
    tapLight();
    router.push(offer.route);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {SITE_OFFERS.map((offer) => {
        const isCopied = copiedId === offer.id;
        return (
          <Pressable
            key={offer.id}
            onPress={() => handleOfferPress(offer)}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? colors.card : offer.accentBg,
                borderColor: isCopied
                  ? colors.emeraldText
                  : isDark
                    ? colors.line
                    : offer.accentBorder,
              },
            ]}
          >
            <Text style={styles.emoji}>{offer.emoji}</Text>
            <View style={styles.body}>
              <View style={styles.badgeRow}>
                <Text
                  style={[
                    styles.badge,
                    { color: isDark ? colors.goldBright : offer.badgeText },
                  ]}
                >
                  {offer.badge}
                </Text>
                {offer.promoCode ? (
                  <View
                    style={[
                      styles.copyChip,
                      {
                        backgroundColor: isDark ? colors.background : '#FFFFFF',
                        borderColor: isDark ? colors.pillBorder : '#fcd34d',
                      },
                      isCopied && {
                        backgroundColor: colors.emeraldText,
                        borderColor: colors.emeraldText,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isCopied ? 'checkmark' : 'copy-outline'}
                      size={11}
                      color={
                        isCopied
                          ? '#FFFFFF'
                          : isDark
                            ? colors.goldBright
                            : offer.badgeText
                      }
                    />
                    <Text
                      style={[
                        styles.copyChipText,
                        {
                          color: isCopied
                            ? '#FFFFFF'
                            : isDark
                              ? colors.goldBright
                              : offer.badgeText,
                        },
                      ]}
                    >
                      {isCopied ? `Copied ${offer.promoCode}!` : 'Copy'}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.title, { color: colors.ink }]}>
                {offer.title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                {offer.subtitle}
              </Text>
              {isCopied ? (
                <Pressable
                  onPress={(event) => {
                    event.stopPropagation();
                    tapLight();
                    router.push(offer.route);
                  }}
                >
                  <Text style={[styles.applyLink, { color: colors.blue }]}>
                    Book &amp; paste code →
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 10,
    paddingVertical: 2,
  },
  card: {
    width: 278,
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
    gap: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  badge: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  copyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  copyChipText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  applyLink: {
    marginTop: 2,
    fontFamily: FONTS.extraBold,
    fontSize: 11.5,
  },
});
