'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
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
    CheckCircle,
    XCircle,
    ClipboardList
} from 'lucide-react';

// --- Composant Principal : ProfilePage ---
export default function ProfilePage() {
    const router = useRouter();
    const { user, isAuthenticated, logout } = useAuthStore();

    // Redirection si non authentifié
    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/connexion');
        }
    }, [isAuthenticated, router]);

    // Afficher un loader ou rien tant que l'utilisateur n'est pas chargé après l'auth check
    if (!user) {
        return <div className="flex justify-center items-center h-screen text-lg">Chargement du profil...</div>;
    }

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    // Détermine le rôle pour l'affichage
    const roleMap: { [key: string]: { label: string, color: string } } = {
        customer: { label: 'Client', color: 'bg-blue-100 text-blue-800' },
        seller: { label: 'Vendeur', color: 'bg-green-100 text-green-800' },
        admin: { label: 'Administrateur', color: 'bg-red-100 text-red-800' },
        // Fallback
        default: { label: 'Utilisateur', color: 'bg-gray-100 text-gray-700' },
    };
    const userRole = roleMap[user.role as keyof typeof roleMap] || roleMap.default;

    // Initiales pour l'avatar
    const userInitials = useMemo(() => {
        return `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
    }, [user.firstName, user.lastName]);


    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-gray-50 min-h-screen">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-8">Mon Profil</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                {/* 1. Sidebar (Informations Personnelles) */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 sticky top-20">

                        {/* Avatar et Infos de base */}
                        <div className="text-center mb-8">
                            <div className="w-24 h-24 bg-blue-500 rounded-full mx-auto flex items-center justify-center mb-4 text-white text-3xl font-bold border-4 border-white ring-4 ring-blue-200">
                                <span>{userInitials}</span>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                {user.firstName} {user.lastName}
                            </h2>
                            <p className="text-gray-500 text-sm">{user.email}</p>
                            <span className={`inline-block mt-3 px-4 py-1.5 ${userRole.color} rounded-full text-xs font-semibold`}>
                                {userRole.label}
                            </span>
                        </div>

                        <div className="space-y-4 mb-8 border-t border-b border-gray-100 py-6">

                            {/* Détails du compte */}
                            <ProfileDetail icon={<MailCheck size={18} className="text-blue-500"/>} label="Email vérifié" value={user.isVerified ? 'Oui' : 'Non'} color={user.isVerified ? 'text-green-600' : 'text-red-600'} />

                            {user.phone && (
                                <ProfileDetail icon={<Phone size={18} className="text-blue-500"/>} label="Téléphone" value={user.phone} />
                            )}

                            <ProfileDetail icon={<Clock size={18} className="text-blue-500"/>} label="Inscrit depuis" value={new Date(user.createdAt || '').toLocaleDateString('fr-FR')} />

                            <ProfileDetail icon={<ClipboardList size={18} className="text-blue-500"/>} label="Statut du compte" value={user.isActive ? 'Actif' : 'Inactif'} color={user.isActive ? 'text-green-600' : 'text-red-600'} />
                        </div>

                        {/* Bouton de Déconnexion */}
                        <button
                            onClick={handleLogout}
                            className="w-full bg-red-600 text-white font-semibold py-3 rounded-xl hover:bg-red-700 transition-colors duration-200 flex items-center justify-center gap-2 shadow-md"
                        >
                            <LogOut size={20} /> Déconnexion
                        </button>
                    </div>
                </div>

                {/* 2. Main Content (Liens & Paramètres) */}
                <div className="lg:col-span-2">
                    <div className="space-y-10">

                        {/* Cartes d'accès rapide */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <ActionCard
                                href="/profil/commandes"
                                icon={<Package size={24} className="text-blue-600" />}
                                title="Mes commandes"
                                description="Suivi et historique de vos achats."
                            />

                            <ActionCard
                                href="/profil/favoris"
                                icon={<Heart size={24} className="text-red-600" />}
                                title="Mes favoris"
                                description="Produits sauvegardés pour plus tard."
                            />

                            {user.isSeller && (
                                <>
                                    <ActionCard
                                        href="/vendeur/tableau-de-bord"
                                        icon={<Store size={24} className="text-green-600" />}
                                        title="Dashboard Vendeur"
                                        description="Gérer votre boutique, vos ventes et statistiques."
                                        isHighlighted={true}
                                    />

                                    <ActionCard
                                        href="/vendeur/produits"
                                        icon={<ClipboardList size={24} className="text-green-600" />}
                                        title="Gestion des produits"
                                        description="Ajouter ou modifier vos articles en vente."
                                    />
                                </>
                            )}
                        </div>

                        {/* Paramètres du compte */}
                        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                            <h3 className="font-bold text-xl text-gray-900 mb-6 flex items-center gap-2">
                                <Settings size={20} className="text-blue-600" /> Paramètres du compte
                            </h3>
                            <div className="space-y-2">
                                <SettingLink icon={<User size={20} />} title="Modifier mes informations" href="/profil/modifier" />
                                <SettingLink icon={<Lock size={20} />} title="Changer mon mot de passe" href="/profil/securite" />
                                <SettingLink icon={<MapPin size={20} />} title="Gérer mes adresses de livraison" href="/profil/adresses" />
                                <SettingLink icon={<Bell size={20} />} title="Paramètres de notifications" href="/profil/notifications" />

                                {/* Si le compte n'est pas vérifié, ajouter un lien d'action */}
                                {!user.isVerified && (
                                    <SettingLink icon={<MailCheck size={20} />} title="Renvoyer l'email de vérification" href="/profil/verifier-email" isAction={true} />
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

// --- Composants Helpers pour la propreté ---

// Carte d'action principale
const ActionCard = ({ href, icon, title, description, isHighlighted = false }: { href: string; icon: React.ReactNode; title: string; description: string; isHighlighted?: boolean }) => (
    <Link
        href={href}
        className={`bg-white rounded-xl shadow-md p-6 border transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl ${isHighlighted ? 'border-green-300 ring-2 ring-green-100' : 'border-gray-100'}`}
    >
        <div className="flex items-center gap-4 mb-3">
            <div className={`p-3 rounded-lg ${isHighlighted ? 'bg-green-50' : 'bg-gray-50'}`}>
                {icon}
            </div>
            <h3 className="font-bold text-xl text-gray-900">{title}</h3>
        </div>
        <p className="text-gray-500 text-sm pl-0">{description}</p>
    </Link>
);

// Ligne de paramètre cliquable
const SettingLink = ({ icon, title, href, isAction = false }: { icon: React.ReactNode; title: string; href: string; isAction?: boolean }) => (
    <Link
        href={href}
        className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-colors ${isAction ? 'text-blue-600 hover:bg-blue-50' : 'text-gray-700 hover:bg-gray-100'}`}
    >
        {icon}
        <span className="font-medium">{title}</span>
    </Link>
);

// Ligne de détail dans la sidebar
const ProfileDetail = ({ icon, label, value, color = 'text-gray-800' }: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
    <div className="flex items-center gap-3">
        {icon}
        <div className="flex-1">
            <span className="text-xs text-gray-500 block">{label}</span>
            <p className={`font-semibold text-sm ${color}`}>{value}</p>
        </div>
    </div>
);