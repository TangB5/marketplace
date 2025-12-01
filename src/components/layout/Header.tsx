'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useState, useEffect, useRef } from 'react';
import {
    ShoppingCart,
    Menu,
    X,
    Search,
    User,
    LogOut,
    Heart,
    Package,
    Store,
    ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { validateSearchQuery } from '@/utils/validation';

export default function Header() {
    const router = useRouter();
    const pathname = usePathname();
    const { user, isAuthenticated, logout } = useAuthStore();
    const { getItemCount } = useCartStore();

    // États
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Référence pour détecter le clic en dehors du menu utilisateur
    const userMenuRef = useRef<HTMLDivElement>(null);

    // Effet pour le scroll (Header devient compact/glassmorphism)
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        queueMicrotask(() => {
            setIsMobileMenuOpen(false);
            setIsUserMenuOpen(false);
        });
    }, [pathname]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setIsUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();



        const validatedQuery = validateSearchQuery(searchQuery);

        if (!validatedQuery) {
            alert('Recherche invalide. Minimum 2 caractères, alphanumériques seulement.');
            return;
        }

        router.push(`/recherche?q=${encodeURIComponent(validatedQuery)}`);
        setSearchQuery('');
    };
    return (
        <>
            {/* Header Sticky avec effet Glassmorphism */}
            <header
                className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                    isScrolled
                        ? 'bg-white/80 backdrop-blur-md shadow-md py-2'
                        : 'bg-white border-b border-gray-100 py-4'
                }`}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center gap-4">

                        {/* 1. Logo */}
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="bg-blue-600 text-white p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
                                <Store size={20} />
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-blue-500">
                                MarketPlace
                            </span>
                        </Link>

                        {/* 2. Search Bar (Desktop) */}
                        <div className="hidden md:flex flex-1 max-w-md mx-8">
                            <form onSubmit={handleSearch} className="relative w-full">
                                <input
                                    type="text"
                                    placeholder="Rechercher un produit..."
                                    className="w-full bg-gray-100 border-none rounded-full py-2.5 pl-4 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600">
                                    <Search size={18} />
                                </button>
                            </form>
                        </div>

                        {/* 3. Navigation Actions */}
                        <div className="flex items-center space-x-2 sm:space-x-6">

                            {/* Liens Desktop Simples */}
                            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
                                <Link href="/categories" className="hover:text-blue-600 transition-colors">
                                    Catégories
                                </Link>
                                {isAuthenticated && user?.isSeller && (
                                    <Link href="/vendeur/tableau-de-bord" className="text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full transition-colors">
                                        Espace Vendeur
                                    </Link>
                                )}
                            </nav>

                            <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

                            {/* Panier */}
                            <Link href="/panier" className="relative p-2 hover:bg-gray-100 rounded-full transition-colors group">
                                <ShoppingCart size={22} className="text-gray-700 group-hover:text-blue-600" />
                                {getItemCount() > 0 && (
                                    <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white transform translate-x-1 -translate-y-1">
                                        {getItemCount()}
                                    </span>
                                )}
                            </Link>

                            {/* User Dropdown (Desktop) */}
                            {isAuthenticated ? (
                                <div className="relative hidden md:block" ref={userMenuRef}>
                                    <button
                                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                        className="flex items-center gap-2 hover:bg-gray-50 p-1 pr-2 rounded-full border border-transparent hover:border-gray-200 transition-all"
                                    >
                                        <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                                            {user?.firstName?.charAt(0).toUpperCase()}
                                        </div>
                                        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {/* Dropdown Menu avec Animation */}
                                    <AnimatePresence>
                                        {isUserMenuOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                transition={{ duration: 0.1 }}
                                                className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 overflow-hidden"
                                            >
                                                <div className="px-4 py-3 border-b border-gray-50">
                                                    <p className="text-sm font-semibold text-gray-900">{user?.firstName} {user?.lastName}</p>
                                                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                                                </div>

                                                <div className="py-1">
                                                    <Link href="/profil/commandes" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600">
                                                        <Package size={16} /> Mes commandes
                                                    </Link>
                                                    <Link href="/profil/favoris" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600">
                                                        <Heart size={16} /> Mes favoris
                                                    </Link>
                                                    <Link href="/profil" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600">
                                                        <User size={16} /> Mon profil
                                                    </Link>
                                                </div>

                                                <div className="border-t border-gray-50 pt-1">
                                                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                                                        <LogOut size={16} /> Déconnexion
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <div className="hidden md:flex items-center gap-3">
                                    <Link href="/connexion" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                                        Connexion
                                    </Link>
                                    <Link href="/inscription" className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-full hover:bg-blue-700 shadow-md hover:shadow-lg transition-all">
                                        S&rsquo;inscrire
                                    </Link>
                                </div>
                            )}

                            {/* Mobile Toggle */}
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* --- MOBILE MENU OVERLAY --- */}
                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden border-t border-gray-100 bg-white shadow-lg overflow-hidden"
                        >
                            <div className="p-4 space-y-4">
                                {/* Search Mobile */}
                                <form onSubmit={handleSearch} className="relative">
                                    <input
                                        type="text"
                                        placeholder="Rechercher..."
                                        className="w-full bg-gray-100 rounded-lg py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                </form>

                                {/* Links Mobile */}
                                <nav className="space-y-1">
                                    <Link href="/" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium">
                                        Accueil
                                    </Link>
                                    <Link href="/categories" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 font-medium">
                                        Toutes les catégories
                                    </Link>
                                    {isAuthenticated && user?.isSeller && (
                                        <Link href="/vendeur/tableau-de-bord" className="block px-4 py-3 rounded-lg text-blue-600 bg-blue-50 font-medium">
                                            Tableau de bord vendeur
                                        </Link>
                                    )}
                                </nav>

                                {/* Auth Mobile */}
                                <div className="border-t border-gray-100 pt-4">
                                    {isAuthenticated ? (
                                        <div className="space-y-1">
                                            <div className="px-4 py-2 text-sm text-gray-500">
                                                Connecté en tant que <span className="font-semibold text-gray-900">{user?.firstName}</span>
                                            </div>
                                            <Link href="/profil" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg">
                                                <User size={18} /> Mon profil
                                            </Link>
                                            <Link href="/profil/commandes" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg">
                                                <Package size={18} /> Mes commandes
                                            </Link>
                                            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg text-left">
                                                <LogOut size={18} /> Déconnexion
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-4">
                                            <Link href="/connexion" className="flex justify-center py-2.5 rounded-lg border border-gray-200 text-gray-700 font-medium hover:bg-gray-50">
                                                Connexion
                                            </Link>
                                            <Link href="/inscription" className="flex justify-center py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">
                                                S&rsquo;inscrire
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* Spacer pour compenser le header fixed */}
            <div className="h-[72px]" />
        </>
    );
}