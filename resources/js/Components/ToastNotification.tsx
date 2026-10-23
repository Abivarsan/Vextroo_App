import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function ToastNotification() {
    const flash = (usePage().props as any).flash;
    const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success });
        } else if (flash?.error) {
            setToast({ type: 'error', message: flash.error });
        } else if (flash?.info) {
            setToast({ type: 'info', message: flash.info });
        }
    }, [flash]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => {
            setToast(null);
        }, 4500);
        return () => clearTimeout(timer);
    }, [toast]);

    if (!toast) return null;

    return (
        <div className="fixed top-5 right-5 z-50 max-w-sm w-full animate-slide-down">
            <div
                className={`flex items-start p-4 rounded-xl shadow-2xl border ${
                    toast.type === 'success'
                        ? 'bg-[#FFFFFF] border-emerald-300 text-emerald-800'
                        : toast.type === 'error'
                        ? 'bg-[#FFFFFF] border-red-300 text-[#DF0A14]'
                        : 'bg-[#FFFFFF] border-blue-300 text-blue-800'
                }`}
            >
                <div className="flex-shrink-0 mt-0.5">
                    {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                    {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-[#DF0A14]" />}
                    {toast.type === 'info' && <Info className="w-5 h-5 text-blue-600" />}
                </div>

                <div className="ml-3 flex-1 text-sm font-semibold text-[#161616] leading-snug">
                    {toast.message}
                </div>

                <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="ml-3 flex-shrink-0 text-[#888888] hover:text-[#161616] transition-colors p-1 rounded-lg hover:bg-neutral-100"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
