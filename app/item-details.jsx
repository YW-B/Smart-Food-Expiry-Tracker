import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ScreenHeader from '@/components/ScreenHeader';
import SimpleInput from '@/components/SimpleInput';
import SimpleButton from '@/components/SimpleButton';
import SimplePickerModal from '@/components/SimplePickerModal';
import StateView from '@/components/StateView';
import { colors, cardShadow, spacing } from '@/constants/theme';
import {
  addItemNotification,
  deleteItem as removeItem,
  getItemById,
  removeItemNotification,
  updateItem,
} from '@/database/itemDb';
import { getAllCategories } from '@/database/categoryDb';
import { syncReminders } from '@/utils/reminders';
import {
  getDatabaseDate,
  getDaysLeft,
  getDisplayDate,
  getTodayDatabaseDate,
} from '@/utils/dateHelpers';

const statusOptions = ['Active', 'Consumed', 'Discarded'];

export default function ItemDetailsScreen() {
  const params = useLocalSearchParams();
  const db = useSQLiteContext();
  const itemId = params.id ? parseInt(String(params.id), 10) : NaN;

  // El values dol beyebda2o be details el item, w beyett8ayaro lama el user ye3adelhom.
  const [itemFound, setItemFound] = useState(false);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [expiryDate, setExpiryDate] = useState('');
  const [barcode, setBarcode] = useState('');
  const [status, setStatus] = useState('Active');
  const [loadError, setLoadError] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    async function loadItem() {
      if (!Number.isInteger(itemId)) {
        Alert.alert('Item Not Found', 'This item does not exist.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
        return;
      }

      setLoadError(false);
      try {
        // Hena bngeb el item bel id beta3o w bngeb el categories.
        const savedItem = await getItemById(db, itemId);
        const savedCategories = await getAllCategories(db);

        if (!savedItem) {
          Alert.alert('Item Not Found', 'This item does not exist.', [
            { text: 'OK', onPress: () => router.back() },
          ]);
          return;
        }

        setCategories(savedCategories);
        setName(savedItem.name);
        setCategory(savedItem.category);
        setQuantity(savedItem.quantity);
        setExpiryDate(getDisplayDate(savedItem.expiryDate));
        setBarcode(savedItem.barcode || '');
        setStatus(savedItem.status);
        setItemFound(true);
      } catch (_error) {
        setLoadError(true);
      }
    }

    loadItem();
  }, [db, itemId, reloadCount]);

  function decreaseQuantity() {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  }

  function increaseQuantity() {
    setQuantity(quantity + 1);
  }

  async function saveChanges() {
    if (name.trim() === '') {
      Alert.alert('Validation Error', 'Item name cannot be empty.');
      return;
    }

    const databaseDate = getDatabaseDate(expiryDate);
    if (!databaseDate) {
      Alert.alert('Validation Error', 'Please enter a real date as DD / MM / YYYY.');
      return;
    }

    const selectedCategory = categories.find((item) => item.name === category);
    if (!selectedCategory) {
      Alert.alert('Validation Error', 'Please select a valid category.');
      return;
    }

    try {
      // Hena bn7addet el item fel database.
      await updateItem(db, itemId, {
        name: name.trim(),
        categoryId: selectedCategory.id,
        quantity,
        expiryDate: databaseDate,
        status,
      });

      if (status === 'Active' && getDaysLeft(databaseDate) <= 7) {
        await addItemNotification(db, itemId, getTodayDatabaseDate());
      } else {
        await removeItemNotification(db, itemId);
      }

      // Hena bn7addes el reminders 3ashan tetba3 el tare5 el gdeed.
      await syncReminders(db);

      Alert.alert('Changes Saved', `"${name.trim()}" has been updated successfully!`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (_error) {
      Alert.alert('Error', 'Could not update the item.');
    }
  }

  function deleteItem() {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${name}" from your inventory?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Hena bnmsa7 el item w el notification beta3to.
              await removeItem(db, itemId);
              await syncReminders(db);
              Alert.alert('Deleted', 'Item was removed.', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (_error) {
              Alert.alert('Error', 'Could not delete the item.');
            }
          },
        },
      ]
    );
  }

  function chooseCategory(selectedCategory) {
    setCategory(selectedCategory);
    setShowCategoryPicker(false);
  }

  function fillDateOneWeekFromNow() {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    setExpiryDate(`${day} / ${month} / ${date.getFullYear()}`);
  }

  if (!itemFound) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Item Details" showBack={true} />
        {loadError ? (
          <StateView
            title="Could not load this item"
            message="Something went wrong while reading the database."
            actionTitle="Retry"
            onAction={() => setReloadCount(reloadCount + 1)}
          />
        ) : (
          <StateView loading={true} message="Loading item..." />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Item Details" showBack={true} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Item Name</Text>
          <SimpleInput
            value={name}
            onChangeText={setName}
            placeholder="Item name"
            style={styles.inputWithoutMargin}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Category</Text>
          <TouchableOpacity
            style={styles.pickerBox}
            onPress={() => setShowCategoryPicker(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.pickerValueText}>{category}</Text>
            <Text style={styles.dropdownArrow}>v</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Quantity</Text>
          <View style={styles.stepperRow}>
            <TouchableOpacity
              style={styles.stepperButton}
              onPress={decreaseQuantity}
              activeOpacity={0.7}
            >
              <Text style={styles.stepperButtonText}>-</Text>
            </TouchableOpacity>

            <View style={styles.stepperValueBox}>
              <Text style={styles.stepperValueText}>{quantity}</Text>
            </View>

            <TouchableOpacity
              style={styles.stepperButton}
              onPress={increaseQuantity}
              activeOpacity={0.7}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Expiry Date</Text>
          <View style={styles.row}>
            <View style={styles.inputBesideButton}>
              <SimpleInput
                value={expiryDate}
                onChangeText={setExpiryDate}
                placeholder="DD / MM / YYYY"
                style={styles.inputWithoutMargin}
              />
            </View>
            <TouchableOpacity
              style={styles.calButton}
              onPress={fillDateOneWeekFromNow}
              activeOpacity={0.7}
            >
              <Text style={styles.calButtonText}>+7 days</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Barcode (read-only)</Text>
          <View style={styles.barcodeBox}>
            <Text style={styles.barcodeText}>{barcode || 'No barcode'}</Text>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.statusSegmentContainer}>
            {statusOptions.map((statusName) => {
              const isSelected = status === statusName;

              return (
                <TouchableOpacity
                  key={statusName}
                  style={[styles.statusSegment, isSelected && styles.statusSegmentActive]}
                  onPress={() => setStatus(statusName)}
                >
                  <Text
                    style={[
                      styles.statusSegmentText,
                      isSelected && styles.statusSegmentTextActive,
                    ]}
                  >
                    {statusName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.buttonSpacer} />

        <SimpleButton
          title="Save Changes"
          variant="primary"
          onPress={saveChanges}
        />

        <SimpleButton
          title="Delete Item"
          variant="secondary"
          onPress={deleteItem}
        />
      </ScrollView>

      <SimplePickerModal
        visible={showCategoryPicker}
        title="Select Category"
        options={categories.map((item) => item.name)}
        onSelect={chooseCategory}
        onClose={() => setShowCategoryPicker(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.screen,
    paddingTop: 8,
    paddingBottom: 40,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputBesideButton: {
    flex: 1,
    marginRight: 8,
  },
  inputWithoutMargin: {
    marginVertical: 0,
  },
  pickerBox: {
    height: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  pickerValueText: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
  dropdownArrow: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  stepperButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  stepperValueBox: {
    width: 80,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    marginHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  stepperValueText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  calButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 14,
    minWidth: 72,
    height: 54,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    ...cardShadow,
  },
  calButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  barcodeBox: {
    height: 54,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  barcodeText: {
    fontSize: 15,
    letterSpacing: 2,
    color: colors.mutedText,
    fontFamily: 'monospace',
  },
  statusSegmentContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    overflow: 'hidden',
  },
  statusSegment: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  statusSegmentActive: {
    backgroundColor: colors.primary,
  },
  statusSegmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedText,
  },
  statusSegmentTextActive: {
    color: colors.surface,
    fontWeight: 'bold',
  },
  buttonSpacer: {
    height: 24,
  },
});
