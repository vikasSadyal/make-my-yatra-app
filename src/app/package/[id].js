import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import {
  CANCELLATION_RULES,
  COMPANY_INFO,
  getGoogleMapsUrl,
} from '../../data/travelData';
import { addOfflineBooking, getPackageById } from '../../db/offlineStore';
import { useCurrency } from '../../hooks/useCurrency';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../hooks/useTheme';
import { useTravelerProfile } from '../../hooks/useTravelerProfile';
import { notifySuccess, notifyWarning, tapSelection } from '../../utils/haptics';

/**
 * Dynamic route (/package/[id]) to inspect details and book.
 */
export default function PackageDetailScreen() {
  const { id, customTitle } = useLocalSearchParams();
  const { isOnline } = useNetworkStatus();
  const { formatPrice } = useCurrency();
  const { colors } = useTheme();
  const { profile, updateProfile } = useTravelerProfile();
  const { user, isSignedIn } = useCustomerAuth();
  const ownerKey = isSignedIn
    ? user?.username || user?.email || user?.id || ''
    : '';
  const rawPkg = typeof id === 'string' ? getPackageById(id) : null;
  const pkg = rawPkg
    ? {
        ...rawPkg,
        title:
          typeof customTitle === 'string' && customTitle.trim()
            ? customTitle
            : rawPkg.title,
      }
    : null;

  const [travelerName, setTravelerName] = useState(() => profile.name);
  const [phone, setPhone] = useState(() => profile.phone);
  const [travelDate, setTravelDate] = useState('22 Dec 2026');
  const [applyPromo, setApplyPromo] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  if (!pkg) {
    return (
      <ScreenShell>
        <Text style={styles.missingTitle}>Package not found</Text>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </ScreenShell>
    );
  }

  const ruleSection =
    pkg.category === 'flights' ? CANCELLATION_RULES[1] : CANCELLATION_RULES[0];

  const handleBook = () => {
    if (!isSignedIn || !ownerKey) {
      notifyWarning();
      setErrorMsg('Please sign in first to save bookings under your account.');
      router.push('/login');
      return;
    }

    const cleanName = travelerName.trim();
    const cleanPhone = phone.trim();
    const cleanDate = travelDate.trim();

    if (!cleanName || !cleanPhone || !cleanDate) {
      notifyWarning();
      setErrorMsg('Please enter traveler name, mobile number, and date.');
      return;
    }

    updateProfile({ name: cleanName, phone: cleanPhone });
    addOfflineBooking(
      {
        pkg,
        travelerName: cleanName,
        phone: cleanPhone,
        travelDate: cleanDate,
        applyPromo,
        ownerKey,
      },
      isOnline
    );
    notifySuccess();

    router.replace('/trips');
  };

  return (
    <ScreenShell>
      {/* Package Summary Card */}
      <View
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
              {pkg.badge}
            </Text>
          </View>
          <Text style={[styles.price, { color: colors.blue }]}>
            {formatPrice(pkg.price)}
          </Text>
        </View>
        <Text style={[styles.title, { color: colors.ink }]}>{pkg.title}</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {pkg.subtitle}
        </Text>
        {pkg.category === 'hotels' ? (
          <Pressable
            onPress={() =>
              Linking.openURL(getGoogleMapsUrl(pkg.title, pkg.mapQuery))
            }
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
              size={16}
              color={colors.emeraldText}
            />
            <Text style={[styles.mapButtonText, { color: colors.emeraldText }]}>
              Open Location in Google Maps
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Booking Form */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Traveler Details
        </Text>

        <TextInput
          value={travelerName}
          onChangeText={setTravelerName}
          placeholder="Full name"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            {
              backgroundColor: colors.background,
              borderColor: colors.inputBorder,
              color: colors.ink,
            },
          ]}
        />
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="Mobile number (+91 ...)"
          placeholderTextColor={colors.muted}
          keyboardType="phone-pad"
          style={[
            styles.input,
            {
              backgroundColor: colors.background,
              borderColor: colors.inputBorder,
              color: colors.ink,
            },
          ]}
        />
        <TextInput
          value={travelDate}
          onChangeText={setTravelDate}
          placeholder="Travel / Check-in date"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            {
              backgroundColor: colors.background,
              borderColor: colors.inputBorder,
              color: colors.ink,
            },
          ]}
        />

        <Pressable
          onPress={() => {
            tapSelection();
            setApplyPromo(!applyPromo);
          }}
          style={[
            styles.promoToggle,
            {
              backgroundColor: colors.background,
              borderColor: colors.line,
            },
            applyPromo && {
              backgroundColor: colors.goldSoftBg,
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <Ionicons
            name={applyPromo ? 'checkbox' : 'square-outline'}
            size={18}
            color={applyPromo ? colors.goldDark : colors.muted}
          />
          <Text style={[styles.promoToggleText, { color: colors.ink }]}>
            Apply promo code {COMPANY_INFO.promoCode}
          </Text>
        </Pressable>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <Pressable onPress={handleBook}>
          <LinearGradient
            colors={[COLORS.blueGradStart, COLORS.blueGradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>
              {isSignedIn ? 'Confirm Booking' : 'Sign In to Book & Save'}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>

      {/* Cancellation Rules */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          {ruleSection.service} Policy
        </Text>
        {ruleSection.rules.map((rule) => (
          <Text
            key={rule}
            style={[styles.ruleText, { color: colors.textSecondary }]}
          >
            • {rule}
          </Text>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  missingTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.ink,
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.blue,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backButtonText: {
    fontFamily: FONTS.bold,
    color: '#FFFFFF',
    fontSize: 13,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  mapButton: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
  },
  mapButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.emeraldText,
  },
  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.goldDark,
  },
  price: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.blue,
  },
  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 19,
  },
  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.ink,
  },
  promoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.background,
  },
  promoToggleActive: {
    backgroundColor: COLORS.goldSoftBg,
    borderColor: COLORS.goldBorder,
  },
  promoToggleText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  errorText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.bizText,
  },
  ctaButton: {
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 2,
  },
  ctaText: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  ruleText: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});
