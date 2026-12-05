import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { getSettings } from '@/database/settingsDb';

const channelId = 'expiry-reminders';
const isWeb = Platform.OS === 'web';

// Bn2ol lel app te3red el notification 7ata lw el app maftou7.
// shouldPlaySound lazem true 3ashan el banner yezhar 3ala Android.
if (!isWeb) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function makeAndroidChannel() {
  if (Platform.OS !== 'android') {
    return;
  }

  // Android lazem yeb2a feh channel abl ma yeb2a feh permission prompt.
  await Notifications.setNotificationChannelAsync(channelId, {
    name: 'Expiry reminders',
    importance: AndroidImportance.HIGH,
  });
}

export async function askNotificationPermission() {
  if (isWeb) {
    return false;
  }

  try {
    await makeAndroidChannel();

    const currentPermission = await Notifications.getPermissionsAsync();
    if (currentPermission.granted) {
      return true;
    }

    const newPermission = await Notifications.requestPermissionsAsync();
    return newPermission.granted;
  } catch (_error) {
    return false;
  }
}

export async function syncReminders(db) {
  if (isWeb) {
    return;
  }

  const settings = await getSettings(db);

  // Bnms7 el reminders el adeema el awel w b3d keda bn3melhom men gedeed.
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (settings.expiryAlerts === 'false') {
    return;
  }

  await makeAndroidChannel();

  const remindDays = Number(settings.remindDays);
  const activeItems = await db.getAllAsync(
    "SELECT id, name, expiryDate FROM Item WHERE status = 'Active'"
  );
  const now = new Date();

  for (const item of activeItems) {
    const [year, month, day] = item.expiryDate.split('-').map(Number);
    // El reminder el sa3a 9 el sobh, remindDays abl yom el expiry.
    const reminderDate = new Date(year, month - 1, day - remindDays, 9, 0, 0);

    // Law el wa2t fat, mafeesh 7aga net7otaha.
    if (Number.isNaN(reminderDate.getTime()) || reminderDate <= now) {
      continue;
    }

    const body =
      remindDays === 1
        ? 'Expires tomorrow'
        : `Expires in ${remindDays} days`;

    await Notifications.scheduleNotificationAsync({
      content: { title: item.name, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
        channelId,
      },
    });
  }
}
