import { create } from 'zustand';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

export interface Modal {
  id: string;
  title: string;
  content: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
}

interface UIState {
  // State
  toasts: Toast[];
  modals: Modal[];
  globalLoading: boolean;
  loadingMessage: string;

  // Toast actions
  showToast: (message: string, type: Toast['type'], duration?: number) => void;
  hideToast: (id: string) => void;
  clearToasts: () => void;

  // Modal actions
  showModal: (modal: Omit<Modal, 'id'>) => string;
  hideModal: (id: string) => void;
  clearModals: () => void;

  // Loading actions
  setGlobalLoading: (loading: boolean, message?: string) => void;
  // Backwards-compatible alias
  setLoading: (loading: boolean, message?: string) => void;
}

let toastIdCounter = 0;
let modalIdCounter = 0;

export const useUIStore = create<UIState>((set) => ({
  // Initial state
  toasts: [],
  modals: [],
  globalLoading: false,
  loadingMessage: '',

  // Show toast
  showToast: (message, type, duration = 3000) => {
    const id = `toast-${++toastIdCounter}`;
    const toast: Toast = { id, type, message, duration };

    set((state) => ({
      toasts: [...state.toasts, toast],
    }));

    // Auto-hide after duration
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },

  // Hide toast
  hideToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  // Clear all toasts
  clearToasts: () => {
    set({ toasts: [] });
  },

  // Show modal
  showModal: (modal) => {
    const id = `modal-${++modalIdCounter}`;
    const fullModal: Modal = { ...modal, id };

    set((state) => ({
      modals: [...state.modals, fullModal],
    }));

    return id;
  },

  // Hide modal
  hideModal: (id) => {
    set((state) => ({
      modals: state.modals.filter((m) => m.id !== id),
    }));
  },

  // Clear all modals
  clearModals: () => {
    set({ modals: [] });
  },

  // Set global loading
  setGlobalLoading: (loading, message = '') => {
    set({ globalLoading: loading, loadingMessage: message });
  },

  // Backwards-compatible alias
  setLoading: (loading, message = '') => {
    set({ globalLoading: loading, loadingMessage: message });
  },
}));
