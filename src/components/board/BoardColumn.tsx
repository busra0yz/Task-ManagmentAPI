import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../hooks/use-theme';
import { Spacing, Typography, Radius } from '../../constants/theme';
import { Task, TaskCard } from './TaskCard';

interface BoardColumnProps {
  id: string;
  name: string;
  color?: string;
  tasks: Task[];
  onTaskPress?: (task: Task) => void;
}

export const BoardColumn = ({ id, name, color, tasks, onTaskPress }: BoardColumnProps) => {
  const theme = useTheme();

  return (
    <View style={[styles.column, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {color && <View style={[styles.colorIndicator, { backgroundColor: color }]} />}
          <Text style={[Typography.bodyBold, { color: theme.textSecondary }]}>{name.toUpperCase()}</Text>
        </View>
        <View style={[styles.taskCount, { backgroundColor: theme.border }]}>
          <Text style={[Typography.captionBold, { color: theme.text }]}>{tasks.length}</Text>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tasks.map((task) => (
          <TaskCard 
            key={task.id} 
            task={task} 
            onPress={onTaskPress} 
          />
        ))}
        {tasks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={[Typography.caption, { color: theme.textTertiary }]}>No tasks here</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  column: {
    width: 300,
    borderRadius: Radius.lg,
    marginRight: Spacing.md,
    flexShrink: 0,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  taskCount: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  scrollContent: {
    padding: Spacing.sm,
    paddingBottom: Spacing.xxxl,
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(0,0,0,0.1)',
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  }
});
