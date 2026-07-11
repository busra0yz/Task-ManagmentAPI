import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useTheme } from '../../hooks/use-theme';
import { Spacing, Typography, Radius } from '../../constants/theme';
import { t } from '../../services/i18n';
import { useAuthStore } from '../../services/store/authStore';

const NAV_ITEMS = [
  { name: 'nav_dashboard', path: '/(main)' },
  { name: 'nav_projects', path: '/(main)/projects' },
  { name: 'nav_board', path: '/(main)/board' },
  { name: 'nav_sprints', path: '/(main)/sprints' },
  { name: 'nav_calendar', path: '/(main)/calendar' },
  { name: 'nav_teams', path: '/(main)/teams' },
  { name: 'nav_servicedesk', path: '/(main)/servicedesk' },
];

export const Sidebar = () => {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { logout, user } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.sidebar }]}>
      <View style={styles.header}>
        <View style={[styles.logoPlaceholder, { backgroundColor: theme.primary }]} />
        <Text style={[Typography.h3, { color: '#FFFFFF', marginLeft: Spacing.sm }]}>Task API</Text>
      </View>

      <View style={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.path || (item.path !== '/(main)' && pathname.startsWith(item.path));
          
          return (
            <TouchableOpacity
              key={item.path}
              style={[
                styles.navItem,
                isActive && { backgroundColor: theme.sidebarActive }
              ]}
              onPress={() => router.push(item.path as any)}
              {...(Platform.OS === 'web' ? { style: [styles.navItem, isActive && { backgroundColor: theme.sidebarActive }, { cursor: 'pointer' }] } : {})}
            >
              <Text style={[
                Typography.bodyBold,
                { color: isActive ? theme.primaryHover : theme.sidebarText }
              ]}>
                {t(item.name as any)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.footer}>
        <View style={styles.userInfo}>
          <View style={[styles.avatar, { backgroundColor: theme.primaryHover }]}>
            <Text style={{ color: '#FFF' }}>{user?.firstName?.charAt(0) || 'U'}</Text>
          </View>
          <View>
            <Text style={[Typography.bodyBold, { color: '#FFFFFF' }]}>{user?.firstName} {user?.lastName}</Text>
            <Text style={[Typography.micro, { color: theme.sidebarText }]}>{user?.role}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={[Typography.captionBold, { color: theme.dangerLight }]}>{t('logout')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 260,
    height: '100%',
    paddingVertical: Spacing.xl,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xxxl,
  },
  logoPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
  },
  nav: {
    flex: 1,
    paddingHorizontal: Spacing.sm,
  },
  navItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.xs,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  logoutBtn: {
    paddingVertical: Spacing.xs,
  }
});
