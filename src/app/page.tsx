'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    Store,
    AlertCircle,
    ShoppingBag,
    Truck,
    Shield,
    Star,
    Zap,
    TrendingUp,
    Package,
    Users
} from 'lucide-react';
import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import { Product } from '@/types';
import {ProductCard, ProductSkeleton} from "@/components/common/ProductCard";

export default function Home() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuthStore();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiClient.get('/products?limit=8&status=active');
            setProducts(response.data.data.products || []);
        } catch (err) {
            console.error(err);
            setError("Impossible de charger les produits. Veuillez vérifier votre connexion.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Déterminer les boutons CTA en fonction du statut utilisateur
    const getHeroCTA = () => {
        if (!isAuthenticated) {
            return (
                <>
                    <Link
                        href="/catalogue"
                        className="inline-flex items-center justify-center bg-white text-blue-700 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-blue-50 hover:scale-105 transition-all duration-200"
                    >
                        <ShoppingBag className="w-5 h-5 mr-2" />
                        Explorer le catalogue
                    </Link>
                    <Link
                        href="/inscription"
                        className="inline-flex items-center justify-center border-2 border-white/30 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-full font-semibold hover:bg-white/20 transition-all duration-200"
                    >
                        Créer un compte
                    </Link>
                </>
            );
        }

        if (user?.isSeller) {
            return (
                <>
                    <Link
                        href="/vendeur/tableau-de-bord"
                        className="inline-flex items-center justify-center bg-white text-blue-700 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-blue-50 hover:scale-105 transition-all duration-200"
                    >
                        <Store className="w-5 h-5 mr-2" />
                        Mon tableau de bord
                    </Link>
                    <Link
                        href="/catalogue"
                        className="inline-flex items-center justify-center border-2 border-white/30 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-full font-semibold hover:bg-white/20 transition-all duration-200"
                    >
                        Voir le catalogue
                    </Link>
                </>
            );
        }

        return (
            <>
                <Link
                    href="/catalogue"
                    className="inline-flex items-center justify-center bg-white text-blue-700 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-blue-50 hover:scale-105 transition-all duration-200"
                >
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    Découvrir les produits
                </Link>
                <Link
                    href="/panier"
                    className="inline-flex items-center justify-center border-2 border-white/30 bg-white/10 backdrop-blur-sm text-white px-8 py-4 rounded-full font-semibold hover:bg-white/20 transition-all duration-200"
                >
                    Mon panier
                </Link>
            </>
        );
    };

    return (
        <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-20">

                {/* Hero Section - Amélioré */}
                <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 text-white rounded-3xl shadow-2xl isolate">
                    {/* Animated Background Blobs */}
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse"></div>
                        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
                    </div>

                    <div className="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-12">
                        <motion.div
                            className="max-w-2xl space-y-6 text-center md:text-left"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            {isAuthenticated && (
                                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-4 py-2 rounded-full text-sm font-medium">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                    Bienvenue, {user?.firstName || 'Utilisateur'} !
                                </div>
                            )}

                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                                {isAuthenticated && user?.isSeller
                                    ? "Gérez votre boutique en toute simplicité"
                                    : "Découvrez l'excellence du e-commerce"
                                }
                            </h1>

                            <p className="text-lg md:text-xl text-blue-100/90 font-light leading-relaxed">
                                {isAuthenticated && user?.isSeller
                                    ? "Accédez à vos statistiques, gérez vos produits et suivez vos commandes en temps réel."
                                    : "Des milliers de produits de qualité, livrés rapidement et en toute sécurité chez vous."
                                }
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 pt-2">
                                {getHeroCTA()}
                            </div>
                        </motion.div>

                        {/* Hero Illustration */}
                        <motion.div
                            className="hidden md:block relative"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                        >
                            <div className="relative w-80 h-80 lg:w-96 lg:h-96">
                                <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full blur-3xl opacity-30 animate-pulse"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <ShoppingBag className="w-48 h-48 text-white/20" />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Features Section */}
                <section>
                    <motion.div
                        className="text-center mb-12"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Pourquoi nous choisir ?
                        </h2>
                        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                            Une expérience d'achat unique, pensée pour votre confort
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { icon: Truck, title: "Livraison rapide", desc: "Recevez vos commandes en 24-48h", color: "blue" },
                            { icon: Shield, title: "Paiement sécurisé", desc: "Transactions protégées à 100%", color: "green" },
                            { icon: Star, title: "Qualité garantie", desc: "Produits certifiés et authentiques", color: "yellow" },
                            { icon: Zap, title: "Support 24/7", desc: "Une équipe à votre écoute", color: "purple" }
                        ].map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className={`w-14 h-14 rounded-xl bg-${feature.color}-50 flex items-center justify-center mb-4`}>
                                    <feature.icon className={`w-7 h-7 text-${feature.color}-600`} />
                                </div>
                                <h3 className="font-bold text-gray-900 text-lg mb-2">{feature.title}</h3>
                                <p className="text-gray-600 text-sm">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Products Section - Amélioré */}
                <section>
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Produits en vedette</h2>
                            <p className="text-gray-600">Découvrez notre sélection du moment</p>
                        </div>
                        <Link
                            href="/catalogue"
                            className="hidden sm:flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 group transition-colors"
                        >
                            Tout voir
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform"/>
                        </Link>
                    </div>

                    {error ? (
                        <motion.div
                            className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                        >
                            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                            <p className="text-red-700 font-medium mb-4">{error}</p>
                            <button
                                onClick={fetchProducts}
                                className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                            >
                                Réessayer
                            </button>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {loading
                                ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
                                : products.length > 0
                                    ? products.map((product, index) => (
                                        <motion.div
                                            key={product._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: index * 0.05 }}
                                        >
                                            <ProductCard product={product} />
                                        </motion.div>
                                    ))
                                    : (
                                        <div className="col-span-full py-16 text-center bg-white rounded-2xl shadow-sm border border-gray-100">
                                            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                            <p className="text-gray-500 text-lg font-medium">Aucun produit disponible pour le moment.</p>
                                        </div>
                                    )
                            }
                        </div>
                    )}

                    <div className="text-center mt-10 sm:hidden">
                        <Link
                            href="/catalogue"
                            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-full font-semibold hover:bg-blue-700 transition-colors"
                        >
                            Voir tous les produits
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                    </div>
                </section>

                {/* CTA Vendeur - N'afficher que si l'utilisateur n'est pas déjà vendeur */}
                {(!isAuthenticated || !user?.isSeller) && (
                    <section className="relative bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl overflow-hidden shadow-2xl">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute -top-20 -right-20 w-80 h-80 bg-green-400/30 rounded-full blur-3xl"></div>
                            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-emerald-400/30 rounded-full blur-3xl"></div>
                        </div>

                        <div className="relative z-10 p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12">
                            <motion.div
                                className="max-w-2xl text-center lg:text-left"
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                            >
                                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
                                    <Store className="w-4 h-4" />
                                    <span>Espace Vendeur</span>
                                </div>

                                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                                    Développez votre business avec nous
                                </h2>

                                <p className="text-green-50 text-lg mb-8 leading-relaxed">
                                    Rejoignez notre communauté de vendeurs. Profitez d'outils puissants,
                                    d'un support dédié et d'une visibilité instantanée auprès de milliers de clients.
                                </p>

                                <div className="flex flex-wrap gap-6 mb-8">
                                    {[
                                        { icon: TrendingUp, text: "Augmentez vos ventes" },
                                        { icon: Users, text: "Audience ciblée" },
                                        { icon: Shield, text: "Paiements sécurisés" }
                                    ].map((item) => (
                                        <div key={item.text} className="flex items-center gap-2 text-white/90">
                                            <item.icon className="w-5 h-5" />
                                            <span className="text-sm font-medium">{item.text}</span>
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    href="/vendeur/inscription"
                                    className="inline-flex items-center gap-2 bg-white text-green-700 px-8 py-4 rounded-full font-bold shadow-xl hover:bg-green-50 hover:scale-105 transition-all duration-200"
                                >
                                    <Store className="w-5 h-5" />
                                    Ouvrir ma boutique gratuitement
                                </Link>
                            </motion.div>

                            <motion.div
                                className="hidden lg:block"
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                            >
                                <div className="relative w-64 h-64">
                                    <Store className="w-full h-full text-white/20" />
                                </div>
                            </motion.div>
                        </div>
                    </section>
                )}
            </div>
        </main>
    );
}