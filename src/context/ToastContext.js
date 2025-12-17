import React, { createContext, useContext, useState, useCallback } from 'react';
import Toast from '../components/Toast';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);
  const hideTimerRef = React.useRef(null);


  const showToast = useCallback((type, message, duration = 2500) => {
  if (hideTimerRef.current) {
    clearTimeout(hideTimerRef.current);
  }

  setToast({ type, message });

  hideTimerRef.current = setTimeout(() => {
    setToast(null);
  }, duration);
}, []);


  const showSuccess = (message) => showToast('success', message);
  const showError = (message) => showToast('error', message);
  const showInfo = (message) => showToast('info', message);

  return (
    <ToastContext.Provider value={{ showSuccess, showError, showInfo }}>
      {children}
      <Toast toast={toast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus dipakai di dalam ToastProvider');
  }
  return ctx;
};
