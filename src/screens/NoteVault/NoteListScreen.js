import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import DatabaseService from '../../services/database';
import EncryptionService from '../../services/encryption';
import { useAlert } from '../../context/AlertContext';
import { useToast } from '../../context/ToastContext';

const NoteListScreen = ({ navigation }) => {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const { showAlert } = useAlert();
  const { showSuccess, showError } = useToast();

  /* ===============================
     LOAD NOTES
  =============================== */
  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  const loadNotes = async () => {
    try {
      setLoading(true);
      const data = await DatabaseService.getNotes();

      const decryptedNotes = await Promise.all(
        data.map(async (note) => ({
          ...note,
          title: await EncryptionService.decryptText(note.title),
          content: await EncryptionService.decryptText(note.content),
        }))
      );

      setNotes(decryptedNotes);
      setFilteredNotes(decryptedNotes);
    } catch (error) {
      console.error('Error loading notes:', error);
      showError('Gagal memuat catatan');
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     SEARCH
  =============================== */
  const handleSearch = (text) => {
    setSearchQuery(text);

    if (!text.trim()) {
      setFilteredNotes(notes);
      return;
    }

    const keyword = text.toLowerCase();
    setFilteredNotes(
      notes.filter(
        (note) =>
          note.title.toLowerCase().includes(keyword) ||
          note.content.toLowerCase().includes(keyword)
      )
    );
  };

  /* ===============================
     DELETE NOTE (MODAL + TOAST)
  =============================== */
  const handleDeleteNote = (note) => {
    if (!note?.id) {
      showError('ID catatan tidak valid');
      return;
    }

    showAlert({
      title: 'Hapus Catatan?',
      message: `Anda yakin ingin menghapus "${note.title}"?\nTindakan ini tidak bisa dibatalkan.`,
      type: 'danger',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      showCancel: true,
      onConfirm: async () => {
        try {
          await DatabaseService.deleteNote(note.id);
          await loadNotes();
          showSuccess('Catatan berhasil dihapus');
        } catch (error) {
          console.error('Error deleting note:', error);
          showError('Gagal menghapus catatan');
        }
      },
    });
  };

  /* ===============================
     NAVIGATION
  =============================== */
  const handleAddNote = () => {
    navigation.navigate('NoteForm', { mode: 'add' });
  };

  const handleEditNote = (note) => {
    navigation.navigate('NoteForm', { mode: 'edit', note });
  };

  /* ===============================
     HELPERS
  =============================== */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const diffDays = Math.floor(
      (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari lalu`;

    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getPreviewText = (content, maxLength = 100) =>
    content.length <= maxLength
      ? content
      : content.substring(0, maxLength) + '...';

  /* ===============================
     RENDER ITEM
  =============================== */
  const renderNoteItem = ({ item }) => (
    <Pressable
      style={({ pressed }) => [
        styles.noteCard,
        pressed && styles.noteCardPressed,
      ]}
      onPress={() => handleEditNote(item)}
    >
      <View style={styles.noteHeader}>
        <View style={styles.noteIcon}>
          <Ionicons name="document-text" size={24} color="#34C759" />
        </View>

        <View style={styles.noteHeaderInfo}>
          <Text style={styles.noteTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.noteDate}>
            {formatDate(item.updated_at)}
          </Text>
        </View>

        <Pressable
          style={styles.deleteButton}
          hitSlop={8}
          onPress={(e) => {
            e.stopPropagation();
            handleDeleteNote(item);
          }}
        >
          <Ionicons name="trash-outline" size={20} color="#FF3B30" />
        </Pressable>
      </View>

      <Text style={styles.notePreview} numberOfLines={3}>
        {getPreviewText(item.content)}
      </Text>

      <View style={styles.noteFooter}>
        <Text style={styles.wordCountText}>
          {item.content.trim().split(/\s+/).length} kata
        </Text>
      </View>
    </Pressable>
  );

  /* ===============================
     RENDER
  =============================== */
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#34C759" />
        <Text style={styles.loadingText}>Memuat catatan...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari catatan..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
        {searchQuery !== '' && (
          <Pressable onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </Pressable>
        )}
      </View>

      {/* Stats */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          {filteredNotes.length} catatan
        </Text>
      </View>

      {/* List */}
      {filteredNotes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'Tidak Ada Hasil' : 'Belum Ada Catatan'}
          </Text>
          <Text style={styles.emptyText}>
            {searchQuery
              ? 'Coba kata kunci lain'
              : 'Mulai buat catatan pertama Anda'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add */}
      <Pressable style={styles.addButton} onPress={handleAddNote}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
};

/* ===============================
   STYLES (TIDAK DIUBAH)
=============================== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    elevation: 3,
  },
  searchInput: { flex: 1, fontSize: 16, color: '#333', marginLeft: 8 },

  statsBar: { paddingHorizontal: 16, marginBottom: 8 },
  statsText: { fontSize: 14, color: '#666', fontWeight: '500' },

  listContent: { padding: 16 },

  noteCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
  },
  noteCardPressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },

  noteHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  noteIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F0FFF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  noteHeaderInfo: { flex: 1 },
  noteTitle: { fontSize: 18, fontWeight: '600', color: '#333' },
  noteDate: { fontSize: 12, color: '#999' },

  deleteButton: { padding: 8 },

  notePreview: { fontSize: 15, color: '#666', lineHeight: 22 },

  noteFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  wordCountText: { fontSize: 12, color: '#999' },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 16 },
  emptyText: { fontSize: 16, color: '#666', textAlign: 'center' },

  addButton: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
});

export default NoteListScreen;
