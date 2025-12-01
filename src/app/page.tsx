'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion'; // Animation d'entrée
import { ArrowRight, Store, AlertCircle } from 'lucide-react';
import apiClient from '@/lib/api/client';
import { Product } from '@/types';
import {ProductCard, ProductSkeleton} from "@/components/common/ProductCard";

export default function Home() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiClient.get('/products?limit=6');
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

    return (
        <main className="min-h-screen bg-gray-50">
            <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-16">

                <section className="relative overflow-hidden bg-gradient-to-r from-blue-700 to-indigo-800 text-white rounded-3xl shadow-2xl p-8 md:p-16 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 isolate">
                    {/* Background Pattern décoratif (SVG optionnel) */}
                    <div className="absolute top-0 right-0 -z-10 opacity-10">
                        <svg width="400" height="400" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <path fill="#FFFFFF" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,81.6,-46.6C91.4,-34.1,98.1,-19.2,95.8,-5.3C93.5,8.6,82.2,21.5,70.9,32.3C59.6,43.1,48.3,51.8,36.4,58.6C24.5,65.4,12.1,70.3,-0.6,71.3C-13.3,72.3,-26.9,69.4,-38.3,62.1C-49.7,54.8,-58.9,43.1,-66.1,30.3C-73.3,17.5,-78.5,3.6,-77.1,-9.8C-75.7,-23.2,-67.7,-36.1,-56.6,-45.8C-45.5,-55.5,-31.3,-62,-17.4,-67.3C-3.5,-72.6,10.1,-76.7,24.7,-78.3L44.7,-76.4Z" transform="translate(100 100)" />
                        </svg>
                    </div>

                    <div className="max-w-xl space-y-6">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                            Le meilleur du e-commerce, <span className="text-blue-200">livré chez vous.</span>
                        </h1>
                        <p className="text-lg md:text-xl text-blue-100/90 font-light">
                            Découvrez notre sélection exclusive de produits de qualité à des prix imbattables.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 pt-2">
                            <Link
                                href="/categories"
                                className="inline-flex items-center justify-center bg-white text-blue-700 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-blue-50 hover:scale-105 transition-all duration-200"
                            >
                                Explorer le catalogue
                            </Link>
                            <Link
                                href="/inscription"
                                className="inline-flex items-center justify-center border border-blue-300/30 bg-blue-800/20 backdrop-blur-sm text-white px-8 py-4 rounded-full font-semibold hover:bg-blue-700/40 transition-all duration-200"
                            >
                                Créer un compte
                            </Link>
                        </div>
                    </div>
                    {/* Image Hero (Optionnelle) */}
                    <div className="hidden md:block relative w-80 h-80 lg:w-96 lg:h-96">
                        {/* Placeholder pour une image hero, ex:  */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
                    </div>
                </section>

                {/* 2. Products Section */}
                <section>
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-bold text-gray-900">Produits en vedette</h2>
                        <Link href="/catalogue" className="text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1 group">
                            Tout voir <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform"/>
                        </Link>
                    </div>

                    {/* Gestion des états : Loading, Error, Empty, Success */}
                    {error ? (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center text-red-700 flex flex-col items-center gap-2">
                            <AlertCircle size={32} />
                            <p>{error}</p>
                            <button
                                onClick={fetchProducts}
                                className="text-sm underline font-semibold hover:text-red-800"
                            >
                                Réessayer
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {loading
                                ? Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)
                                : products.length > 0
                                    ? products.map((product, index) => (
                                        // Animation d'entrée progressive (stagger effect)
                                        <motion.div
                                            key={product._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.3, delay: index * 0.1 }}
                                        >
                                            <ProductCard product={product} />
                                        </motion.div>
                                    ))
                                    : (
                                        <div className="col-span-full py-12 text-center bg-white rounded-xl shadow-sm border border-gray-100">
                                            <p className="text-gray-500 text-lg">Aucun produit disponible pour le moment.</p>
                                        </div>
                                    )
                            }
                        </div>
                    )}
                </section>

                {/* 3. CTA Section */}
                <section className="relative bg-gray-900 rounded-2xl overflow-hidden p-8 md:p-12 text-center lg:text-left lg:flex items-center justify-between gap-12">
                    <div className="relative z-10 max-w-2xl">
                        <div className="inline-flex items-center gap-2 bg-green-900/50 border border-green-700 text-green-300 px-3 py-1 rounded-full text-sm font-medium mb-4">
                            <Store size={16} /> Espace Vendeur
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4">
                            Développez votre business avec nous
                        </h2>
                        <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                            Rejoignez plus de 10 000 vendeurs. Profitez de nos outils d&rsquo;analyse,
                            de notre support 24/7 et d&rsquo;une visibilité instantanée auprès de millions de clients.
                        </p>
                        <Link
                            href="/vendeur/inscription"
                            className="inline-block bg-green-600 text-white px-8 py-4 rounded-lg font-bold shadow-lg shadow-green-900/20 hover:bg-green-500 transition-all hover:-translate-y-1"
                        >
                            Ouvrir ma boutique gratuitement
                        </Link>
                    </div>
                    {/* Illustration abstraite ou icône géante */}
                    <div className="hidden lg:block text-gray-800 opacity-20 rotate-12">
                        <Store size={200} />
                    </div>
                </section>
            </div>
        </main>
    );
}