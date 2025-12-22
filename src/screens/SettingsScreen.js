import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DatabaseService from '../services/database';
import { useAlert } from '../context/AlertContext';
import { useToast } from '../context/ToastContext';

const SettingsScreen = ({ navigation }) => {
  const { showAlert } = useAlert();
  const { showSuccess, showError } = useToast();
  const [stats, setStats] = useState({
    accounts: 0,
    notes: 0,
    images: 0,
    videos: 0,
    documents: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const accounts = await DatabaseService.getAccounts();
      const notes = await DatabaseService.getNotes();
      const images = await DatabaseService.getImages();
      const videos = await DatabaseService.getVideos();
      const documents = await DatabaseService.getDocuments();

      setStats({
        accounts: accounts.length,
        notes: notes.length,
        images: images.length,
        videos: videos.length,
        documents: documents.length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleChangePIN = () => {
    navigation.navigate('ChangePIN');
  };

  const handleBackupData = () => {
    navigation.navigate('BackupRestore');
  };

  const handleClearAllData = () => {
    showAlert({
      title: 'Hapus Semua Data',
      message:
        'PERINGATAN:\n\nIni akan menghapus SEMUA data termasuk akun, catatan, gambar, video, dan dokumen.\n\nAksi ini TIDAK DAPAT dibatalkan!',
      type: 'danger',
      confirmText: 'Konfirmasi',
      cancelText: 'Batal',
      showCancel: true,
      onConfirm: async () => {
        await confirmClearAllData();
      },
    });
  };

  const confirmClearAllData = async () => {
    try {
      await DatabaseService.resetDatabase();

      showAlert({
        title: 'Berhasil',
        message: 'Semua data telah dihapus.',
        type: 'success',
        confirmText: 'OK',
        onConfirm: () => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
          });
        },
      });
    } catch (error) {
      console.error('Error clearing data:', error);
      Alert.alert('Error', 'Gagal menghapus data');
    }
  };

  const handleAbout = () => {
    showAlert({
      title: 'Tentang Pocket Vault',
      message:
        'Pocket Vault v1.0.0\n\n' +
        'Aplikasi penyimpanan aman dengan enkripsi AES-256.\n\n' +
        'Kelompok 10 © 2025 Pocket Vault',
      type: 'info',
      confirmText: 'OK',
    });
  };

  const SettingItem = ({ icon, title, subtitle, onPress, danger }) => (
    <Pressable
      style={({ pressed }) => [
        styles.settingItem,
        pressed && styles.settingItemPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.iconContainer, danger && styles.iconContainerDanger]}>
        <Ionicons
          name={icon}
          size={24}
          color={danger ? '#FF3B30' : '#007AFF'}
        />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, danger && styles.settingTitleDanger]}>
          {title}
        </Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color="#999" />
    </Pressable>
  );

  const StatItem = ({ icon, label, count, color }) => (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.statCount}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const totalItems =
    stats.accounts +
    stats.notes +
    stats.images +
    stats.videos +
    stats.documents;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="settings" size={48} color="#007AFF" />
          <Text style={styles.headerTitle}>Pengaturan</Text>
          <Text style={styles.headerSubtitle}>Kelola aplikasi Anda</Text>
        </View>

        {/* Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ringkasan Data</Text>
          <View style={styles.statsGrid}>
            <StatItem icon="key" label="Akun" count={stats.accounts} color="#007AFF" />
            <StatItem icon="document-text" label="Catatan" count={stats.notes} color="#34C759" />
            <StatItem icon="image" label="Gambar" count={stats.images} color="#FF9500" />
            <StatItem icon="videocam" label="Video" count={stats.videos} color="#FF3B30" />
          </View>

          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total Item</Text>
            <Text style={styles.totalCount}>{totalItems}</Text>
          </View>
        </View>

        {/* Security */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Keamanan</Text>
          <SettingItem
            icon="lock-closed"
            title="Ganti PIN Master"
            subtitle="Ubah PIN untuk membuka aplikasi"
            onPress={handleChangePIN}
          />
        </View>

        {/* Data */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Manajemen Data</Text>
          <SettingItem
            icon="cloud-upload"
            title="Backup & Restore"
            subtitle="Backup atau restore data Anda"
            onPress={handleBackupData}
          />
          <SettingItem
            icon="trash"
            title="Hapus Semua Data"
            subtitle="Hapus semua data vault"
            onPress={handleClearAllData}
            danger
          />
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tentang</Text>
          <SettingItem
            icon="information-circle"
            title="Tentang Aplikasi"
            subtitle="Versi 1.0.0"
            onPress={handleAbout}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Pocket Vault v1.0.0</Text>
          <Text style={styles.footerText}>Kelompok 10 </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
  width: '48%',          // 🔑 KUNCI 2 KOLOM
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 16,
  alignItems: 'center',
  marginBottom: 12,

  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 3,
},
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  totalCard: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  totalCount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItemPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainerDanger: {
    backgroundColor: '#FFF0F0',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  settingTitleDanger: {
    color: '#FF3B30',
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#999',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    marginVertical: 2,
  },
});

export default SettingsScreen;