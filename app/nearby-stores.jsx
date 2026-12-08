import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import ScreenHeader from '@/components/ScreenHeader';
import StateView from '@/components/StateView';
import { colors, cardShadow, spacing } from '@/constants/theme';
import { searchNearbySupermarkets } from '@/services/placesApi';
import { formatDistance, getDistanceKm } from '@/utils/distance';

export default function NearbyStoresScreen() {
  // status: loading, denied, error, aw ready.
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [stores, setStores] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const mapRef = useRef(null);

  const loadStores = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setStatus('denied');
        return;
      }

      // Law el GPS mageebsh location, bnest3mel a5er location ma3roof.
      let position = null;
      try {
        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      } catch (_locationError) {
        position = await Location.getLastKnownPositionAsync();
      }

      if (!position) {
        setErrorMessage('Could not get your location. Turn on location (GPS) and try again.');
        setStatus('error');
        return;
      }

      const { latitude, longitude } = position.coords;
      setUserLocation({ latitude, longitude });

      const places = await searchNearbySupermarkets(latitude, longitude);

      // Bnzawed el masafa le kol store w bnrateb men el a2rab.
      const withDistance = places
        .map((place) => ({
          ...place,
          distanceKm: getDistanceKm(latitude, longitude, place.latitude, place.longitude),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm);

      setStores(withDistance);
      setStatus('ready');
    } catch (error) {
      if (error.message === 'MISSING_KEY') {
        setErrorMessage('The Google Maps API key is missing. Add it to the .env.local file and restart the app.');
      } else {
        console.warn('Nearby supermarkets error:', error.message);
        setErrorMessage(`Could not load nearby supermarkets. ${error.message}`);
      }
      setStatus('error');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStores();
    }, [loadStores])
  );

  function focusStore(store) {
    setSelectedId(store.id);
    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: store.latitude,
          longitude: store.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        400
      );
    }
  }

  function openDirections(store) {
    const url =
      'https://www.google.com/maps/dir/?api=1' +
      `&destination=${store.latitude},${store.longitude}` +
      `&destination_place_id=${store.id}`;
    Linking.openURL(url);
  }

  function renderStore({ item }) {
    const isSelected = item.id === selectedId;

    return (
      <TouchableOpacity
        style={[styles.storeCard, isSelected && styles.storeCardSelected]}
        onPress={() => focusStore(item)}
        activeOpacity={0.7}
      >
        <View style={styles.storeInfo}>
          <Text style={styles.storeName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.storeAddress} numberOfLines={2}>{item.address}</Text>
        </View>
        <View style={styles.storeSide}>
          <Text style={styles.distanceText}>{formatDistance(item.distanceKm)}</Text>
          <TouchableOpacity
            style={styles.directionsButton}
            onPress={() => openDirections(item)}
            accessibilityLabel={`Directions to ${item.name}`}
          >
            <Text style={styles.directionsText}>Go</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  let body;
  if (status === 'loading') {
    body = <StateView loading={true} message="Finding supermarkets near you..." />;
  } else if (status === 'denied') {
    body = (
      <StateView
        title="Location access needed"
        message="Allow location so the app can find supermarkets near you."
        actionTitle="Try Again"
        onAction={loadStores}
      />
    );
  } else if (status === 'error') {
    body = (
      <StateView
        title="Something went wrong"
        message={errorMessage}
        actionTitle="Retry"
        onAction={loadStores}
      />
    );
  } else {
    body = (
      <View style={styles.readyContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            latitudeDelta: 0.04,
            longitudeDelta: 0.04,
          }}
          showsUserLocation={true}
        >
          {stores.map((store) => (
            <Marker
              key={store.id}
              coordinate={{ latitude: store.latitude, longitude: store.longitude }}
              title={store.name}
              description={formatDistance(store.distanceKm)}
              pinColor={store.id === selectedId ? colors.accent : colors.primary}
              onPress={() => setSelectedId(store.id)}
            />
          ))}
        </MapView>

        <FlatList
          data={stores}
          keyExtractor={(item) => item.id}
          renderItem={renderStore}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.resultText}>
              {stores.length} {stores.length === 1 ? 'supermarket' : 'supermarkets'} within 3 km
            </Text>
          }
          ListEmptyComponent={
            <StateView
              title="No supermarkets found"
              message="There are no supermarkets within 3 km of your location."
            />
          }
          ListFooterComponent={<Text style={styles.attribution}>Results from Google Places</Text>}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Nearby Supermarkets" showBack={true} />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  readyContainer: {
    flex: 1,
  },
  map: {
    height: 280,
    marginHorizontal: spacing.screen,
    borderRadius: 20,
    overflow: 'hidden',
  },
  listContent: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  resultText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedText,
    marginBottom: spacing.sm,
  },
  storeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  storeCardSelected: {
    borderColor: colors.primary,
  },
  storeInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  storeAddress: {
    marginTop: spacing.xs,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedText,
  },
  storeSide: {
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: spacing.sm,
  },
  directionsButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  directionsText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface,
  },
  attribution: {
    marginTop: spacing.sm,
    fontSize: 12,
    color: colors.mutedText,
    textAlign: 'center',
  },
});
