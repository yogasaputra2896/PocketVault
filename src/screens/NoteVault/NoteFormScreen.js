import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import DatabaseService from '../../services/database';
import EncryptionService from '../../services/encryption';
import { useToast } from '../../context/ToastContext';
import { useAlert } from '../../context/AlertContext';

const NoteFormScreen = ({ route, navigation }) => {
  const { mode = 'add', note } = route.params || {};
  const isEditMode = mode === 'edit';

  /* ===============================
     STATE
  =============================== */
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  /* ===============================
     REF (SOURCE OF TRUTH)
  =============================== */
  const titleRef = useRef('');
  const contentRef = useRef('');
  const originalNoteRef = useRef({ title: '', content: '' });
  const contentInputRef = useRef(null);

  const { showSuccess, showError } = useToast();
  const { showAlert } = useAlert();

  /* ===============================
     INIT DATA
  =============================== */
  useEffect(() => {
    if (isEditMode && note) {
      const safeTitle = note.title ?? '';
      const safeContent = note.content ?? '';

      setTitle(safeTitle);
      setContent(safeContent);

      titleRef.current = safeTitle;
      contentRef.current = safeContent;
      originalNoteRef.current = {
        title: safeTitle,
        content: safeContent,
      };
    }
  }, []);

  /* ===============================
     HEADER
  =============================== */
  useEffect(() => {
    navigation.setOptions({
      title: isEditMode ? 'Edit Catatan' : 'Catatan Baru',
      headerLeft: () => (
        <Pressable onPress={handleBack} style={styles.headerButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </Pressable>
      ),
      headerRight: () => (
        <Pressable
          onPress={handleSave}
          style={styles.headerButton}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Text style={styles.saveButtonText}>Simpan</Text>
          )}
        </Pressable>
      ),
    });
  }, [loading]);

  /* ===============================
     CHANGE DETECTION
  =============================== */
  useEffect(() => {
    const changed =
      titleRef.current !== originalNoteRef.current.title ||
      contentRef.current !== originalNoteRef.current.content;

    setHasChanges(changed);
  }, [title, content]);

  /* ===============================
     VALIDATION
  =============================== */
  const validateForm = () => {
    const t = titleRef.current.trim();
    const c = contentRef.current.trim();

    if (!t && !c) {
      showError('Catatan tidak boleh kosong');
      return false;
    }

    if (!t) {
      showError('Judul catatan wajib diisi');
      return false;
    }

    return true;
  };

  /* ===============================
     SAVE
  =============================== */
  const handleSave = async () => {
    if (loading) return;
    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload = {
        title: await EncryptionService.encryptText(titleRef.current.trim()),
        content: await EncryptionService.encryptText(contentRef.current.trim()),
      };

      if (isEditMode && note?.id) {
        await DatabaseService.updateNote(note.id, payload);
        showSuccess('Catatan berhasil diperbarui');
      } else {
        await DatabaseService.createNote(payload);
        showSuccess('Catatan berhasil disimpan');
      }

      navigation.goBack();
    } catch (err) {
      console.error('SAVE ERROR:', err);
      showError('Gagal menyimpan catatan');
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     BACK HANDLER (MODAL)
  =============================== */
  const handleBack = () => {
    if (!hasChanges) {
      navigation.goBack();
      return;
    }

    showAlert({
      title: 'Simpan Perubahan?',
      message: 'Perubahan belum disimpan',
      type: 'warning',
      confirmText: 'Simpan',
      cancelText: 'Buang',
      showCancel: true,
      onConfirm: () => {
        if (!loading) handleSave();
      },
      onCancel: () => navigation.goBack(),
    });
  };

  /* ===============================
     UTILS
  =============================== */
  const getWordCount = () =>
    contentRef.current.trim()
      ? contentRef.current.trim().split(/\s+/).length
      : 0;

  const getCharCount = () => contentRef.current.length;

  const insertTimestamp = () => {
    const ts = new Date().toLocaleString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newText =
      contentRef.current + (contentRef.current ? '\n\n' : '') + `📅 ${ts}\n`;

    setContent(newText);
    contentRef.current = newText;
  };

  const insertSeparator = () => {
    const newText =
      contentRef.current +
      (contentRef.current ? '\n\n' : '') +
      '─'.repeat(30) +
      '\n\n';

    setContent(newText);
    contentRef.current = newText;
  };

  /* ===============================
     RENDER
  =============================== */
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {!isEditMode && (
            <View style={styles.introBox}>
              <Text style={styles.introTitle}>📝 Catatan Baru</Text>
              <Text style={styles.introText}>
                Semua catatan disimpan aman dan terenkripsi 🔐
              </Text>
            </View>
          )}

          <Text style={styles.sectionLabel}>Judul</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="Contoh: Ide Proyek"
            value={title}
            onChangeText={(t) => {
              setTitle(t);
              titleRef.current = t;
            }}
            returnKeyType="next"
            onSubmitEditing={() => contentInputRef.current?.focus()}
          />

          <View style={styles.sectionDivider} />

          <Text style={styles.sectionLabel}>Isi Catatan</Text>
          <TextInput
            ref={contentInputRef}
            style={styles.contentInput}
            placeholder="Tuliskan isi catatan Anda..."
            value={content}
            onChangeText={(t) => {
              setContent(t);
              contentRef.current = t;
            }}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>

        <View style={styles.toolbar}>
          <Text style={styles.statText}>
            {getWordCount()} kata · {getCharCount()} karakter
          </Text>

          <View style={styles.toolbarButtons}>
            <Pressable style={styles.toolButton} onPress={insertTimestamp}>
              <Ionicons name="time-outline" size={18} color="#007AFF" />
              <Text style={styles.toolText}>Waktu</Text>
            </Pressable>
            <Pressable style={styles.toolButton} onPress={insertSeparator}>
              <Ionicons name="remove-outline" size={18} color="#007AFF" />
              <Text style={styles.toolText}>Garis</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* ===============================
   STYLES
=============================== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  keyboardView: { flex: 1 },
  scrollContent: { padding: 20 },

  headerButton: { padding: 8, marginHorizontal: 8 },
  saveButtonText: { fontSize: 17, color: '#007AFF', fontWeight: '600' },

  introBox: {
    backgroundColor: '#F0F8FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  introTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  introText: { fontSize: 14, color: '#555' },

  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 16,
  },

  titleInput: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
  },
  contentInput: {
    fontSize: 16,
    color: '#333',
    minHeight: 360,
    lineHeight: 24,
  },

  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fafafa',
  },
  statText: { fontSize: 12, color: '#666' },
  toolbarButtons: { flexDirection: 'row', gap: 12 },
  toolButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  toolText: { fontSize: 12, color: '#007AFF' },
});

export default NoteFormScreen;
