import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

/**
 * Hook pour protéger une page (redirection si non authentifié)
 * @returns true si l'utilisateur est authentifié
 */
export const useRequireAuth = () => {
    const router = useRouter();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const hydrate = useAuthStore((state) => state.hydrate);

        // Hydrate l'authentification
        hydrate();

        // Vérifie après une courte attente
        const timer = setTimeout(() => {
            const authenticated = useAuthStore((state) => state.isAuthenticated);

            if (!authenticated) {
                router.push('/connexion?redirect=' + window.location.pathname);
            }

            setIsLoading(false);
        }, 100);

        return () => clearTimeout(timer);
    }, [router]);

    return { isAuthenticated, isLoading };
};