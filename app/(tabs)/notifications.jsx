import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ScreenHeader from '@/components/ScreenHeader';
import SimpleButton from '@/components/SimpleButton';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { colors, cardShadow } from '@/constants/theme';
import {
  getNotificationRows,
  markAllNotificationsRead,
  markNotificationRead,
  refreshNotificationRows,
} from '@/database/notificationDb';
import { getSettings, saveSetting } from '@/database/settingsDb';
import { getCardDate, getDaysLeft, getTodayDatabaseDate } from '@/utils/dateHelpers';
import { askNotificationPermission, syncReminders } from '@/utils/reminders';

export default function NotificationsScreen() {
  const db = useSQLiteContext();
  // El list de state 3ashan "Mark all as read" beyghayar kol notification.
  const [notifications, setNotifications] = useState([]);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadNotifications = useCallback(async () => {
    try {
      setErrorMessage('');

      const settings = await getSettings(db);
      setAlertsEnabled(settings.expiryAlerts === 'true');

      await refreshNotificationRows(db, settings.remindDays);
      const savedNotifications = await getNotificationRows(db);

      const today = getTodayDatabaseDate();
      const readyNotifications = savedNotifications.map((item) => {
        const daysLeft = getDaysLeft(item.expiryDate);
        let title = `${item.name} expires in ${daysLeft} days`;

        if (daysLeft < 0) {
          title = `${item.name} has expired`;
        } else if (daysLeft === 0) {
          title = `${item.name} expires today`;
        } else if (daysLeft === 1) {
          title = `${item.name} expires tomorrow`;
        }

        return {
          ...item,
          title,
          isRead: item.isRead === 1,
          section: item.notifyDate === today ? 'Today' : 'Earlier',
          time: item.notifyDate === today ? 'Today' : getCardDate(item.notifyDate),
        };
      });
      setNotifications(readyNotifications);
    } catch (_error) {
      setNotifications([]);
      setErrorMessage('Could not load your alerts. Please try again.');
    }

    setLoading(false);

    // El reminders bta3et el telephone bnsyncha b3d ma el list tazhar.
    try {
      await askNotificationPermission();
      await syncReminders(db);
    } catch (_error) {
      // Law el reminders fashlet, el list lesa shaghala.
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  function retryLoading() {
    setLoading(true);
    loadNotifications();
  }

  async function toggleAlerts() {
    const newValue = !alertsEnabled;
    setAlertsEnabled(newValue);

    try {
      await saveSetting(db, 'expiryAlerts', newValue);
      if (newValue) {
        await askNotificationPermission();
      }
      await syncReminders(db);
    } catch (_error) {
      setAlertsEnabled(!newValue);
      Alert.alert('Error', 'Could not change the alerts setting.');
    }
  }

  async function markAllAsRead() {
    try {
      await markAllNotificationsRead(db);
      setNotifications((currentNotifications) =>
        currentNotifications.map((item) => ({ ...item, isRead: true }))
      );
      Alert.alert('Notifications', 'All notifications marked as read.');
    } catch (_error) {
      Alert.alert('Error', 'Could not update notifications.');
    }
  }

  async function showNotification(notification) {
    try {
      await markNotificationRead(db, notification.id);
      setNotifications((currentNotifications) =>
        currentNotifications.map((item) =>
          item.id === notification.id ? { ...item, isRead: true } : item
        )
      );
      Alert.alert('Expiry Alert', notification.title);
    } catch (_error) {
      Alert.alert('Error', 'Could not open this notification.');
    }
  }

  const sections = ['Today', 'Earlier'];

  const alertsBadge = (
    <TouchableOpacity
      style={[
        styles.alertsBadge,
        !alertsEnabled && styles.alertsBadgeDisabled,
      ]}
      onPress={toggleAlerts}
      activeOpacity={0.7}
    >
      <Text style={styles.alertsBadgeText}>
        {alertsEnabled ? 'Alerts On' : 'Alerts Off'}
      </Text>
    </TouchableOpacity>
  );

  function renderContent() {
    if (loading) {
      return (
        <View style={styles.messageBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.messageText}>Loading your alerts...</Text>
        </View>
      );
    }

    if (errorMessage) {
      return (
        <View style={styles.messageBox}>
          <Text style={styles.messageTitle}>Something went wrong</Text>
          <Text style={styles.messageText}>{errorMessage}</Text>
          <SimpleButton
            title="Retry"
            variant="primary"
            onPress={retryLoading}
            style={styles.retryButton}
          />
        </View>
      );
    }

    if (notifications.length === 0) {
      return (
        <View style={styles.messageBox}>
          <Text style={styles.messageTitle}>No alerts yet</Text>
          <Text style={styles.messageText}>
            When an item is close to its expiry date, it will show up here.
          </Text>
        </View>
      );
    }

    return (
      <>
        <View style={styles.markReadRow}>
          <TouchableOpacity onPress={markAllAsRead} activeOpacity={0.7}>
            <Text style={styles.markReadText}>Mark all as read</Text>
          </TouchableOpacity>
        </View>

        {sections.map((sectionName) => {
          const sectionItems = notifications.filter(
            (item) => item.section === sectionName
          );

          if (sectionItems.length === 0) {
            return null;
          }

          return (
            <View
              key={sectionName}
              style={sectionName === 'Earlier' ? styles.laterSection : null}
            >
              <Text style={styles.sectionHeader}>{sectionName}</Text>

              {sectionItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.notificationCard,
                    item.isRead && styles.readNotificationCard,
                  ]}
                  onPress={() => showNotification(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.alertIconCircle}>
                    <Text style={styles.alertIconText}>!</Text>
                  </View>
                  <Text style={styles.notificationTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.notificationTime}>{item.time}</Text>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
      </>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Notifications"
        showBack={false}
        rightElement={alertsBadge}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>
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
  alertsBadge: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 11,
    backgroundColor: colors.primarySoft,
  },
  alertsBadgeDisabled: {
    backgroundColor: colors.surface,
  },
  alertsBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  markReadRow: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  markReadText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
  },
  laterSection: {
    marginTop: 24,
  },
  messageBox: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  messageTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  messageText: {
    fontSize: 14,
    color: colors.mutedText,
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 18,
    minWidth: 140,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 15,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    marginVertical: 6,
    ...cardShadow,
  },
  readNotificationCard: {
    backgroundColor: '#FAFBFA',
    borderColor: colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  alertIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: colors.accentSoft,
  },
  alertIconText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  notificationTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  notificationTime: {
    fontSize: 12,
    color: colors.mutedText,
    marginLeft: 8,
  },
});
