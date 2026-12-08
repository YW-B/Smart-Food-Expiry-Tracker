// Hena bnkallem Google Places API (Nearby Search) 3ashan ngeeb el supermarkets el 2orayeba.

const PLACES_URL = 'https://places.googleapis.com/v1/places:searchNearby';
const FIELD_MASK =
  'places.id,places.displayName,places.formattedAddress,places.location';

export function buildNearbyBody(latitude, longitude, radius = 3000) {
  return {
    includedTypes: ['supermarket', 'grocery_store'],
    maxResultCount: 15,
    rankPreference: 'DISTANCE',
    locationRestriction: {
      circle: {
        center: { latitude, longitude },
        radius,
      },
    },
  };
}

// Bn7awel el response le shakl baseet el screen te2dar test3melo.
export function parsePlaces(data) {
  const places = data && Array.isArray(data.places) ? data.places : [];

  return places
    .filter((place) => place.location)
    .map((place) => ({
      id: place.id,
      name: place.displayName ? place.displayName.text : 'Supermarket',
      address: place.formattedAddress || '',
      latitude: place.location.latitude,
      longitude: place.location.longitude,
    }));
}

export async function searchNearbySupermarkets(
  latitude,
  longitude,
  apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
) {
  if (!apiKey) {
    throw new Error('MISSING_KEY');
  }

  const response = await fetch(PLACES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': FIELD_MASK,
    },
    body: JSON.stringify(buildNearbyBody(latitude, longitude)),
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data && data.error ? data.error.message : '';
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return parsePlaces(data);
}
