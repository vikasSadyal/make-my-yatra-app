import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Triggers a light native tactile tap on iOS/Android.
 */
export function tapLight() {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/**
 * Triggers a subtle selection tick for toggles, chips, and tabs.
 */
export function tapSelection() {
  if (Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => {});
}

/**
 * Triggers a crisp success notification haptic (booking, copy, save).
 */
export function notifySuccess() {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
    () => {}
  );
}

/**
 * Triggers a warning haptic for validation errors.
 */
export function notifyWarning() {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
    () => {}
  );
}
