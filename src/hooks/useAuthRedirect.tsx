'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export const useAuthRedirect = () => {
    const router = useRouter();

    const hydrate = useAuthStore((state) => state.hydrate);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        let cancelled = false;

        const checkAuth = async () => {
            // hydrate 100% sûr, asynchrone
            await hydrate();

            if (cancelled) return;

            // après hydratation → on vérifie
            if (!useAuthStore.getState().isAuthenticated) {
                router.replace('/connexion?redirect=' + window.location.pathname);
            }

            if (!cancelled) setIsChecking(false);
        };

        checkAuth();

        return () => {
            cancelled = true;
        };
    }, [hydrate, router]);

    return { isAuthenticated, isChecking };
};

// ============================================
// UTILISATION DANS LES PAGES
// ============================================

/*
// app/connexion/page.tsx
'use client';

import { useAuthRedirect } from '@/hooks/useAuthRedirect';

export default function ConnexionPage() {
  const { isChecking } = useAuthRedirect();

  // Afficher loader pendant que le middleware redirige
  if (isChecking) {
    return <LoadingSpinner />;
  }

  return <FormulaireConnexion />;
}

// app/vendeur/layout.tsx
'use client';

import { SellerRouteGuard } from '@/components/guards/SellerRouteGuard';

export default function VendeurLayout({ children }) {
  return (
    <SellerRouteGuard>
      {children}
    </SellerRouteGuard>
  );
}
*/

// ============================================
// RÉSUMÉ : QUI FAIT QUOI ?
// ============================================

/*
┌──────────────────────────────────────────────────────────────┐
│ MIDDLEWARE (middleware.ts)                                    │
├──────────────────────────────────────────────────────────────┤
│ ✅ Vérifie token JWT (existence + validité)                  │
│ ✅ Vérifie rôle isSeller dans le JWT                         │
│ ✅ Redirige si pas autorisé AVANT le chargement              │
│ ✅ Empêche accès direct via URL                              │
└──────────────────────────────────────────────────────────────┘
                           ↓
┌──────────────────────────────────────────────────────────────┐
│ GUARDS CLIENT (SellerRouteGuard, useAuthRedirect)            │
├──────────────────────────────────────────────────────────────┤
│ ✅ Affiche loader élégant pendant hydration                  │
│ ✅ Évite flash de contenu non autorisé                       │
│ ✅ Messages d'erreur personnalisés                           │
│ ✅ Gère les cas edge (désync state/JWT)                      │
└──────────────────────────────────────────────────────────────┘

RÉSULTAT : Sécurité maximale + UX parfaite ! 🎯
*/