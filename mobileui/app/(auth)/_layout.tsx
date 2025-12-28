import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="role-select" />
      <Stack.Screen name="teacher-login" />
      <Stack.Screen name="teacher-register" />
      <Stack.Screen name="student-login" />
    </Stack>
  );
}
