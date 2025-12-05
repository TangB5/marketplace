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
    const hydrate = useAuthStore((state) => state.hydrate);

    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        hydrate();

        const timer = setTimeout(() => {
            if (!isAuthenticated) {
                router.push('/connexion?redirect=' + window.location.pathname);
            }
            setIsLoading(false);
        }, 100);

        return () => clearTimeout(timer);
    }, [hydrate, isAuthenticated, router]);

    return { isAuthenticated, isLoading };
};
