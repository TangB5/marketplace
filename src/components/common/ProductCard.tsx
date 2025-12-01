'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useAuthStore } from '@/store/authStore';
import { LoginModal } from './LoginModal';
import { Product } from '@/types';

// --- Composant Skeleton (Chargement élégant) ---
export const ProductSkeleton = () => (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm animate-pulse">
        <div className="h-64 bg-gray-200" />
        <div className="p-5 space-y-3">
            <div className="h-6 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="flex justify-between items-center pt-2">
                <div className="h-6 bg-gray-200 rounded w-1/3" />
                <div className="h-10 bg-gray-200 rounded w-10" />
            </div>
        </div>
    </div>
);

// --- Composant Carte Produit Complète ---
export const ProductCard = ({ product }: { product: Product }) => {
    // States
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [cartNotification, setCartNotification] = useState(false);
    const [isHoveringHeart, setIsHoveringHeart] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);

    // Stores
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const addItem = useCartStore((state) => state.addItem);
    const { isInWishlist, toggleWishlist } = useWishlistStore();

    // Calcul du prix affiché
    const currentPrice = product.discountPrice || product.price;
    const hasDiscount = !!product.discountPrice;
    const inWishlist = isInWishlist(product._id);

    // Handlers
    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated) {
            setShowLoginModal(true);
            return;
        }

        setIsAddingToCart(true);

        try {
            // Ajoute au panier
            addItem(product, 1);

            // Affiche la notification
            setCartNotification(true);
            setTimeout(() => setCartNotification(false), 2000);
        } finally {
            setIsAddingToCart(false);
        }
    };

    const handleToggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product._id);
    };

    return (
        <div className="group bg-white rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full relative">
            {/* Badges */}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                {hasDiscount && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm animate-pulse">
            -{product.discount}%
          </span>
                )}
            </div>

            {/* Bouton Favoris (Flottant) */}
            <button
                onClick={handleToggleWishlist}
                className={`absolute top-3 right-3 z-10 p-2 rounded-full transition-all duration-300 shadow-sm backdrop-blur
          ${
                    inWishlist
                        ? 'bg-red-100 text-red-500 hover:bg-red-200'
                        : 'bg-white/90 text-gray-500 hover:text-red-500 hover:bg-white'
                }
          `}
                aria-label={inWishlist ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                onMouseEnter={() => setIsHoveringHeart(true)}
                onMouseLeave={() => setIsHoveringHeart(false)}
            >
                <Heart
                    size={18}
                    className={`transition-transform duration-300 ${
                        inWishlist || isHoveringHeart ? 'scale-110 fill-current' : ''
                    }`}
                />
            </button>

            {/* Image Container avec Next/Image */}
            <Link
                href={`/produits/${product.slug}`}
                className="relative h-64 w-full bg-gray-50 overflow-hidden"
            >
                {product.images[0]?.url ? (
                    <Image
                        src={product.images[0].url}
                        alt={product.name}
                        fill
                        className="object-contain group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority={false}
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-300">
                        <span className="text-4xl">📦</span>
                    </div>
                )}

                {/* Stock Badge */}
                {product.stock === 0 && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">Rupture de stock</span>
                    </div>
                )}
            </Link>

            {/* Contenu */}
            <div className="p-5 flex flex-col flex-grow">
                {/* Rating */}
                <div className="mb-2 flex items-center gap-1">
                    <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                            <Star
                                key={i}
                                size={14}
                                className={`${
                                    i < Math.round(product.rating)
                                        ? 'text-yellow-400 fill-yellow-400'
                                        : 'text-gray-200'
                                }`}
                            />
                        ))}
                    </div>
                    <span className="text-sm font-medium text-gray-700">
            {product.rating}
          </span>
                    <span className="text-xs text-gray-400">
            ({product.totalReviews})
          </span>
                </div>

                {/* Titre */}
                <Link href={`/produits/${product.slug}`} className="block">
                    <h3 className="font-bold text-gray-900 text-lg mb-1 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2 hover:underline">
                        {product.name}
                    </h3>
                </Link>

                {/* Description */}
                <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">
                    {product.description}
                </p>

                {/* Catégorie */}
                <div className="mb-3">
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
            {product.category}
          </span>
                </div>

                {/* Footer de la carte: Prix + Action */}
                <div className="flex items-end justify-between mt-auto pt-4 border-t border-gray-50">
                    <div className="flex flex-col">
                        {hasDiscount && (
                            <span className="text-gray-400 text-sm line-through decoration-red-400">
                {formatPrice(product.price)}
              </span>
                        )}
                        <span className="text-xl font-bold text-gray-900">
              {formatPrice(currentPrice)}
            </span>
                        {product.soldCount > 0 && (
                            <span className="text-xs text-gray-500 mt-1">
                {product.soldCount} vendus
              </span>
                        )}
                    </div>

                    {/* Bouton Ajouter au Panier */}
                    <button
                        onClick={handleAddToCart}
                        disabled={isAddingToCart || product.stock === 0}
                        className={`relative p-2.5 rounded-lg transition-all shadow-sm hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed
              ${
                            cartNotification
                                ? 'bg-green-600 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                        aria-label="Ajouter au panier"
                    >
                        {cartNotification ? (
                            <span className="text-lg">✓</span>
                        ) : isAddingToCart ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <ShoppingCart size={20} />
                        )}
                    </button>
                </div>

                {/* Message feedback */}
                {cartNotification && (
                    <div className="mt-2 text-xs text-green-600 font-semibold animate-fade-in">
                        ✓ Ajouté au panier !
                    </div>
                )}

                {/* Stock Warning */}
                {product.stock > 0 && product.stock < 5 && (
                    <div className="mt-2 text-xs text-orange-600 font-semibold">
                         Seulement {product.stock} en stock
                    </div>
                )}

                {/* Modal de Login */}
                {showLoginModal && (
                    <LoginModal
                        isOpen={showLoginModal}
                        onClose={() => setShowLoginModal(false)}
                        redirectTo="/"
                    />
                )}
            </div>
        </div>
    );
};