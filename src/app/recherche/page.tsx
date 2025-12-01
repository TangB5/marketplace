'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import apiClient from '@/lib/api/client';
import { ProductCard, ProductSkeleton } from '@/components/common/ProductCard';
import { validateSearchQuery } from '@/utils/validation';
import { Product } from '@/types';
import { Search, AlertCircle } from 'lucide-react';

const CATEGORIES = [
    'électronique',
    'vêtements',
    'chaussures',
    'accessoires',
    'maison',
    'beauté',
    'sports',
    'livres',
    'jouets',
];

export default function SearchPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState(query);

    // Validation de la recherche
    const validatedQuery = validateSearchQuery(query);

    useEffect(() => {
        if (!validatedQuery) {
            setError('Requête de recherche invalide');
            setLoading(false);
            return;
        }

        const fetchResults = async () => {
            setLoading(true);
            setError('');

            try {
                const params = new URLSearchParams({
                    q: validatedQuery,
                    page: page.toString(),
                    limit: '12',
                    ...(selectedCategory && { category: selectedCategory }),
                });

                const response = await apiClient.get(`/products/search?${params}`);

                if (response.data.status === 'success') {
                    setProducts(response.data.data.products || []);
                    setTotalPages(response.data.data.pagination.pages);
                }
            } catch (err: any) {
                setError(
                    err.response?.data?.message || 'Erreur lors de la recherche'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [validatedQuery, page, selectedCategory]);

    const handleCategoryChange = (category: string) => {
        setSelectedCategory(selectedCategory === category ? '' : category);
        setPage(1);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Titre */}
            <div className="mb-8">
                <div className="flex items-center gap-2 mb-2">
                    <Search size={24} className="text-blue-600" />
                    <h1 className="text-3xl font-bold">Résultats de recherche</h1>
                </div>

                {validatedQuery && (
                    <p className="text-gray-600">
                        Résultats pour : <span className="font-semibold">"{validatedQuery}"</span>
                    </p>
                )}
            </div>

            {!validatedQuery ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 flex items-center gap-4">
                    <AlertCircle size={24} className="text-yellow-600 flex-shrink-0" />
                    <div>
                        <h2 className="font-semibold text-yellow-900 mb-1">Recherche invalide</h2>
                        <p className="text-yellow-800 text-sm">
                            Veuillez entrer un terme de recherche valide (minimum 2 caractères, alphanumériques seulement).
                        </p>
                    </div>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-center gap-4">
                    <AlertCircle size={24} className="text-red-600 flex-shrink-0" />
                    <div>
                        <h2 className="font-semibold text-red-900 mb-1">Erreur</h2>
                        <p className="text-red-800 text-sm">{error}</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Sidebar - Filtres */}
                    <div className="md:col-span-1">
                        <div className="bg-white rounded-lg shadow p-6 sticky top-24">
                            <h2 className="text-xl font-bold mb-4">Filtres</h2>

                            <div className="space-y-2">
                                <h3 className="font-semibold text-sm text-gray-700 mb-3">Catégories</h3>
                                {CATEGORIES.map((category) => (
                                    <button
                                        key={category}
                                        onClick={() => handleCategoryChange(category)}
                                        className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                                            selectedCategory === category
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        {category.charAt(0).toUpperCase() + category.slice(1)}
                                    </button>
                                ))}

                                {selectedCategory && (
                                    <button
                                        onClick={() => {
                                            setSelectedCategory('');
                                            setPage(1);
                                        }}
                                        className="w-full text-left px-3 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 transition text-sm mt-2"
                                    >
                                        Réinitialiser
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="md:col-span-3">
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3, 4, 5, 6].map((i) => (
                                    <ProductSkeleton key={i} />
                                ))}
                            </div>
                        ) : products.length === 0 ? (
                            <div className="bg-gray-50 rounded-lg p-12 text-center">
                                <Search size={48} className="mx-auto text-gray-300 mb-4" />
                                <h2 className="text-2xl font-bold text-gray-700 mb-2">
                                    Aucun résultat trouvé
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    Essayez avec d'autres mots-clés ou parcourez nos catégories
                                </p>
                                <Link
                                    href="/categories"
                                    className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                                >
                                    Voir tous les produits
                                </Link>
                            </div>
                        ) : (
                            <>
                                {/* Résultats */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                    {products.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center gap-2 flex-wrap">
                                        <button
                                            onClick={() => setPage(Math.max(1, page - 1))}
                                            disabled={page === 1}
                                            className="px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50 hover:bg-gray-300"
                                        >
                                            ← Précédent
                                        </button>

                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPage(p)}
                                                className={`px-4 py-2 rounded-lg transition ${
                                                    page === p
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-gray-200 hover:bg-gray-300'
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                                            disabled={page === totalPages}
                                            className="px-4 py-2 bg-gray-200 rounded-lg disabled:opacity-50 hover:bg-gray-300"
                                        >
                                            Suivant →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}