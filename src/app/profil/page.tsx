'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import apiClient from '@/lib/api/client';
import {
    User,
    LogOut,
    Package,
    Heart,
    Store,
    Settings,
    Lock,
    MapPin,
    Bell,
    MailCheck,
    Clock,
    Phone,
    ClipboardList,
    AlertCircle,
    CheckCircle2,
    Loader2,
    ShoppingBag,
    TrendingUp
} from 'lucide-react';

interface UserStats {
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    totalSpent: number;
    favoriteCount: number;
    addressCount: number;
}

interface SellerStats {
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    totalRevenue: number;
}

export default function ProfilePage() {
    const router = useRouter();
    const { user, isAuthenticated, logout } = useAuthStore();

    const [loading, setLoading] = useState(true);
    const [userStats, setUserStats] = useState<UserStats | null>(null);
    const [sellerStats, setSellerStats] = useState<SellerStats | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [resendingEmail, setResendingEmail] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    // Redirection si non authentifié
    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/connexion');
        }
    }, [isAuthenticated, router]);

    // Charger les statistiques
    useEffect(() => {
        if (!user) return;

        const fetchStats = async () => {
            setLoading(true);
            setError(null);

            try {
                // Statistiques client (pour tous)
                const userStatsRes = await apiClient.get('/users/my-stats');
                setUserStats(userStatsRes.data.data);

                // Statistiques vendeur (si applicable)
                if (user.isSeller) {
                    const [productsRes, ordersRes] = await Promise.all([
                        apiClient.get('/products/my-stats'),
                        apiClient.get('/orders/my-stats')
                    ]);

                    setSellerStats({
                        totalProducts: productsRes.data.data.totalProducts || 0,
                        activeProducts: productsRes.data.data.activeProducts || 0,
                        totalOrders: ordersRes.data.data.totalOrders || 0,
                        totalRevenue: ordersRes.data.data.totalRevenue || 0,
                    });
                }
            } catch (err: any) {
                console.error('Erreur lors du chargement des statistiques:', err);
                setError('Impossible de charger les statistiques');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [user]);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    const handleResendVerificationEmail = async () => {
        setResendingEmail(true);
        try {
            await apiClient.post('/auth/resend-verification');
            setEmailSent(true);
            setTimeout(() => setEmailSent(false), 5000);
        } catch (err: any) {
            alert(err.response?.data?.message || 'Erreur lors de l\'envoi de l\'email');
        } finally {
            setResendingEmail(false);
        }
    };

    // Afficher un loader pendant le chargement initial
    if (!user) {
        return (
            <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
                <p className="text-lg text-gray-600">Chargement du profil...</p>
            </div>
        );
    }

    // Détermine le rôle pour l'affichage
    const roleMap: { [key: string]: { label: string, color: string } } = {
        customer: { label: 'Client', color: 'bg-blue-100 text-blue-800' },
        seller: { label: 'Vendeur', color: 'bg-green-100 text-green-800' },
        admin: { label: 'Administrateur', color: 'bg-red-100 text-red-800' },
        default: { label: 'Utilisateur', color: 'bg-gray-100 text-gray-700' },
    };
    const userRole = roleMap[user.role as keyof typeof roleMap] || roleMap.default;

    // Initiales pour l'avatar
    const userInitials = useMemo(() => {
        return `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
    }, [user.firstName, user.lastName]);

    // Formater le prix
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XAF',
            minimumFractionDigits: 0,
        }).format(price);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-gray-50 min-h-screen">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900">Mon Profil</h1>
                {!user.isVerified && (
                    <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-yellow-600" />
                        <span className="text-sm font-medium text-yellow-800">Email non vérifié</span>
                    </div>
                )}
            </div>

            {/* Message de succès envoi email */}
            {emailSent && (
                <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <p className="text-sm text-green-800">Email de vérification envoyé avec succès !</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                {/* 1. Sidebar (Informations Personnelles) */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 sticky top-20">

                        {/* Avatar et Infos de base */}
                        <div className="text-center mb-8">
                            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full mx-auto flex items-center justify-center mb-4 text-white text-3xl font-bold border-4 border-white ring-4 ring-blue-200 shadow-lg">
                                <span>{userInitials}</span>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                {user.firstName} {user.lastName}
                            </h2>
                            <p className="text-gray-500 text-sm mt-1">{user.email}</p>
                            <span className={`inline-block mt-3 px-4 py-1.5 ${userRole.color} rounded-full text-xs font-semibold`}>
                                {userRole.label}
                            </span>
                        </div>

                        <div className="space-y-4 mb-8 border-t border-b border-gray-100 py-6">
                            {/* Détails du compte */}
                            <ProfileDetail
                                icon={user.isVerified ? <CheckCircle2 size={18} className="text-green-500"/> : <AlertCircle size={18} className="text-red-500"/>}
                                label="Email"
                                value={user.isVerified ? 'Vérifié' : 'Non vérifié'}
                                color={user.isVerified ? 'text-green-600' : 'text-red-600'}
                            />

                            {user.phone && (
                                <ProfileDetail
                                    icon={<Phone size={18} className="text-blue-500"/>}
                                    label="Téléphone"
                                    value={user.phone}
                                />
                            )}

                            <ProfileDetail
                                icon={<Clock size={18} className="text-blue-500"/>}
                                label="Membre depuis"
                                value={new Date(user.createdAt || '').toLocaleDateString('fr-FR', {
                                    year: 'numeric',
                                    month: 'long'
                                })}
                            />

                            <ProfileDetail
                                icon={<ClipboardList size={18} className="text-blue-500"/>}
                                label="Statut"
                                value={user.isActive ? 'Actif' : 'Inactif'}
                                color={user.isActive ? 'text-green-600' : 'text-red-600'}
                            />
                        </div>

                        {/* Bouton renvoyer email si non vérifié */}
                        {!user.isVerified && (
                            <button
                                onClick={handleResendVerificationEmail}
                                disabled={resendingEmail}
                                className="w-full mb-3 bg-yellow-500 text-white font-semibold py-3 rounded-xl hover:bg-yellow-600 transition-colors duration-200 flex items-center justify-center gap-2 shadow-md disabled:bg-yellow-300 disabled:cursor-not-allowed"
                            >
                                {resendingEmail ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Envoi en cours...
                                    </>
                                ) : (
                                    <>
                                        <MailCheck size={20} />
                                        Renvoyer l'email
                                    </>
                                )}
                            </button>
                        )}

                        {/* Bouton de Déconnexion */}
                        <button
                            onClick={handleLogout}
                            className="w-full bg-red-600 text-white font-semibold py-3 rounded-xl hover:bg-red-700 transition-colors duration-200 flex items-center justify-center gap-2 shadow-md"
                        >
                            <LogOut size={20} /> Déconnexion
                        </button>
                    </div>
                </div>

                {/* 2. Main Content */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Statistiques Client */}
                    {loading ? (
                        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
                            <div className="animate-pulse space-y-4">
                                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                                <div className="grid grid-cols-2 gap-4">
                                    {[1, 2, 3, 4].map((i) => (
                                        <div key={i} className="h-20 bg-gray-200 rounded"></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    ) : userStats ? (
                        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                            <h3 className="font-bold text-xl text-gray-900 mb-6 flex items-center gap-2">
                                <ShoppingBag size={20} className="text-blue-600" />
                                Mes statistiques
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <StatCard
                                    label="Commandes"
                                    value={userStats.totalOrders}
                                    color="blue"
                                />
                                <StatCard
                                    label="En cours"
                                    value={userStats.pendingOrders}
                                    color="orange"
                                />
                                <StatCard
                                    label="Favoris"
                                    value={userStats.favoriteCount}
                                    color="red"
                                />
                                <StatCard
                                    label="Adresses"
                                    value={userStats.addressCount}
                                    color="purple"
                                />
                            </div>
                            {userStats.totalSpent > 0 && (
                                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                                    <p className="text-sm text-gray-600">Total dépensé</p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {formatPrice(userStats.totalSpent)}
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : null}

                    {/* Statistiques Vendeur */}
                    {user.isSeller && sellerStats && (
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-lg p-6 border border-green-200">
                            <h3 className="font-bold text-xl text-gray-900 mb-6 flex items-center gap-2">
                                <TrendingUp size={20} className="text-green-600" />
                                Performance vendeur
                            </h3>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <StatCard
                                    label="Produits"
                                    value={sellerStats.totalProducts}
                                    color="green"
                                />
                                <StatCard
                                    label="Actifs"
                                    value={sellerStats.activeProducts}
                                    color="emerald"
                                />
                                <StatCard
                                    label="Ventes"
                                    value={sellerStats.totalOrders}
                                    color="green"
                                />
                                <StatCard
                                    label="Revenus"
                                    value={formatPrice(sellerStats.totalRevenue)}
                                    color="emerald"
                                />
                            </div>
                        </div>
                    )}

                    {/* Cartes d'accès rapide */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <ActionCard
                            href="/profil/commandes"
                            icon={<Package size={24} className="text-blue-600" />}
                            title="Mes commandes"
                            description="Suivi et historique de vos achats"
                            badge={userStats?.pendingOrders}
                        />

                        <ActionCard
                            href="/profil/favoris"
                            icon={<Heart size={24} className="text-red-600" />}
                            title="Mes favoris"
                            description="Produits sauvegardés"
                            badge={userStats?.favoriteCount}
                        />

                        {user.isSeller && (
                            <>
                                <ActionCard
                                    href="/vendeur/tableau-de-bord"
                                    icon={<Store size={24} className="text-green-600" />}
                                    title="Dashboard Vendeur"
                                    description="Gérer votre boutique"
                                    isHighlighted={true}
                                />

                                <ActionCard
                                    href="/vendeur/produits"
                                    icon={<ClipboardList size={24} className="text-green-600" />}
                                    title="Mes produits"
                                    description="Gérer vos articles"
                                    badge={sellerStats?.activeProducts}
                                />
                            </>
                        )}
                    </div>

                    {/* Paramètres du compte */}
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                        <h3 className="font-bold text-xl text-gray-900 mb-6 flex items-center gap-2">
                            <Settings size={20} className="text-blue-600" />
                            Paramètres du compte
                        </h3>
                        <div className="space-y-2">
                            <SettingLink
                                icon={<User size={20} />}
                                title="Modifier mes informations"
                                href="/profil/modifier"
                            />
                            <SettingLink
                                icon={<Lock size={20} />}
                                title="Changer mon mot de passe"
                                href="/profil/securite"
                            />
                            <SettingLink
                                icon={<MapPin size={20} />}
                                title="Gérer mes adresses"
                                href="/profil/adresses"
                            />
                            <SettingLink
                                icon={<Bell size={20} />}
                                title="Notifications"
                                href="/profil/notifications"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- Composants Helpers ---

const StatCard = ({ label, value, color }: { label: string; value: string | number; color: string }) => {
    const colorClasses: any = {
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-green-50 text-green-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        orange: 'bg-orange-50 text-orange-600',
        red: 'bg-red-50 text-red-600',
        purple: 'bg-purple-50 text-purple-600',
    };

    return (
        <div className={`${colorClasses[color]} rounded-lg p-4 text-center`}>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs mt-1 opacity-80">{label}</p>
        </div>
    );
};

const ActionCard = ({
                        href,
                        icon,
                        title,
                        description,
                        isHighlighted = false,
                        badge
                    }: {
    href: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    isHighlighted?: boolean;
    badge?: number;
}) => (
    <Link
        href={href}
        className={`relative bg-white rounded-xl shadow-md p-6 border transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl ${
            isHighlighted ? 'border-green-300 ring-2 ring-green-100' : 'border-gray-100'
        }`}
    >
        {badge !== undefined && badge > 0 && (
            <span className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {badge}
            </span>
        )}
        <div className="flex items-center gap-4 mb-3">
            <div className={`p-3 rounded-lg ${isHighlighted ? 'bg-green-50' : 'bg-gray-50'}`}>
                {icon}
            </div>
            <h3 className="font-bold text-xl text-gray-900">{title}</h3>
        </div>
        <p className="text-gray-500 text-sm">{description}</p>
    </Link>
);

const SettingLink = ({ icon, title, href }: { icon: React.ReactNode; title: string; href: string }) => (
    <Link
        href={href}
        className="w-full flex items-center gap-4 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
    >
        {icon}
        <span className="font-medium">{title}</span>
    </Link>
);

const ProfileDetail = ({ icon, label, value, color = 'text-gray-800' }: {
    icon: React.ReactNode;
    label: string;
    value: string;
    color?: string
}) => (
    <div className="flex items-center gap-3">
        {icon}
        <div className="flex-1">
            <span className="text-xs text-gray-500 block">{label}</span>
            <p className={`font-semibold text-sm ${color}`}>{value}</p>
        </div>
    </div>
);