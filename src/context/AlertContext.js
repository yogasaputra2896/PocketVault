import React, { createContext, useContext, useState } from 'react';
import CustomAlertModal from '../components/CustomAlertModal';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const [alert, setAlert] = useState(null);

  /**
   * Alert standar (1–2 tombol)
   */
  const showAlert = ({
    title,
    message,
    type = 'info', // info | success | danger
    confirmText = 'OK',
    cancelText = 'Batal',
    showCancel = false,
    onConfirm,
    onCancel,
  }) => {
    setAlert({
      mode: 'default',
      title,
      message,
      type,
      confirmText,
      cancelText,
      showCancel,
      onConfirm,
      onCancel,
    });
  };

  /**
   * 🔥 Alert 3 tombol (Rename / Delete / Batal)
   */
  const showOptionAlert = ({
    title,
    message,
    onRename,
    onDelete,
  }) => {
    setAlert({
      mode: 'options',
      title,
      message,
      onRename,
      onDelete,
    });
  };

  const hideAlert = () => {
    setAlert(null);
  };

  return (
    <AlertContext.Provider
      value={{
        showAlert,
        showOptionAlert,
        hideAlert,
      }}
    >
      {children}
      <CustomAlertModal alert={alert} onClose={hideAlert} />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const ctx = useContext(AlertContext);
  if (!ctx) {
    throw new Error('useAlert harus dipakai di dalam AlertProvider');
  }
  return ctx;
};
