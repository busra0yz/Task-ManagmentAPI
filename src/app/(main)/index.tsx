import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../hooks/use-theme';
import { Spacing, Typography, Radius, Shadows } from '../../constants/theme';
import { t } from '../../services/i18n';

export default function DashboardScreen() {
  const theme = useTheme();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[Typography.h2, { color: theme.text }]}>{t('nav_dashboard')}</Text>
      </View>

      <View style={styles.statsGrid}>
        {[
          { label: t('totalTasks'), value: '24', color: theme.primary },
          { label: t('completedTasks'), value: '12', color: theme.success },
          { label: t('inProgressTasks'), value: '8', color: theme.warning },
          { label: t('overdueTasks'), value: '4', color: theme.danger },
        ].map((stat, idx) => (
          <View key={idx} style={[styles.statCard, { backgroundColor: theme.surface }]}>
            <Text style={[Typography.body, { color: theme.textSecondary }]}>{stat.label}</Text>
            <Text style={[Typography.h1, { color: stat.color, marginTop: Spacing.sm }]}>{stat.value}</Text>
          </View>
        ))}
      </View>

      {/* Placeholder for future charts or activity feed */}
      <View style={[styles.recentActivity, { backgroundColor: theme.surface }]}>
        <Text style={[Typography.h4, { color: theme.text, marginBottom: Spacing.md }]}>{t('recentActivities')}</Text>
        <Text style={[Typography.body, { color: theme.textSecondary }]}>Etkinlik verileri buraya gelecek...</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: 200,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    ...Shadows.sm,
  },
  recentActivity: {
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    minHeight: 300,
    ...Shadows.sm,
  }
});
