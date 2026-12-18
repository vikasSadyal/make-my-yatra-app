import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import {
  Linking,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ScreenShell } from '../components/ScreenShell';
import { CURRENCIES } from '../constants/currency';
import { FONTS, SPACING } from '../constants/theme';
import { COMPANY_INFO } from '../data/travelData';
import { useCurrency } from '../hooks/useCurrency';
import { useCustomerAuth } from '../hooks/useCustomerAuth';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useTheme } from '../hooks/useTheme';
import { useTravelerProfile } from '../hooks/useTravelerProfile';
import {
  applyOtaUpdate,
  checkAppUpdateStatus,
  syncCatalogWithFallback,
} from '../services/travelApi';
import { notifySuccess, tapLight, tapSelection } from '../utils/haptics';

/**
 * Dedicated Settings screen housing Theme, Currency, Saved Profile,
 * Offline Sync status, Customer Support contact, and App Info.
 */
export default function SettingsScreen() {
  const { isDark, colors, setTheme } = useTheme();
  const { currency, updateCurrency } = useCurrency();
  const { isOnline, lastSyncedAt } = useNetworkStatus();
  const { profile, updateProfile } = useTravelerProfile();
  const { user, isSignedIn, syncProfile, updateRemoteProfile, signOut } =
    useCustomerAuth();

  const [name, setName] = useState(() => profile.name);
  const [phone, setPhone] = useState(() => profile.phone);
  const [email, setEmail] = useState(() => profile.email);
  const [syncedProfile, setSyncedProfile] = useState(profile);
  const [profileSaved, setProfileSaved] = useState(false);
  const [accountMsg, setAccountMsg] = useState('');
  const [syncingAccount, setSyncingAccount] = useState(false);

  if (
    syncedProfile.name !== profile.name ||
    syncedProfile.phone !== profile.phone ||
    syncedProfile.email !== profile.email
  ) {
    setSyncedProfile(profile);
    setName(profile.name);
    setPhone(profile.phone);
    setEmail(profile.email);
  }
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateInfo, setUpdateInfo] = useState(null);

  const appVersion = Constants.expoConfig?.version || '1.0.0';

  const handleCheckUpdates = async () => {
    tapLight();
    setCheckingUpdate(true);
    const result = await checkAppUpdateStatus(appVersion, isOnline);
    setUpdateInfo(result);
    setCheckingUpdate(false);
    if (result.status === 'up-to-date' || result.status.includes('available')) {
      notifySuccess();
    }
  };

  const handleApplyUpdate = async () => {
    if (!updateInfo) return;
    tapLight();
    if (updateInfo.status === 'ota-available') {
      try {
        await applyOtaUpdate();
      } catch {
        setUpdateInfo({
          status: 'error',
          message: 'Unable to apply update right now. Try again later.',
        });
      }
      return;
    }
    if (updateInfo.status === 'store-available' && updateInfo.updateUrl) {
      Linking.openURL(updateInfo.updateUrl);
    }
  };

  const handleSaveProfile = async () => {
    updateProfile({ name, phone, email });
    notifySuccess();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);

    if (isSignedIn && isOnline) {
      try {
        await updateRemoteProfile({ name, phone, email });
        setAccountMsg('Synced updated profile to makesmyyatra.com.');
      } catch {
        setAccountMsg('Saved locally on phone.');
      }
    }
  };

  const handleSyncAccount = async () => {
    if (!isOnline) {
      setAccountMsg('Connect to internet to refresh account profile.');
      return;
    }
    tapLight();
    setSyncingAccount(true);
    setAccountMsg('');
    try {
      await syncProfile();
      notifySuccess();
      setAccountMsg('Profile synced from makesmyyatra.com.');
    } catch (err) {
      setAccountMsg(err?.message || 'Could not sync profile right now.');
    } finally {
      setSyncingAccount(false);
    }
  };

  const handleCopyPhone = async () => {
    await Clipboard.setStringAsync(COMPANY_INFO.phone);
    notifySuccess();
    setPhoneCopied(true);
    setTimeout(() => setPhoneCopied(false), 2000);
  };

  const handleManualSync = async () => {
    tapLight();
    const res = await syncCatalogWithFallback(isOnline);
    notifySuccess();
    setSyncStatus(
      res.source === 'offline-cache'
        ? 'Offline — cached data ready'
        : `Synced at ${res.lastSyncedAt}`
    );
  };

  return (
    <ScreenShell>
      {/* Customer Account */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <View style={styles.switchRow}>
          <View style={styles.rowInfo}>
            <Ionicons
              name={isSignedIn ? 'person-circle' : 'person-circle-outline'}
              size={22}
              color={isSignedIn ? colors.emeraldText : colors.blue}
            />
            <View style={styles.rowTextWrap}>
              <Text style={[styles.sectionTitle, { color: colors.ink }]}>
                {isSignedIn
                  ? user?.name || 'Customer Account'
                  : 'Customer Account'}
              </Text>
              <Text style={[styles.rowSub, { color: colors.muted }]}>
                {isSignedIn
                  ? user?.email ||
                    user?.phone ||
                    'Signed in with makesmyyatra.com'
                  : 'Sign in or create an account to sync details'}
              </Text>
            </View>
          </View>
          {isSignedIn ? (
            <View
              style={[
                styles.smallOutlineBtn,
                {
                  backgroundColor: colors.emeraldBg,
                  borderColor: colors.emeraldBorder,
                },
              ]}
            >
              <Text
                style={[styles.smallOutlineText, { color: colors.emeraldText }]}
              >
                Signed In
              </Text>
            </View>
          ) : null}
        </View>

        {accountMsg ? (
          <Text style={[styles.rowSub, { color: colors.blue }]}>
            {accountMsg}
          </Text>
        ) : null}

        {isSignedIn ? (
          <View style={styles.updateBtns}>
            <Pressable
              onPress={handleSyncAccount}
              disabled={syncingAccount}
              style={[
                styles.smallOutlineBtn,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.blue,
                  flex: 1,
                  alignItems: 'center',
                },
              ]}
            >
              <Text style={[styles.smallOutlineText, { color: colors.blue }]}>
                {syncingAccount ? 'Syncing…' : 'Sync Profile'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                tapLight();
                router.push('/login');
              }}
              style={[
                styles.smallOutlineBtn,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.line,
                  flex: 1,
                  alignItems: 'center',
                },
              ]}
            >
              <Text style={[styles.smallOutlineText, { color: colors.ink }]}>
                Manage
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                tapLight();
                signOut();
                setAccountMsg('Signed out.');
              }}
              style={[
                styles.smallOutlineBtn,
                {
                  backgroundColor: colors.bizBg,
                  borderColor: colors.bizText,
                  alignItems: 'center',
                },
              ]}
            >
              <Text style={[styles.smallOutlineText, { color: colors.bizText }]}>
                Sign Out
              </Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => {
              tapLight();
              router.push('/login');
            }}
            style={[styles.primaryBtn, { backgroundColor: colors.blue }]}
          >
            <Text style={styles.primaryBtnText}>
              Sign In / Create Account
            </Text>
          </Pressable>
        )}
      </View>

      {/* Appearance */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Appearance
        </Text>

        <View style={styles.switchRow}>
          <View style={styles.rowInfo}>
            <Ionicons
              name={isDark ? 'moon' : 'sunny'}
              size={20}
              color={colors.goldDark}
            />
            <View style={styles.rowTextWrap}>
              <Text style={[styles.rowLabel, { color: colors.ink }]}>
                Dark Mode
              </Text>
              <Text style={[styles.rowSub, { color: colors.muted }]}>
                Default is Light theme; switch anytime
              </Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={(nextDark) => {
              tapSelection();
              setTheme(nextDark ? 'dark' : 'light');
            }}
            trackColor={{ false: '#cbd5e1', true: colors.blue }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.themePills, { borderTopColor: colors.line }]}>
          {[
            { id: 'light', label: 'Light Theme', icon: 'sunny-outline' },
            { id: 'dark', label: 'Dark Theme', icon: 'moon-outline' },
          ].map((opt) => {
            const active = (opt.id === 'dark') === isDark;
            return (
              <Pressable
                key={opt.id}
                onPress={() => {
                  tapSelection();
                  setTheme(opt.id);
                }}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.line,
                  },
                  active && {
                    backgroundColor: colors.primaryLight,
                    borderColor: colors.blue,
                  },
                ]}
              >
                <Ionicons
                  name={opt.icon}
                  size={15}
                  color={active ? colors.blue : colors.muted}
                />
                <Text
                  style={[
                    styles.themeChipText,
                    { color: active ? colors.blue : colors.muted },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Currency */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Display Currency
        </Text>
        <View style={styles.currencyRow}>
          {CURRENCIES.map((item) => {
            const selected = item.code === currency;
            return (
              <Pressable
                key={item.code}
                onPress={() => {
                  tapSelection();
                  updateCurrency(item.code);
                }}
                style={[
                  styles.currencyPill,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.line,
                  },
                  selected && {
                    backgroundColor: colors.goldSoftBg,
                    borderColor: colors.goldBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.currencyPillText,
                    { color: selected ? colors.goldDark : colors.muted },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Traveler Profile */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Saved Traveler Details
        </Text>
        <Text style={[styles.rowSub, { color: colors.muted }]}>
          Pre-fills booking and callback forms automatically.
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Full Name"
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
          placeholder="Mobile Number (+91 ...)"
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
          value={email}
          onChangeText={setEmail}
          placeholder="Email Address"
          placeholderTextColor={colors.muted}
          keyboardType="email-address"
          autoCapitalize="none"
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
          onPress={handleSaveProfile}
          style={[styles.primaryBtn, { backgroundColor: colors.blue }]}
        >
          <Text style={styles.primaryBtnText}>
            {profileSaved ? '✓ Profile Saved' : 'Save Traveler Details'}
          </Text>
        </Pressable>
      </View>

      {/* 24x7 Customer Support */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          24×7 Customer Support
        </Text>

        <View
          style={[
            styles.supportBox,
            {
              backgroundColor: colors.emeraldBg,
              borderColor: colors.emeraldBorder,
            },
          ]}
        >
          <View style={styles.rowTextWrap}>
            <Text style={[styles.rowSub, { color: colors.emeraldText }]}>
              Helpline Number
            </Text>
            <Text style={[styles.phoneBig, { color: colors.ink }]}>
              {COMPANY_INFO.phone}
            </Text>
          </View>
          <View style={styles.supportBtns}>
            <Pressable
              onPress={() => {
                tapLight();
                Linking.openURL(`tel:${COMPANY_INFO.phone}`);
              }}
              style={[styles.smallBtn, { backgroundColor: colors.blue }]}
            >
              <Ionicons name="call-outline" size={14} color="#FFFFFF" />
              <Text style={styles.smallBtnText}>Call</Text>
            </Pressable>
            <Pressable
              onPress={handleCopyPhone}
              style={[
                styles.smallOutlineBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.emeraldBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.smallOutlineText,
                  { color: colors.emeraldText },
                ]}
              >
                {phoneCopied ? 'Copied!' : 'Copy'}
              </Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => {
            tapLight();
            Linking.openURL(`mailto:${COMPANY_INFO.helpdeskEmail}`);
          }}
          style={[styles.linkRow, { borderBottomColor: colors.line }]}
        >
          <Ionicons name="mail-outline" size={18} color={colors.blue} />
          <Text style={[styles.linkLabel, { color: colors.ink }]}>
            {COMPANY_INFO.helpdeskEmail}
          </Text>
          <Ionicons name="open-outline" size={15} color={colors.muted} />
        </Pressable>

        <Pressable
          onPress={() => {
            tapLight();
            router.push('/support');
          }}
          style={[styles.linkRow, { borderBottomColor: colors.line }]}
        >
          <Ionicons name="headset-outline" size={18} color={colors.blue} />
          <Text style={[styles.linkLabel, { color: colors.ink }]}>
            Request Callback &amp; Help Center
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>
      </View>

      {/* Offline Data, Policies & App Info */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>
          Offline Sync &amp; Legal
        </Text>

        <Pressable
          onPress={handleManualSync}
          style={[styles.linkRow, { borderBottomColor: colors.line }]}
        >
          <Ionicons
            name={isOnline ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={18}
            color={isOnline ? colors.emeraldText : colors.goldDark}
          />
          <View style={styles.rowTextWrap}>
            <Text style={[styles.linkLabel, { color: colors.ink }]}>
              {isOnline ? 'Online • Tap to Sync Cache' : 'Offline Mode Active'}
            </Text>
            <Text style={[styles.rowSub, { color: colors.muted }]}>
              {syncStatus || `Last synced: ${lastSyncedAt}`}
            </Text>
          </View>
          <Ionicons name="refresh-outline" size={17} color={colors.blue} />
        </Pressable>

        <Pressable
          onPress={() => {
            tapLight();
            router.push({
              pathname: '/portal/[slug]',
              params: { slug: 'refund-policy' },
            });
          }}
          style={[styles.linkRow, { borderBottomColor: colors.line }]}
        >
          <Ionicons
            name="document-text-outline"
            size={18}
            color={colors.blue}
          />
          <Text style={[styles.linkLabel, { color: colors.ink }]}>
            Refund &amp; Cancellation Policy
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>

        <Pressable
          onPress={() => {
            tapLight();
            router.push({
              pathname: '/portal/[slug]',
              params: { slug: 'about-us' },
            });
          }}
          style={[styles.linkRow, { borderBottomColor: colors.line }]}
        >
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.blue}
          />
          <Text style={[styles.linkLabel, { color: colors.ink }]}>
            About {COMPANY_INFO.name}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>

        {/* App Updates Checker */}
        <View
          style={[
            styles.updateBox,
            {
              backgroundColor: colors.background,
              borderColor:
                updateInfo?.status === 'up-to-date'
                  ? colors.emeraldBorder
                  : colors.line,
            },
          ]}
        >
          <View style={styles.updateHeader}>
            <Ionicons
              name={
                updateInfo?.status === 'up-to-date'
                  ? 'checkmark-circle'
                  : 'sparkles-outline'
              }
              size={18}
              color={
                updateInfo?.status === 'up-to-date'
                  ? colors.emeraldText
                  : colors.blue
              }
            />
            <View style={styles.rowTextWrap}>
              <Text style={[styles.rowLabel, { color: colors.ink }]}>
                App Updates (v{appVersion})
              </Text>
              <Text
                style={[
                  styles.rowSub,
                  {
                    color:
                      updateInfo?.status === 'up-to-date'
                        ? colors.emeraldText
                        : colors.muted,
                  },
                ]}
              >
                {updateInfo
                  ? updateInfo.message
                  : 'Tap below to check if your app is up to date'}
              </Text>
            </View>
          </View>

          <View style={styles.updateBtns}>
            <Pressable
              onPress={handleCheckUpdates}
              disabled={checkingUpdate}
              style={[
                styles.smallOutlineBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.blue,
                  flex: 1,
                  alignItems: 'center',
                },
              ]}
            >
              <Text style={[styles.smallOutlineText, { color: colors.blue }]}>
                {checkingUpdate ? 'Checking…' : 'Check for Updates'}
              </Text>
            </Pressable>

            {updateInfo?.status === 'ota-available' ||
            updateInfo?.status === 'store-available' ? (
              <Pressable
                onPress={handleApplyUpdate}
                style={[
                  styles.smallBtn,
                  { backgroundColor: colors.emeraldText },
                ]}
              >
                <Ionicons name="download-outline" size={14} color="#FFFFFF" />
                <Text style={styles.smallBtnText}>Update Now</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.versionFoot}>
          <Text style={[styles.versionText, { color: colors.muted }]}>
            {COMPANY_INFO.name} • v{appVersion} • {COMPANY_INFO.headquarters}
          </Text>
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    gap: 10,
  },
  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15.5,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowTextWrap: {
    flex: 1,
    gap: 1,
  },
  rowLabel: {
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  rowSub: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
  },
  themePills: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  themeChipText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
  },
  currencyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  currencyPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  currencyPillText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 2,
  },
  primaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
  supportBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  phoneBig: {
    fontFamily: FONTS.extraBold,
    fontSize: 15.5,
  },
  supportBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  smallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  smallBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  smallOutlineBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  smallOutlineText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  linkLabel: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 13.5,
  },
  versionFoot: {
    paddingTop: 4,
    alignItems: 'center',
  },
  updateBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
    marginTop: 2,
  },
  updateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  updateBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  versionText: {
    fontFamily: FONTS.medium,
    fontSize: 11.5,
    textAlign: 'center',
  },
});
