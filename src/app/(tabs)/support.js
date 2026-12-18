import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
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
import { CANCELLATION_RULES, COMPANY_INFO } from '../../data/travelData';
import { addInquiry, getInquiries } from '../../db/offlineStore';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../hooks/useTheme';
import { useTravelerProfile } from '../../hooks/useTravelerProfile';
import { notifySuccess, notifyWarning } from '../../utils/haptics';

/**
 * Customer helpline, callback inquiry form, and refund policies.
 */
export default function SupportScreen() {
  const { isOnline, syncVersion } = useNetworkStatus();
  const { colors } = useTheme();
  const { profile, updateProfile } = useTravelerProfile();
  const [customerName, setCustomerName] = useState(() => profile.name);
  const [routeNote, setRouteNote] = useState('');
  const [submittedNote, setSubmittedNote] = useState('');
  const [inquiryState, setInquiryState] = useState(() => ({
    version: syncVersion,
    items: getInquiries(),
  }));

  const inquiries =
    inquiryState.version === syncVersion ? inquiryState.items : getInquiries();

  const handleSubmit = () => {
    const cleanName = customerName.trim();
    const cleanRoute = routeNote.trim();

    if (!cleanName || !cleanRoute) {
      notifyWarning();
      setSubmittedNote('Please enter both your name and trip details.');
      return;
    }

    if (!profile.name) {
      updateProfile({ name: cleanName });
    }
    const result = addInquiry(cleanName, cleanRoute, isOnline);
    notifySuccess();
    setInquiryState({ version: syncVersion, items: result.items });
    setSubmittedNote(
      result.status === 'Synced'
        ? `Sent & saved for ${cleanName}.`
        : `Saved for ${cleanName}. Will auto-sync when connected!`
    );
    setRouteNote('');
  };

  return (
    <ScreenShell>
      {/* Direct Contact Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.ink }]}>
          24×7 Travel Support
        </Text>
        <Text style={[styles.cardSub, { color: colors.muted }]}>
          {COMPANY_INFO.headquarters}
        </Text>

        <View style={styles.buttonRow}>
          <Pressable
            onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
            style={styles.flexButton}
          >
            <LinearGradient
              colors={[COLORS.blueGradStart, COLORS.blueGradEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.primaryButtonText}>Call Helpline</Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            onPress={() =>
              Linking.openURL(`mailto:${COMPANY_INFO.helpdeskEmail}`)
            }
            style={[
              styles.secondaryButton,
              {
                backgroundColor: colors.goldSoftBg,
                borderColor: colors.goldBorder,
              },
            ]}
          >
            <Text
              style={[styles.secondaryButtonText, { color: colors.goldDark }]}
            >
              Email Helpdesk
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.contactMeta, { color: colors.textSecondary }]}>
          Phone: {COMPANY_INFO.phone}
        </Text>
        <Text style={[styles.contactMeta, { color: colors.textSecondary }]}>
          Refunds: {COMPANY_INFO.supportEmail}
        </Text>
      </View>

      {/* Callback Inquiry Form */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.ink }]}>
          Request Trip Callback
        </Text>
        <TextInput
          value={customerName}
          onChangeText={setCustomerName}
          placeholder="Your name"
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
          value={routeNote}
          onChangeText={setRouteNote}
          placeholder="Route or stay (e.g. Una to Manali cab)"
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
        <Pressable onPress={handleSubmit}>
          <LinearGradient
            colors={[COLORS.blueGradStart, COLORS.blueGradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientButton}
          >
            <Text style={styles.primaryButtonText}>Send Callback Request</Text>
          </LinearGradient>
        </Pressable>
        {submittedNote ? (
          <Text
            style={[
              styles.feedbackText,
              {
                color: colors.blue,
                backgroundColor: colors.primaryLight,
              },
            ]}
          >
            {submittedNote}
          </Text>
        ) : null}

        {inquiries.length > 0 ? (
          <View style={[styles.queueBox, { borderTopColor: colors.line }]}>
            <Text style={[styles.queueHeading, { color: colors.ink }]}>
              Saved Callback Requests ({inquiries.length})
            </Text>
            {inquiries.map((item) => {
              const isPending = item.status === 'Pending Sync';
              return (
                <View
                  key={item.id}
                  style={[
                    styles.queueRow,
                    { backgroundColor: colors.background },
                  ]}
                >
                  <View style={styles.queueInfo}>
                    <Text style={[styles.queueName, { color: colors.ink }]}>
                      {item.customer_name}
                    </Text>
                    <Text
                      style={[
                        styles.queueRoute,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.route_note}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.queueBadge,
                      isPending
                        ? {
                            backgroundColor: colors.goldSoftBg,
                            borderColor: colors.goldBorder,
                            borderWidth: 1,
                          }
                        : {
                            backgroundColor: colors.emeraldBg,
                            borderColor: colors.emeraldBorder,
                            borderWidth: 1,
                          },
                    ]}
                  >
                    <Text
                      style={[
                        styles.queueBadgeText,
                        {
                          color: isPending
                            ? colors.goldDark
                            : colors.emeraldText,
                        },
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* Refund & Cancellation Policies */}
      {CANCELLATION_RULES.map((section) => (
        <View
          key={section.service}
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.ink }]}>
            {section.service} Refund Rules
          </Text>
          {section.rules.map((rule) => (
            <Text
              key={rule}
              style={[styles.ruleItem, { color: colors.textSecondary }]}
            >
              • {rule}
            </Text>
          ))}
        </View>
      ))}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    gap: 8,
    shadowColor: '#1f2d3d',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  cardSub: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.muted,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  flexButton: {
    flex: 1,
  },
  gradientButton: {
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontFamily: FONTS.extraBold,
    color: '#FFFFFF',
    fontSize: 13,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1.5,
    borderColor: COLORS.goldBorder,
    paddingVertical: 11,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontFamily: FONTS.bold,
    color: COLORS.goldDark,
    fontSize: 13,
  },
  contactMeta: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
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
  feedbackText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.blue,
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: 10,
  },
  queueBox: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    gap: 8,
  },
  queueHeading: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.ink,
  },
  queueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  queueInfo: {
    flex: 1,
  },
  queueName: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.ink,
  },
  queueRoute: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  queueBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgePending: {
    backgroundColor: COLORS.goldSoftBg,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
  },
  badgeSynced: {
    backgroundColor: COLORS.emeraldBg,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
  },
  queueBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  badgeTextPending: {
    color: COLORS.goldDark,
  },
  badgeTextSynced: {
    color: COLORS.emeraldText,
  },
  ruleItem: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
});
