import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CURRENCIES } from '../constants/currency';
import { COLORS, FONTS, SPACING } from '../constants/theme';
import { COMPANY_INFO } from '../data/travelData';
import { useCurrency } from '../hooks/useCurrency';

const CAB_TRIP_TYPES = [
  { id: 'ONE_WAY', label: 'One Way' },
  { id: 'ROUND_TRIP', label: 'Round Trip' },
  { id: 'AIRPORT', label: 'Airport' },
  { id: 'HOURLY', label: 'Hourly' },
];

const CAB_RIDES = ['Mini', 'Hatchback', 'Sedan', 'Executive Sedan'];
const HOURLY_PACKAGES = ['4 Hr / 40 Km', '8 Hr / 80 Km', '12 Hr / 120 Km'];
const POPULAR_HOTEL_CITIES = ['All', 'Manali', 'Shimla', 'Goa'];

/**
 * Shared blue gradient CTA button matching .mmt-search-btn on makesmyyatra.com.
 */
function SearchCtaButton({ label, onPress }) {
  return (
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={[COLORS.blueGradStart, COLORS.blueGradEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.ctaButton}
      >
        <Text style={styles.ctaText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

/**
 * Dedicated Flights search form matching makesmyyatra.com/flights/ screenshot.
 */
export function FlightsPanel({ onSearch, onOriginChange, isOnline }) {
  const { currency, updateCurrency } = useCurrency();
  const [fromCity, setFromCity] = useState('Chandigarh, India');
  const [toCity, setToCity] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [cabinClass, setCabinClass] = useState('economy');
  const [showPassengerPicker, setShowPassengerPicker] = useState(false);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);

  const handleFromChange = (text) => {
    setFromCity(text);
    if (onOriginChange) {
      onOriginChange(text);
    }
  };

  const fromCode = fromCity.toLowerCase().includes('delhi')
    ? 'DEL'
    : fromCity.toLowerCase().includes('kullu')
      ? 'KUU'
      : fromCity.toLowerCase().includes('mumbai')
        ? 'BOM'
        : 'IXC';

  return (
    <View style={styles.flightsShell}>
      {/* Top Flight tickets label */}
      <View style={styles.flightsBrandRow}>
        <Ionicons name="airplane-outline" size={22} color="#FFFFFF" />
        <Text style={styles.flightsBrandText}>Flight tickets</Text>
      </View>

      <Text style={styles.flightsHeadline}>Your journey begins{'\n'}here</Text>

      <Pressable
        onPress={() => setShowCurrencyPicker(!showCurrencyPicker)}
        style={styles.currencyBtn}
      >
        <Text style={styles.flightsCurrency}>{currency}</Text>
        <Ionicons
          name={showCurrencyPicker ? 'chevron-up' : 'chevron-down'}
          size={13}
          color="#00738A"
        />
      </Pressable>

      {showCurrencyPicker ? (
        <View style={styles.currencyDropdown}>
          {CURRENCIES.map((c) => {
            const active = currency === c.code;
            return (
              <Pressable
                key={c.code}
                onPress={() => {
                  updateCurrency(c.code);
                  setShowCurrencyPicker(false);
                }}
                style={[styles.modePill, active && styles.modePillActive]}
              >
                <Text
                  style={[
                    styles.modePillText,
                    active && styles.modePillTextActive,
                  ]}
                >
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Stacked From / To Card */}
      <View style={styles.flightGroupCard}>
        <View style={styles.flightInputRow}>
          <TextInput
            value={fromCity}
            onChangeText={handleFromChange}
            placeholder="Departure from"
            placeholderTextColor="#9CA3AF"
            style={styles.flightTextInput}
          />
          <Text style={styles.airportCode}>{fromCode}</Text>
        </View>
        <View style={styles.flightDivider} />
        <View style={styles.flightInputRow}>
          <TextInput
            value={toCity}
            onChangeText={(text) => {
              setToCity(text);
              onSearch(text);
            }}
            placeholder="Arrival in"
            placeholderTextColor="#9CA3AF"
            style={styles.flightTextInput}
          />
        </View>
      </View>

      {/* Depart | Return Card */}
      <View style={styles.flightDatesCard}>
        <View style={styles.flightDateHalf}>
          <TextInput
            value={departDate}
            onChangeText={setDepartDate}
            placeholder="Depart"
            placeholderTextColor="#9CA3AF"
            style={styles.flightTextInput}
          />
          <Ionicons name="calendar-outline" size={18} color="#0D7A6F" />
        </View>
        <View style={styles.flightVerticalDivider} />
        <View style={styles.flightDateHalf}>
          <TextInput
            value={returnDate}
            onChangeText={setReturnDate}
            placeholder="Return"
            placeholderTextColor="#9CA3AF"
            style={styles.flightTextInput}
          />
        </View>
      </View>

      {/* Passenger & Class Card */}
      <Pressable
        onPress={() => setShowPassengerPicker(!showPassengerPicker)}
        style={styles.passengerCard}
      >
        <View>
          <Text style={styles.passengerCount}>
            {passengers} {passengers === 1 ? 'passenger' : 'passengers'}
          </Text>
          <Text style={styles.passengerClass}>{cabinClass}</Text>
        </View>
        <Ionicons
          name={showPassengerPicker ? 'chevron-up' : 'chevron-down'}
          size={18}
          color="#141538"
        />
      </Pressable>

      {showPassengerPicker ? (
        <View style={styles.passengerDropdown}>
          <View style={styles.counterRow}>
            <Text style={styles.counterValue}>Passengers</Text>
            <View style={styles.counterActions}>
              <Pressable
                onPress={() => setPassengers((p) => Math.max(1, p - 1))}
                style={styles.counterBtn}
              >
                <Text style={styles.counterBtnText}>−</Text>
              </Pressable>
              <Text style={styles.counterValue}>{passengers}</Text>
              <Pressable
                onPress={() => setPassengers((p) => Math.min(9, p + 1))}
                style={styles.counterBtn}
              >
                <Text style={styles.counterBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.pillRow}>
            {['economy', 'business'].map((cls) => (
              <Pressable
                key={cls}
                onPress={() => setCabinClass(cls)}
                style={[
                  styles.modePill,
                  cabinClass === cls && styles.modePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.modePillText,
                    cabinClass === cls && styles.modePillTextActive,
                  ]}
                >
                  {cls}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {/* Teal Search Flights Button */}
      <Pressable
        onPress={() => onSearch(toCity)}
        style={styles.flightSearchBtn}
      >
        <Text style={styles.flightSearchBtnText}>Search flights</Text>
      </Pressable>

      {isOnline ? (
        <Pressable
          onPress={() => Linking.openURL('https://makesmyyatra.com/flights/')}
          style={styles.livePortalLink}
        >
          <Ionicons name="open-outline" size={14} color="#00738A" />
          <Text style={styles.flightsLiveText}>
            Open Live Flight Search on makesmyyatra.com
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Dedicated Cabs search form matching makesmyyatra.com/cabs/.
 */
export function CabsPanel({ initialTripType = 'ONE_WAY', onSearch, isOnline }) {
  const [tripType, setTripType] = useState(initialTripType);
  const [fromCity, setFromCity] = useState('Una');
  const [toCity, setToCity] = useState('');
  const [pickupDate, setPickupDate] = useState('22 Dec 2026');
  const [pickupTime, setPickupTime] = useState('10:00');
  const [hourlyPkg, setHourlyPkg] = useState(HOURLY_PACKAGES[1]);
  const [selectedRide, setSelectedRide] = useState('Sedan');
  const [coupon, setCoupon] = useState(COMPANY_INFO.promoCode);

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Every journey starts with the right cab</Text>
      <Text style={styles.sub}>
        Verified hill &amp; outstation cabs across Himachal, Chandigarh &amp;
        Delhi.
      </Text>

      <View style={styles.pillRow}>
        {CAB_TRIP_TYPES.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTripType(t.id)}
            style={[styles.modePill, tripType === t.id && styles.modePillActive]}
          >
            <Text
              style={[
                styles.modePillText,
                tripType === t.id && styles.modePillTextActive,
              ]}
            >
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel}>PICKUP CITY</Text>
        <TextInput
          value={fromCity}
          onChangeText={setFromCity}
          placeholder="Enter pickup city"
          placeholderTextColor={COLORS.muted}
          style={styles.fieldInput}
        />
      </View>

      {tripType === 'HOURLY' ? (
        <View style={styles.fieldBox}>
          <Text style={styles.fieldLabel}>CHOOSE YOUR HOURLY PACKAGE</Text>
          <View style={styles.pillRow}>
            {HOURLY_PACKAGES.map((pkg) => (
              <Pressable
                key={pkg}
                onPress={() => setHourlyPkg(pkg)}
                style={[
                  styles.modePill,
                  hourlyPkg === pkg && styles.modePillActive,
                ]}
              >
                <Text
                  style={[
                    styles.modePillText,
                    hourlyPkg === pkg && styles.modePillTextActive,
                  ]}
                >
                  {pkg}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.fieldBox}>
          <Text style={styles.fieldLabel}>DESTINATION</Text>
          <TextInput
            value={toCity}
            onChangeText={setToCity}
            placeholder="Chandigarh, Manali, Shimla..."
            placeholderTextColor={COLORS.muted}
            style={styles.fieldInput}
          />
        </View>
      )}

      <View style={styles.twoCol}>
        <View style={[styles.fieldBox, styles.flex1]}>
          <Text style={styles.fieldLabel}>PICKUP DATE</Text>
          <TextInput
            value={pickupDate}
            onChangeText={setPickupDate}
            style={styles.fieldInput}
          />
        </View>
        <View style={[styles.fieldBox, styles.flex1]}>
          <Text style={styles.fieldLabel}>PICKUP TIME</Text>
          <TextInput
            value={pickupTime}
            onChangeText={setPickupTime}
            style={styles.fieldInput}
          />
        </View>
      </View>

      <Text style={styles.fieldLabel}>CHOOSE YOUR RIDE</Text>
      <View style={styles.pillRow}>
        {CAB_RIDES.map((ride) => (
          <Pressable
            key={ride}
            onPress={() => setSelectedRide(ride)}
            style={[
              styles.rideChip,
              selectedRide === ride && styles.rideChipActive,
            ]}
          >
            <Text
              style={[
                styles.rideChipText,
                selectedRide === ride && styles.rideChipTextActive,
              ]}
            >
              {ride}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel}>COUPON CODE</Text>
        <TextInput
          value={coupon}
          onChangeText={setCoupon}
          placeholder="Enter coupon code"
          placeholderTextColor={COLORS.muted}
          autoCapitalize="characters"
          style={styles.fieldInput}
        />
      </View>

      <SearchCtaButton
        label="SEARCH CABS"
        onPress={() =>
          onSearch(tripType === 'HOURLY' ? 'hourly' : `${fromCity} ${toCity}`.trim())
        }
      />

      {isOnline ? (
        <Pressable
          onPress={() => Linking.openURL('https://makesmyyatra.com/cabs/')}
          style={styles.livePortalLink}
        >
          <Ionicons name="open-outline" size={14} color={COLORS.blue} />
          <Text style={styles.livePortalText}>
            Open Live Cab Booking on makesmyyatra.com
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Dedicated Hotels / Villas / Hourly Stays search panel matching makesmyyatra.com/hotels/.
 */
export function HotelsPanel({ title, description, onSearch, isOnline }) {
  const [city, setCity] = useState('All');
  const [checkIn, setCheckIn] = useState('18 Dec 2026');
  const [guests, setGuests] = useState(2);

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{title}</Text>
      <Text style={styles.sub}>{description}</Text>

      <View style={styles.pillRow}>
        {POPULAR_HOTEL_CITIES.map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              setCity(c);
              onSearch(c === 'All' ? '' : c);
            }}
            style={[styles.modePill, city === c && styles.modePillActive]}
          >
            <Text
              style={[
                styles.modePillText,
                city === c && styles.modePillTextActive,
              ]}
            >
              {c}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel}>CITY, PROPERTY OR LOCATION</Text>
        <TextInput
          value={city === 'All' ? '' : city}
          onChangeText={setCity}
          placeholder="Manali, Shimla, Goa..."
          placeholderTextColor={COLORS.muted}
          style={styles.fieldInput}
        />
      </View>

      <View style={styles.twoCol}>
        <View style={[styles.fieldBox, styles.flex1]}>
          <Text style={styles.fieldLabel}>CHECK-IN</Text>
          <TextInput
            value={checkIn}
            onChangeText={setCheckIn}
            style={styles.fieldInput}
          />
        </View>
        <View style={[styles.fieldBox, styles.flex1]}>
          <Text style={styles.fieldLabel}>GUESTS</Text>
          <View style={styles.counterRow}>
            <Pressable
              onPress={() => setGuests((g) => Math.max(1, g - 1))}
              style={styles.counterBtn}
            >
              <Text style={styles.counterBtnText}>−</Text>
            </Pressable>
            <Text style={styles.counterValue}>{guests} Guests</Text>
            <Pressable
              onPress={() => setGuests((g) => Math.min(10, g + 1))}
              style={styles.counterBtn}
            >
              <Text style={styles.counterBtnText}>+</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <SearchCtaButton
        label="SEARCH HOTELS"
        onPress={() => onSearch(city === 'All' ? '' : city)}
      />

      {isOnline ? (
        <Pressable
          onPress={() => Linking.openURL('https://makesmyyatra.com/hotels/')}
          style={styles.livePortalLink}
        >
          <Ionicons name="open-outline" size={14} color={COLORS.blue} />
          <Text style={styles.livePortalText}>
            Open Live Hotels on makesmyyatra.com
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * General service search panel for Holiday Packages, Trains, Tours, Getaways, and Gift Cards.
 */
export function GeneralServicePanel({ title, description, onSearch }) {
  const [query, setQuery] = useState('');

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>{title}</Text>
      <Text style={styles.sub}>{description}</Text>

      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel}>DESTINATION OR KEYWORD</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search destination or route..."
          placeholderTextColor={COLORS.muted}
          style={styles.fieldInput}
        />
      </View>

      <SearchCtaButton label="SEARCH" onPress={() => onSearch(query)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SPACING.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    gap: 10,
  },
  heading: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  sub: {
    fontFamily: FONTS.regular,
    fontSize: 12.5,
    color: COLORS.muted,
    lineHeight: 18,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  modePill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.background,
  },
  modePillActive: {
    backgroundColor: COLORS.goldSoftBg,
    borderColor: COLORS.goldBorder,
  },
  modePillText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.muted,
  },
  modePillTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.goldDark,
  },
  fieldBox: {
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
  },
  fieldLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.muted,
    letterSpacing: 0.5,
  },
  fieldInput: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.ink,
    paddingVertical: 4,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  flex1: {
    flex: 1,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  counterBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  counterValue: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: COLORS.ink,
  },
  rideChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.surface,
  },
  rideChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.blue,
  },
  rideChipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
  rideChipTextActive: {
    fontFamily: FONTS.extraBold,
    color: COLORS.blue,
  },
  ctaButton: {
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13.5,
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  livePortalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 4,
  },
  livePortalText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.blue,
  },
  flightsShell: {
    backgroundColor: '#EAE8F8',
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  flightsBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  flightsBrandText: {
    fontFamily: FONTS.extraBold,
    fontSize: 17,
    color: '#141538',
  },
  flightsHeadline: {
    fontFamily: FONTS.extraBold,
    fontSize: 27,
    lineHeight: 32,
    color: '#141538',
  },
  flightsCurrency: {
    fontFamily: FONTS.bold,
    fontSize: 12.5,
    color: '#00738A',
  },
  currencyBtn: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    marginTop: -4,
  },
  currencyDropdown: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
  },
  flightGroupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
  },
  flightInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  flightTextInput: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: '#141538',
    paddingVertical: 0,
  },
  airportCode: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 8,
  },
  flightDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  flightDatesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  flightDateHalf: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  flightVerticalDivider: {
    width: 1,
    height: '60%',
    backgroundColor: '#E5E7EB',
  },
  passengerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passengerCount: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: '#141538',
  },
  passengerClass: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: '#9CA3AF',
  },
  passengerDropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  counterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flightSearchBtn: {
    backgroundColor: '#0D7A6F',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  flightSearchBtnText: {
    fontFamily: FONTS.extraBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  flightsLiveText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: '#00738A',
  },
});
