import { useCallback, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { COMPANY_INFO } from '../../data/travelData';
import {
  getCachedBookings,
  removeOfflineBooking,
  syncPendingInquiries,
} from '../../db/offlineStore';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../hooks/useTheme';
import { tapLight } from '../../utils/haptics';

/**
 * Displays trips for the currently signed-in customer, requiring login first.
 */
export default function TripsScreen() {
  const { isOnline, syncVersion } = useNetworkStatus();
  const { colors } = useTheme();
  const { user, isSignedIn } = useCustomerAuth();
  const ownerKey = isSignedIn
    ? user?.username || user?.email || user?.id || ''
    : '';

  const [bookings, setBookings] = useState(() => getCachedBookings(ownerKey));
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncVersion, setLastSyncVersion] = useState(syncVersion);
  const [lastOwnerKey, setLastOwnerKey] = useState(ownerKey);

  const reloadBookings = useCallback(() => {
    setBookings(getCachedBookings(ownerKey));
  }, [ownerKey]);

  useFocusEffect(reloadBookings);

  if (lastSyncVersion !== syncVersion || lastOwnerKey !== ownerKey) {
    setLastSyncVersion(syncVersion);
    setLastOwnerKey(ownerKey);
    setBookings(getCachedBookings(ownerKey));
  }

  const handleRefresh = () => {
    setRefreshing(true);
    if (isOnline && isSignedIn) {
      syncPendingInquiries();
    }
    reloadBookings();
    setRefreshing(false);
  };

  const handleDeleteLocalBooking = (bookingId) => {
    tapLight();
    setBookings(removeOfflineBooking(bookingId, ownerKey));
  };

  return (
    <ScreenShell refreshing={refreshing} onRefresh={handleRefresh}>
      <View
        style={[
          styles.liveCard,
          {
            backgroundColor: colors.primaryLight,
            borderColor: colors.primaryBorder,
          },
        ]}
      >
        <View style={styles.liveTextWrap}>
          <Text style={[styles.liveTitle, { color: colors.ink }]}>
            Saved Offline &amp; Live Tracking
          </Text>
          <Text style={[styles.liveSub, { color: colors.textSecondary }]}>
            {isOnline
              ? 'View your cached bookings below or track live PNR status online.'
              : 'Offline mode: showing bookings saved on your phone.'}
          </Text>
        </View>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/portal/[slug]',
              params: { slug: 'track-booking' },
            })
          }
          style={[
            styles.liveBtn,
            { backgroundColor: colors.blue },
            !isOnline && {
              backgroundColor: colors.card,
              borderColor: colors.line,
              borderWidth: 1,
            },
          ]}
        >
          <Ionicons
            name="globe-outline"
            size={15}
            color={isOnline ? '#FFFFFF' : colors.muted}
          />
          <Text
            style={[
              styles.liveBtnText,
              !isOnline && { color: colors.muted },
            ]}
          >
            Track Live
          </Text>
        </Pressable>
      </View>

      {!isSignedIn ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <View
            style={[
              styles.emptyIconCircle,
              { backgroundColor: colors.primaryLight },
            ]}
          >
            <Ionicons
              name="person-circle-outline"
              size={30}
              color={colors.blue}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.ink }]}>
            Sign in to view your trips
          </Text>
          <Text style={[styles.emptySub, { color: colors.muted }]}>
            Log in with your Makes My Yatra account to see your booked and saved
            trips. You can also track any booking ID online above.
          </Text>
          <Pressable
            onPress={() => {
              tapLight();
              router.push('/login');
            }}
            style={[styles.emptyBtn, { backgroundColor: colors.blue }]}
          >
            <Text style={styles.emptyBtnText}>Sign In / Create Account</Text>
          </Pressable>
        </View>
      ) : bookings.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <View
            style={[
              styles.emptyIconCircle,
              { backgroundColor: colors.primaryLight },
            ]}
          >
            <Ionicons name="briefcase-outline" size={28} color={colors.blue} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.ink }]}>
            No trips booked yet
          </Text>
          <Text style={[styles.emptySub, { color: colors.muted }]}>
            Your confirmed bookings and offline e-tickets will appear here once
            you book a cab, hotel, or package.
          </Text>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/packages', params: { category: 'all' } })
            }
            style={[styles.emptyBtn, { backgroundColor: colors.blue }]}
          >
            <Text style={styles.emptyBtnText}>Explore Offers &amp; Packages</Text>
          </Pressable>
        </View>
      ) : (
        bookings.map((booking) => {
          const isPending = booking.status === 'Pending Sync';
          return (
            <View
              key={booking.id}
              style={[
                styles.bookingCard,
                { backgroundColor: colors.card, borderColor: colors.line },
              ]}
            >
              <View style={styles.headerRow}>
                <Text style={[styles.typeLabel, { color: colors.blue }]}>
                  {booking.type}
                </Text>
                <View
                  style={[
                    styles.statusPill,
                    isPending
                      ? {
                          backgroundColor: colors.goldSoftBg,
                          borderColor: colors.goldBorder,
                        }
                      : {
                          backgroundColor: colors.emeraldBg,
                          borderColor: colors.emeraldBorder,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: isPending
                          ? colors.goldDark
                          : colors.emeraldText,
                      },
                    ]}
                  >
                    {booking.status}
                  </Text>
                </View>
              </View>

              <Text style={[styles.bookingTitle, { color: colors.ink }]}>
                {booking.title}
              </Text>
              <Text style={[styles.bookingDate, { color: colors.muted }]}>
                {booking.date}
              </Text>

              <View
                style={[styles.detailBox, { backgroundColor: colors.background }]}
              >
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {booking.details}
                </Text>
                <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                  {booking.location}
                </Text>
                <Text style={[styles.paidText, { color: colors.emeraldText }]}>
                  {booking.paidStatus}
                </Text>
              </View>

              <View style={styles.footerRow}>
                <Text style={[styles.bookingId, { color: colors.muted }]}>
                  Booking ID: {booking.id}
                </Text>
                <View style={styles.footerActions}>
                  <Pressable
                    onPress={() => handleDeleteLocalBooking(booking.id)}
                    style={[
                      styles.deleteButton,
                      {
                        backgroundColor: colors.bizBg,
                        borderColor: colors.bizText,
                      },
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={13}
                      color={colors.bizText}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
                    style={[
                      styles.helpButton,
                      {
                        backgroundColor: colors.primaryLight,
                        borderColor: colors.primaryBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.helpButtonText, { color: colors.blue }]}>
                      Call Support
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })
      )}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  liveCard: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: SPACING.cardRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: '#cfe2fb',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  liveTextWrap: {
    flex: 1,
    gap: 2,
  },
  liveTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  liveSub: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  liveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.blue,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  liveBtnMuted: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  liveBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  liveBtnTextMuted: {
    color: COLORS.muted,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: 'center',
    gap: 10,
  },
  emptyIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  emptySub: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 4,
    backgroundColor: COLORS.blue,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  emptyBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
  bookingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    shadowColor: '#1f2d3d',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeLabel: {
    fontFamily: FONTS.extraBold,
    fontSize: 11.5,
    color: COLORS.blue,
    textTransform: 'uppercase',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusConfirmed: {
    backgroundColor: COLORS.emeraldBg,
    borderColor: COLORS.emeraldBorder,
  },
  statusPending: {
    backgroundColor: COLORS.goldSoftBg,
    borderColor: COLORS.goldBorder,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  statusTextConfirmed: {
    color: COLORS.emeraldText,
  },
  statusTextPending: {
    color: COLORS.goldDark,
  },
  bookingTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  bookingDate: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.goldDark,
    marginTop: 3,
  },
  detailBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    gap: 5,
  },
  detailText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  paidText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.blue,
    marginTop: 2,
  },
  footerRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookingId: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.muted,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  helpButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: COLORS.primaryLight,
  },
  helpButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: COLORS.blue,
  },
});
