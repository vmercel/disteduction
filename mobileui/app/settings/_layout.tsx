import { Stack } from 'expo-router';
import { colors } from '../../constants/theme';

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface.light,
        },
        headerTintColor: colors.text.light.primary,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="edit-profile"
        options={{
          title: 'Edit Profile',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="change-password"
        options={{
          title: 'Change Password',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="notifications"
        options={{
          title: 'Notifications',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="help"
        options={{
          title: 'Help Center',
          headerBackTitle: 'Back',
        }}
      />
      <Stack.Screen
        name="terms"
        options={{
          title: 'Terms & Privacy',
          headerBackTitle: 'Back',
        }}
      />
    </Stack>
  );
}
