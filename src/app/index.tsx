import React from 'react';
import { Redirect } from 'expo-router';
import { useAuthStore } from '../services/store/authStore';

export default function Index() {
  const { isAuthenticated } = useAuthStore();
  
  if (isAuthenticated) {
    return <Redirect href={"/(main)/board" as any} />;
  }
  return <Redirect href={"/(auth)/login" as any} />;
}
