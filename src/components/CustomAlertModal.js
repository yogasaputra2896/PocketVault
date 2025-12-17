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

  const {
    title,
    message,
    type,
    confirmText,
    cancelText,
    showCancel,
    onConfirm,
    onCancel,
  } = alert;

  const icon = ICON_MAP[type];

  const handleConfirm = () => {
    onClose();
    onConfirm && onConfirm();
  };

  const handleCancel = () => {
    onClose();
    onCancel && onCancel();
  };

  return (
    <Modal
      transparent
      animationType="fade"
      visible={!!alert}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Ionicons
            name={icon.name}
            size={48}
            color={icon.color}
            style={styles.icon}
          />

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonRow}>
            {showCancel && (
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={handleCancel}
              >
                <Text style={styles.cancelText}>{cancelText}</Text>
              </Pressable>
            )}

            <Pressable
              style={[styles.button, styles.confirmButton]}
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
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    width: '80%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  icon: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
    color: '#333',
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  cancelButton: {
    backgroundColor: '#EEE',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
  },
  cancelText: {
    color: '#333',
    fontSize: 14,
  },
  confirmText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default CustomAlertModal;
