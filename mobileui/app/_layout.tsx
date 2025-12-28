import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastContainer } from '../components/ui/Toast';
import { LoadingOverlay } from '../components/ui/LoadingOverlay';

export default function RootLayout() {
  return (
    <>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(teacher)" />
          <Stack.Screen name="(student)" />
        </Stack>
        <ToastContainer />
      </AuthProvider>
      <LoadingOverlay />
    </>
  );
}
