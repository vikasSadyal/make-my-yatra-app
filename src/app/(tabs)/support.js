import { useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ScreenShell } from '../../components/ScreenShell';
import { COLORS, SPACING } from '../../constants/theme';
import { CANCELLATION_RULES, COMPANY_INFO } from '../../data/travelData';

/**
 * Customer helpline, refund policies, and quick callback inquiry preview.
 */
export default function SupportScreen() {
  const [customerName, setCustomerName] = useState('');
  const [routeNote, setRouteNote] = useState('');
  const [submittedNote, setSubmittedNote] = useState('');

  const handleSubmitPreview = () => {
    if (!customerName.trim() || !routeNote.trim()) {
      setSubmittedNote('Please enter both your name and trip details.');
      return;
    }
    setSubmittedNote(
      `Inquiry captured for ${customerName.trim()} (${routeNote.trim()}). In Lesson 4 we will queue & auto-sync this offline!`
    );
    setCustomerName('');
    setRouteNote('');
  };

  return (
    <ScreenShell>
      {/* Direct Contact Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>24×7 Travel Support</Text>
        <Text style={styles.cardSub}>{COMPANY_INFO.headquarters}</Text>

        <View style={styles.buttonRow}>
          <Pressable
            onPress={() => Linking.openURL(`tel:${COMPANY_INFO.phone}`)}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Call Helpline</Text>
          </Pressable>
          <Pressable
            onPress={() =>
              Linking.openURL(`mailto:${COMPANY_INFO.helpdeskEmail}`)
            }
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>Email Helpdesk</Text>
          </Pressable>
        </View>

        <Text style={styles.contactMeta}>Phone: {COMPANY_INFO.phone}</Text>
        <Text style={styles.contactMeta}>
          Refunds: {COMPANY_INFO.supportEmail}
        </Text>
      </View>

      {/* Callback Inquiry Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Request Trip Callback</Text>
        <TextInput
          value={customerName}
          onChangeText={setCustomerName}
          placeholder="Your name"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
        <TextInput
          value={routeNote}
          onChangeText={setRouteNote}
          placeholder="Route or stay (e.g. Una to Manali cab)"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
        />
        <Pressable onPress={handleSubmitPreview} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Save Callback Request</Text>
        </Pressable>
        {submittedNote ? (
          <Text style={styles.feedbackText}>{submittedNote}</Text>
        ) : null}
      </View>

      {/* Refund & Cancellation Policies */}
      {CANCELLATION_RULES.map((section) => (
        <View key={section.service} style={styles.card}>
          <Text style={styles.cardTitle}>{section.service} Refund Rules</Text>
          {section.rules.map((rule) => (
            <Text key={rule} style={styles.ruleItem}>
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
    borderColor: COLORS.border,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  contactMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  feedbackText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.successText,
    backgroundColor: COLORS.successBg,
    padding: 10,
    borderRadius: 8,
  },
  ruleItem: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
});
