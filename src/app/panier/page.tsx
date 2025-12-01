'use client';

import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import {
    Minus,
    Plus,
    Trash2,
    ShoppingBag,
    ArrowRight,
    Truck,
    ShieldCheck,
    RefreshCcw,
    CreditCard,
    ArrowLeft
} from 'lucide-react';
import {formatPrice} from "@/utils/format";

export default function CartPage() {
    const {
        items,
        removeItem,
        updateQuantity,
        clearCart,
        getSubtotal,
        getShippingCost,
        getTaxAmount,
        getTotal,
    } = useCartStore();

    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const subtotal = getSubtotal();
    const shippingCost = getShippingCost();
    const taxAmount = getTaxAmount();
    const total = getTotal();



    // --- Empty State (Panier vide) ---
    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 bg-slate-50/50">
                <div className="text-center max-w-md mx-auto space-y-6">
                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShoppingBag className="w-12 h-12 text-slate-300" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Votre panier est vide</h1>
                    <p className="text-slate-500 text-lg">
                        Il semble que vous n&rsquo,ayez pas encore trouvé votre bonheur.
                        Explorez nos collections pour commencer.
                    </p>
                    <Link
                        href="/categories"
                        className="inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg font-medium"
                    >
                        Découvrir nos produits
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center gap-2 mb-8 text-sm text-slate-500">
                    <Link href="/categories" className="hover:text-indigo-600 flex items-center gap-1">
                        <ArrowLeft className="w-4 h-4" />
                        Continuer vos achats
                    </Link>
                </div>

                <h1 className="text-3xl font-extrabold text-slate-900 mb-8 flex items-center gap-3">
                    Mon Panier <span className="text-lg font-medium text-slate-500 bg-slate-200 px-3 py-1 rounded-full">{items.length} article{items.length > 1 ? 's' : ''}</span>
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Colonne Gauche : Liste des articles */}
                    <div className="lg:col-span-8 space-y-4">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <ul className="divide-y divide-slate-100">
                                {items.map((item) => (
                                    <li
                                        key={item.productId}
                                        className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6 hover:bg-slate-50/50 transition-colors"
                                    >
                                        {/* Image Produit */}
                                        <div className="w-24 h-24 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0 relative group">
                                            {item.product?.images[0]?.url ? (
                                                <img
                                                    src={item.product.images[0].url}
                                                    alt={item.product.name}
                                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <ShoppingBag className="text-slate-300" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Détails Produit */}
                                        <div className="flex-grow space-y-1">
                                            <div className="flex justify-between items-start">
                                                <h3 className="font-bold text-slate-900 text-lg leading-tight">
                                                    {item.product?.name}
                                                </h3>
                                                {/* Total Item Mobile/Desktop */}
                                                <p className="font-bold text-slate-900 sm:hidden block">
                                                    {formatPrice((item.product?.discountPrice || item.product?.price || 0) * item.quantity)}
                                                </p>
                                            </div>

                                            <p className="text-slate-500 text-sm font-mono">
                                                SKU: {item.product?.sku}
                                            </p>
                                            <p className="text-indigo-600 text-sm font-medium">
                                                {formatPrice(item.product?.discountPrice || item.product?.price || 0)} / unité
                                            </p>
                                        </div>

                                        {/* Contrôles Quantité & Total */}
                                        <div className="flex flex-row sm:flex-col items-center sm:items-end gap-4 sm:gap-6 w-full sm:w-auto justify-between sm:justify-start mt-4 sm:mt-0">
                                            <div className="flex items-center border border-slate-200 rounded-lg bg-white shadow-sm">
                                                <button
                                                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                                    className="p-2 hover:bg-slate-100 text-slate-600 transition-colors rounded-l-lg"
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="w-10 text-center font-semibold text-slate-900 text-sm">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                                    className="p-2 hover:bg-slate-100 text-indigo-600 transition-colors rounded-r-lg"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="text-right hidden sm:block">
                                                <p className="font-bold text-lg text-slate-900">
                                                    {formatPrice((item.product?.discountPrice || item.product?.price || 0) * item.quantity)}
                                                </p>
                                            </div>

                                            {/* Bouton Supprimer Mobile (caché sur desktop si on préfère un layout différent) ou intégré ici */}
                                            <button
                                                onClick={() => removeItem(item.productId)}
                                                className="sm:absolute sm:top-6 sm:right-6 text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-full transition-all"
                                                title="Retirer du panier"
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {/* Footer Panier */}
                            <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-between items-center">
                                <button
                                    onClick={clearCart}
                                    className="text-sm text-slate-500 hover:text-rose-600 flex items-center gap-2 px-3 py-2 hover:bg-white rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Vider le panier
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Colonne Droite : Résumé & Checkout */}
                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
                            <h2 className="text-xl font-bold text-slate-900 mb-6">Récapitulatif</h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-slate-600">
                                    <span>Sous-total</span>
                                    <span className="font-medium text-slate-900">{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>Frais de port estimé</span>
                                    <span className="font-medium text-slate-900">
                                        {shippingCost === 0 ? (
                                            <span className="text-emerald-600 font-bold">Gratuit</span>
                                        ) : formatPrice(shippingCost)}
                                    </span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>TVA (20%)</span>
                                    <span className="font-medium text-slate-900">{formatPrice(taxAmount)}</span>
                                </div>

                                <div className="border-t border-dashed border-slate-200 pt-4 mt-4">
                                    <div className="flex justify-between items-end">
                                        <span className="text-lg font-bold text-slate-900">Total</span>
                                        <span className="text-2xl font-extrabold text-indigo-600">{formatPrice(total)}</span>
                                    </div>
                                    <p className="text-right text-xs text-slate-400 mt-1">TVA incluse</p>
                                </div>
                            </div>

                            {isAuthenticated ? (
                                <Link
                                    href="/paiement"
                                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group"
                                >
                                    Passer au paiement
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            ) : (
                                <Link
                                    href="/connexion"
                                    className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 hover:shadow-lg transition-all"
                                >
                                    Se connecter pour payer
                                </Link>
                            )}

                            {/* Trust Signals (Réassurance) */}
                            <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-emerald-50 rounded-full text-emerald-600 mt-0.5">
                                        <Truck className="w-4 h-4" />
                                    </div>
                                    <div className="text-xs text-slate-600">
                                        <span className="font-bold text-slate-800 block mb-0.5">Livraison gratuite</span>
                                        Pour toute commande supérieure à 50€.
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-blue-50 rounded-full text-blue-600 mt-0.5">
                                        <RefreshCcw className="w-4 h-4" />
                                    </div>
                                    <div className="text-xs text-slate-600">
                                        <span className="font-bold text-slate-800 block mb-0.5">Retours faciles</span>
                                        30 jours pour changer d$rsquo;avis.
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="p-2 bg-purple-50 rounded-full text-purple-600 mt-0.5">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <div className="text-xs text-slate-600">
                                        <span className="font-bold text-slate-800 block mb-0.5">Paiement 100% sécurisé</span>
                                        Vos données sont protégées.
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}