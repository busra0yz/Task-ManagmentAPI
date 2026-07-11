import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../../../hooks/use-theme';
import { Spacing, Typography } from '../../../constants/theme';
import { t } from '../../../services/i18n';
import { BoardColumn } from '../../../components/board/BoardColumn';
import { Task } from '../../../components/board/TaskCard';
import { apiClient } from '../../../services/api/client';
import { getSocket } from '../../../services/socket';
import { Button } from '../../../components/ui/Button';

// Mock data for development if API is not ready
const MOCK_COLUMNS = [
  { id: 'col-1', name: 'To Do', color: '#6B778C' },
  { id: 'col-2', name: 'In Progress', color: '#0052CC' },
  { id: 'col-3', name: 'Review', color: '#6554C0' },
  { id: 'col-4', name: 'Done', color: '#00875A' },
];

const MOCK_TASKS: (Task & { columnId: string })[] = [
  { id: '1', title: 'Veritabanı şemasını oluştur', priority: 'CRITICAL', labels: ['Backend', 'DB'], columnId: 'col-4', storyPoints: 5, assignee: { id: 'a1', firstName: 'A', lastName: 'Y' } },
  { id: '2', title: 'Login API endpointini yaz', priority: 'HIGH', labels: ['Backend', 'Auth'], columnId: 'col-4', storyPoints: 3 },
  { id: '3', title: 'Kanban board UI tasarımı', priority: 'HIGH', labels: ['Frontend', 'UI'], columnId: 'col-2', storyPoints: 8, assignee: { id: 'a1', firstName: 'A', lastName: 'Y' } },
  { id: '4', title: 'Sürükle bırak özelliğini ekle', priority: 'MEDIUM', labels: ['Frontend'], columnId: 'col-1', storyPoints: 5 },
];

export default function BoardScreen() {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<(Task & { columnId: string })[]>(MOCK_TASKS);
  const [columns, setColumns] = useState(MOCK_COLUMNS);
  const [projectId] = useState('demo-project-id'); // Normally from route params or context

  useEffect(() => {
    // In a real scenario, fetch tasks from backend:
    // fetchTasks();
    setTimeout(() => setLoading(false), 500);

    const socket = getSocket();
    if (socket) {
      socket.emit('join_project', projectId);

      socket.on('task:created', (newTask) => {
        setTasks((prev) => [...prev, newTask]);
      });

      socket.on('task:updated', (updatedTask) => {
        setTasks((prev) => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
      });

      socket.on('task:moved', (data) => {
        setTasks((prev) => prev.map(t => t.id === data.task.id ? data.task : t));
      });

      return () => {
        socket.emit('leave_project', projectId);
        socket.off('task:created');
        socket.off('task:updated');
        socket.off('task:moved');
      };
    }
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const { data } = await apiClient.get(`/tasks?projectId=${projectId}`);
      setTasks(data.data);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskPress = (task: Task) => {
    console.log('Task pressed:', task.title);
    // Open Task details modal
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={[Typography.h2, { color: theme.text }]}>{t('nav_board')}</Text>
          <Text style={[Typography.body, { color: theme.textSecondary }]}>Azure Projesi • Sprint 1</Text>
        </View>
        <Button title={t('createTask')} onPress={() => {}} size="sm" />
      </View>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.boardScroll}
        >
          {columns.map(column => (
            <BoardColumn
              key={column.id}
              id={column.id}
              name={column.name}
              color={column.color}
              tasks={tasks.filter(t => t.columnId === column.id)}
              onTaskPress={handleTaskPress}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  boardScroll: {
    padding: Spacing.xl,
    paddingTop: 0,
    flexGrow: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
