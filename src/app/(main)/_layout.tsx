import React from 'react';
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { Stack } from 'expo-router';
import { Sidebar } from '../../components/ui/Sidebar';
import { useTheme } from '../../hooks/use-theme';

export default function MainLayout() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768; // Simple responsive check

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {isDesktop && <Sidebar />}
      
      <View style={styles.content}>
        <Stack screenOptions={{ 
          headerShown: false,
          contentStyle: { backgroundColor: theme.background }
        }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="projects" />
          <Stack.Screen name="board" />
          {/* Add other screens here */}
        </Stack>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  content: {
    flex: 1,
    height: '100%',
    overflow: 'hidden',
  }
});
