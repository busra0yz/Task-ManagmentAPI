import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, useColorScheme, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BottomTabInset, MaxContentWidth } from '@/constants/theme';

interface MethodologyGuide {
  id: string;
  name: string;
  emoji: string;
  summary: string;
  details: string;
  roles: string[];
  artifacts: string[];
  ceremonies: string[];
}

const GUIDES: MethodologyGuide[] = [
  {
    id: 'scrum',
    name: 'Scrum Çerçevesi',
    emoji: '🚀',
    summary: 'Karmaşık sorunlara değer üreten çözümler bulmalarına yardımcı olan çevik (Agile) bir proje yönetim çerçevesi.',
    details: 'Scrum, yinelemeli (iterative) ve artımlı (incremental) bir yaklaşımdır. İşler "Sprint" adı verilen sabit süreli (genellikle 1-4 hafta) döngüler halinde tamamlanır. Her sprint sonunda çalışan, test edilmiş ve kullanılabilir bir ürün parçası (Increment) hedeflenir.',
    roles: [
      'Product Owner (Ürün Sahibi): Ürünün değerini maksimize eder ve Backlog yönetimi yapar.',
      'Scrum Master: Takımın Scrum kurallarını uygulamasına yardımcı olur, engelleri kaldırır.',
      'Developers (Geliştiriciler): Sprint hedefine ulaşmak için işleri geliştiren ekip.'
    ],
    artifacts: [
      'Product Backlog: Ürüne eklenecek tüm özelliklerin öncelik sırasına göre listesi.',
      'Sprint Backlog: Mevcut sprint içerisinde tamamlanacak işlerin listesi.',
      'Increment: Sprint sonunda ortaya çıkan potansiyel olarak dağıtılabilir ürün parçası.'
    ],
    ceremonies: [
      'Sprint Planning: Sprint hedeflerini ve alınacak işleri belirlemek için yapılır.',
      'Daily Standup: Ekibin günlük ilerleme ve engelleri paylaştığı 15 dakikalık toplantı.',
      'Sprint Review: Tamamlanan işlerin paydaşlara sunulduğu ve geri bildirim alındığı toplantı.',
      'Sprint Retrospective: Ekibin çalışma sürecini iyileştirmek için yaptığı değerlendirme.'
    ]
  },
  {
    id: 'kanban',
    name: 'Kanban Yöntemi',
    emoji: '📋',
    summary: 'İşlerin görselleştirilmesine ve devam eden işlerin (WIP) sınırlandırılmasına dayanan yalın (Lean) yönetim sistemi.',
    details: 'Kanban, görsel bir pano yardımıyla iş akışını yönetir. En büyük odak noktası "Devam Eden İş" (Work In Progress - WIP) limitleridir. Bu limitler sayesinde takım aynı anda çok fazla işe odaklanmak yerine, mevcut işleri bitirmeye yönlendirilir.',
    roles: [
      'Ekip Üyeleri: Görevleri üstlenir ve panoda taşır.',
      'Proje Yöneticisi / Akış Lideri: Tıkanıklıkları izler, WIP limitlerini koordine eder.'
    ],
    artifacts: [
      'Kanban Board: Görevlerin durum sütunlarında (To Do, In Progress, Done vb.) gösterildiği pano.',
      'WIP Sınırları: Bir sütunda aynı anda bulunabilecek maksimum iş sayısı.'
    ],
    ceremonies: [
      'Kuyruk Yenileme Toplantısı: Backlog listesindeki işlerin güncellenmesi.',
      'Günlük Pano Değerlendirmesi: Panodaki iş akışının ve engellerin gözden geçirilmesi.'
    ]
  },
  {
    id: 'waterfall',
    name: 'Waterfall (Şelale) Modeli',
    emoji: '🌊',
    summary: 'Her aşamanın sırasıyla tamamlandığı ve bir sonraki aşamaya ancak bir önceki bittiğinde geçilen geleneksel model.',
    details: 'Waterfall, planlama aşamasına yoğun önem verir. Gereksinim analizi, tasarım, kodlama, entegrasyon ve bakım aşamaları katı bir sırayla takip edilir. Değişiklik maliyeti yüksek olduğu için gereksinimlerin en başta çok net belirlenmesi gerekir.',
    roles: [
      'Proje Yöneticisi: Genel planı ve bütçeyi yönetir.',
      'İş Analisti: Gereksinimleri detaylıca belgeler.',
      'Geliştiriciler ve QA (Test) Mühendisleri: Sırasıyla kodlama ve test aşamalarını yürütür.'
    ],
    artifacts: [
      'SRS (System Requirements Specification): Detaylı gereksinim dokümanı.',
      'Gantt Şeması: Aşamaların zaman çizelgesi üzerindeki dağılımı.'
    ],
    ceremonies: [
      'Aşama Sonu İmzaları (Sign-offs): Bir aşamadan diğerine geçiş onayları.',
      'Durum Raporlama Toplantıları: Haftalık veya aylık ilerleme durumlarının paylaşımı.'
    ]
  }
];

