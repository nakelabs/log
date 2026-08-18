import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, WarningCircle, Info } from '@phosphor-icons/react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const success = useCallback((msg, duration) => addToast(msg, 'success', duration), [addToast]);
  const error = useCallback((msg, duration) => addToast(msg, 'error', duration), [addToast]);
  const warning = useCallback((msg, duration) => addToast(msg, 'warning', duration), [addToast]);
  const info = useCallback((msg, duration) => addToast(msg, 'info', duration), [addToast]);

  return (
    <ToastContext.Provider value={{ success, error, warning, info }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3 pointer-events-none">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const Toast = ({ toast, onDismiss }) => {
  const icons = {
    success: <CheckCircle weight="fill" className="text-green-400 w-5 h-5 shrink-0" />,
    error: <WarningCircle weight="fill" className="text-red-400 w-5 h-5 shrink-0" />,
    warning: <WarningCircle weight="fill" className="text-yellow-400 w-5 h-5 shrink-0" />,
    info: <Info weight="fill" className="text-blue-400 w-5 h-5 shrink-0" />,
  };

  const bgs = {
    success: 'bg-[#1C1C1E] border-green-500/30',
    error: 'bg-[#1C1C1E] border-red-500/30',
    warning: 'bg-[#1C1C1E] border-yellow-500/30',
    info: 'bg-[#1C1C1E] border-blue-500/30',
  };

  return (
    <div className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-2xl border ${bgs[toast.type]} animate-in slide-in-from-right-full fade-in duration-300 w-80 max-w-full`}>
      {icons[toast.type]}
      <div className="flex-1 mt-0.5">
        <p className="text-sm font-medium text-white break-words">{toast.message}</p>
      </div>
      <button 
        onClick={onDismiss}
        className="text-white/40 hover:text-white transition-colors shrink-0 p-0.5"
      >
        <X weight="bold" size={16} />
      </button>
    </div>
  );
};
