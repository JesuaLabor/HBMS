import * as Notifications from 'expo-notifications';
import * as Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from './api';
import { useAuthStore } from '../stores/auth.store';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6366f1',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    console.log('Failed to get push token for push notification!');
    return;
  }

  // Get token
  try {
    const projectId = Constants.default?.expoConfig?.extra?.eas?.projectId || 'PLACEHOLDER_PROJECT_ID';
    token = (await Notifications.getDevicePushTokenAsync()).data;
    console.log('FCM Device Token:', token);
  } catch (e) {
    console.log('Error getting push token:', e);
  }

  return token;
}

export async function updateFcmTokenOnBackend(userId: string, token: string) {
  try {
    await api.patch(`/users/${userId}/fcm`, { fcmToken: token });
    console.log('FCM token updated on backend.');
  } catch (e) {
    console.error('Failed to update FCM token on backend:', e);
  }
}
