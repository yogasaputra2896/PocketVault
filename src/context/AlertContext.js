import React, { createContext, useContext, useState } from 'react';
import CustomAlertModal from '../components/CustomAlertModal';

const AlertContext = createContext(null);

export const AlertProvider = ({ children }) => {
  const [alert, setAlert] = useState(null);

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

  const hideAlert = () => {
    setAlert(null);
  };

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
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
