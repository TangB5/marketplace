'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import apiClient from '@/lib/api/client';
import { useCartStore } from '@/store/cartStore';
import { Product } from '@/types';

import {
    Star,
    ShoppingCart,
    CheckCircle2,
    Minus,
    Plus,
    ShieldCheck,
    Truck,
    Package,
    RotateCcw,
    XCircle,
    ChevronRight,
    Store
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {formatPrice} from "@/utils/format";

// --- SKELETON LOADER (Design System) ---
const ProductDetailSkeleton = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-4 w-48 bg-gray-200 rounded mb-8 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-4">
                <div className="bg-gray-200 rounded-2xl h-[500px] w-full animate-pulse" />
                <div className="grid grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="bg-gray-200 rounded-xl h-24 animate-pulse" />
                    ))}
                </div>
            </div>
            <div className="space-y-6">
                <div className="h-4 w-1/4 bg-gray-200 rounded animate-pulse" />
                <div className="h-10 w-3/4 bg-gray-200 rounded animate-pulse" />
                <div className="h-6 w-1/2 bg-gray-200 rounded animate-pulse" />
                <div className="h-24 w-full bg-gray-100 rounded-xl animate-pulse mt-8" />
                <div className="h-14 w-full bg-gray-200 rounded-xl animate-pulse mt-4" />
            </div>
        </div>
    </div>
);

