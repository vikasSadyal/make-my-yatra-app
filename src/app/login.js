import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ScreenShell } from '../components/ScreenShell';
import { FONTS, SPACING } from '../constants/theme';
import { useCustomerAuth } from '../hooks/useCustomerAuth';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useTheme } from '../hooks/useTheme';
import { notifySuccess, tapLight, tapSelection } from '../utils/haptics';

/**
 * Native Customer Sign In, Sign Up, and Authenticated Profile screen
 * aligned with MakesMyYatra /api/customer/* routes.
 */
export default function LoginScreen() {
  const { colors } = useTheme();
  const { isOnline } = useNetworkStatus();
  const { session, user, isSignedIn, signIn, signUp, syncProfile, signOut } =
    useCustomerAuth();

  const [mode, setMode] = useState('login');
  const [loginUsername, setLoginUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleModeSwitch = (nextMode) => {
    tapSelection();
    setMode(nextMode);
    setErrorMsg('');
    setStatusMsg('');
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    setStatusMsg('');

    if (!isOnline) {
      setErrorMsg('You appear to be offline. Connect to the internet to sign in.');
      return;
    }

    if (mode === 'login') {
      if (!loginUsername.trim() || !password) {
        setErrorMsg('Enter your username and password to sign in.');
        return;
      }
    } else {
      if (
        !firstName.trim() ||
        !lastName.trim() ||
        !signupUsername.trim() ||
        !email.trim()
      ) {
        setErrorMsg(
          'Please fill first name, last name, username, and email address.'
        );
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Password and Confirm Password do not match.');
        return;
      }
    }

    tapLight();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signIn({ username: loginUsername, password });
      } else {
        await signUp({
          firstName,
          lastName,
          username: signupUsername,
          email,
          password,
          confirmPassword,
        });
      }
      notifySuccess();
      setPassword('');
      setConfirmPassword('');
      setStatusMsg(
        mode === 'login'
          ? 'Signed in and synced customer profile.'
          : 'Account created and signed in.'
      );
    } catch (err) {
      setErrorMsg(err?.message || 'Could not complete request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncProfile = async () => {
    setErrorMsg('');
    setStatusMsg('');
    if (!isOnline) {
      setErrorMsg('Connect to the internet to refresh your profile.');
      return;
    }

    tapLight();
    setSyncing(true);
    try {
      await syncProfile();
      notifySuccess();
      setStatusMsg('Profile synced from makesmyyatra.com.');
    } catch (err) {
      setErrorMsg(err?.message || 'Could not sync profile right now.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = () => {
    tapLight();
    signOut();
    setErrorMsg('');
    setStatusMsg('Signed out. Local traveler details remain saved on phone.');
  };

  return (
    <ScreenShell>
      {/* Header Banner */}
      <LinearGradient
        colors={[colors.pillGradStart, colors.pillGradEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroCard, { borderColor: colors.pillBorder }]}
      >
        <View style={styles.heroBadgeRow}>
          <View
            style={[
              styles.heroIconWrap,
              { backgroundColor: colors.card, borderColor: colors.pillBorder },
            ]}
          >
            <Ionicons
              name={isSignedIn ? 'person-circle' : 'shield-checkmark-outline'}
              size={24}
              color={colors.goldDark}
            />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={[styles.heroTitle, { color: colors.ink }]}>
              {isSignedIn
                ? user?.name || user?.username || 'Makes My Yatra Customer'
                : 'Makes My Yatra Account'}
            </Text>
            <Text style={[styles.heroSub, { color: colors.textSecondary }]}>
              {isSignedIn
                ? 'Synced with your customer account for bookings & profile'
                : 'Sign in or create an account to sync profile & trips'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {!isOnline ? (
        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: colors.goldSoftBg,
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <Ionicons
            name="cloud-offline-outline"
            size={18}
            color={colors.goldDark}
          />
          <Text style={[styles.noticeText, { color: colors.goldDark }]}>
            Offline mode active. Connect to internet to sign in or sync with
            makesmyyatra.com.
          </Text>
        </View>
      ) : null}

      {errorMsg ? (
        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: colors.bizBg,
              borderColor: colors.bizText,
            },
          ]}
        >
          <Ionicons
            name="alert-circle-outline"
            size={18}
            color={colors.bizText}
          />
          <Text style={[styles.noticeText, { color: colors.bizText }]}>
            {errorMsg}
          </Text>
        </View>
      ) : null}

      {statusMsg ? (
        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: colors.emeraldBg,
              borderColor: colors.emeraldBorder,
            },
          ]}
        >
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={colors.emeraldText}
          />
          <Text style={[styles.noticeText, { color: colors.emeraldText }]}>
            {statusMsg}
          </Text>
        </View>
      ) : null}

      {isSignedIn ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <View style={styles.statusHeader}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>
              Active Session
            </Text>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: colors.emeraldBg,
                  borderColor: colors.emeraldBorder,
                },
              ]}
            >
              <Text
                style={[styles.statusBadgeText, { color: colors.emeraldText }]}
              >
                Signed In
              </Text>
            </View>
          </View>

          <View style={styles.detailList}>
            <View style={[styles.detailRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Name
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {user?.name || 'Not set'}
              </Text>
            </View>
            <View style={[styles.detailRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Username
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {user?.username || 'Not set'}
              </Text>
            </View>
            <View style={[styles.detailRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Email
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {user?.email || 'Not set'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: colors.muted }]}>
                Last Synced
              </Text>
              <Text style={[styles.detailValue, { color: colors.ink }]}>
                {session?.lastSyncedAt || 'Just now'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleSyncProfile}
            disabled={syncing}
            style={[styles.primaryBtn, { backgroundColor: colors.blue }]}
          >
            {syncing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="refresh-outline" size={17} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>
                  Refresh Profile from Server
                </Text>
              </>
            )}
          </Pressable>

          <View style={styles.secondaryActions}>
            <Pressable
              onPress={() => {
                tapLight();
                router.push('/trips');
              }}
              style={[
                styles.outlineBtn,
                { backgroundColor: colors.background, borderColor: colors.line },
              ]}
            >
              <Ionicons name="briefcase-outline" size={16} color={colors.blue} />
              <Text style={[styles.outlineBtnText, { color: colors.ink }]}>
                My Trips
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                tapLight();
                router.push('/settings');
              }}
              style={[
                styles.outlineBtn,
                { backgroundColor: colors.background, borderColor: colors.line },
              ]}
            >
              <Ionicons name="settings-outline" size={16} color={colors.blue} />
              <Text style={[styles.outlineBtnText, { color: colors.ink }]}>
                Settings
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleSignOut}
            style={[
              styles.signOutBtn,
              { backgroundColor: colors.bizBg, borderColor: colors.bizText },
            ]}
          >
            <Ionicons name="log-out-outline" size={17} color={colors.bizText} />
            <Text style={[styles.signOutBtnText, { color: colors.bizText }]}>
              Sign Out
            </Text>
          </Pressable>
        </View>
      ) : (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          {/* Login / Sign Up Switcher */}
          <View
            style={[
              styles.tabRow,
              { backgroundColor: colors.background, borderColor: colors.line },
            ]}
          >
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'signup', label: 'Create Account' },
            ].map((tab) => {
              const active = mode === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => handleModeSwitch(tab.id)}
                  style={[
                    styles.tabBtn,
                    active && {
                      backgroundColor: colors.card,
                      borderColor: colors.blue,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: active ? colors.blue : colors.muted },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {mode === 'login' ? (
            <TextInput
              value={loginUsername}
              onChangeText={setLoginUsername}
              placeholder="Username"
              placeholderTextColor={colors.muted}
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
          ) : (
            <>
              <View style={styles.nameRow}>
                <TextInput
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="First Name"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    styles.halfInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.inputBorder,
                      color: colors.ink,
                    },
                  ]}
                />
                <TextInput
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Last Name"
                  placeholderTextColor={colors.muted}
                  style={[
                    styles.input,
                    styles.halfInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.inputBorder,
                      color: colors.ink,
                    },
                  ]}
                />
              </View>
              <TextInput
                value={signupUsername}
                onChangeText={setSignupUsername}
                placeholder="Username"
                placeholderTextColor={colors.muted}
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
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email Address"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                keyboardType="email-address"
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.inputBorder,
                    color: colors.ink,
                  },
                ]}
              />
            </>
          )}

          <View
            style={[
              styles.passwordWrap,
              {
                backgroundColor: colors.background,
                borderColor: colors.inputBorder,
              },
            ]}
          >
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              style={[styles.passwordInput, { color: colors.ink }]}
            />
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.eyeBtn}
              accessibilityLabel={
                showPassword ? 'Hide password' : 'Show password'
              }
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color={colors.muted}
              />
            </Pressable>
          </View>

          {mode === 'login' ? (
            <Pressable
              onPress={() => {
                tapLight();
                router.push({
                  pathname: '/portal/[slug]',
                  params: { slug: 'customer-login' },
                });
              }}
              style={styles.forgotLinkWrap}
            >
              <Text style={[styles.forgotLinkText, { color: colors.blue }]}>
                Forgot Password? Reset on Website
              </Text>
            </Pressable>
          ) : null}

          {mode === 'signup' ? (
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm Password"
              placeholderTextColor={colors.muted}
              secureTextEntry={!showPassword}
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
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={submitting}
            style={[
              styles.primaryBtn,
              { backgroundColor: colors.blue },
              submitting && styles.disabledBtn,
            ]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons
                  name={
                    mode === 'login' ? 'log-in-outline' : 'person-add-outline'
                  }
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.primaryBtnText}>
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      )}

      {/* Website Portal Fallback */}
      <Pressable
        onPress={() => {
          tapLight();
          router.push({
            pathname: '/portal/[slug]',
            params: { slug: 'customer-login' },
          });
        }}
        style={[
          styles.fallbackRow,
          { backgroundColor: colors.card, borderColor: colors.line },
        ]}
      >
        <Ionicons name="globe-outline" size={18} color={colors.blue} />
        <View style={styles.heroTextWrap}>
          <Text style={[styles.fallbackTitle, { color: colors.ink }]}>
            Open Website Login Portal
          </Text>
          <Text style={[styles.fallbackSub, { color: colors.muted }]}>
            Reset password or sign in via makesmyyatra.com WebView
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.muted} />
      </Pressable>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextWrap: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
  },
  heroSub: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  noticeText: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    lineHeight: 17,
  },
  card: {
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  tabRow: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 11,
    paddingLeft: 13,
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 11,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  eyeBtn: {
    padding: 6,
  },
  forgotLinkWrap: {
    alignSelf: 'flex-end',
    paddingVertical: 2,
  },
  forgotLinkText: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  primaryBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
  },
  detailList: {
    gap: 2,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    gap: 12,
  },
  detailLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 10,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  outlineBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  signOutBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  fallbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 14,
    borderRadius: SPACING.cardRadius,
    borderWidth: 1,
  },
  fallbackTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
  },
  fallbackSub: {
    fontFamily: FONTS.medium,
    fontSize: 11,
  },
});
