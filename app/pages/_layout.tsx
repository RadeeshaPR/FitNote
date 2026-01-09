import { Stack } from 'expo-router';

export default function PagesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="heart-rate" options={{ headerShown: false }} />
    </Stack>
  );
}
