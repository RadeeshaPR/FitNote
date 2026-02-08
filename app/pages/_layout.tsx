import { Stack } from "expo-router";

export default function PagesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="heart-rate" />
      <Stack.Screen name="medicine" />
      <Stack.Screen name="sleep" />
      <Stack.Screen name="walking" />
      <Stack.Screen name="water" />
    </Stack>
  );
}
