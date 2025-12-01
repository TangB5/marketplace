'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';

export default function AuthProvider({
                                         children,
                                     }: {
    children: React.ReactNode;
}) {
    const hydrate = useAuthStore((state) => state.hydrate);
    const user = useAuthStore((state) => state.user);
    const setUserId = useCartStore((state) => state.setUserId);

    // Hydrate l'authentification au montage
    useEffect(() => {
        hydrate();
    }, [hydrate]);

    // Synchronise l'userId du panier avec l'utilisateur
    useEffect(() => {
        if (user) {
            setUserId(user.id);
        } else {
            setUserId(null);
        }
    }, [user, setUserId]);

    return <>{children}</>;
}