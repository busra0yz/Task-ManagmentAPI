import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../../hooks/use-theme';
import { Spacing, Typography, Radius, Shadows } from '../../constants/theme';

export interface Task {
  id: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  labels: string[];
  assignee?: { id: string; firstName: string; lastName: string; avatar?: string };
  storyPoints?: number;
}

interface TaskCardProps {
  task: Task;
  onPress?: (task: Task) => void;
  isDragging?: boolean;
}

const getPriorityColor = (priority: Task['priority'], theme: any) => {
  switch (priority) {
    case 'CRITICAL': return theme.priorityCritical;
    case 'HIGH': return theme.priorityHigh;
    case 'MEDIUM': return theme.priorityMedium;
    case 'LOW': return theme.priorityLow;
    default: return theme.textSecondary;
  }
};

export const TaskCard = ({ task, onPress, isDragging = false }: TaskCardProps) => {
  const theme = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onPress && onPress(task)}
      style={[
        styles.card,
        { backgroundColor: theme.surface },
        isDragging && { opacity: 0.5, transform: [{ scale: 1.05 }], ...Shadows.lg },
        Platform.OS === 'web' && { cursor: 'pointer' } as any
      ]}
    >
      <View style={styles.labels}>
        {task.labels?.map((label, idx) => (
          <View key={idx} style={[styles.labelBadge, { backgroundColor: theme.primaryLight }]}>
            <Text style={[Typography.micro, { color: theme.primaryHover }]}>{label}</Text>
          </View>
        ))}
      </View>
      
      <Text style={[Typography.bodyBold, { color: theme.text, marginBottom: Spacing.sm }]} numberOfLines={2}>
        {task.title}
      </Text>
      
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(task.priority, theme) }]} />
          {task.storyPoints != null && (
            <View style={[styles.storyPoints, { backgroundColor: theme.backgroundHover }]}>
              <Text style={[Typography.micro, { color: theme.textSecondary }]}>{task.storyPoints}</Text>
            </View>
          )}
        </View>
        
        {task.assignee && (
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <Text style={[Typography.micro, { color: '#FFF' }]}>
              {task.assignee.firstName.charAt(0)}{task.assignee.lastName.charAt(0)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  labels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.xs,
    gap: Spacing.xs,
  },
  labelBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  priorityIndicator: {
    width: 12,
    height: 4,
    borderRadius: 2,
  },
  storyPoints: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
