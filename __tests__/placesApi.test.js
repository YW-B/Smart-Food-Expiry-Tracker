import { buildNearbyBody, parsePlaces, searchNearbySupermarkets } from '@/services/placesApi';

const sampleResponse = {
  places: [
    {
      id: 'abc123',
      displayName: { text: 'Fresh Market' },
      formattedAddress: '12 Nile Street, Cairo',
      location: { latitude: 30.05, longitude: 31.24 },
    },
    {
      id: 'no-location',
      displayName: { text: 'Broken Place' },
    },
  ],
};

describe('buildNearbyBody', () => {
  test('asks for supermarkets around the given point, nearest first', () => {
    const body = buildNearbyBody(30.04, 31.23);

    expect(body.includedTypes).toEqual(['supermarket', 'grocery_store']);
    expect(body.rankPreference).toBe('DISTANCE');
    expect(body.locationRestriction.circle.center).toEqual({ latitude: 30.04, longitude: 31.23 });
    expect(body.locationRestriction.circle.radius).toBe(3000);
  });
});

describe('parsePlaces', () => {
  test('turns the Google response into simple store objects', () => {
    expect(parsePlaces(sampleResponse)).toEqual([
      {
        id: 'abc123',
        name: 'Fresh Market',
        address: '12 Nile Street, Cairo',
        latitude: 30.05,
        longitude: 31.24,
      },
    ]);
  });

  test('returns an empty list when Google finds nothing', () => {
    expect(parsePlaces({})).toEqual([]);
    expect(parsePlaces(null)).toEqual([]);
  });
});

describe('searchNearbySupermarkets', () => {
  afterEach(() => {
    delete global.fetch;
  });

  test('sends the key and field mask in the headers', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(sampleResponse),
    });

    const stores = await searchNearbySupermarkets(30.04, 31.23, 'test-key');

    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe('https://places.googleapis.com/v1/places:searchNearby');
    expect(options.method).toBe('POST');
    expect(options.headers['X-Goog-Api-Key']).toBe('test-key');
    expect(options.headers['X-Goog-FieldMask']).toContain('places.location');
    expect(stores).toHaveLength(1);
  });

  test('fails with MISSING_KEY when there is no key', async () => {
    global.fetch = jest.fn();

    await expect(searchNearbySupermarkets(30.04, 31.23, '')).rejects.toThrow('MISSING_KEY');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('passes the Google error message to the screen', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: () => Promise.resolve({ error: { message: 'API key not valid.' } }),
    });

    await expect(searchNearbySupermarkets(30.04, 31.23, 'bad-key')).rejects.toThrow('API key not valid.');
  });
});
