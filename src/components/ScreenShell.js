import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '../constants/theme';

/**
 * Shared safe-area screen wrapper with optional pull-to-refresh support.
 */
export function ScreenShell({
  children,
  topSafe = false,
  refreshing = false,
  onRefresh,
}) {
  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={topSafe ? ['top', 'left', 'right'] : ['left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.blue}
              colors={[COLORS.blue]}
            />
          ) : undefined
        }
      >
        <View style={styles.inner}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  content: {
    padding: SPACING.screenPadding,
    paddingBottom: 98,
  },
  inner: {
    gap: 14,
  },
});
