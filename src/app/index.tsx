import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Project,
  Task,
  Sprint,
  DailyStandupLog,
  PREDEFINED_METHODOLOGIES,
  MOCK_PROJECTS,
  MOCK_SPRINTS,
  MOCK_TASKS,
  MOCK_STANDUPS,
  MethodologyType,
  AssignmentPolicyType,
} from '@/services/state/TaskState';
import { Colors, Spacing, BottomTabInset, MaxContentWidth } from '@/constants/theme';

export default function HomeScreen() {
  const scheme = useColorScheme();
  const themeColors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  // App Global State (Persistent in-memory simulation)
  const [project, setProject] = useState<Project | null>(MOCK_PROJECTS[0]);
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [sprints, setSprints] = useState<Sprint[]>(MOCK_SPRINTS);
  const [standups, setStandups] = useState<DailyStandupLog[]>(MOCK_STANDUPS);

  // Active view inside the dashboard: 'board' | 'backlog' | 'sprints' | 'standups' | 'settings'
  const [activeTab, setActiveTab] = useState<'board' | 'backlog' | 'sprints' | 'standups' | 'settings'>('board');

  // Simulated User Role: 'leader' (Project Leader) | 'employee' (Team Member)
  // This allows testing the assignment logic immediately!
  const [simulatedRole, setSimulatedRole] = useState<'leader' | 'employee'>('leader');
  const [employeeName, setEmployeeName] = useState<string>('Can Demir');

  // --- Wizard State ---
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [newProjName, setNewProjName] = useState<string>('');
  const [newProjMethodology, setNewProjMethodology] = useState<MethodologyType>('scrum');
  const [newProjPolicy, setNewProjPolicy] = useState<AssignmentPolicyType>('self_selection');
  
  // Custom methodology columns
  const [customColumns, setCustomColumns] = useState<string[]>(['To Do', 'In Progress', 'Done']);
  const [newColInput, setNewColInput] = useState<string>('');
  const [customMethodologyName, setCustomMethodologyName] = useState<string>('Benim Özel Metodolojim');

  // Scrum configs
  const [scrumPO, setScrumPO] = useState<string>('Ahmet Yılmaz (Product Owner)');
  const [scrumSM, setScrumSM] = useState<string>('Büşra Öz (Scrum Master)');
  const [scrumDevs, setScrumDevs] = useState<string[]>(['Can Demir', 'Elif Kaya', 'Burak Tan']);
  const [newDevName, setNewDevName] = useState<string>('');
  const [sprintDurationWeeks, setSprintDurationWeeks] = useState<number>(2);

  // --- Interactive Form States ---
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [newTaskDesc, setNewTaskDesc] = useState<string>('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [newTaskStatus, setNewTaskStatus] = useState<string>('To Do');

  // Daily Standup Form
  const [standupYesterday, setStandupYesterday] = useState<string>('');
  const [standupToday, setStandupToday] = useState<string>('');
  const [standupBlockers, setStandupBlockers] = useState<string>('');

  // Selected Task Detail (for updating task)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // --- Helper Functions ---
  const resetWizard = () => {
    setNewProjName('');
    setNewProjMethodology('scrum');
    setNewProjPolicy('self_selection');
    setCustomColumns(['To Do', 'In Progress', 'Done']);
    setScrumPO('Ahmet Yılmaz (Product Owner)');
    setScrumSM('Büşra Öz (Scrum Master)');
    setScrumDevs(['Can Demir', 'Elif Kaya', 'Burak Tan']);
    setWizardStep(1);
  };

  const handleCreateProject = () => {
    if (!newProjName.trim()) {
      alert('Lütfen proje adı girin.');
      return;
    }

    let finalColumns: string[] = [];
    let sprintsEnabled = false;
    let rolesList: string[] = [];

    if (newProjMethodology === 'scrum') {
      const scrum = PREDEFINED_METHODOLOGIES.find((m) => m.id === 'scrum')!;
      finalColumns = scrum.columns;
      sprintsEnabled = scrum.sprintsEnabled;
      rolesList = scrum.roles;
    } else if (newProjMethodology === 'kanban') {
      const kanban = PREDEFINED_METHODOLOGIES.find((m) => m.id === 'kanban')!;
      finalColumns = kanban.columns;
      sprintsEnabled = kanban.sprintsEnabled;
      rolesList = kanban.roles;
    } else if (newProjMethodology === 'waterfall') {
      const waterfall = PREDEFINED_METHODOLOGIES.find((m) => m.id === 'waterfall')!;
      finalColumns = waterfall.columns;
      sprintsEnabled = waterfall.sprintsEnabled;
      rolesList = waterfall.roles;
    } else {
      finalColumns = customColumns;
      sprintsEnabled = false;
      rolesList = ['Proje Yöneticisi', 'Ekip Üyesi'];
    }

    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: newProjName,
      methodology: newProjMethodology,
      customMethodologyName: newProjMethodology === 'custom' ? customMethodologyName : undefined,
      assignmentPolicy: newProjPolicy,
      columns: finalColumns,
      sprintsEnabled,
      roles: rolesList,
      scrumConfig: newProjMethodology === 'scrum' ? {
        productOwner: scrumPO,
        scrumMaster: scrumSM,
        developers: scrumDevs,
      } : undefined,
    };

    setProject(newProject);
    setTasks([]); // clear old tasks for the new project
    setStandups([]); // clear old standups

    // Generate initial sprint if Scrum
    if (sprintsEnabled) {
      setSprints([
        { id: 's1', name: 'Sprint 1: Başlangıç Sürümü', status: 'active', startDate: '2026-07-01', endDate: '2026-07-14' },
      ]);
    } else {
      setSprints([]);
    }

    // Set first task status default
    setNewTaskStatus(finalColumns[0] || 'To Do');
    setActiveTab('board');
  };

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) {
      alert('Görev başlığı boş olamaz.');
      return;
    }

    const currentCols = project ? project.columns : ['To Do'];

    const newTask: Task = {
      id: 'task_' + Math.random().toString(36).substr(2, 9),
      title: newTaskTitle,
      description: newTaskDesc,
      status: newTaskStatus || currentCols[0],
      priority: newTaskPriority,
      createdBy: simulatedRole === 'leader' ? 'Proje Lideri' : employeeName,
      sprintId: project?.sprintsEnabled && sprints.length > 0 ? sprints.find(s => s.status === 'active')?.id : undefined,
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setIsTaskModalOpen(false);
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: string) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask({ ...selectedTask, status: newStatus });
    }
  };

  const handleAssignTask = (taskId: string, assigneeName: string | undefined) => {
    // Logic check based on assignment policy
    if (project?.assignmentPolicy === 'leader_only' && simulatedRole !== 'leader') {
      alert('HATA: Bu projede görev atamalarını yalnızca Proje Lideri yapabilir.');
      return;
    }

    setTasks(tasks.map(t => t.id === taskId ? { ...t, assignee: assigneeName } : t));
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask({ ...selectedTask, assignee: assigneeName });
    }
  };

  const handleAddStandup = () => {
    if (!standupYesterday.trim() || !standupToday.trim()) {
      alert('Lütfen dün ne yaptığınızı ve bugün ne yapacağınızı belirtin.');
      return;
    }

    const newLog: DailyStandupLog = {
      id: 'std_' + Math.random().toString(36).substr(2, 9),
      memberName: simulatedRole === 'leader' ? 'Proje Lideri' : employeeName,
      yesterday: standupYesterday,
      today: standupToday,
      blockers: standupBlockers.trim() || 'Yok',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setStandups([newLog, ...standups]);
    setStandupYesterday('');
    setStandupToday('');
    setStandupBlockers('');
  };

  const addCustomColumn = () => {
    if (newColInput.trim() && !customColumns.includes(newColInput.trim())) {
      setCustomColumns([...customColumns, newColInput.trim()]);
      setNewColInput('');
    }
  };

  const removeCustomColumn = (index: number) => {
    if (customColumns.length > 1) {
      const updated = [...customColumns];
      updated.splice(index, 1);
      setCustomColumns(updated);
    }
  };

  const addDeveloper = () => {
    if (newDevName.trim() && !scrumDevs.includes(newDevName.trim())) {
      setScrumDevs([...scrumDevs, newDevName.trim()]);
      setNewDevName('');
    }
  };

  const removeDeveloper = (index: number) => {
    const updated = [...scrumDevs];
    updated.splice(index, 1);
    setScrumDevs(updated);
  };

  // Styles computed dynamically
  const styles = StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColors.background,
    },
    safeArea: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    container: {
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.three,
      paddingBottom: BottomTabInset + Spacing.four,
      width: '100%',
      maxWidth: MaxContentWidth,
      alignSelf: 'center',
    },
    // --- Typography & Cards ---
    headerText: {
      color: themeColors.text,
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: Spacing.half,
    },
    subtitleText: {
      color: themeColors.textSecondary,
      fontSize: 14,
      marginBottom: Spacing.three,
    },
    card: {
      backgroundColor: themeColors.backgroundElement,
      borderRadius: Spacing.three,
      padding: Spacing.three,
      marginBottom: Spacing.three,
      borderWidth: 1,
      borderColor: scheme === 'dark' ? '#333' : '#e0e0e0',
    },
    cardTitle: {
      color: themeColors.text,
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: Spacing.two,
    },
    cardText: {
      color: themeColors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
    },
    // --- Wizard Styles ---
    stepIndicator: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: Spacing.four,
    },
    stepDot: {
      flex: 1,
      height: 4,
      backgroundColor: scheme === 'dark' ? '#333' : '#e0e0e0',
      marginHorizontal: Spacing.half,
      borderRadius: 2,
    },
    stepDotActive: {
      backgroundColor: '#0052CC', // Jira Blue
    },
    inputLabel: {
      color: themeColors.text,
      fontSize: 14,
      fontWeight: '600',
      marginBottom: Spacing.one,
      marginTop: Spacing.two,
    },
    textInput: {
      backgroundColor: scheme === 'dark' ? '#2c2d30' : '#ffffff',
      color: themeColors.text,
      borderRadius: Spacing.two,
      padding: Spacing.two,
      fontSize: 15,
      borderWidth: 1,
      borderColor: scheme === 'dark' ? '#444' : '#ccc',
      marginBottom: Spacing.two,
    },
    textArea: {
      height: 80,
      textAlignVertical: 'top',
    },
    selectorRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.two,
      marginBottom: Spacing.three,
    },
    selectorCard: {
      flex: 1,
      minWidth: 120,
      backgroundColor: scheme === 'dark' ? '#2c2d30' : '#ffffff',
      borderWidth: 2,
      borderColor: 'transparent',
      borderRadius: Spacing.two,
      padding: Spacing.three,
      alignItems: 'center',
    },
    selectorCardSelected: {
      borderColor: '#0052CC',
      backgroundColor: scheme === 'dark' ? '#203554' : '#E9F2FF',
    },
    selectorTitle: {
      color: themeColors.text,
      fontSize: 15,
      fontWeight: 'bold',
      marginBottom: Spacing.one,
    },
    selectorDesc: {
      color: themeColors.textSecondary,
      fontSize: 11,
      textAlign: 'center',
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: Spacing.four,
    },
    btnPrimary: {
      backgroundColor: '#0052CC',
      paddingVertical: Spacing.two,
      paddingHorizontal: Spacing.four,
      borderRadius: Spacing.two,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    btnSecondary: {
      backgroundColor: scheme === 'dark' ? '#333' : '#e0e0e0',
      paddingVertical: Spacing.two,
      paddingHorizontal: Spacing.four,
      borderRadius: Spacing.two,
      alignItems: 'center',
    },
    btnText: {
      color: '#ffffff',
      fontWeight: 'bold',
      fontSize: 15,
    },
    btnTextSecondary: {
      color: themeColors.text,
      fontWeight: 'bold',
      fontSize: 15,
    },
    // --- Custom Column Builder ---
    columnTag: {
      flexDirection: 'row',
      backgroundColor: '#0052CC22',
      borderRadius: Spacing.two,
      paddingVertical: Spacing.one,
      paddingHorizontal: Spacing.two,
      alignItems: 'center',
      gap: Spacing.one,
    },
    columnTagText: {
      color: '#0052CC',
      fontWeight: '600',
      fontSize: 14,
    },
    // --- Dashboard Header & Tabs ---
    projHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.three,
    },
    badgeRow: {
      flexDirection: 'row',
      gap: Spacing.one,
      marginTop: Spacing.one,
    },
    badge: {
      paddingVertical: 2,
      paddingHorizontal: 8,
      borderRadius: 12,
      fontSize: 10,
      fontWeight: 'bold',
    },
    roleBanner: {
      backgroundColor: '#FF8B0022',
      padding: Spacing.two,
      borderRadius: Spacing.two,
      marginBottom: Spacing.three,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#FF8B0055',
    },
    tabBar: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: scheme === 'dark' ? '#333' : '#e0e0e0',
      marginBottom: Spacing.three,
      overflow: 'scroll',
    },
    tabItem: {
      paddingVertical: Spacing.two,
      paddingHorizontal: Spacing.three,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    tabItemActive: {
      borderBottomColor: '#0052CC',
    },
    tabText: {
      color: themeColors.textSecondary,
      fontWeight: '600',
      fontSize: 14,
    },
    tabTextActive: {
      color: '#0052CC',
    },
    // --- Kanban / Scrum Board Styles ---
    boardContainer: {
      flexDirection: 'row',
      gap: Spacing.three,
    },
    boardColumn: {
      width: 250,
      backgroundColor: scheme === 'dark' ? '#18191c' : '#f4f5f7',
      borderRadius: Spacing.two,
      padding: Spacing.two,
      maxHeight: 500,
    },
    columnHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.two,
      paddingHorizontal: Spacing.one,
    },
    columnTitle: {
      color: themeColors.text,
      fontSize: 14,
      fontWeight: 'bold',
    },
    taskCard: {
      backgroundColor: themeColors.background,
      borderRadius: Spacing.one,
      padding: Spacing.two,
      marginBottom: Spacing.two,
      boxShadow: '0px 1px 2px rgba(0,0,0,0.1)',
      borderLeftWidth: 4,
    },
    taskTitle: {
      color: themeColors.text,
      fontSize: 14,
      fontWeight: '600',
      marginBottom: Spacing.one,
    },
    taskFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: Spacing.two,
    },
    assigneeText: {
      fontSize: 11,
      color: themeColors.textSecondary,
      fontWeight: '500',
    },
    // --- Daily Standup Styles ---
    standupItem: {
      backgroundColor: themeColors.backgroundElement,
      padding: Spacing.three,
      borderRadius: Spacing.two,
      marginBottom: Spacing.two,
    },
    standupHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: Spacing.one,
    },
    standupName: {
      fontWeight: 'bold',
      color: themeColors.text,
    },
    standupTime: {
      fontSize: 11,
      color: themeColors.textSecondary,
    },
    standupQ: {
      fontSize: 12,
      fontWeight: 'bold',
      color: '#0052CC',
      marginTop: Spacing.one,
    },
    standupA: {
      fontSize: 13,
      color: themeColors.text,
      marginLeft: Spacing.one,
    },
  });

  // ==========================================
  // RENDER: WIZARD SCREEN
  // ==========================================
  const renderWizard = () => {
    return (
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.container}>
        <Text style={styles.headerText}>Yeni Proje Sihirbazı 🚀</Text>
        <Text style={styles.subtitleText}>Ekibiniz için en uygun metodoloji ve yetkilendirme ilkelerini belirleyerek başlayın.</Text>

        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, styles.stepDotActive]} />
          <View style={[styles.stepDot, wizardStep >= 2 && styles.stepDotActive]} />
          <View style={[styles.stepDot, wizardStep >= 3 && styles.stepDotActive]} />
          <View style={[styles.stepDot, wizardStep >= 4 && styles.stepDotActive]} />
        </View>

        {/* STEP 1: Basic Info */}
        {wizardStep === 1 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>1. Proje Detayları</Text>
            <Text style={styles.inputLabel}>PROJE ADI</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Örn: Mars Keşif Modülü"
              placeholderTextColor="#888"
              value={newProjName}
              onChangeText={setNewProjName}
            />
            <Text style={styles.inputLabel}>AÇIKLAMA</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Projenin amacı ve kapsamı hakkında kısa bilgi..."
              placeholderTextColor="#888"
              multiline
              numberOfLines={3}
            />
            <View style={styles.buttonRow}>
              <View />
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => {
                  if (!newProjName.trim()) {
                    alert('Lütfen proje adı girin.');
                    return;
                  }
                  setWizardStep(2);
                }}>
                <Text style={styles.btnText}>İleri ➡️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 2: Methodology Selection */}
        {wizardStep === 2 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>2. Metodoloji Seçimi</Text>
            <Text style={[styles.cardText, { marginBottom: Spacing.three }]}>
              Uygulamak istediğiniz yönetim şablonunu seçin. İlk 3 seçenek en çok kullanılan standart yöntemlerdir.
            </Text>

            <View style={styles.selectorRow}>
              {PREDEFINED_METHODOLOGIES.map((m) => (
                <TouchableOpacity
                  key={m.id}
                  style={[styles.selectorCard, newProjMethodology === m.id && styles.selectorCardSelected]}
                  onPress={() => setNewProjMethodology(m.id)}>
                  <Text style={styles.selectorTitle}>{m.name}</Text>
                  <Text style={styles.selectorDesc}>{m.description.substring(0, 70)}...</Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[styles.selectorCard, newProjMethodology === 'custom' && styles.selectorCardSelected]}
                onPress={() => setNewProjMethodology('custom')}>
                <Text style={styles.selectorTitle}>Özel (Custom)</Text>
                <Text style={styles.selectorDesc}>Kendi iş aşamalarınızı ve rollerinizi kendiniz tanımlayın.</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setWizardStep(1)}>
                <Text style={styles.btnTextSecondary}>⬅️ Geri</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={() => setWizardStep(3)}>
                <Text style={styles.btnText}>İleri ➡️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 3: Assignment Policy Selection */}
        {wizardStep === 3 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>3. Görev Atama Yetkilendirmesi</Text>
            <Text style={[styles.cardText, { marginBottom: Spacing.three }]}>
              Görevlerin ekip üyelerine nasıl atanacağını seçin. Bu özellik uygulama içerisindeki butonları ve atama mantığını şekillendirecektir.
            </Text>

            <View style={styles.selectorRow}>
              <TouchableOpacity
                style={[styles.selectorCard, newProjPolicy === 'leader_only' && styles.selectorCardSelected]}
                onPress={() => setNewProjPolicy('leader_only')}>
                <Text style={styles.selectorTitle}>👑 Proje Lideri Ataması</Text>
                <Text style={styles.selectorDesc}>
                  Etkinlikleri ve görev atamalarını sadece Proje Lideri veya Scrum Master yapabilir. Diğer üyeler rollerini değiştiremez.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.selectorCard, newProjPolicy === 'self_selection' && styles.selectorCardSelected]}
                onPress={() => setNewProjPolicy('self_selection')}>
                <Text style={styles.selectorTitle}>🙋‍♂️ Serbest Seçim (Self-Selection)</Text>
                <Text style={styles.selectorDesc}>
                  Tüm görevler listelenir. Herkes panoya girip istediği göreve kendi ismini atayabilir veya rolünü seçebilir.
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setWizardStep(2)}>
                <Text style={styles.btnTextSecondary}>⬅️ Geri</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnPrimary}
                onPress={() => {
                  // If custom or scrum, we need Step 4. Otherwise, we can directly create.
                  if (newProjMethodology === 'scrum' || newProjMethodology === 'custom') {
                    setWizardStep(4);
                  } else {
                    handleCreateProject();
                  }
                }}>
                <Text style={styles.btnText}>
                  {newProjMethodology === 'scrum' || newProjMethodology === 'custom' ? 'İleri ➡️' : 'Projeyi Oluştur 🚀'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 4: Methodology Specific Configuration */}
        {wizardStep === 4 && (
          <View style={styles.card}>
            {newProjMethodology === 'scrum' ? (
              <View>
                <Text style={styles.cardTitle}>4. Scrum Konfigürasyonu</Text>
                <Text style={styles.cardText}>
                  Scrum metodolojisinin gereksinimlerine göre rollerinizi ve sprint parametrelerinizi belirleyin.
                </Text>

                <Text style={styles.inputLabel}>PRODUCT OWNER</Text>
                <TextInput
                  style={styles.textInput}
                  value={scrumPO}
                  onChangeText={setScrumPO}
                />

                <Text style={styles.inputLabel}>SCRUM MASTER</Text>
                <TextInput
                  style={styles.textInput}
                  value={scrumSM}
                  onChangeText={setScrumSM}
                />

                <Text style={styles.inputLabel}>DEVELOPER EKİBİ</Text>
                <View style={styles.selectorRow}>
                  {scrumDevs.map((dev, index) => (
                    <View key={index} style={styles.columnTag}>
                      <Text style={styles.columnTagText}>{dev}</Text>
                      <TouchableOpacity onPress={() => removeDeveloper(index)}>
                        <Text style={{ color: 'red', fontWeight: 'bold' }}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                <View style={{ flexDirection: 'row', gap: Spacing.one }}>
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    placeholder="Geliştirici Adı"
                    placeholderTextColor="#888"
                    value={newDevName}
                    onChangeText={setNewDevName}
                  />
                  <TouchableOpacity style={[styles.btnPrimary, { height: 40 }]} onPress={addDeveloper}>
                    <Text style={styles.btnText}>Ekle</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.inputLabel}>SPRINT SÜRESİ (HAFTA)</Text>
                <TextInput
                  style={styles.textInput}
                  keyboardType="numeric"
                  value={sprintDurationWeeks.toString()}
                  onChangeText={(val) => setSprintDurationWeeks(parseInt(val) || 2)}
                />
              </View>
            ) : (
              <View>
                <Text style={styles.cardTitle}>4. Özel Metodoloji Yapılandırması</Text>
                <Text style={styles.cardText}>
                  Projenize özel iş akışı sütunlarını (aşamaları) ekleyin veya çıkarın.
                </Text>

                <Text style={styles.inputLabel}>ÖZEL METODOLOJİ ADI</Text>
                <TextInput
                  style={styles.textInput}
                  value={customMethodologyName}
                  onChangeText={setCustomMethodologyName}
                />

                <Text style={styles.inputLabel}>İŞ AKIŞI AŞAMALARI (SÜTUNLAR)</Text>
                <View style={[styles.selectorRow, { marginVertical: Spacing.two }]}>
                  {customColumns.map((col, index) => (
                    <View key={index} style={styles.columnTag}>
                      <Text style={styles.columnTagText}>{index + 1}. {col}</Text>
                      <TouchableOpacity onPress={() => removeCustomColumn(index)}>
                        <Text style={{ color: 'red', fontWeight: 'bold' }}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                <View style={{ flexDirection: 'row', gap: Spacing.one }}>
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    placeholder="Aşama Adı (örn: Test Ediliyor)"
                    placeholderTextColor="#888"
                    value={newColInput}
                    onChangeText={setNewColInput}
                  />
                  <TouchableOpacity style={[styles.btnPrimary, { height: 40 }]} onPress={addCustomColumn}>
                    <Text style={styles.btnText}>Ekle</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setWizardStep(3)}>
                <Text style={styles.btnTextSecondary}>⬅️ Geri</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={handleCreateProject}>
                <Text style={styles.btnText}>Projeyi Oluştur 🚀</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    );
  };

  // ==========================================
  // RENDER: DASHBOARD SCREEN
  // ==========================================
  const renderDashboard = () => {
    if (!project) return null;

    return (
      <View style={{ flex: 1 }}>
        {/* Header Section */}
        <View style={{ paddingHorizontal: Spacing.four, paddingTop: Spacing.two }}>
          <View style={styles.projHeader}>
            <View>
              <Text style={[styles.headerText, { fontSize: 20 }]}>{project.name}</Text>
              <View style={styles.badgeRow}>
                <Text style={[styles.badge, { backgroundColor: '#E9F2FF', color: '#0052CC' }]}>
                  {project.methodology === 'custom' ? project.customMethodologyName : project.methodology.toUpperCase()}
                </Text>
                <Text style={[styles.badge, { backgroundColor: '#FFF0B3', color: '#826002' }]}>
                  {project.assignmentPolicy === 'leader_only' ? '👑 Lider Atamalı' : '🙋‍♂️ Serbest Seçim'}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.btnSecondary, { paddingVertical: 6, paddingHorizontal: 12 }]}
              onPress={() => setProject(null)}>
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: themeColors.text }}>Proje Değiştir</Text>
            </TouchableOpacity>
          </View>

          {/* Simulator Bar */}
          <View style={styles.roleBanner}>
            <Text style={{ fontSize: 13, color: '#826002', fontWeight: 'bold' }}>
              Simülatör Rolü: {simulatedRole === 'leader' ? '👑 Proje Lideri' : `👥 Çalışan (${employeeName})`}
            </Text>
            <View style={{ flexDirection: 'row', gap: Spacing.one }}>
              <TouchableOpacity
                style={[
                  styles.btnSecondary,
                  { paddingVertical: 4, paddingHorizontal: 8, backgroundColor: simulatedRole === 'leader' ? '#FF8B00' : '#ddd' },
                ]}
                onPress={() => setSimulatedRole('leader')}>
                <Text style={{ fontSize: 11, color: simulatedRole === 'leader' ? '#fff' : '#333', fontWeight: 'bold' }}>Lider</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.btnSecondary,
                  { paddingVertical: 4, paddingHorizontal: 8, backgroundColor: simulatedRole === 'employee' ? '#FF8B00' : '#ddd' },
                ]}
                onPress={() => setSimulatedRole('employee')}>
                <Text style={{ fontSize: 11, color: simulatedRole === 'employee' ? '#fff' : '#333', fontWeight: 'bold' }}>Çalışan</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* If simulator is employee, let them choose which member they are */}
          {simulatedRole === 'employee' && (
            <View style={{ flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.two, alignItems: 'center' }}>
              <Text style={{ fontSize: 12, color: themeColors.textSecondary }}>Aktif Üye Seçin:</Text>
              {['Can Demir', 'Elif Kaya', 'Burak Tan', 'Ziyaretçi'].map((name) => (
                <TouchableOpacity
                  key={name}
                  style={{
                    backgroundColor: employeeName === name ? '#0052CC22' : '#f0f0f0',
                    borderWidth: 1,
                    borderColor: employeeName === name ? '#0052CC' : '#ddd',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 4,
                  }}
                  onPress={() => setEmployeeName(name)}>
                  <Text style={{ fontSize: 11, color: employeeName === name ? '#0052CC' : '#333' }}>{name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Navigation Tab Bar */}
          <View style={styles.tabBar}>
            <TouchableOpacity style={[styles.tabItem, activeTab === 'board' && styles.tabItemActive]} onPress={() => setActiveTab('board')}>
              <Text style={[styles.tabText, activeTab === 'board' && styles.tabTextActive]}>📋 Pano (Board)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.tabItem, activeTab === 'backlog' && styles.tabItemActive]} onPress={() => setActiveTab('backlog')}>
              <Text style={[styles.tabText, activeTab === 'backlog' && styles.tabTextActive]}>📦 Backlog</Text>
            </TouchableOpacity>

            {project.sprintsEnabled && (
              <TouchableOpacity style={[styles.tabItem, activeTab === 'sprints' && styles.tabItemActive]} onPress={() => setActiveTab('sprints')}>
                <Text style={[styles.tabText, activeTab === 'sprints' && styles.tabTextActive]}>🚀 Sprintler</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={[styles.tabItem, activeTab === 'standups' && styles.tabItemActive]} onPress={() => setActiveTab('standups')}>
              <Text style={[styles.tabText, activeTab === 'standups' && styles.tabTextActive]}>👥 Standup</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.tabItem, activeTab === 'settings' && styles.tabItemActive]} onPress={() => setActiveTab('settings')}>
              <Text style={[styles.tabText, activeTab === 'settings' && styles.tabTextActive]}>⚙️ Ayarlar</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Dashboard Content */}
        <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingHorizontal: Spacing.four }}>
          {/* TAB 1: BOARD (PANO) */}
          {activeTab === 'board' && (
            <View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.two }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold', color: themeColors.text }}>
                  {project.methodology === 'scrum' ? 'Aktif Sprint Board' : 'İş Akış Panosu'}
                </Text>
                <TouchableOpacity style={styles.btnPrimary} onPress={() => setIsTaskModalOpen(true)}>
                  <Text style={[styles.btnText, { fontSize: 13 }]}>+ Görev Ekle</Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={true} style={{ marginBottom: Spacing.four }}>
                <View style={styles.boardContainer}>
                  {project.columns.map((col) => {
                    const colTasks = tasks.filter((t) => t.status === col);
                    return (
                      <View key={col} style={styles.boardColumn}>
                        <View style={styles.columnHeader}>
                          <Text style={styles.columnTitle}>{col}</Text>
                          <Text style={{ fontSize: 12, color: themeColors.textSecondary }}>{colTasks.length}</Text>
                        </View>

                        <ScrollView style={{ minHeight: 300 }}>
                          {colTasks.map((task) => {
                            const borderColors = { low: '#36B37E', medium: '#FFAB00', high: '#FF5630', critical: '#971313' };
                            return (
                              <TouchableOpacity
                                key={task.id}
                                style={[styles.taskCard, { borderLeftColor: borderColors[task.priority] }]}
                                onPress={() => setSelectedTask(task)}>
                                <Text style={styles.taskTitle}>{task.title}</Text>
                                <Text style={{ fontSize: 12, color: themeColors.textSecondary }} numberOfLines={2}>
                                  {task.description || 'Açıklama belirtilmemiş.'}
                                </Text>

                                <View style={styles.taskFooter}>
                                  <Text style={styles.assigneeText}>
                                    👤 {task.assignee ? task.assignee : 'Atanmamış'}
                                  </Text>
                                  <Text style={{ fontSize: 10, color: borderColors[task.priority], fontWeight: 'bold' }}>
                                    {task.priority.toUpperCase()}
                                  </Text>
                                </View>
                              </TouchableOpacity>
                            );
                          })}
                        </ScrollView>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          )}

          {/* TAB 2: BACKLOG */}
          {activeTab === 'backlog' && (
            <View style={styles.card}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.two }}>
                <Text style={styles.cardTitle}>Proje Backlog Görevleri</Text>
                <TouchableOpacity style={styles.btnPrimary} onPress={() => setIsTaskModalOpen(true)}>
                  <Text style={styles.btnText}>+ Yeni Talep Ekle</Text>
                </TouchableOpacity>
              </View>

              {tasks.length === 0 ? (
                <Text style={{ color: themeColors.textSecondary, textAlign: 'center', marginVertical: Spacing.three }}>
                  Henüz görev eklenmemiş. Panoya gitmek veya üstteki butondan yeni görev oluşturmak için tıklayın.
                </Text>
              ) : (
                tasks.map((task) => (
                  <TouchableOpacity
                    key={task.id}
                    style={{
                      borderBottomWidth: 1,
                      borderBottomColor: scheme === 'dark' ? '#333' : '#e0e0e0',
                      paddingVertical: Spacing.two,
                    }}
                    onPress={() => setSelectedTask(task)}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: themeColors.text, fontWeight: '600' }}>{task.title}</Text>
                      <Text style={[styles.badge, { backgroundColor: '#f0f0f0', color: '#555' }]}>{task.status}</Text>
                    </View>
                    <Text style={{ color: themeColors.textSecondary, fontSize: 12, marginTop: 4 }}>
                      Atanan: {task.assignee || 'Atanmamış'} | Öncelik: {task.priority.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {/* TAB 3: SPRINTS */}
          {activeTab === 'sprints' && project.sprintsEnabled && (
            <View>
              <Text style={styles.headerText}>Sprint Planlama</Text>
              {sprints.map((s) => (
                <View key={s.id} style={styles.card}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.one }}>
                    <Text style={styles.cardTitle}>{s.name}</Text>
                    <Text style={[styles.badge, { backgroundColor: s.status === 'active' ? '#36B37E33' : '#FFAB0033', color: s.status === 'active' ? '#36B37E' : '#FFAB00' }]}>
                      {s.status.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={{ color: themeColors.textSecondary, fontSize: 12, marginBottom: Spacing.two }}>
                    {s.startDate ? `${s.startDate} - ${s.endDate}` : 'Tarih Planlanmadı'}
                  </Text>

                  {/* Sprints Tasks list */}
                  <Text style={{ fontWeight: 'bold', color: themeColors.text, fontSize: 13, marginBottom: 4 }}>Sprint Görevleri:</Text>
                  {tasks.filter(t => t.sprintId === s.id).map(t => (
                    <Text key={t.id} style={{ color: themeColors.textSecondary, fontSize: 13, marginLeft: Spacing.two }}>
                      • [{t.status}] {t.title}
                    </Text>
                  ))}
                  {tasks.filter(t => t.sprintId === s.id).length === 0 && (
                    <Text style={{ color: '#888', fontSize: 12, fontStyle: 'italic', marginLeft: Spacing.two }}>Sprintte görev bulunmamaktadır.</Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* TAB 4: STANDUPS */}
          {activeTab === 'standups' && (
            <View>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Günlük Standup Bildirimi Yap 📣</Text>
                <Text style={styles.inputLabel}>DÜN NE YAPILDI?</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Dün tamamlanan işleriniz..."
                  placeholderTextColor="#888"
                  value={standupYesterday}
                  onChangeText={setStandupYesterday}
                />

                <Text style={styles.inputLabel}>BUGÜN NE YAPILACAK?</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Bugün yapmayı planladığınız işler..."
                  placeholderTextColor="#888"
                  value={standupToday}
                  onChangeText={setStandupToday}
                />

                <Text style={styles.inputLabel}>ENGELLEYİCİ VAR MI? (BLOCKERS)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Sizi engelleyen durumlar (Yoksa boş bırakın)..."
                  placeholderTextColor="#888"
                  value={standupBlockers}
                  onChangeText={setStandupBlockers}
                />

                <TouchableOpacity style={[styles.btnPrimary, { marginTop: Spacing.two }]} onPress={handleAddStandup}>
                  <Text style={styles.btnText}>Standup Bildirimi Gönder</Text>
                </TouchableOpacity>
              </View>

              {/* List Previous Standup logs */}
              <Text style={[styles.cardTitle, { marginTop: Spacing.two, marginBottom: Spacing.two }]}>Bugünün Günlük Güncellemeleri</Text>
              {standups.map((log) => (
                <View key={log.id} style={styles.standupItem}>
                  <View style={styles.standupHeader}>
                    <Text style={styles.standupName}>{log.memberName}</Text>
                    <Text style={styles.standupTime}>{log.timestamp}</Text>
                  </View>
                  <Text style={styles.standupQ}>Dün:</Text>
                  <Text style={styles.standupA}>{log.yesterday}</Text>
                  <Text style={styles.standupQ}>Bugün:</Text>
                  <Text style={styles.standupA}>{log.today}</Text>
                  <Text style={styles.standupQ}>Engelleyiciler:</Text>
                  <Text style={[styles.standupA, { color: log.blockers !== 'Yok' ? 'red' : themeColors.textSecondary }]}>
                    {log.blockers}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* TAB 5: SETTINGS */}
          {activeTab === 'settings' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Proje Yönetimi Ayarları</Text>
              <Text style={styles.cardText}>
                Buradan projenin atama politikasını güncelleyebilir veya projeyi sıfırlayabilirsiniz.
              </Text>

              <Text style={styles.inputLabel}>GÖREV ATAMA POLİTİKASI GÜNCELLE</Text>
              <View style={styles.selectorRow}>
                <TouchableOpacity
                  style={[
                    styles.btnSecondary,
                    { flex: 1, backgroundColor: project.assignmentPolicy === 'leader_only' ? '#0052CC' : '#e0e0e0' },
                  ]}
                  onPress={() => setProject({ ...project, assignmentPolicy: 'leader_only' })}>
                  <Text style={{ color: project.assignmentPolicy === 'leader_only' ? '#fff' : '#333', fontWeight: 'bold', fontSize: 13 }}>
                    👑 Lider Atamalı
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.btnSecondary,
                    { flex: 1, backgroundColor: project.assignmentPolicy === 'self_selection' ? '#0052CC' : '#e0e0e0' },
                  ]}
                  onPress={() => setProject({ ...project, assignmentPolicy: 'self_selection' })}>
                  <Text style={{ color: project.assignmentPolicy === 'self_selection' ? '#fff' : '#333', fontWeight: 'bold', fontSize: 13 }}>
                    🙋‍♂️ Serbest Seçim
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 1, backgroundColor: '#ddd', marginVertical: Spacing.four }} />

              {project.methodology === 'scrum' && project.scrumConfig && (
                <View>
                  <Text style={styles.cardTitle}>Scrum Ekip Üyeleri</Text>
                  <Text style={{ color: themeColors.text, fontSize: 13, marginVertical: 4 }}>
                    • Product Owner: {project.scrumConfig.productOwner}
                  </Text>
                  <Text style={{ color: themeColors.text, fontSize: 13, marginVertical: 4 }}>
                    • Scrum Master: {project.scrumConfig.scrumMaster}
                  </Text>
                  <Text style={{ color: themeColors.text, fontSize: 13, marginVertical: 4 }}>
                    • Developers: {project.scrumConfig.developers.join(', ')}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.btnPrimary, { backgroundColor: '#FF5630', marginTop: Spacing.four }]}
                onPress={() => {
                  if (Platform.OS === 'web') {
                    if (confirm('Projeyi silmek istediğinize emin misiniz?')) {
                      setProject(null);
                    }
                  } else {
                    Alert.alert(
                      'Projeyi Sil',
                      'Mevcut proje silinecek. İlerlemek istiyor musunuz?',
                      [
                        { text: 'İptal', style: 'cancel' },
                        { text: 'Evet, Sil', style: 'destructive', onPress: () => setProject(null) },
                      ]
                    );
                  }
                }}>
                <Text style={styles.btnText}>Projeyi Sil ve Başa Dön</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* MODAL 1: ADD TASK */}
        {isTaskModalOpen && (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: Spacing.four }]}>
            <View style={[styles.card, { backgroundColor: themeColors.background, marginBottom: 0 }]}>
              <Text style={styles.cardTitle}>Yeni Görev / Talep Oluştur</Text>

              <Text style={styles.inputLabel}>GÖREV BAŞLIĞI</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Görev adı..."
                placeholderTextColor="#888"
                value={newTaskTitle}
                onChangeText={setNewTaskTitle}
              />

              <Text style={styles.inputLabel}>AÇIKLAMA</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Görevin detaylı açıklaması..."
                placeholderTextColor="#888"
                multiline
                numberOfLines={3}
                value={newTaskDesc}
                onChangeText={setNewTaskDesc}
              />

              <Text style={styles.inputLabel}>ÖNCELİK SEVİYESİ</Text>
              <View style={styles.selectorRow}>
                {['low', 'medium', 'high', 'critical'].map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.btnSecondary,
                      { flex: 1, paddingVertical: 6 },
                      newTaskPriority === p && { backgroundColor: '#0052CC' },
                    ]}
                    onPress={() => setNewTaskPriority(p as any)}>
                    <Text style={{ fontSize: 11, color: newTaskPriority === p ? '#fff' : themeColors.text, fontWeight: 'bold' }}>
                      {p.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>İŞ DURUMU (BAŞLANGIÇ SÜTUNU)</Text>
              <View style={styles.selectorRow}>
                {project.columns.slice(0, 3).map((col) => (
                  <TouchableOpacity
                    key={col}
                    style={[
                      styles.btnSecondary,
                      { flex: 1, paddingVertical: 6 },
                      newTaskStatus === col && { backgroundColor: '#0052CC' },
                    ]}
                    onPress={() => setNewTaskStatus(col)}>
                    <Text style={{ fontSize: 11, color: newTaskStatus === col ? '#fff' : themeColors.text, fontWeight: 'bold' }}>
                      {col}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={[styles.buttonRow, { marginTop: Spacing.three }]}>
                <TouchableOpacity style={styles.btnSecondary} onPress={() => setIsTaskModalOpen(false)}>
                  <Text style={styles.btnTextSecondary}>İptal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.btnPrimary} onPress={handleCreateTask}>
                  <Text style={styles.btnText}>Oluştur</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* MODAL 2: TASK DETAIL & ASSIGNMENT */}
        {selectedTask && (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: Spacing.four }]}>
            <View style={[styles.card, { backgroundColor: themeColors.background, marginBottom: 0 }]}>
              <Text style={styles.cardTitle}>{selectedTask.title}</Text>
              <Text style={styles.cardText}>{selectedTask.description || 'Açıklama belirtilmemiş.'}</Text>

              <View style={{ height: 1, backgroundColor: '#ddd', marginVertical: Spacing.two }} />

              {/* Status Update */}
              <Text style={styles.inputLabel}>GÖREV DURUMU DEĞİŞTİR</Text>
              <View style={styles.selectorRow}>
                {project.columns.map((col) => (
                  <TouchableOpacity
                    key={col}
                    style={[
                      styles.btnSecondary,
                      { paddingVertical: 6, paddingHorizontal: 10 },
                      selectedTask.status === col && { backgroundColor: '#0052CC' },
                    ]}
                    onPress={() => handleUpdateTaskStatus(selectedTask.id, col)}>
                    <Text style={{ fontSize: 11, color: selectedTask.status === col ? '#fff' : themeColors.text, fontWeight: 'bold' }}>
                      {col}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Assignment Policy Context warning */}
              {project.assignmentPolicy === 'leader_only' && simulatedRole !== 'leader' ? (
                <View style={{ backgroundColor: '#FF563022', padding: Spacing.two, borderRadius: Spacing.one, marginVertical: Spacing.two }}>
                  <Text style={{ color: '#FF5630', fontSize: 11, fontWeight: 'bold' }}>
                    ⚠️ Bu projede sadece Proje Lideri görev atayabilir. Değişiklik devre dışı bırakıldı.
                  </Text>
                </View>
              ) : null}

              {/* Assignment logic buttons */}
              <Text style={styles.inputLabel}>GÖREVE ATANACAK ÜYE</Text>
              {project.assignmentPolicy === 'self_selection' ? (
                <View>
                  <Text style={{ fontSize: 12, color: themeColors.textSecondary, marginBottom: 6 }}>
                    Serbest seçim aktif. Kendinizi bu göreve atayabilir veya ekipten birini seçebilirsiniz:
                  </Text>
                  <View style={styles.selectorRow}>
                    <TouchableOpacity
                      style={styles.btnPrimary}
                      onPress={() => handleAssignTask(selectedTask.id, simulatedRole === 'leader' ? 'Proje Lideri' : employeeName)}>
                      <Text style={styles.btnText}>🙋‍♂️ Kendimi Ata ({simulatedRole === 'leader' ? 'Lider' : employeeName})</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}

              {/* Manual selection list for Leaders, or anyone in self-selection */}
              {(project.assignmentPolicy === 'self_selection' || simulatedRole === 'leader') && (
                <View style={styles.selectorRow}>
                  {['Can Demir', 'Elif Kaya', 'Burak Tan', 'Atanmamış'].map((name) => (
                    <TouchableOpacity
                      key={name}
                      style={[
                        styles.btnSecondary,
                        { paddingVertical: 6, paddingHorizontal: 12 },
                        selectedTask.assignee === name && { backgroundColor: '#36B37E' },
                      ]}
                      onPress={() => handleAssignTask(selectedTask.id, name === 'Atanmamış' ? undefined : name)}>
                      <Text style={{ fontSize: 11, color: selectedTask.assignee === name ? '#fff' : themeColors.text, fontWeight: 'bold' }}>
                        {name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <View style={[styles.buttonRow, { marginTop: Spacing.three }]}>
                <TouchableOpacity style={styles.btnSecondary} onPress={() => setSelectedTask(null)}>
                  <Text style={styles.btnTextSecondary}>Kapat</Text>
                </TouchableOpacity>
                {simulatedRole === 'leader' && (
                  <TouchableOpacity
                    style={[styles.btnPrimary, { backgroundColor: '#FF5630' }]}
                    onPress={() => {
                      setTasks(tasks.filter(t => t.id !== selectedTask.id));
                      setSelectedTask(null);
                    }}>
                    <Text style={styles.btnText}>Görevi Sil</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        )}
      </View>
    );
  };

  // ==========================================
  // MAIN DRAW COMPONENT
  // ==========================================
  return (
    <SafeAreaView style={styles.mainContainer} edges={['top', 'left', 'right']}>
      {project ? renderDashboard() : renderWizard()}
    </SafeAreaView>
  );
}
