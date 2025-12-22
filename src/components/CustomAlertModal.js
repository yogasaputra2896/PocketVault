import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ICON_MAP = {
  info: { name: 'information-circle', color: '#3498DB' },
  success: { name: 'checkmark-circle', color: '#2ECC71' },
  danger: { name: 'warning', color: '#E74C3C' },
};

const CustomAlertModal = ({ alert, onClose }) => {
  if (!alert) return null;

  /**
   * =================================
   * MODE: OPTION ALERT (Rename/Delete)
   * =================================
   */
  if (alert.mode === 'options') {
    return (
      <Modal transparent animationType="fade" visible>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Ionicons
              name="ellipsis-horizontal-circle"
              size={46}
              color="#7c7c7cff"
              style={styles.icon}
            />

            <Text style={styles.title}>{alert.title}</Text>

            {alert.message ? (
              <Text style={styles.message}>{alert.message}</Text>
            ) : null}

            {/* Rename */}
            <Pressable
              style={[styles.optionButton, styles.renameButton]}
              onPress={() => {
                onClose();
                alert.onRename?.();
              }}
            >
              <Ionicons name="pencil" size={18} color="#007AFF" />
              <Text style={styles.optionTextRename}>Rename</Text>
            </Pressable>

            {/* Delete */}
            <Pressable
              style={[styles.optionButton, styles.deleteButton]}
              onPress={() => {
                onClose();
                alert.onDelete?.();
              }}
            >
              <Ionicons name="trash" size={18} color="#FF3B30" />
              <Text style={styles.optionTextDelete}>Hapus</Text>
            </Pressable>

            {/* Cancel */}
            <Pressable
              style={styles.cancelOptionButton}
              onPress={onClose}
            >
              <Text style={styles.cancelOptionText}>Batal</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    );
  }

  /**
   * ==============================
   * MODE: DEFAULT ALERT (Confirm)
   * ==============================
   */
  const {
    title,
    message,
    type = 'info',
    confirmText = 'OK',
    cancelText = 'Batal',
    showCancel = false,
    onConfirm,
    onCancel,
  } = alert;

  const icon = ICON_MAP[type] || ICON_MAP.info;

  const handleConfirm = () => {
    onClose();
    onConfirm?.();
  };

  const handleCancel = () => {
    onClose();
    onCancel?.();
  };

  return (
    <Modal transparent animationType="fade" visible>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Ionicons
            name={icon.name}
            size={46}
            color={icon.color}
            style={styles.icon}
          />

          <Text style={styles.title}>{title}</Text>

          {message ? (
            <Text style={styles.message}>{message}</Text>
          ) : null}

          <View style={styles.buttonRow}>
            {showCancel && (
              <Pressable
                style={[styles.actionButton, styles.cancelButton]}
                onPress={handleCancel}
              >
                <Text style={styles.cancelText}>{cancelText}</Text>
              </Pressable>
            )}

            <Pressable
              style={[styles.actionButton, styles.confirmButton]}
              onPress={handleConfirm}
            >
              <Text style={styles.confirmText}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modal: {
    width: '82%',
    backgroundColor: '#FFF',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 22,
    alignItems: 'center',
  },

  icon: {
    marginBottom: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    color: '#333',
    marginBottom: 6,
  },

  message: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 18,
    lineHeight: 20,
  },

  /* ===== DEFAULT ALERT ===== */
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },

  actionButton: {
    minHeight: 42,
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  confirmButton: {
    backgroundColor: '#007AFF',
  },

  cancelButton: {
    backgroundColor: '#EFEFEF',
  },

  confirmText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },

  cancelText: {
    color: '#333',
    fontSize: 14,
    fontWeight: '500',
  },

  /* ===== OPTION ALERT ===== */
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    width: '100%',
    borderRadius: 10,
    marginBottom: 10,
  },

  renameButton: {
    backgroundColor: '#F0F8FF',
  },

  deleteButton: {
    backgroundColor: '#FFF0F0',
  },

  optionTextRename: {
    marginLeft: 8,
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '600',
  },

  optionTextDelete: {
    marginLeft: 8,
    color: '#FF3B30',
    fontSize: 15,
    fontWeight: '600',
  },

  cancelOptionButton: {
    marginTop: 4,
    paddingVertical: 10,
    width: '100%',
    alignItems: 'center',
  },

  cancelOptionText: {
    fontSize: 14,
    color: '#666',
  },
});


export default CustomAlertModal;
