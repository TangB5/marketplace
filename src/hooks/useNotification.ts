import { useState, useCallback } from 'react';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface Notification {
    id: string;
    message: string;
    type: NotificationType;
    duration?: number;
}

export const useNotification = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const addNotification = useCallback(
        (
            message: string,
            type: NotificationType = 'info',
            duration: number = 3000
        ) => {
            const id = `notification-${Date.now()}`;

            setNotifications((prev) => [...prev, { id, message, type, duration }]);

            if (duration > 0) {
                setTimeout(() => {
                    removeNotification(id);
                }, duration);
            }

            return id;
        },
        []
    );

    const removeNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((notif) => notif.id !== id));
    }, []);

    const success = useCallback(
        (message: string, duration?: number) => {
            return addNotification(message, 'success', duration);
        },
        [addNotification]
    );

    const error = useCallback(
        (message: string, duration?: number) => {
            return addNotification(message, 'error', duration);
        },
        [addNotification]
    );

    const info = useCallback(
        (message: string, duration?: number) => {
            return addNotification(message, 'info', duration);
        },
        [addNotification]
    );

    const warning = useCallback(
        (message: string, duration?: number) => {
            return addNotification(message, 'warning', duration);
        },
        [addNotification]
    );

    return {
        notifications,
        addNotification,
        removeNotification,
        success,
        error,
        info,
        warning,
    };
};