export default function ProductDetailPage() {
    const params = useParams<{ slug: string }>();
    const slug = params?.slug;

    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [mainImageIndex, setMainImageIndex] = useState(0);
    const [addedToCart, setAddedToCart] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addItem = useCartStore((state) => state.addItem);

    useEffect(() => {
        if (!slug) return;

        const fetchProduct = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await apiClient.get(`/products/slug/${slug}`);
                setProduct(response.data.data.product);
                setMainImageIndex(0);
            } catch (err) {
                console.error('Erreur:', err);
                setError('Impossible de charger le produit.');
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [slug]);

    const handleAddToCart = () => {
        if (product) {
            addItem(product, quantity);
            setAddedToCart(true);
            setTimeout(() => setAddedToCart(false), 3000);
        }
    };

    if (loading) return <ProductDetailSkeleton />;

    if (!product || error) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <XCircle className="w-8 h-8 text-red-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">Produit introuvable</h1>
                <p className="text-gray-500 mt-2 mb-6">Ce produit n&rsquo;existe plus ou a été retiré de la vente.</p>
                <Link href="/categories" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">
                    Retourner à la boutique
                </Link>
            </div>
        );
    }

    // Logique de prix et stock
    const hasDiscount = product.discountPrice != null;
    const finalPrice = hasDiscount ? product.discountPrice! : product.price;
    const discountPercentage = hasDiscount && product.price > 0
        ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
        : 0;
    const maxStock = product.stock || 0;
    const isOutOfStock = maxStock === 0;

    return (
        <div className="min-h-screen bg-white">
            {/* Fil d'ariane (Breadcrumb) */}
            <div className="border-b border-gray-100 bg-gray-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center text-sm text-gray-500 overflow-x-auto whitespace-nowrap">
                        <Link href="/" className="hover:text-blue-600 transition-colors">Accueil</Link>
                        <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
                        <Link href="/categories" className="hover:text-blue-600 transition-colors">Boutique</Link>
                        <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
                        <span className="font-medium text-gray-900 truncate">{product.name}</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    {/* COLONNE GAUCHE : Images (7 cols) */}
                    <div className="lg:col-span-7 space-y-4">
                        <div className="bg-gray-100 rounded-2xl overflow-hidden relative aspect-square lg:aspect-[4/3] group">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={mainImageIndex}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    src={product.images[mainImageIndex]?.url || '/placeholder.png'}
                                    alt={product.name}
                                    className="w-full h-full object-contain p-4 mix-blend-multiply"
                                />
                            </AnimatePresence>

                            {hasDiscount && (
                                <span className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                                    -{discountPercentage}%
                                </span>
                            )}
                        </div>

                        {product.images.length > 1 && (
                            <div className="grid grid-cols-5 gap-3">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setMainImageIndex(idx)}
                                        className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                                            idx === mainImageIndex
                                                ? 'border-blue-600 ring-2 ring-blue-100'
                                                : 'border-transparent hover:border-gray-300 bg-gray-50'
                                        }`}
                                    >
                                        <img
                                            src={img.url} alt=""
                                            className="w-full h-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Description Desktop (sous les images pour équilibrer) */}
                        <div className="hidden lg:block mt-12 pt-10 border-t border-gray-100">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">À propos de ce produit</h3>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-line text-lg">
                                {product.description}
                            </p>

                            {product.specifications && product.specifications.length > 0 && (
                                <div className="mt-8">
                                    <h4 className="font-bold text-gray-900 mb-4">Caractéristiques techniques</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                                        {product.specifications.map((spec, i) => (
                                            <div key={i} className="flex justify-between py-2 border-b border-gray-100">
                                                <span className="text-gray-500">{spec.key}</span>
                                                <span className="font-medium text-gray-900">{spec.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* COLONNE DROITE : Infos & Achat (5 cols) - Sticky */}
                    <div className="lg:col-span-5">
                        <div className="sticky top-6 space-y-8">
                            {/* Header Produit */}
                            <div className="space-y-4">
                                <Link
                                    href={`/vendeur/${product.sellerId?.sellerProfile?.shopSlug}`}
                                    className="inline-flex items-center gap-2 text-sm text-blue-600 font-medium hover:underline bg-blue-50 px-3 py-1 rounded-full w-fit"
                                >
                                    <Store className="w-3 h-3" />
                                    {product.sellerId?.sellerProfile?.shopName || 'Boutique Certifiée'}
                                </Link>

                                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
                                    {product.name}
                                </h1>

                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1">
                                        <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                                        <span className="font-bold text-gray-900">{product.rating?.toFixed(1) || 'N/A'}</span>
                                    </div>
                                    <span className="text-gray-300">|</span>
                                    <span className="text-gray-500 text-sm">{product.totalReviews || 0} avis vérifiés</span>
                                    <span className="text-gray-300">|</span>
                                    <span className="text-gray-500 text-sm">{product.soldCount || 0} vendus</span>
                                </div>
                            </div>

                            {/* Prix Card */}
                            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
                                <div className="flex items-baseline gap-3 mb-2">
                                    <span className="text-4xl font-extrabold text-gray-900">{formatPrice(finalPrice)}</span>
                                    {hasDiscount && (
                                        <span className="text-xl text-gray-400 line-through decoration-red-500 decoration-2">
                                            {formatPrice(product.price)}
                                        </span>
                                    )}
                                </div>

                                <div className={`flex items-center gap-2 text-sm font-medium mb-6 ${isOutOfStock ? 'text-red-600' : 'text-green-600'}`}>
                                    {isOutOfStock ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                    {isOutOfStock ? 'Rupture de stock temporaire' : `En stock (${maxStock} disponibles)`}
                                </div>

                                {/* Contrôles */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <span className="text-gray-700 font-medium">Quantité</span>
                                        <div className="flex items-center bg-white border border-gray-300 rounded-lg">
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                disabled={quantity <= 1 || isOutOfStock}
                                                className="p-3 text-gray-600 hover:bg-gray-100 disabled:opacity-50 rounded-l-lg transition"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="w-12 text-center font-bold text-gray-900">{quantity}</span>
                                            <button
                                                onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                                                disabled={quantity >= maxStock || isOutOfStock}
                                                className="p-3 text-gray-600 hover:bg-gray-100 disabled:opacity-50 rounded-r-lg transition"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handleAddToCart}
                                        disabled={isOutOfStock}
                                        className={`w-full py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg transition-all ${
                                            isOutOfStock
                                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 hover:shadow-blue-300'
                                        }`}
                                    >
                                        <ShoppingCart className="w-5 h-5" />
                                        {isOutOfStock ? 'Indisponible' : 'Ajouter au panier'}
                                    </motion.button>
                                </div>
                            </div>

                            {/* Alert Succès */}
                            <AnimatePresence>
                                {addedToCart && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl flex items-center gap-3"
                                    >
                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                        <div>
                                            <p className="font-bold text-sm">C&rsquo;est dans le panier !</p>
                                            <Link href="/panier" className="text-xs underline hover:text-green-900">
                                                Voir mon panier &rarr;
                                            </Link>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Réassurance */}
                            <div className="grid grid-cols-1 gap-4 pt-4">
                                <div className="flex items-start gap-3 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                                    <Truck className="w-6 h-6 text-blue-600 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-sm">Livraison Rapide</h4>
                                        <p className="text-xs text-gray-500 mt-1">Expédition sous 24-48h pour toute commande confirmée.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                                    <RotateCcw className="w-6 h-6 text-blue-600 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-sm">Retours Gratuits</h4>
                                        <p className="text-xs text-gray-500 mt-1">30 jours pour changer d&rsquo;avis. Satisfait ou remboursé.</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition">
                                    <ShieldCheck className="w-6 h-6 text-blue-600 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-sm">Garantie Qualité</h4>
                                        <p className="text-xs text-gray-500 mt-1">Produits authentiques et vérifiés par nos soins.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Description Mobile (visible uniquement sur petit écran) */}
                            <div className="lg:hidden pt-8 border-t border-gray-100">
                                <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}