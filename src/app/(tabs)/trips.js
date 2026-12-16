import { useCallback, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { COMPANY_INFO } from '../../data/travelData';
import { getCachedBookings, syncPendingInquiries } from '../../db/offlineStore';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

/**
 * Displays confirmed and queued bookings from SQLite.
 */
export default function TripsScreen() {
  const { isOnline, syncVersion } = useNetworkStatus();
  const [bookings, setBookings] = useState(() => getCachedBookings());
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncVersion, setLastSyncVersion] = useState(syncVersion);

  const reloadBookings = useCallback(() => {
    setBookings(getCachedBookings());
  }, []);

  useFocusEffect(reloadBookings);

  if (lastSyncVersion !== syncVersion) {
    setLastSyncVersion(syncVersion);
    setBookings(getCachedBookings());
  }

  const handleRefresh = () => {
    setRefreshing(true);
    if (isOnline) {
      syncPendingInquiries();
    }
    reloadBookings();
    setRefreshing(false);
  };

  return (
    <ScreenShell refreshing={refreshing} onRefresh={handleRefresh}>
      <View style={styles.liveCard}>
        <View style={styles.liveTextWrap}>
          <Text style={styles.liveTitle}>Saved Offline & Live Tracking</Text>
          <Text style={styles.liveSub}>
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
          style={[styles.liveBtn, !isOnline && styles.liveBtnMuted]}
        >
          <Ionicons
            name="globe-outline"
            size={15}
            color={isOnline ? '#FFFFFF' : COLORS.muted}
          />
          <Text
            style={[styles.liveBtnText, !isOnline && styles.liveBtnTextMuted]}
          >
            Track Live
          </Text>
        </Pressable>
      </View>

      {bookings.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="briefcase-outline" size={28} color={COLORS.blue} />
          </View>
          <Text style={styles.emptyTitle}>No trips booked yet</Text>
          <Text style={styles.emptySub}>
            Your confirmed bookings and offline e-tickets will appear here once
            you book a cab, hotel, or package.
          </Text>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/packages', params: { category: 'all' } })
            }
            style={styles.emptyBtn}
          >
            <Text style={styles.emptyBtnText}>Explore Offers & Packages</Text>
          </Pressable>
        </View>
      ) : (
        bookings.map((booking) => {
          const isPending = booking.status === 'Pending Sync';
          return (
            <View key={booking.id} style={styles.bookingCard}>
              <View style={styles.headerRow}>
                <Text style={styles.typeLabel}>{booking.type}</Text>
                <View
                  style={[
                    styles.statusPill,
                    isPending ? styles.statusPending : styles.statusConfirmed,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      isPending
                        ? styles.statusTextPending
                        : styles.statusTextConfirmed,
                    ]}
                  >
                    {booking.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.bookingTitle}>{booking.title}</Text>
              <Text style={styles.bookingDate}>{booking.date}</Text>

              <View style={styles.detailBox}>
                <Text style={styles.detailText}>{booking.details}</Text>
                <Text style={styles.detailText}>{booking.location}</Text>
                <Text style={styles.paidText}>{booking.paidStatus}</Text>
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.bookingId}>Booking ID: {booking.id}</Text>
                <Pressable
                  onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
                  style={styles.helpButton}
                >
                  <Text style={styles.helpButtonText}>Call Support</Text>
                </Pressable>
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