export default function ExploreScreen() {
  const scheme = useColorScheme();
  const themeColors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGuide, setSelectedGuide] = useState<MethodologyGuide | null>(null);

  const filteredGuides = GUIDES.filter(
    (g) => g.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           g.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const styles = StyleSheet.create({
    mainContainer: {
      flex: 1,
      backgroundColor: themeColors.background,
    },
    container: {
      paddingHorizontal: Spacing.four,
      paddingTop: Spacing.three,
      paddingBottom: BottomTabInset + Spacing.four,
      width: '100%',
      maxWidth: MaxContentWidth,
      alignSelf: 'center',
    },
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
    searchBar: {
      backgroundColor: scheme === 'dark' ? '#2c2d30' : '#f0f0f3',
      color: themeColors.text,
      borderRadius: Spacing.two,
      padding: Spacing.two,
      fontSize: 15,
      borderWidth: 1,
      borderColor: scheme === 'dark' ? '#444' : '#ccc',
      marginBottom: Spacing.three,
    },
    guideCard: {
      backgroundColor: themeColors.backgroundElement,
      borderRadius: Spacing.three,
      padding: Spacing.three,
      marginBottom: Spacing.three,
      borderWidth: 1,
      borderColor: scheme === 'dark' ? '#333' : '#e0e0e0',
    },
    guideTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.two,
      marginBottom: Spacing.one,
    },
    guideTitle: {
      color: themeColors.text,
      fontSize: 18,
      fontWeight: 'bold',
    },
    guideEmoji: {
      fontSize: 24,
    },
    guideSummary: {
      color: themeColors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    detailSection: {
      marginTop: Spacing.three,
      paddingTop: Spacing.two,
      borderTopWidth: 1,
      borderTopColor: scheme === 'dark' ? '#333' : '#e0e0e0',
    },
    sectionTitle: {
      color: themeColors.text,
      fontSize: 14,
      fontWeight: 'bold',
      marginTop: Spacing.two,
      marginBottom: Spacing.one,
    },
    bulletItem: {
      color: themeColors.textSecondary,
      fontSize: 13,
      marginLeft: Spacing.one,
      marginVertical: 2,
    },
    backButton: {
      backgroundColor: '#0052CC',
      paddingVertical: Spacing.one,
      paddingHorizontal: Spacing.three,
      borderRadius: Spacing.one,
      alignSelf: 'flex-start',
      marginBottom: Spacing.three,
    },
    backButtonText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 13,
    }
  });

  return (
    <SafeAreaView style={styles.mainContainer} edges={['top', 'left', 'right']}>
      <ScrollView style={{ flex: 1 }}>
        <View style={styles.container}>
          {selectedGuide ? (
            <View>
              <TouchableOpacity style={styles.backButton} onPress={() => setSelectedGuide(null)}>
                <Text style={styles.backButtonText}>⬅️ Kılavuz Listesine Dön</Text>
              </TouchableOpacity>

              <View style={styles.guideCard}>
                <View style={styles.guideTitleRow}>
                  <Text style={styles.guideEmoji}>{selectedGuide.emoji}</Text>
                  <Text style={styles.guideTitle}>{selectedGuide.name}</Text>
                </View>
                
                <Text style={[styles.guideSummary, { fontWeight: '600', color: themeColors.text }]}>
                  {selectedGuide.summary}
                </Text>
                
                <Text style={[styles.bulletItem, { marginTop: Spacing.two, marginLeft: 0 }]}>
                  {selectedGuide.details}
                </Text>

                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>👥 Temel Roller</Text>
                  {selectedGuide.roles.map((role, idx) => (
                    <Text key={idx} style={styles.bulletItem}>• {role}</Text>
                  ))}

                  <Text style={styles.sectionTitle}>📦 Temel Çıktılar (Artifacts)</Text>
                  {selectedGuide.artifacts.map((art, idx) => (
                    <Text key={idx} style={styles.bulletItem}>• {art}</Text>
                  ))}

                  <Text style={styles.sectionTitle}>🗓️ Temel Ritüeller / Seremoniler</Text>
                  {selectedGuide.ceremonies.map((cer, idx) => (
                    <Text key={idx} style={styles.bulletItem}>• {cer}</Text>
                  ))}
                </View>
              </View>
            </View>
          ) : (
            <View>
              <Text style={styles.headerText}>Metodoloji Kılavuzu 📖</Text>
              <Text style={styles.subtitleText}>
                Proje yönetim modellerini ve iş akışı şablonlarını yakından tanıyın.
              </Text>

              <TextInput
                style={styles.searchBar}
                placeholder="Metodoloji veya anahtar kelime ara..."
                placeholderTextColor="#888"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />

              {filteredGuides.map((guide) => (
                <TouchableOpacity
                  key={guide.id}
                  style={styles.guideCard}
                  onPress={() => setSelectedGuide(guide)}>
                  <View style={styles.guideTitleRow}>
                    <Text style={styles.guideEmoji}>{guide.emoji}</Text>
                    <Text style={styles.guideTitle}>{guide.name}</Text>
                  </View>
                  <Text style={styles.guideSummary}>{guide.summary}</Text>
                  <Text style={{ color: '#0052CC', fontWeight: 'bold', fontSize: 12, marginTop: Spacing.two }}>
                    Detayları Görüntüle ➔
                  </Text>
                </TouchableOpacity>
              ))}

              {filteredGuides.length === 0 && (
                <Text style={{ color: themeColors.textSecondary, textAlign: 'center', marginTop: Spacing.four }}>
                  Aramanızla eşleşen metodoloji bulunamadı.
                </Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
