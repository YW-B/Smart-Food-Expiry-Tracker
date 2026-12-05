import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ScreenHeader from '@/components/ScreenHeader';
import SimplePickerModal from '@/components/SimplePickerModal';
import { colors, cardShadow } from '@/constants/theme';
import { getSettings, saveSetting } from '@/database/settingsDb';
import { askNotificationPermission, syncReminders } from '@/utils/reminders';

// El key hena howa el value elli bnsave-o fel database.
const reminderLabels = {
  '1': '1 day before',
  '2': '2 days before',
  '3': '3 days before',
  '5': '5 days before',
  '7': '1 week before',
};
const reminderOptions = Object.values(reminderLabels);
const sortOptions = ['Expiry Date', 'Item Name', 'Category'];

export default function SettingsScreen() {
  const db = useSQLiteContext();
  // El variables dol bey7afzo el settings elli el user ekhtarha.
  const [expiryAlerts, setExpiryAlerts] = useState(true);
  const [remindDays, setRemindDays] = useState('2');
  const [showRemindPicker, setShowRemindPicker] = useState(false);
  const [defaultSort, setDefaultSort] = useState('Expiry Date');
  const [showSortPicker, setShowSortPicker] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        // Hena bngeb el settings el mahfoza lama el screen tefta7.
        const savedSettings = await getSettings(db);
        setExpiryAlerts(savedSettings.expiryAlerts === 'true');
        setRemindDays(savedSettings.remindDays);
        setDefaultSort(savedSettings.defaultSort);
      } catch (_error) {
        Alert.alert('Error', 'Could not load your settings.');
      }
    }

    loadSettings();
  }, [db]);

  async function toggleAlerts() {
    const newValue = !expiryAlerts;
    setExpiryAlerts(newValue);

    try {
      await saveSetting(db, 'expiryAlerts', newValue);

      // Law el user fata7 el alerts nesaal 3ala el permission.
      if (newValue) {
        await askNotificationPermission();
      }
      await syncReminders(db);
    } catch (_error) {
      Alert.alert('Error', 'Could not save this setting.');
    }
  }

  function showAbout() {
    Alert.alert(
      'About Smart Food Tracker',
      'Smart Food Tracker v1.0\nMobile Application Development Course\n\nDesigned for tracking food shelf life and minimizing kitchen waste.'
    );
  }

  async function chooseReminder(option) {
    const newValue = Object.keys(reminderLabels).find(
      (key) => reminderLabels[key] === option
    );
    setRemindDays(newValue);
    setShowRemindPicker(false);

    try {
      await saveSetting(db, 'remindDays', newValue);
      await syncReminders(db);
    } catch (_error) {
      Alert.alert('Error', 'Could not save this setting.');
    }
  }

  async function chooseSort(option) {
    setDefaultSort(option);
    setShowSortPicker(false);

    try {
      await saveSetting(db, 'defaultSort', option);
    } catch (_error) {
      Alert.alert('Error', 'Could not save this setting.');
    }
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Settings" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionHeading}>Notifications</Text>

        <View style={styles.settingCard}>
          <Text style={styles.settingLabel}>Enable expiry alerts</Text>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              expiryAlerts ? styles.toggleOn : styles.toggleOff,
            ]}
            onPress={toggleAlerts}
            activeOpacity={0.7}
          >
            <Text style={styles.toggleText}>
              {expiryAlerts ? 'On' : 'Off'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.settingCard}
          onPress={() => setShowRemindPicker(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.settingLabel}>
            Remind me: {reminderLabels[remindDays]}
          </Text>
          <Text style={styles.dropdownArrow}>v</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionHeading, styles.laterSection]}>General</Text>

        <TouchableOpacity
          style={styles.settingCard}
          onPress={() => setShowSortPicker(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.settingLabel}>Default sort: {defaultSort}</Text>
          <Text style={styles.dropdownArrow}>v</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingCard}
          onPress={() => router.push('/categories')}
          activeOpacity={0.7}
        >
          <Text style={styles.settingLabel}>Manage Categories</Text>
          <Text style={styles.arrowText}>{'>'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingCard}
          onPress={showAbout}
          activeOpacity={0.7}
        >
          <Text style={styles.settingLabel}>About</Text>
          <Text style={styles.arrowText}>{'>'}</Text>
        </TouchableOpacity>
      </ScrollView>

      <SimplePickerModal
        visible={showRemindPicker}
        title="Remind Me"
        options={reminderOptions}
        onSelect={chooseReminder}
        onClose={() => setShowRemindPicker(false)}
      />

      <SimplePickerModal
        visible={showSortPicker}
        title="Default Sorting"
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
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 40,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
  },
  laterSection: {
    marginTop: 24,
  },
  settingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    marginVertical: 6,
    ...cardShadow,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    flex: 1,
  },
  toggleButton: {
    width: 60,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  toggleOff: {
    backgroundColor: colors.surface,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  dropdownArrow: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.primary,
    marginLeft: 8,
  },
  arrowText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginLeft: 8,
  },
});
