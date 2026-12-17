import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast, clearToast } = useAuth();

  if (!toast) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 max-w-sm w-[calc(100%-2rem)] pointer-events-auto">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className={`flex items-start gap-3 p-4 rounded-2xl shadow-studio border backdrop-blur-xl ${
            toast.type === 'error'
              ? 'bg-rose-50 border-rose-400/40 text-rose-700'
              : toast.type === 'info'
              ? 'bg-white border-sky-400/40 text-sea'
              : 'bg-white border-emerald-400/40 text-emerald-700'
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-700" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-sea" />}
            {(!toast.type || toast.type === 'success') && (
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            )}
          </div>

          <div className="flex-1 text-xs font-medium leading-relaxed">{toast.message}</div>

          <button
            aria-label="Dismiss" onClick={clearToast}
            className="shrink-0 text-muted hover:text-ink transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
