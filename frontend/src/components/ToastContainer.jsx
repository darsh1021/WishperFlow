import React from 'react';
import { usePrescription } from '../context/PrescriptionContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = usePrescription();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';
        const isSuccess = toast.type === 'success';

        let bgStyles = 'bg-white border-[#C9DAD6] text-[#10201E]';
        let icon = 'ℹ️';

        if (isSuccess) {
          bgStyles = 'bg-[#F0FAF7] border-emerald-300 text-emerald-900 shadow-emerald-900/10';
          icon = '✓';
        } else if (isError) {
          bgStyles = 'bg-red-50 border-red-300 text-red-900 shadow-red-900/10';
          icon = '✕';
        } else if (isWarning) {
          bgStyles = 'bg-amber-50 border-amber-300 text-amber-900 shadow-amber-900/10';
          icon = '⚠️';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border shadow-xl transition-all duration-200 ${bgStyles}`}
          >
            <div className="flex items-start gap-2.5">
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                  isSuccess
                    ? 'bg-emerald-600 text-white'
                    : isError
                    ? 'bg-red-600 text-white'
                    : isWarning
                    ? 'bg-amber-500 text-white'
                    : 'bg-[#0B6B5F] text-white'
                }`}
              >
                {icon}
              </span>
              <div className="text-xs sm:text-sm font-semibold leading-snug">
                {toast.message}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#7A8A88] hover:text-[#10201E] text-xs font-bold p-1 rounded-lg hover:bg-black/5 transition-colors shrink-0"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
