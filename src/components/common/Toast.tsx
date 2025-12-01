'use client';

import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
    duration?: number;
}

const toastConfig = {
    success: {
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        textColor: 'text-green-800',
        icon: CheckCircle,
        iconColor: 'text-green-500',
    },
    error: {
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        textColor: 'text-red-800',
        icon: AlertCircle,
        iconColor: 'text-red-500',
    },
    info: {
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        textColor: 'text-blue-800',
        icon: Info,
        iconColor: 'text-blue-500',
    },
    warning: {
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200',
        textColor: 'text-yellow-800',
        icon: AlertTriangle,
        iconColor: 'text-yellow-500',
    },
};

export const Toast = ({
                          message,
                          type,
                          onClose,
                          duration = 3000,
                      }: ToastProps) => {
    const config = toastConfig[type];
    const IconComponent = config.icon;

    useEffect(() => {
        if (duration > 0) {
            const timer = setTimeout(onClose, duration);
            return () => clearTimeout(timer);
        }
    }, [duration, onClose]);

    return (
        <div
            className={`fixed bottom-4 right-4 flex items-center gap-3 px-4 py-3 rounded-lg border animate-fade-in
        ${config.bgColor} ${config.borderColor} ${config.textColor}
        shadow-lg max-w-sm z-50`}
            role="alert"
        >
            <IconComponent size={20} className={config.iconColor} />
            <p className="flex-1 text-sm font-medium">{message}</p>
            <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Fermer"
            >
                <X size={18} />
            </button>
        </div>
    );
};

interface ToastContainerProps {
    notifications: Array<{
        id: string;
        message: string;
        type: ToastType;
    }>;
    onRemove: (id: string) => void;
}

export const ToastContainer = ({
                                   notifications,
                                   onRemove,
                               }: ToastContainerProps) => {
    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
            {notifications.map((notification) => (
                <Toast
                    key={notification.id}
                    message={notification.message}
                    type={notification.type}
                    onClose={() => onRemove(notification.id)}
                />
            ))}
        </div>
    );
};