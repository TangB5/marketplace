'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import SellerNav from '@/components/seller/SellerNav';
import {
    Package,
    ShoppingBag,
    Clock,
    DollarSign,
    Plus,
    Settings,
    ArrowRight,
    TrendingUp,
    Store,
    Lightbulb,
    CheckCircle,
    Truck,
    AlertTriangle,
    Box,
    BarChart3
} from 'lucide-react';
import {formatPrice} from "@/utils/format";

interface Stats {
    totalProducts: number;
    activeProducts?: number;
    draftProducts?: number;
    lowStock?: number;
    outOfStock?: number;
    totalOrders: number;
    pendingOrders: number;
    confirmedOrders?: number;
    processingOrders?: number;
    shippedOrders?: number;
    deliveredOrders?: number;
    totalRevenue: number;
    deliveryRate?: number;
}

export default function SellerDashboard() {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [stats, setStats] = useState<Stats>({
        totalProducts: 0,
        activeProducts: 0,
        draftProducts: 0,
        lowStock: 0,
        outOfStock: 0,
        totalOrders: 0,
        pendingOrders: 0,
        confirmedOrders: 0,
        processingOrders: 0,
        shippedOrders: 0,
        deliveredOrders: 0,
        totalRevenue: 0,
        deliveryRate: 0,
    });
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        if (!isAuthenticated || !user?.isSeller) {
            router.push('/connexion');
            return;
        }

        const fetchStats = async () => {
            try {
                const productsRes = await apiClient.get('/products/my-stats');
                const ordersRes = await apiClient.get('/orders/my-stats');

                setStats({
                    // Stats produits
                    totalProducts: productsRes.data.data.totalProducts || 0,
                    activeProducts: productsRes.data.data.activeProducts || 0,
                    draftProducts: productsRes.data.data.draftProducts || 0,
                    lowStock: productsRes.data.data.lowStock || 0,
                    outOfStock: productsRes.data.data.outOfStock || 0,

                    // Stats commandes
                    totalOrders: ordersRes.data.data.totalOrders || 0,
                    pendingOrders: ordersRes.data.data.pendingOrders || 0,
                    confirmedOrders: ordersRes.data.data.confirmedOrders || 0,
                    processingOrders: ordersRes.data.data.processingOrders || 0,
                    shippedOrders: ordersRes.data.data.shippedOrders || 0,
                    deliveredOrders: ordersRes.data.data.deliveredOrders || 0,
                    totalRevenue: ordersRes.data.data.totalRevenue || 0,
                    deliveryRate: ordersRes.data.data.deliveryRate || 0,
                });
            } catch (error) {
                console.error('Erreur lors du chargement des statistiques:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [isAuthenticated, user, router]);


    // SKELETON LOADER
    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
                <div className="h-12 w-1/3 bg-gray-200 rounded-lg animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                        <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                <SellerNav />

                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                            Bonjour, {user?.firstName} <span className="text-2xl">👋</span>
                        </h1>
                        <div className="flex items-center gap-2 text-slate-500 mt-1">
                            <Store className="w-4 h-4" />
                            <span className="text-sm font-medium">Boutique : {user?.sellerProfile?.shopName}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold border border-green-200">
                            Compte Vendeur Actif
                        </span>
                    </div>
                </div>

                {/* Section: Vue d'ensemble */}
                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-indigo-600" />
                        Vue d&rsquo;ensemble
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Produits en ligne"
                            value={stats.totalProducts}
                            icon={Package}
                            color="blue"
                            href="/vendeur/produits"
                            linkText="Gérer l'inventaire"
                        />
                        <StatCard
                            title="Total Commandes"
                            value={stats.totalOrders}
                            icon={ShoppingBag}
                            color="indigo"
                            href="/vendeur/commandes"
                            linkText="Historique complet"
                        />
                        <StatCard
                            title="Chiffre d'affaires"
                            value={Number(stats?.totalRevenue ?? 0)}
                            icon={DollarSign}
                            color="emerald"
                            subtext="Commandes livrées"
                            isCurrency={true}
                        />
                        <StatCard
                            title="Taux de livraison"
                            value={Number(stats?.deliveryRate??0)}
                            icon={CheckCircle}
                            color="emerald"
                            subtext="Performance de livraison"
                            isPercentage={true}
                        />
                    </div>
                </div>

                {/* Section: Commandes */}
                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-indigo-600" />
                        État des commandes
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="En attente"
                            value={stats.pendingOrders}
                            icon={Clock}
                            color="orange"
                            isWarning={stats.pendingOrders > 0}
                            href="/vendeur/commandes?status=pending"
                            linkText="Traiter maintenant"
                        />

                        <StatCard
                            title="Confirmées"
                            value={Number(stats?.confirmedOrders ?? 0)}
                            icon={CheckCircle}
                            color="blue"
                            href="/vendeur/commandes?status=confirmed"
                            linkText="Voir détails"
                        />
                        <StatCard
                            title="En préparation"
                            value={Number(stats?.processingOrders ?? 0)}
                            icon={Box}
                            color="indigo"
                            href="/vendeur/commandes?status=processing"
                            linkText="Voir détails"
                        />
                        <StatCard
                            title="Expédiées"
                            value={Number(stats?.shippedOrders ?? 0)}
                            icon={Truck}
                            color="blue"
                            href="/vendeur/commandes?status=shipped"
                            linkText="Suivre"
                        />
                    </div>
                </div>

                {/* Section: Inventaire */}
                <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <Package className="w-5 h-5 text-indigo-600" />
                        Inventaire
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Produits actifs"
                            value={Number(stats?.activeProducts ?? 0)}
                            icon={CheckCircle}
                            color="emerald"
                            href="/vendeur/produits?status=active"
                            linkText="Voir la liste"
                        />
                        <StatCard
                            title="Brouillons"
                            value={Number(stats?.draftProducts ?? 0)}
                            icon={Package}
                            color="blue"
                            href="/vendeur/produits?status=draft"
                            linkText="Finaliser"
                        />
                        <StatCard
                            title="Stock faible"
                            value={Number(stats?.lowStock ?? 0)}
                            icon={AlertTriangle}
                            color="orange"
                            isWarning={Number(stats?.lowStock ?? 0) > 0}
                            href="/vendeur/produits?stock=low"
                            linkText="Réapprovisionner"
                        />
                        <StatCard
                            title="Rupture de stock"
                            value={Number(stats?.outOfStock ?? 0)}
                            icon={AlertTriangle}
                            color="orange"
                            isWarning={Number(stats?.outOfStock ?? 0) > 0}
                            href="/vendeur/produits?stock=out"
                            linkText="Action requise"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Quick Actions Column */}
                    <div className="lg:col-span-2 space-y-6">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-indigo-600" />
                            Actions Rapides
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <ActionCard
                                href="/vendeur/produits/nouveau"
                                icon={Plus}
                                title="Ajouter un produit"
                                description="Créez une nouvelle fiche produit pour votre boutique."
                                color="blue"
                            />
                            <ActionCard
                                href="/vendeur/commandes"
                                icon={ShoppingBag}
                                title="Gérer les commandes"
                                description="Voir les commandes récentes et mettre à jour les statuts."
                                color="indigo"
                            />
                            <ActionCard
                                href="/vendeur/produits"
                                icon={Package}
                                title="Gérer l'inventaire"
                                description="Mettez à jour vos stocks et vos prix."
                                color="blue"
                            />
                            <ActionCard
                                href="/profil"
                                icon={Settings}
                                title="Paramètres boutique"
                                description="Configurez vos informations de paiement et livraison."
                                color="slate"
                            />
                        </div>
                    </div>

                    {/* Tips / Info Column */}
                    <div className="space-y-6">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Lightbulb className="w-5 h-5 text-yellow-500" />
                            Conseil du jour
                        </h2>
                        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-blue-100 rounded-2xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-100 rounded-full blur-2xl opacity-50"></div>

                            <p className="text-slate-700 text-sm leading-relaxed relative z-10">
                                <span className="font-semibold text-indigo-900 block mb-2">Boostez vos ventes !</span>
                                Ajoutez des produits avec des images haute résolution et des descriptions détaillées. Les fiches complètes convertissent 40% mieux.
                            </p>
                        </div>

                        {/* Alertes */}
                        {(stats.pendingOrders > 0 || Number(stats?.lowStock ?? 0) > 0 || Number(stats?.outOfStock ?? 0) > 0) && (
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-orange-500" />
                                    Alertes
                                </h3>
                                {stats.pendingOrders > 0 && (
                                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                                        <p className="text-sm text-orange-900">
                                            <span className="font-semibold">{stats.pendingOrders}</span> commande(s) en attente de traitement
                                        </p>
                                    </div>
                                )}
                                {Number(stats?.lowStock ?? 0) > 0 && (
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                        <p className="text-sm text-yellow-900">
                                            <span className="font-semibold">{stats.lowStock}</span> produit(s) en stock faible
                                        </p>
                                    </div>
                                )}
                                {Number(stats?.outOfStock ?? 0)> 0 && (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                        <p className="text-sm text-red-900">
                                            <span className="font-semibold">{stats.outOfStock}</span> produit(s) en rupture de stock
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- Composants UI Réutilisables ---

interface StatCardProps {
    title: string;
    value: number;
    icon: any;
    color: 'blue' | 'indigo' | 'orange' | 'emerald';
    href?: string;
    linkText?: string;
    isWarning?: boolean;
    subtext?: string;
    isCurrency?: boolean;
    isPercentage?: boolean;
}

function StatCard({ title, value, icon: Icon, color, href, linkText, isWarning, subtext,isCurrency,isPercentage }: StatCardProps) {
    const colorStyles = {
        blue: 'bg-blue-50 text-blue-600',
        indigo: 'bg-indigo-50 text-indigo-600',
        orange: 'bg-orange-50 text-orange-600',
        emerald: 'bg-emerald-50 text-emerald-600',
    };

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300 flex flex-col justify-between h-full">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <p className="text-slate-500 text-sm font-medium">{title}</p>
                    <h3 className={`text-2xl font-bold mt-1 ${isWarning ? 'text-orange-600' : 'text-slate-900'}`}>
                        {isCurrency
                            ? formatPrice(value)
                            : isPercentage
                                ? `${value}%`
                                : value}
                    </h3>
                </div>
                <div className={`p-3 rounded-xl ${colorStyles[color]}`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>

            {href ? (
                <Link
                    href={href}
                    className="group flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700 mt-auto pt-4 border-t border-slate-50"
                >
                    {linkText}
                    <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                </Link>
            ) : subtext ? (
                <p className="text-xs text-slate-400 mt-auto pt-4 border-t border-slate-50">{subtext}</p>
            ) : null}
        </div>
    );
}

interface ActionCardProps {
    href: string;
    icon: any;
    title: string;
    description: string;
    color: 'blue' | 'indigo' | 'slate';
}

function ActionCard({ href, icon: Icon, title, description, color }: ActionCardProps) {
    const bgColors = {
        blue: 'group-hover:bg-blue-600 group-hover:text-white bg-blue-50 text-blue-600',
        indigo: 'group-hover:bg-indigo-600 group-hover:text-white bg-indigo-50 text-indigo-600',
        slate: 'group-hover:bg-slate-700 group-hover:text-white bg-slate-100 text-slate-600',
    };

    return (
        <Link href={href} className="group block h-full">
            <div className="bg-white border border-slate-100 rounded-xl p-5 hover:border-indigo-100 hover:shadow-md transition-all duration-200 h-full flex flex-col">
                <div className="flex items-center gap-4 mb-3">
                    <div className={`p-3 rounded-lg transition-colors duration-200 ${bgColors[color]}`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold text-slate-900">{title}</h3>
                </div>
                <p className="text-sm text-slate-500 leading-relaxed pl-1">{description}</p>
            </div>
        </Link>
    );
}