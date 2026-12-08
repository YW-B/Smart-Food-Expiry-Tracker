import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ScreenHeader from '@/components/ScreenHeader';
import NumberCard from '@/components/NumberCard';
import FoodItemCard from '@/components/FoodItemCard';
import StateView from '@/components/StateView';
import SimpleButton from '@/components/SimpleButton';
import { colors, cardShadow, spacing } from '@/constants/theme';
import { getDaysLeft } from '@/utils/dateHelpers';
import { getItemsByExpiry } from '@/database/itemDb';

function getDaysText(daysLeft) {
  if (daysLeft === 0) {
    return 'expires today';
  }
  if (daysLeft === 1) {
    return '1 day left';
  }
  return `${daysLeft} days left`;
}

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      // Hena bngeb a5er data 3ashan el Home yet7addet lama nerga3lo.
      const savedItems = await getItemsByExpiry(db);

      setItems(
        savedItems.map((item) => ({
          ...item,
          daysLeft: getDaysLeft(item.expiryDate),
        }))
      );
    } catch (_error) {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  const expiringThisWeek = items.filter((item) => {
    return item.status === 'Active' && item.daysLeft >= 0 && item.daysLeft <= 7;
  });

  const expiringSoonCount = items.filter(
    (item) => item.status === 'Active' && item.daysLeft >= 0 && item.daysLeft <= 3
  ).length;

  const expiredCount = items.filter(
    (item) => item.daysLeft < 0
  ).length;

  function openItem(itemId) {
    router.push({
      pathname: '/item-details',
      params: { id: String(itemId) },
    });
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Expiry Tracker" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>SMART FOOD TRACKER</Text>
          <Text style={styles.heroTitle}>Use it before you lose it.</Text>
          <Text style={styles.heroText}>
            A quick look at what needs your attention this week.
          </Text>
        </View>

        <View style={styles.statsRow}>
          <NumberCard label="Expiring Soon:" value={expiringSoonCount} />
          <NumberCard label="Expired:" value={expiredCount} />
          <NumberCard label="Total Items:" value={items.length} />
        </View>

        <SimpleButton
          title="Find Nearby Supermarkets"
          variant="secondary"
          onPress={() => router.push('/nearby-stores')}
          style={styles.storesButton}
        />

        <Text style={styles.sectionTitle}>Expiring This Week</Text>

        {loading && items.length === 0 ? (
          <StateView loading={true} message="Loading your items..." />
        ) : null}

        {loadError ? (
          <StateView
            title="Could not load your items"
            message="Something went wrong while reading the database."
            actionTitle="Retry"
            onAction={loadItems}
          />
        ) : null}

        {!loading && !loadError && items.length === 0 ? (
          <StateView
            title="No food items yet"
            message="Add your first item to start tracking expiry dates."
            actionTitle="Add Item"
            onAction={() => router.push('/add-item')}
          />
        ) : null}

        {expiringThisWeek.map((item) => (
          <FoodItemCard
            key={item.id}
            item={item}
            subtitle={`${item.category} - ${getDaysText(item.daysLeft)}`}
            onPress={() => openItem(item.id)}
          />
        ))}

        {!loadError && items.length > 0 && expiringThisWeek.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No items expiring this week!</Text>
          </View>
        )}
      </ScrollView>

      {/* Lama el user yedos 3ala el button da, hayro7 le screen Add Item. */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-item')}
        activeOpacity={0.8}
        accessibilityLabel="Add New Food Item"
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  storesButton: {
    marginBottom: spacing.lg,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.screen,
    paddingBottom: 100,
  },
  heroCard: {
    marginTop: 6,
    marginBottom: 18,
    padding: 20,
    borderRadius: 22,
    backgroundColor: colors.primary,
    ...cardShadow,
  },
  eyebrow: {
    marginBottom: 8,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.accent,
  },
  heroTitle: {
    marginBottom: 6,
    fontSize: 24,
    fontWeight: '800',
    color: colors.surface,
  },
  heroText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.primarySoft,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: -4,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: colors.mutedText,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 18,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  fabText: {
    fontSize: 30,
    fontWeight: '500',
    color: colors.surface,
    lineHeight: 32,
  },
});
