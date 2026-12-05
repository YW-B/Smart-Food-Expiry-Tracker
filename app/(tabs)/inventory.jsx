import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ScreenHeader from '@/components/ScreenHeader';
import FoodItemCard from '@/components/FoodItemCard';
import SimpleButton from '@/components/SimpleButton';
import SimplePickerModal from '@/components/SimplePickerModal';
import { colors, cardShadow, spacing } from '@/constants/theme';
import { getCardDate, getDaysLeft } from '@/utils/dateHelpers';
import { getAllItems } from '@/database/itemDb';

const statusFilters = [
  { label: 'All', value: 'all' },
  { label: 'Expiring Soon', value: 'soon' },
  { label: 'Expired', value: 'expired' },
];

const sortOptions = ['Expiry Date', 'Name', 'Quantity'];

export default function InventoryScreen() {
  const db = useSQLiteContext();
  // El variables dol bey7afzo el search, el filters, wel sort elli el user ekhtarhom.
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Expiry Date');
  const [showSortPicker, setShowSortPicker] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const savedItems = await getAllItems(db);
      setItems(
        savedItems.map((item) => ({
          ...item,
          daysLeft: getDaysLeft(item.expiryDate),
          displayExpiryDate: getCardDate(item.expiryDate),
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

  // Esm kol category mawgooda fel items, men gheir tekrar.
  const categoryNames = useMemo(() => {
    const names = items.map((item) => item.category);
    return ['All', ...new Set(names)].sort((a, b) => {
      if (a === 'All') return -1;
      if (b === 'All') return 1;
      return a.localeCompare(b);
    });
  }, [items]);

  // useMemo 3ashan el list mat-et7asebsh tany ella lama el search aw el filters yet8ayaro.
  const visibleItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (query !== '' && !item.name.toLowerCase().includes(query)) {
        return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === 'soon') {
        return item.daysLeft >= 0 && item.daysLeft <= 7;
      }
      if (statusFilter === 'expired') {
        return item.daysLeft < 0 || item.status === 'Discarded';
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'Name') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'Quantity') {
        return b.quantity - a.quantity;
      }
      return a.daysLeft - b.daysLeft;
    });
  }, [items, searchQuery, categoryFilter, statusFilter, sortBy]);

  const filtersActive =
    searchQuery.trim() !== '' || categoryFilter !== 'All' || statusFilter !== 'all';

  function clearFilters() {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('all');
  }

  function chooseSort(option) {
    setSortBy(option);
    setShowSortPicker(false);
  }

  function openItem(itemId) {
    router.push({
      pathname: '/item-details',
      params: { id: String(itemId) },
    });
  }

  function renderItem({ item }) {
    const badgeText = item.daysLeft < 0 ? 'exp' : `${item.daysLeft}d`;

    return (
      <FoodItemCard
        item={item}
        subtitle={`${item.category} - ${item.displayExpiryDate} - Qty ${item.quantity}`}
        badge={badgeText}
        badgeTone={item.daysLeft < 0 ? 'danger' : 'default'}
        onPress={() => openItem(item.id)}
      />
    );
  }

  const listHeader = (
    <View>
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by item name"
          placeholderTextColor={colors.mutedText}
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>

      <View style={styles.filterRow}>
        {statusFilters.map((option) => {
          const isActive = statusFilter === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.pill, isActive && styles.pillActive]}
              onPress={() => setStatusFilter(option.value)}
            >
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryRow}
      >
        {categoryNames.map((name) => {
          const isActive = categoryFilter === name;
          return (
            <TouchableOpacity
              key={name}
              style={[styles.pill, styles.categoryPill, isActive && styles.pillActive]}
              onPress={() => setCategoryFilter(name)}
            >
              <Text style={[styles.pillText, isActive && styles.pillTextActive]}>{name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.resultRow}>
        <Text style={styles.resultText}>
          {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
        </Text>
        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => setShowSortPicker(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.sortText}>Sort: {sortBy} v</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  function renderEmpty() {
    if (items.length === 0) {
      return (
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Your inventory is empty</Text>
          <Text style={styles.stateText}>Tap + to add your first food item.</Text>
        </View>
      );
    }

    return (
      <View style={styles.stateBox}>
        <Text style={styles.stateTitle}>No items match</Text>
        <Text style={styles.stateText}>Try another search or category.</Text>
        {filtersActive ? (
          <SimpleButton title="Clear Filters" variant="secondary" onPress={clearFilters} />
        ) : null}
      </View>
    );
  }

  let body;
  if (loading && items.length === 0) {
    body = (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.stateText}>Loading items...</Text>
      </View>
    );
  } else if (loadError) {
    body = (
      <View style={styles.centerBox}>
        <Text style={styles.stateTitle}>Could not load your items</Text>
        <Text style={styles.stateText}>Something went wrong while reading the database.</Text>
        <SimpleButton title="Retry" variant="primary" onPress={loadItems} />
      </View>
    );
  } else {
    body = (
      <FlatList
        data={visibleItems}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Inventory" />

      {body}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-item')}
        activeOpacity={0.8}
        accessibilityLabel="Add New Food Item"
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <SimplePickerModal
        visible={showSortPicker}
        title="Sort Items By"
        options={sortOptions}
        onSelect={chooseSort}
        onClose={() => setShowSortPicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xs,
    paddingBottom: 100,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: spacing.lg,
    height: 52,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    ...cardShadow,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  categoryScroll: {
    marginBottom: spacing.md,
  },
  categoryRow: {
    paddingRight: spacing.lg,
  },
  pill: {
    minHeight: 40,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    marginRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  categoryPill: {
    minHeight: 36,
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  pillTextActive: {
    color: colors.surface,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  resultText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedText,
  },
  sortButton: {
    minHeight: 40,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
  },
  sortText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  stateBox: {
    paddingVertical: 32,
    alignItems: 'stretch',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  stateText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedText,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  fabText: {
    fontSize: 28,
    fontWeight: '400',
    color: colors.surface,
    lineHeight: 32,
  },
});
