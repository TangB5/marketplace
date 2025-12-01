import { NextRequest, NextResponse } from 'next/server';

// Routes protégées (nécessitent une authentification)
const protectedRoutes = [
    '/panier',
    '/paiement',
    '/profil',
    '/profil/commandes',
    '/profil/favoris',
    '/vendeur',
];

// Routes publiques (accessibles à tous)
const publicRoutes = [
    '/',
    '/categories',
    '/produits',
    '/connexion',
    '/inscription',
    '/vendeur/inscription',
    '/a-propos',
    '/contact',
    '/cgv',
];

export function middleware(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    // Récupère le token du cookie
    const token = request.cookies.get('token')?.value;

    // Vérifie si la route est protégée
    const isProtectedRoute = protectedRoutes.some((route) =>
        pathname.startsWith(route)
    );

    // Vérifie si la route est publique
    const isPublicRoute = publicRoutes.some((route) =>
        pathname === route || pathname.startsWith(route)
    );

    // Si c'est une route protégée et pas de token
    if (isProtectedRoute && !token) {
        // Redirige vers la connexion avec URL de retour
        const loginUrl = new URL('/connexion', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Si c'est une route de connexion/inscription et qu'on est déjà connecté
    if ((pathname === '/connexion' || pathname === '/inscription') && token) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    // Si c'est une route vendeur protégée
    if (pathname.startsWith('/vendeur') && !pathname.includes('inscription') && !token) {
        const loginUrl = new URL('/connexion', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};