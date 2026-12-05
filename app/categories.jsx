import React, { useCallback, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ScreenHeader from '@/components/ScreenHeader';
import SimpleButton from '@/components/SimpleButton';
import StateView from '@/components/StateView';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { colors, cardShadow, spacing } from '@/constants/theme';
import {
  addCategory,
  categoryNameExists,
  deleteCategory as removeCategory,
  getCategoriesWithCount,
  renameCategory,
} from '@/database/categoryDb';

export default function CategoriesScreen() {
  const db = useSQLiteContext();
  // El state da bey7faz list el categories elli zahra 3ala el screen.
  const [categories, setCategories] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      // Hena bngeb el categories ma3 3adad el items fel category.
      const savedCategories = await getCategoriesWithCount(db);
      setCategories(savedCategories);
    } catch (_error) {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [loadCategories])
  );

  function deleteCategory(id, name, count) {
    if (count > 0) {
      Alert.alert(
        'Category In Use',
        'Move or delete the items in this category first.'
      );
      return;
    }

    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Hena bnmsa7 el category law mafihash items.
              await removeCategory(db, id);
              await loadCategories();
            } catch (_error) {
              Alert.alert('Error', 'Could not delete the category.');
            }
          },
        },
      ]
    );
  }

  function openEditCategory(category) {
    setEditingCategory(category);
    setNewCategoryName(category.name);
    setModalVisible(true);
  }

  function openNewCategory() {
    setEditingCategory(null);
    setNewCategoryName('');
    setModalVisible(true);
  }

  async function saveCategory() {
    const cleanName = newCategoryName.trim();

    if (cleanName === '') {
      Alert.alert('Validation Error', 'Please enter a category name.');
      return;
    }

    try {
      const duplicate = await categoryNameExists(
        db,
        cleanName,
        editingCategory ? editingCategory.id : 0
      );

      if (duplicate) {
        Alert.alert('Duplicate Category', 'This category name already exists.');
        return;
      }

      if (editingCategory) {
        // Hena bn8ayar esm el category fel database.
        await renameCategory(db, editingCategory.id, cleanName);
      } else {
        // Hena bnzawed category gdeeda fel database.
        await addCategory(db, cleanName);
      }

      await loadCategories();
      setNewCategoryName('');
      setEditingCategory(null);
      setModalVisible(false);
    } catch (_error) {
      Alert.alert('Error', 'Could not save the category.');
    }
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Categories" showBack={true} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {loading && categories.length === 0 ? (
          <StateView loading={true} message="Loading categories..." />
        ) : null}

        {loadError ? (
          <StateView
            title="Could not load categories"
            message="Something went wrong while reading the database."
            actionTitle="Retry"
            onAction={loadCategories}
          />
        ) : null}

        {!loading && !loadError && categories.length === 0 ? (
          <StateView
            title="No categories yet"
            message="Tap Add Category to create your first one."
          />
        ) : null}

        {categories.map((category) => (
          <View key={category.id} style={styles.categoryCard}>
            <Text style={styles.categoryTitle}>
              {category.name} - {category.count} items
            </Text>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => openEditCategory(category)}
              >
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.deleteActionButton]}
                onPress={() => deleteCategory(category.id, category.name, category.count)}
              >
                <Text style={[styles.actionButtonText, styles.deleteActionText]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.bottomBar}>
        <SimpleButton
          title="+ Add Category"
          variant="primary"
          onPress={openNewCategory}
        />
      </View>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingCategory ? 'Edit Category' : 'New Category'}
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Enter category name"
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              autoFocus={true}
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, styles.modalSaveBtn]}
                onPress={saveCategory}
              >
                <Text style={[styles.modalBtnText, styles.modalSaveText]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 24,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginVertical: 7,
    ...cardShadow,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    marginLeft: 8,
    backgroundColor: colors.primarySoft,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  deleteActionButton: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  deleteActionText: {
    color: colors.danger,
  },
  bottomBar: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23,35,28,0.46)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 15,
    marginBottom: 20,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.screen,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginLeft: 10,
  },
  modalCancelBtn: {
    backgroundColor: colors.surface,
  },
  modalSaveBtn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modalBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryDark,
  },
  modalSaveText: {
    color: colors.surface,
  },
});
