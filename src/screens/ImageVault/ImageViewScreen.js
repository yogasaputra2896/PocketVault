import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Image,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import DatabaseService from '../../services/database';
import FileManagerService from '../../services/fileManager';
import { useAlert } from '../../context/AlertContext';
import { useToast } from '../../context/ToastContext';

const { width, height } = Dimensions.get('window');

const ImageViewScreen = ({ route, navigation }) => {
  const { image } = route.params;

  const [imageUri, setImageUri] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [now, setNow] = useState(Date.now());
  const { showAlert, showOptionAlert } = useAlert();
  const { showSuccess, showError } = useToast();

  /* =========================
     REALTIME CLOCK (UI ONLY)
  ========================= */
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  /* =========================
     LOAD IMAGE
  ========================= */
  useEffect(() => {
    loadImage();
    setupHeader();
  }, []);

  useEffect(() => {
    setupHeader();
  }, [showControls, imageUri]);

  /* =========================
     AUTO RE-LOCK WATCHER
     (NO ALERT, NO TIMEOUT)
  ========================= */
  useEffect(() => {
    if (!image.is_locked && image.unlock_until) {
      const expired =
        Date.now() > new Date(image.unlock_until).getTime();

      if (expired) {
        handleRelock();
        navigation.goBack();
      }
    }
  }, [now]);

  /* =========================
     HEADER
  ========================= */
  const setupHeader = () => {
    navigation.setOptions({
      headerShown: showControls,
      headerTransparent: true,
      headerTitle: '',
      headerLeft: () => (
        <Pressable onPress={() => navigation.goBack()} style={styles.headerButton}>
          <View style={styles.headerIconBg}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </View>
        </Pressable>
      ),
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            onPress={handleShare}
            disabled={!imageUri}
            style={[styles.headerButton, !imageUri && { opacity: 0.4 }]}
          >
            <View style={styles.headerIconBg}>
              <Ionicons name="share-outline" size={24} color="#fff" />
            </View>
          </Pressable>

          <Pressable
            onPress={handleExport}
            disabled={!imageUri}
            style={[styles.headerButton, !imageUri && { opacity: 0.4 }]}
          >
            <View style={styles.headerIconBg}>
              <Ionicons name="download-outline" size={24} color="#fff" />
            </View>
          </Pressable>
        </View>
      ),
    });
  };

  /* =========================
     LOAD & DECRYPT IMAGE
  ========================= */
  const loadImage = async () => {
    try {
      setLoading(true);

      let uri;
      if (image.decryptedPath) {
        uri = image.decryptedPath;
      } else {
        uri = await FileManagerService.decryptImage(image.encrypted_path);
      }

      setImageUri(uri);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      showAlert({
        title: 'Error',
        message: 'Gagal memuat gambar',
        type: 'danger',
        onConfirm: () => navigation.goBack(),
      });
    }
  };

  /* =========================
     RE-LOCK (SILENT)
  ========================= */
  const handleRelock = async () => {
    try {
      await DatabaseService.updateImageLockStatus(image.id, true, null);

      if (imageUri) {
        await FileManagerService.deleteFile(imageUri);
      }
    } catch (error) {
      console.error('Relock error:', error);
    }
  };

  /* =========================
     ACTIONS
  ========================= */
  const handleToggleControls = () => {
    setShowControls((prev) => !prev);
  };

  const handleShare = async () => {
    try {
      if (!imageUri) return;

      const available = await Sharing.isAvailableAsync();
      if (!available) {
        showAlert({
          title: 'Tidak Didukung',
          message: 'Fitur share tidak tersedia di perangkat ini',
          type: 'info',
        });
        return;
      }

      await Sharing.shareAsync(imageUri, {
        mimeType: 'image/jpeg',
        dialogTitle: 'Bagikan Gambar',
        UTI: 'public.jpeg',
      });
    } catch {
      showAlert({
        title: 'Gagal',
        message: 'Gagal membagikan gambar',
        type: 'danger',
      });
    }
  };

  const handleExport = async () => {
    if (!imageUri) return;

    showAlert({
      title: 'Export Gambar',
      message: 'Gambar akan disimpan ke galeri perangkat',
      showCancel: true,
      confirmText: 'Export',
      onConfirm: async () => {
        const { status } = await MediaLibrary.requestPermissionsAsync();

        if (status !== 'granted') {
          showAlert({
            title: 'Izin Ditolak',
            message: 'Akses galeri diperlukan untuk export',
            type: 'danger',
          });
          return;
        }

        await MediaLibrary.saveToLibraryAsync(imageUri);
        showSuccess('Gambar berhasil di-export');
      },
    });

  };

  const handleLockAgain = () => {
    showAlert({
      title: 'Kunci Kembali',
      message: 'Kunci gambar ini sekarang?',
      type: 'danger',
      showCancel: true,
      confirmText: 'Kunci',
      onConfirm: async () => {
        await handleRelock();
        navigation.goBack();
      },
    });
  };

  /* =========================
     TIMER DISPLAY (READ ONLY)
  ========================= */
  const getRemainingTime = () => {
    if (!image.unlock_until) return null;

    const diff =
      new Date(image.unlock_until).getTime() - now;

    if (diff <= 0) return null;

    const m = Math.floor(diff / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  /* =========================
     UI
  ========================= */
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF9500" />
        <Text style={styles.loadingText}>Memuat gambar...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar hidden={!showControls} />

      <Pressable style={styles.imageContainer} onPress={handleToggleControls}>
        <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
      </Pressable>

      {showControls && (
        <View style={styles.bottomControls}>
          <View style={styles.infoRow}>
            <Ionicons name="document-outline" size={16} color="#999" />
            <Text style={styles.infoText}>{image.file_name}</Text>
          </View>

          {!image.is_locked && getRemainingTime() && (
            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={16} color="#FF9500" />
              <Text style={[styles.infoText, styles.timerText]}>
                Terkunci dalam: {getRemainingTime()}
              </Text>
            </View>
          )}

          {!image.is_locked && (
            <Pressable style={styles.lockButton} onPress={handleLockAgain}>
              <Ionicons name="lock-closed-outline" size={22} color="#FF3B30" />
              <Text style={styles.lockText}>Kunci Lagi</Text>
            </Pressable>
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

/* =========================
   STYLES
========================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#000' },

  headerButton: { padding: 8 },
  headerIconBg: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  headerActions: { flexDirection: 'row' },

  imageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width, height: height * 0.85 },

  bottomControls: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 20,
  },

  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoText: { marginLeft: 8, color: '#fff', fontSize: 14 },
  timerText: { color: '#FF9500', fontWeight: '600' },

  lockButton: { alignItems: 'center', marginTop: 12 },
  lockText: { color: '#FF3B30', marginTop: 4 },
});

export default ImageViewScreen;
