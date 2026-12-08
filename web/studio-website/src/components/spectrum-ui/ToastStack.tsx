import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';

export type ToastStatus = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  status: ToastStatus;
  duration?: number;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, 'id'>) => string;
  updateToast: (id: string, patch: Partial<Omit<ToastItem, 'id'>>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_VISIBLE = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const counterRef = useRef(0);

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    [clearTimer]
  );

  const scheduleAutoDismiss = useCallback(
    (id: string, status: ToastStatus, duration?: number) => {
      clearTimer(id);
      if (status === 'loading') return;
      const ms = duration ?? (status === 'error' ? 4800 : 3400);
      if (ms <= 0) return;
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, ms);
      timersRef.current.set(id, timer);
    },
    [clearTimer, dismissToast]
  );

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      counterRef.current += 1;
      const id = `studio-toast-${counterRef.current}-${Date.now()}`;
      const item: ToastItem = { id, ...toast };
      setToasts((prev) => [item, ...prev].slice(0, MAX_VISIBLE));
      scheduleAutoDismiss(id, item.status, item.duration);
      return id;
    },
    [scheduleAutoDismiss]
  );

  const updateToast = useCallback(
    (id: string, patch: Partial<Omit<ToastItem, 'id'>>) => {
      setToasts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const next = { ...item, ...patch };
          scheduleAutoDismiss(id, next.status, next.duration);
          return next;
        })
      );
    },
    [scheduleAutoDismiss]
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timer) => window.clearTimeout(timer));
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast, updateToast, dismissToast }}>
      {children}
      <div
        className="toast-stack-viewport"
        role="region"
        aria-label="Studio notifications"
        aria-live="polite"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {toasts.map((toast, idx) => (
            <motion.div
              key={toast.id}
              layout
              drag="x"
              dragConstraints={{ left: 0, right: 180 }}
              dragElastic={{ left: 0.05, right: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.x > 75 || info.velocity.x > 350) {
                  dismissToast(toast.id);
                }
              }}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1 - idx * 0.025,
              }}
              exit={{ opacity: 0, x: 48, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
              className={`toast-stack-item toast-stack-item--${toast.status}`}
              data-status={toast.status}
            >
              <span className="toast-stack-item__icon" aria-hidden="true">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={toast.status}
                    initial={{ scale: 0.65, opacity: 0, rotate: -20 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.65, opacity: 0, rotate: 20 }}
                    transition={{ type: 'spring', stiffness: 480, damping: 28 }}
                    className="toast-stack-item__icon-inner"
                  >
                    {toast.status === 'loading' ? (
                      <Loader2 size={17} className="toast-spin" />
                    ) : toast.status === 'success' ? (
                      <CheckCircle2 size={17} />
                    ) : toast.status === 'error' ? (
                      <AlertCircle size={17} />
                    ) : (
                      <Info size={17} />
                    )}
                  </motion.span>
                </AnimatePresence>
              </span>

              <div className="toast-stack-item__body">
                <strong className="toast-stack-item__title">{toast.title}</strong>
                {toast.description && (
                  <p className="toast-stack-item__desc">{toast.description}</p>
                )}
              </div>

              <button
                type="button"
                className="toast-stack-item__close"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(toast.id)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToastStack(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      pushToast: () => '',
      updateToast: () => {},
      dismissToast: () => {},
    };
  }
  return ctx;
}
