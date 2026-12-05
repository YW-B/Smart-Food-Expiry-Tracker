import React, { useEffect, useMemo, useState } from 'react';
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
import { colors, cardShadow } from '@/constants/theme';
import {
  findDuplicateItem,
  getCategories,
  insertItem,
  insertNotificationRow,
} from '@/database/addItemDb';
import { getDatabaseDate, getDaysLeft } from '@/utils/dateHelpers';
import { syncReminders } from '@/utils/reminders';
import { validateItem } from '@/utils/validation';

const units = ['pcs', 'L', 'kg', 'g', 'pack', 'loaf', 'can'];

export default function AddItemScreen() {
  const params = useLocalSearchParams();
  const db = useSQLiteContext();

  // Kol state variable hena bey7faz value el user katabha aw ekhtarha fel form.
  const [name, setName] = useState(params.scannedName ? String(params.scannedName) : '');
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('');
  const [showUnitPicker, setShowUnitPicker] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');
  const [barcode, setBarcode] = useState(
    params.scannedBarcode ? String(params.scannedBarcode) : ''
  );
  const [showErrors, setShowErrors] = useState(false);

  // El errors betet7seb kol ma el user yekteb, w betban ba3d awel Save.
  const errors = useMemo(
    () => validateItem({ name, category, quantity, unit, expiryDate }),
    [name, category, quantity, unit, expiryDate]
  );
  const visibleErrors = showErrors ? errors : {};

  useEffect(() => {
    async function loadCategories() {
      try {
        const savedCategories = await getCategories(db);
        setCategories(savedCategories);
      } catch (_error) {
        Alert.alert('Error', 'Could not load categories.');
      }
    }

    loadCategories();
  }, [db]);

  async function saveToDatabase(selectedCategory, databaseDate) {
    try {
      const newItemId = await insertItem(db, {
        name: name.trim(),
        categoryId: selectedCategory.id,
        quantity: Number(quantity),
        unit,
        expiryDate: databaseDate,
        barcode: barcode.trim(),
      });

      if (getDaysLeft(databaseDate) <= 7) {
        await insertNotificationRow(db, newItemId);
      }
    } catch (_error) {
      Alert.alert('Error', 'Could not save the item. Please try again.');
      return;
    }

    // El reminders bnzabatha b3d ma el item yet7afez.
    try {
      await syncReminders(db);
    } catch (_error) {
      // Law el reminders fashlet, el item et7afaz wel app kamel.
    }

    Alert.alert('Item Saved', `"${name.trim()}" has been added to your inventory!`, [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }

  async function saveItem() {
    setShowErrors(true);

    // Law fe error, mesh bn7ofz 7aga.
    if (Object.keys(errors).length > 0) {
      return;
    }

    const databaseDate = getDatabaseDate(expiryDate);
    const selectedCategory = categories.find((item) => item.name === category);
    if (!selectedCategory) {
      Alert.alert('Invalid Field', 'Please select a valid category.');
      return;
    }

    try {
      const duplicateItem = await findDuplicateItem(
        db,
        name.trim(),
        selectedCategory.id,
        databaseDate
      );

      if (duplicateItem) {
        Alert.alert(
          'Possible Duplicate',
          `You already have "${name.trim()}" in ${category} with the same expiry date. Add it anyway?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Add Anyway',
              onPress: () => saveToDatabase(selectedCategory, databaseDate),
            },
          ]
        );
        return;
      }
    } catch (_error) {
      Alert.alert('Error', 'Could not check your inventory. Please try again.');
      return;
    }

    await saveToDatabase(selectedCategory, databaseDate);
  }

  function fillDateOneWeekFromNow() {
    const today = new Date();
    today.setDate(today.getDate() + 7);
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    setExpiryDate(`${day} / ${month} / ${year}`);
  }

  function chooseCategory(selectedCategory) {
    setCategory(selectedCategory);
    setShowCategoryPicker(false);
  }

  function chooseUnit(selectedUnit) {
    setUnit(selectedUnit);
    setShowUnitPicker(false);
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Add Item" showBack={true} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fieldGroupWithRow}>
          <Text style={styles.label}>Item Name</Text>
          <View style={styles.row}>
            <View style={styles.inputBesideButton}>
              <SimpleInput
                value={name}
                onChangeText={setName}
                placeholder="Enter item name"
                style={styles.inputWithoutMargin}
              />
            </View>

            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => router.push('/scanner')}
              activeOpacity={0.7}
            >
              <Text style={styles.scanButtonText}>[cam] Scan</Text>
              <Text style={styles.scanButtonText}>Barcode</Text>
            </TouchableOpacity>
          </View>
          {visibleErrors.name ? (
            <Text style={styles.errorText}>{visibleErrors.name}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Category</Text>
          <TouchableOpacity
            style={[styles.pickerBox, visibleErrors.category && styles.fieldWithError]}
            onPress={() => setShowCategoryPicker(true)}
            activeOpacity={0.7}
          >
            <Text style={category ? styles.pickerValueText : styles.pickerPlaceholderText}>
              {category || 'Select category'}
            </Text>
            <Text style={styles.dropdownArrow}>v</Text>
          </TouchableOpacity>
          {visibleErrors.category ? (
            <Text style={styles.errorText}>{visibleErrors.category}</Text>
          ) : null}
        </View>

        <View style={styles.rowTop}>
          <View style={styles.inputBesideButton}>
            <Text style={styles.label}>Quantity</Text>
            <SimpleInput
              value={quantity}
              onChangeText={setQuantity}
              placeholder="0"
              keyboardType="numeric"
              style={styles.inputWithoutMargin}
            />
          {visibleErrors.quantity ? (
            <Text style={styles.errorText}>{visibleErrors.quantity}</Text>
          ) : null}
          </View>

          <View style={styles.halfWidth}>
            <Text style={styles.label}>Unit</Text>
            <TouchableOpacity
              style={[styles.pickerBox, visibleErrors.unit && styles.fieldWithError]}
              onPress={() => setShowUnitPicker(true)}
              activeOpacity={0.7}
            >
              <Text style={unit ? styles.pickerValueText : styles.pickerPlaceholderText}>
                {unit || 'Select unit'}
              </Text>
              <Text style={styles.dropdownArrow}>v</Text>
            </TouchableOpacity>
          {visibleErrors.unit ? (
            <Text style={styles.errorText}>{visibleErrors.unit}</Text>
          ) : null}
          </View>
        </View>

        <View style={styles.fieldGroupWithRow}>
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
              <Text style={styles.calButtonText}>cal</Text>
            </TouchableOpacity>
          </View>
          {visibleErrors.expiryDate ? (
            <Text style={styles.errorText}>{visibleErrors.expiryDate}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Barcode (optional)</Text>
          <SimpleInput
            value={barcode}
            onChangeText={setBarcode}
            placeholder="Enter barcode if available"
            keyboardType="numeric"
            style={styles.inputWithoutMargin}
          />
        </View>

        <View style={styles.buttonSpacer} />

        <SimpleButton
          title="Save Item"
          variant="primary"
          onPress={saveItem}
        />

        <SimpleButton
          title="Cancel"
          variant="secondary"
          onPress={() => router.back()}
        />
      </ScrollView>

      <SimplePickerModal
        visible={showCategoryPicker}
        title="Choose Category"
        options={categories.map((item) => item.name)}
        onSelect={chooseCategory}
        onClose={() => setShowCategoryPicker(false)}
      />

      <SimplePickerModal
        visible={showUnitPicker}
        title="Choose Unit"
        options={units}
        onSelect={chooseUnit}
        onClose={() => setShowUnitPicker(false)}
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
    paddingHorizontal: 18,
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
  // Nafs el masafa el adeema (16 + 16), bas el error yeb2a ta7t el input 3ala tool.
  fieldGroupWithRow: {
    marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginTop: 6,
  },
  fieldWithError: {
    borderColor: colors.danger,
  },
  inputBesideButton: {
    flex: 1,
    marginRight: 8,
  },
  halfWidth: {
    flex: 1,
  },
  inputWithoutMargin: {
    marginVertical: 0,
  },
  scanButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
  },
  scanButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primaryDark,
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
  pickerPlaceholderText: {
    fontSize: 15,
    color: colors.mutedText,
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
  calButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 14,
    width: 54,
    height: 54,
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
  buttonSpacer: {
    height: 40,
  },
});
