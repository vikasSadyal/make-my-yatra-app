import { useEffect, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';
import { useTheme } from '../hooks/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TOP_PILL_SKELETONS = [0, 1, 2, 3];
const GRID_SKELETONS = Array.from({ length: 12 }, (_, idx) => idx);

/**
 * Reusable shimmering block using a native-driver horizontal gradient sweep.
 */
function ShimmerBlock({
  style,
  shimmerX,
  baseColor = '#dce4ef',
  highlightColor = 'rgba(255,255,255,0.78)',
  children,
}) {
  return (
    <View style={[styles.shimmerWrap, { backgroundColor: baseColor }, style]}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.shimmerSweep,
          { transform: [{ translateX: shimmerX }] },
        ]}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0)', highlightColor, 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>
    </View>
  );
}

/**
 * Shimmering loading skeleton mirroring the makesmyyatra.com mobile layout.
 */
export function WebsiteSkeleton({ variant = 'home', backgroundColor }) {
  const { isDark, colors } = useTheme();
  const [shimmerProgress] = useState(() => new Animated.Value(0));
  const resolvedBg = backgroundColor || colors.surface;
  const base = colors.skeletonBase;
  const highlight = colors.skeletonHighlight;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(shimmerProgress, {
        toValue: 1,
        duration: 1150,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [shimmerProgress]);

  const shimmerX = shimmerProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH, SCREEN_WIDTH],
  });

  if (variant === 'flights') {
    return (
      <View style={[styles.container, styles.flightsContainer]}>
        <View style={styles.flightsHeader}>
          <View style={styles.flightsBrandRow}>
            <ShimmerBlock
              shimmerX={shimmerX}
              baseColor="#d3cae9"
              style={styles.flightsLogoBox}
            />
            <ShimmerBlock
              shimmerX={shimmerX}
              baseColor="#d3cae9"
              style={styles.flightsBrandText}
            />
          </View>
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor="#cfc4e8"
            style={styles.flightsHeadline1}
          />
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor="#cfc4e8"
            style={styles.flightsHeadline2}
          />
          <View style={styles.flightsFormCard}>
            <ShimmerBlock shimmerX={shimmerX} style={styles.pageInputLine} />
            <ShimmerBlock shimmerX={shimmerX} style={styles.pageInputLine} />
            <View style={styles.flightsDateRow}>
              <ShimmerBlock shimmerX={shimmerX} style={styles.flightsHalfInput} />
              <ShimmerBlock shimmerX={shimmerX} style={styles.flightsHalfInput} />
            </View>
            <ShimmerBlock shimmerX={shimmerX} style={styles.pageInputLine} />
            <ShimmerBlock
              shimmerX={shimmerX}
              baseColor="#bde3dd"
              style={styles.pageBtnLine}
            />
          </View>
        </View>
        <View style={styles.flightsLower}>
          <ShimmerBlock shimmerX={shimmerX} style={styles.flightsSubTitle} />
          <ShimmerBlock shimmerX={shimmerX} style={styles.pageListCard} />
        </View>
      </View>
    );
  }

  if (variant === 'page') {
    return (
      <View style={[styles.container, { backgroundColor: resolvedBg }]}>
        <ShimmerBlock
          shimmerX={shimmerX}
          baseColor={base}
          highlightColor={highlight}
          style={styles.pageHero}
        />
        <View
          style={[
            styles.pageSearchCard,
            { backgroundColor: colors.card, borderColor: colors.line },
          ]}
        >
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={base}
            highlightColor={highlight}
            style={styles.pageInputLine}
          />
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={base}
            highlightColor={highlight}
            style={styles.pageInputLine}
          />
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={isDark ? colors.primaryBorder : '#c9defb'}
            highlightColor={highlight}
            style={styles.pageBtnLine}
          />
        </View>
        <ShimmerBlock
          shimmerX={shimmerX}
          baseColor={base}
          highlightColor={highlight}
          style={styles.pageListCard}
        />
        <ShimmerBlock
          shimmerX={shimmerX}
          baseColor={base}
          highlightColor={highlight}
          style={styles.pageListCard}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: resolvedBg }]}>
      {/* Top support strip */}
      <ShimmerBlock
        shimmerX={shimmerX}
        baseColor={base}
        highlightColor={highlight}
        style={styles.supportBar}
      />

      {/* Mobile header row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={base}
            highlightColor={highlight}
            style={styles.menuSkeleton}
          />
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={colors.skeletonGold}
            highlightColor={highlight}
            style={styles.mmyPillSkeleton}
          />
        </View>
        <View style={styles.headerRight}>
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={isDark ? colors.primaryLight : '#d7e6fb'}
            highlightColor={highlight}
            style={styles.actionSkeletonWide}
          />
          <ShimmerBlock
            shimmerX={shimmerX}
            baseColor={isDark ? colors.bizBg : '#fadadd'}
            highlightColor={highlight}
            style={styles.actionSkeletonPill}
          />
        </View>
      </View>

      {/* Search bar skeleton */}
      <View style={styles.searchSkeleton}>
        <ShimmerBlock shimmerX={shimmerX} style={styles.searchTextBar} />
        <ShimmerBlock shimmerX={shimmerX} style={styles.searchCircleBar} />
      </View>

      {/* 4 top service tiles (Flights, Hotels, Packages, Trains) */}
      <View style={styles.topTilesRow}>
        {TOP_PILL_SKELETONS.map((key) => (
          <ShimmerBlock
            key={key}
            shimmerX={shimmerX}
            baseColor="#f4ead1"
            style={styles.topTileSkeleton}
          >
            <View style={styles.tileIconCircle} />
            <View style={styles.tileTextBar} />
          </ShimmerBlock>
        ))}
      </View>

      {/* 4x3 service grid card */}
      <View style={styles.gridCard}>
        {GRID_SKELETONS.map((key) => (
          <View key={key} style={styles.gridItem}>
            <ShimmerBlock
              shimmerX={shimmerX}
              baseColor="#ede0bc"
              style={styles.gridCircle}
            />
            <ShimmerBlock shimmerX={shimmerX} style={styles.gridLine} />
          </View>
        ))}
      </View>

      {/* Offers / promo section */}
      <ShimmerBlock shimmerX={shimmerX} style={styles.promoSkeleton} />

      {/* Bottom floating pill + circular Help FAB */}
      <View style={styles.bottomBarRow}>
        <ShimmerBlock
          shimmerX={shimmerX}
          baseColor="#cfd5de"
          style={styles.bottomPillSkeleton}
        />
        <ShimmerBlock
          shimmerX={shimmerX}
          baseColor="#c4d1e6"
          style={styles.bottomFabSkeleton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
  },
  shimmerWrap: {
    overflow: 'hidden',
  },
  shimmerSweep: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 180,
  },
  shimmerGradient: {
    flex: 1,
  },
  supportBar: {
    alignSelf: 'center',
    width: 210,
    height: 12,
    borderRadius: 6,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  menuSkeleton: {
    width: 26,
    height: 22,
    borderRadius: 6,
  },
  mmyPillSkeleton: {
    width: 84,
    height: 34,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.pillBorder,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionSkeletonWide: {
    width: 72,
    height: 16,
    borderRadius: 6,
  },
  actionSkeletonPill: {
    width: 68,
    height: 28,
    borderRadius: 9,
  },
  searchSkeleton: {
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#bcd5f8',
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  searchTextBar: {
    width: '64%',
    height: 14,
    borderRadius: 7,
  },
  searchCircleBar: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  topTilesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  topTileSkeleton: {
    flex: 1,
    height: 86,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 6,
  },
  tileIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(189, 146, 45, 0.25)',
  },
  tileTextBar: {
    width: '72%',
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(189, 146, 45, 0.22)',
  },
  gridCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e4e8f0',
    backgroundColor: '#f8fafc',
    paddingVertical: 16,
    paddingHorizontal: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 18,
    marginBottom: 14,
  },
  gridItem: {
    width: '25%',
    alignItems: 'center',
    gap: 8,
  },
  gridCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  gridLine: {
    width: 48,
    height: 9,
    borderRadius: 5,
  },
  promoSkeleton: {
    height: 108,
    borderRadius: 18,
    marginBottom: 14,
  },
  bottomBarRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bottomPillSkeleton: {
    flex: 1,
    height: 58,
    borderRadius: 30,
  },
  bottomFabSkeleton: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  pageHero: {
    height: 76,
    borderRadius: 16,
    marginBottom: 14,
  },
  pageSearchCard: {
    borderRadius: 18,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    gap: 12,
    marginBottom: 14,
  },
  pageInputLine: {
    height: 44,
    borderRadius: 12,
  },
  pageBtnLine: {
    height: 46,
    borderRadius: 14,
    marginTop: 4,
  },
  pageListCard: {
    height: 110,
    borderRadius: 16,
    marginBottom: 12,
  },
  flightsContainer: {
    paddingHorizontal: 0,
    paddingTop: 0,
    backgroundColor: '#F8F7FC',
  },
  flightsHeader: {
    backgroundColor: '#E6E0F8',
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 24,
  },
  flightsBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 28,
  },
  flightsLogoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
  },
  flightsBrandText: {
    width: 126,
    height: 22,
    borderRadius: 8,
  },
  flightsHeadline1: {
    width: '78%',
    height: 30,
    borderRadius: 10,
    marginBottom: 8,
  },
  flightsHeadline2: {
    width: '44%',
    height: 30,
    borderRadius: 10,
    marginBottom: 24,
  },
  flightsFormCard: {
    borderRadius: 18,
    backgroundColor: '#ffffff',
    padding: 14,
    gap: 10,
  },
  flightsDateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flightsHalfInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
  },
  flightsLower: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 14,
  },
  flightsSubTitle: {
    width: '62%',
    height: 24,
    borderRadius: 8,
    alignSelf: 'center',
  },
});
