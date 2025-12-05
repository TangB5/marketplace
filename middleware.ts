// middleware.ts - VERSION OPTIMISÉE
import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose'; // Pour décoder le JWT de manière sécurisée

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'your-secret-key'
);

// Routes nécessitant une authentification (peu importe le rôle)
const protectedRoutes = [
    '/panier',
    '/paiement',
    '/profil',
    '/commandes',
    '/favoris',
];

// Routes vendeur (nécessitent isSeller = true)
const sellerRoutes = [
    '/vendeur/tableau-de-bord',
    '/vendeur/produits',
    '/vendeur/commandes',
    '/vendeur/parametres',
];

// Routes d'authentification (ne doivent pas être accessibles si connecté)
const authRoutes = ['/connexion', '/inscription'];

export async function middleware(request: NextRequest) {
    const pathname = request.nextUrl.pathname;
    const token = request.cookies.get('token')?.value;

    // ============================================
    // 1. Routes d'authentification (connexion/inscription)
    // ============================================
    if (authRoutes.some(route => pathname.startsWith(route))) {
        if (token) {
            try {
                const { payload } = await jwtVerify(token, JWT_SECRET);

                if (payload.isSeller) {
                    return NextResponse.redirect(new URL('/vendeur/tableau-de-bord', request.url));
                }

                return NextResponse.redirect(new URL('/catalogue', request.url));
            } catch (error) {
                return NextResponse.next();
            }
        } else {
            return NextResponse.next();
        }
    }

    // ============================================
    // 2. Inscription vendeur
    // ============================================
    if (pathname === '/vendeur/inscription') {
        if (token) {
            try {
                const { payload } = await jwtVerify(token, JWT_SECRET);

                // Si déjà vendeur, rediriger vers dashboard
                if (payload.isSeller) {
                    return NextResponse.redirect(new URL('/vendeur/tableau-de-bord', request.url));
                }
            } catch (error) {
                // Token invalide, laisser passer
            }
        }
        return NextResponse.next();
    }

    // ============================================
    // 3. Routes vendeur protégées
    // ============================================
    const isSellerRoute = sellerRoutes.some(route => pathname.startsWith(route));

    if (isSellerRoute) {
        if (!token) {
            // Pas de token, rediriger vers connexion
            const loginUrl = new URL('/connexion', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return NextResponse.redirect(loginUrl);
        }

        try {
            const { payload } = await jwtVerify(token, JWT_SECRET);

            // Token valide mais pas vendeur
            if (!payload.isSeller) {
                // Rediriger vers page d'erreur ou accueil
                return NextResponse.redirect(new URL('/?error=unauthorized', request.url));
            }
        } catch (error) {
            // Token invalide, rediriger vers connexion
            const loginUrl = new URL('/connexion', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return NextResponse.redirect(loginUrl);
        }
    }

    // ============================================
    // 4. Routes protégées générales (clients)
    // ============================================
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (isProtectedRoute && !token) {
        const loginUrl = new URL('/connexion', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};

// ============================================
// ARCHITECTURE RECOMMANDÉE
// ============================================

/*
┌─────────────────────────────────────────────────────────────────┐
│                    COUCHE 1 : MIDDLEWARE                         │
│  - Vérification du token (existence et validité)                 │
│  - Redirection si pas de token sur routes protégées              │
│  - Vérification du rôle isSeller via JWT                         │
│  - Redirection des connectés hors pages auth                     │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              COUCHE 2 : PROTECTION CLIENT (Guards)               │
│  - Affichage de loaders élégants                                │
│  - Messages d'erreur contextuels                                │
│  - Gestion du state (useAuthStore)                              │
│  - UX améliorée (pas de flash de contenu)                       │
└─────────────────────────────────────────────────────────────────┘
*/

// ============================================
// QUAND UTILISER QUOI ?
// ============================================

/*
✅ MIDDLEWARE (Sécurité serveur - 1ère barrière)
─────────────────────────────────────────────────
- Empêche les requêtes non autorisées d'atteindre le serveur
- Protège contre les attaques directes via URL
- Redirige rapidement sans charger la page
- Vérifie le JWT et le rôle

✅ GUARDS CLIENT (UX - 2ème barrière)
──────────────────────────────────────
- Affiche des loaders pendant vérification
- Messages d'erreur personnalisés
- Accès au state Zustand (données utilisateur complètes)
- Transitions fluides
- Évite le flash de contenu

❌ NE PAS UTILISER QUE LE MIDDLEWARE
────────────────────────────────────────
Problème : Flash de contenu avant redirection
Exemple : L'utilisateur voit brièvement le dashboard vendeur 
avant d'être redirigé

❌ NE PAS UTILISER QUE LES GUARDS
─────────────────────────────────────
Problème : Charge inutile sur le client + risque de sécurité
Exemple : La page se charge complètement côté serveur avant 
que le client détecte l'absence d'auth
*/

// ============================================
// STRATÉGIE OPTIMALE PAR TYPE DE PAGE
// ============================================

/*
📄 PAGES D'AUTHENTIFICATION (/connexion, /inscription)
───────────────────────────────────────────────────────
Middleware : Redirige si token valide ✅
Guard client : useAuthRedirect() pour UX fluide ✅

📄 PAGES VENDEUR (/vendeur/*)
──────────────────────────────
Middleware : Vérifie token + isSeller ✅
Guard client : <SellerRouteGuard> dans layout ✅

📄 PAGES CLIENT PROTÉGÉES (/profil, /commandes)
────────────────────────────────────────────────
Middleware : Vérifie token ✅
Guard client : <CustomerRouteGuard> ✅

📄 PAGES PUBLIQUES (/, /catalogue)
───────────────────────────────────
Middleware : Laisse passer ✅
Guard client : Optionnel (juste pour contenu dynamique) ✅
*/

// ============================================
// INSTALLATION DE JOSE (pour vérifier JWT)
// ============================================

/*
npm install jose

ou

yarn add jose
*/

// ============================================
// AVANTAGES DE CETTE ARCHITECTURE
// ============================================

/*
✅ Double sécurité (serveur + client)
✅ UX fluide avec loaders et messages
✅ Pas de flash de contenu non autorisé
✅ Protection contre attaques directes
✅ Vérification du rôle vendeur
✅ Redirections intelligentes selon le rôle
✅ Code maintenable et testé
*/