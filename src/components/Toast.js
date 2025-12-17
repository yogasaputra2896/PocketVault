import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ICON_MAP = {
  success: { name: 'checkmark-circle', color: '#2ECC71' },
  error: { name: 'close-circle', color: '#E74C3C' },
  info: { name: 'information-circle', color: '#3498DB' },
};

const Toast = ({ toast }) => {
  if (!toast) return null;

  const { type, message } = toast;
  const icon = ICON_MAP[type];

  return (
    <View style={styles.container}>
      <View style={styles.toast}>
        <Ionicons
          name={icon.name}
          size={22}
          color={icon.color}
          style={styles.icon}
        />
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
  },
  icon: {
    marginRight: 8,
  },
  message: {
    fontSize: 14,
    color: '#333',
    flexShrink: 1,
  },
});

export default Toast;
