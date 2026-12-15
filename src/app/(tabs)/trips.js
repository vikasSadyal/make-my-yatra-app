import { StyleSheet, Text, View } from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, SPACING } from '../../constants/theme';
import { SAMPLE_BOOKINGS } from '../../data/travelData';

/**
 * Displays confirmed bookings and vouchers so travelers can view them without internet.
 */
export default function TripsScreen() {
  return (
    <ScreenShell>
      <View style={styles.infoBanner}>
        <Text style={styles.infoTitle}>Traveler Offline Vault</Text>
        <Text style={styles.infoText}>
          Your driver contacts, hotel addresses, and flight PNRs stay available
          even in low-signal Himachal routes.
        </Text>
      </View>

      {SAMPLE_BOOKINGS.map((booking) => (
        <View key={booking.id} style={styles.bookingCard}>
          <View style={styles.headerRow}>
            <Text style={styles.typeLabel}>{booking.type}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{booking.status}</Text>
            </View>
          </View>

          <Text style={styles.bookingTitle}>{booking.title}</Text>
          <Text style={styles.bookingDate}>{booking.date}</Text>

          <View style={styles.detailBox}>
            <Text style={styles.detailText}>{booking.details}</Text>
            <Text style={styles.detailText}>{booking.location}</Text>
            <Text style={styles.paidText}>{booking.paidStatus}</Text>
          </View>

          <Text style={styles.bookingId}>Booking ID: {booking.id}</Text>
        </View>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  infoBanner: {
    backgroundColor: COLORS.successBg,
    borderRadius: 12,
    padding: 14,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.successText,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    marginTop: 4,
    lineHeight: 18,
  },
  bookingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  statusPill: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.successText,
  },
  bookingTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  bookingDate: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accent,
    marginTop: 3,
  },
  detailBox: {
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    gap: 5,
  },
  detailText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  paidText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  bookingId: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 10,
    fontWeight: '600',
  },
});
