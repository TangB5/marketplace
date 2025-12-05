'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Shield } from 'lucide-react';
import { useRouter } from 'next/navigation';

export const SellerRouteGuard = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();

    // Sélecteur Zustand pour être réactif aux changements
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const hydrate = useAuthStore((state) => state.hydrate);

    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const init = async () => {
            await hydrate(); // hydrate le store
            if (cancelled) return;

            const state = useAuthStore.getState();

            if (!state.isAuthenticated) {
                router.replace('/connexion?redirect=' + window.location.pathname);
                return;
            }

            setIsReady(true);
        };

        init();

        return () => { cancelled = true; };
    }, [hydrate, router]);

    // 🔹 Loader tant que le store n’est pas prêt ou que user n’est pas défini
    if (!isReady || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
            </div>
        );
    }

    // 🔹 Si connecté mais pas vendeur
    if (!user.isSeller) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
                    <Shield className="w-16 h-16 text-red-600 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold mb-3">Accès vendeur requis</h1>
                    <p className="text-gray-600 mb-6">
                        Vous devez être inscrit en tant que vendeur pour accéder à cette page.
                    </p>
                    <button
                        onClick={() => router.push('/vendeur/inscription')}
                        className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700"
                    >
                        Devenir vendeur
                    </button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};
