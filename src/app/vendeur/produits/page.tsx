'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import { Product } from '@/types';
import SellerNav from '@/components/seller/SellerNav';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    EyeOff,
    AlertCircle,
    Package,
    ImageIcon,
    CheckCircle2
} from 'lucide-react';

export default function SellerProductsPage() {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (!isAuthenticated || !user?.isSeller) {
            router.push('/connexion');
            return;
        }

        const fetchProducts = async () => {
            try {
                const response = await apiClient.get(
                    `/products/seller/${user.id}?limit=100`
                );
                setProducts(response.data.data.products || []);
            } catch (error) {
                console.error('Erreur lors du chargement des produits:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [isAuthenticated, user, router]);

    const filteredProducts = products.filter((p) => {
        if (filter === 'active') return p.status === 'active';
        if (filter === 'draft') return p.status === 'draft';
        if (filter === 'stock') return p.stock === 0;
        return true;
    });

    const handlePublish = async (productId: string) => {
        try {
            await apiClient.patch(`/products/${productId}/publish`, {}, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            setProducts(
                products.map((p) =>
                    p._id === productId ? { ...p, status: 'active' } : p
                )
            );
        } catch (error) {
            console.error('Erreur lors de la publication:', error);
        }
    };

    const handleUnpublish = async (productId: string) => {
        try {
            await apiClient.patch(`/products/${productId}/unpublish`,
                {}, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });
            setProducts(
                products.map((p) =>
                    p._id === productId ? { ...p, status: 'inactive' } : p
                )
            );
        } catch (error) {
            console.error('Erreur lors de la dépublication:', error);
        }
    };

    const handleDelete = async (productId: string) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) {
            return;
        }

        try {
            await apiClient.delete(`/products/${productId}`);
            setProducts(products.filter((p) => p._id !== productId));
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
        }
    };

    // Helper pour formater le prix
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
    };

    // SKELETON LOADER
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                    <div className="h-10 w-48 bg-gray-200 rounded animate-pulse" />
                    <div className="bg-white rounded-xl border border-slate-100 p-6 space-y-4">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-lg animate-pulse" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-4 w-1/3 bg-gray-100 rounded animate-pulse" />
                                    <div className="h-3 w-1/4 bg-gray-100 rounded animate-pulse" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                <SellerNav />

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Inventaire</h1>
                        <p className="text-sm text-slate-500 mt-1">Gérez vos produits, stocks et prix.</p>
                    </div>
                    <Link
                        href="/vendeur/produits/nouveau"
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm font-medium text-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Ajouter un produit
                    </Link>
                </div>

                {/* Filters Bar */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-1.5 flex flex-wrap gap-1 sm:inline-flex">
                    {[
                        { value: 'all', label: 'Tous les produits' },
                        { value: 'active', label: 'En ligne' },
                        { value: 'draft', label: 'Brouillons' },
                        { value: 'stock', label: 'Rupture de stock' },
                    ].map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setFilter(f.value)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                                filter === f.value
                                    ? 'bg-slate-100 text-slate-900 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Main Content */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    {filteredProducts.length === 0 ? (
                        <div className="p-12 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                <Package className="w-8 h-8 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-900 mb-1">Aucun produit trouvé</h3>
                            <p className="text-slate-500 mb-6 max-w-sm">
                                {filter === 'all'
                                    ? "Vous n'avez pas encore ajouté de produits à votre boutique."
                                    : "Aucun produit ne correspond à ce filtre."}
                            </p>
                            {filter === 'all' && (
                                <Link
                                    href="/vendeur/produits/nouveau"
                                    className="text-indigo-600 hover:text-indigo-700 font-medium text-sm hover:underline"
                                >
                                    Créer votre premier produit &rarr;
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Produit</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">SKU</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Prix</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                {filteredProducts.map((product) => (
                                    <tr
                                        key={product._id}
                                        className="group hover:bg-slate-50/80 transition-colors duration-150"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                                                    {product.images[0]?.url ? (
                                                        <img
                                                            src={product.images[0].url}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                            <ImageIcon className="w-5 h-5" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="max-w-[200px]">
                                                    <p className="font-medium text-slate-900 truncate" title={product.name}>
                                                        {product.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500 truncate">
                                                        {product.category}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                                                {product.sku || '---'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                {product.discountPrice ? (
                                                    <>
                                                        <span className="font-semibold text-slate-900">{formatPrice(product.discountPrice)}</span>
                                                        <span className="text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
                                                    </>
                                                ) : (
                                                    <span className="font-medium text-slate-700">{formatPrice(product.price)}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                                <span className={`text-sm ${product.stock > 0 ? 'text-slate-600' : 'text-rose-600 font-medium'}`}>
                                                    {product.stock > 0 ? `${product.stock} en stock` : 'Rupture'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                                    product.status === 'active'
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                                }`}
                                            >
                                                {product.status === 'active' ? 'Publié' : 'Brouillon'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/vendeur/produits/${product._id}`}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    title="Éditer"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Link>

                                                {product.status === 'active' ? (
                                                    <button
                                                        onClick={() => handleUnpublish(product._id)}
                                                        className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                                        title="Dépublier"
                                                    >
                                                        <EyeOff className="w-4 h-4" />
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => product._id && handlePublish(product._id)}
                                                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                        title="Publier"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleDelete(product._id)}
                                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                    title="Supprimer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Info footer */}
                <div className="flex items-start gap-3 p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                    <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800">
                        <p className="font-medium">Gestion des stocks</p>
                        <p className="opacity-80 mt-1">
                            Les produits en rupture de stock sont automatiquement masqués du catalogue public.
                            Pensez à mettre à jour vos quantités régulièrement.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}