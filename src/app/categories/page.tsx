'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import apiClient from '@/lib/api/client';
import { Product } from '@/types';
import {
    Filter,
    ChevronLeft,
    ChevronRight,
    X,
    Grid,
    Loader2, Check, AlertCircle
} from 'lucide-react';
import {ProductCard, ProductSkeleton} from "@/components/common/ProductCard";


const CATEGORIES = [
    'Électronique',
    'Vêtements',
    'Chaussures',
    'Accessoires',
    'Maison & Jardin',
    'Beauté & Santé',
    'Sports & Loisirs',
    'Livres & Médias',
    'Jouets & Enfants',
];

// --- Composant Sidebar (Barre Latérale) ---
const CategorySidebar = ({
                             categories,
                             selectedCategory,
                             onCategoryChange,
                             onReset
                         }: {
    categories: string[];
    selectedCategory: string;
    onCategoryChange: (category: string) => void;
    onReset: () => void;
}) => (
    <div className="bg-white rounded-xl shadow-lg p-6 lg:p-8 sticky top-20 border border-gray-100 max-h-[80vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Filter size={24} className="text-blue-600" /> Filtres
        </h2>

        {/* Filtre actif (visible) */}
        {selectedCategory && (
            <div className="mb-4 pb-4 border-b border-gray-100">
                <span className="text-sm font-semibold text-gray-700 block mb-2">Filtre actif :</span>
                <button
                    onClick={onReset}
                    className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1.5 rounded-full text-sm font-medium hover:bg-blue-700 transition-colors shadow-md"
                >
                    {selectedCategory} <X size={16} />
                </button>
            </div>
        )}

        <div className="space-y-1">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Par Catégorie</h3>
            {categories.map((category) => (
                <button
                    key={category}
                    onClick={() => onCategoryChange(category)}
                    aria-current={selectedCategory === category ? 'page' : undefined}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 flex justify-between items-center text-sm ${
                        selectedCategory === category
                            ? 'bg-blue-500 text-white font-semibold shadow-sm ring-2 ring-blue-500/50'
                            : 'text-gray-700 hover:bg-gray-100'
                    }`}
                >
                    {category}
                    {selectedCategory === category && <Check />} {/* Indicateur visuel */}
                </button>
            ))}

            {/* Bouton pour réinitialiser tous les filtres */}
            {selectedCategory && (
                <button
                    onClick={onReset}
                    className="w-full text-center px-4 py-2 rounded-lg bg-gray-50 text-gray-500 hover:bg-gray-100 transition mt-4 text-sm font-medium border border-gray-200"
                >
                    Effacer le filtre
                </button>
            )}
        </div>
    </div>
);

// --- Composant Pagination ---
const Pagination = ({ page, totalPages, setPage }: { page: number, totalPages: number, setPage: (p: number) => void }) => {
    const pagesToShow = useMemo(() => {
        const delta = 2; // Montrer 2 pages avant et après
        const range = [];
        for (let i = Math.max(2, page - delta); i <= Math.min(totalPages - 1, page + delta); i++) {
            range.push(i);
        }
        if (page - delta > 2) {
            range.unshift('...');
        }
        if (page + delta < totalPages - 1) {
            range.push('...');
        }
        range.unshift(1);
        if (totalPages > 1) range.push(totalPages);
        return Array.from(new Set(range)); // Enlève les doublons si totalPages est petit
    }, [page, totalPages]);

    return (
        <div className="flex justify-center items-center gap-2 mt-10">
            <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
                <ChevronLeft size={18} /> Précédent
            </button>

            <div className="flex gap-1 mx-2">
                {pagesToShow.map((p, index) => {
                    if (p === '...') {
                        return <span key={index} className="px-3 py-2 text-gray-500">...</span>;
                    }
                    return (
                        <button
                            key={p}
                            onClick={() => setPage(p as number)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                                page === p
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            {p}
                        </button>
                    );
                })}
            </div>

            <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
                Suivant <ChevronRight size={18} />
            </button>
        </div>
    );
};

// --- Composant Principal : CategoriesPage ---
export default function CategoriesPage() {
    const [selectedCategory, setSelectedCategory] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '12',
                ...(selectedCategory && { category: selectedCategory }),
            });

            const response = await apiClient.get(`/products?${params}`);
            setProducts(response.data.data.products || []);
            setTotalPages(response.data.data.pagination?.pages || 1);
        } catch (err) {
            console.error('Erreur lors du chargement des produits:', err);
            setError('Erreur lors du chargement des produits. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [selectedCategory, page]);

    const handleCategoryChange = (category: string) => {
        // Déselection si on clique deux fois
        const newCategory = selectedCategory === category ? '' : category;
        setSelectedCategory(newCategory);
        setPage(1); // Important de revenir à la page 1 lors du changement de filtre
    };

    const handleResetFilter = () => {
        setSelectedCategory('');
        setPage(1);
    }

    // Titre dynamique
    const pageTitle = selectedCategory
        ? `Catégorie : ${selectedCategory}`
        : 'Explorer tous les produits';


    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-gray-50 min-h-screen">
            <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{pageTitle}</h1>
            <p className="text-gray-500 text-lg mb-10">
                Découvrez notre sélection de produits {selectedCategory ? `dans la catégorie ${selectedCategory}.` : 'dans toutes nos gammes.'}
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">

                {/* 1. Sidebar */}
                <aside className="lg:col-span-1">
                    <CategorySidebar
                        categories={CATEGORIES}
                        selectedCategory={selectedCategory}
                        onCategoryChange={handleCategoryChange}
                        onReset={handleResetFilter}
                    />
                </aside>

                {/* 2. Main Content */}
                <section className="lg:col-span-3">

                    {error && (
                        <div className="bg-red-50 border border-red-300 text-red-700 p-4 rounded-xl text-center flex items-center justify-center gap-3">
                            <AlertCircle size={20} /> {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Affichage des Skeletons pendant le chargement */}
                            {Array.from({ length: 9 }).map((_, i) => <ProductSkeleton key={i} />)}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="text-center bg-white p-12 rounded-xl shadow-lg border border-gray-100">
                            <Grid size={48} className="mx-auto text-gray-300 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700">Aucun produit trouvé</h3>
                            <p className="text-gray-500 mt-2">
                                Modifiez votre filtre ou <button onClick={handleResetFilter} className="text-blue-600 underline">réinitialisez la catégorie</button> pour voir d&rsquo;autres articles.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Affichage des produits */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
                                {products.map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <Pagination
                                    page={page}
                                    totalPages={totalPages}
                                    setPage={setPage}
                                />
                            )}
                        </>
                    )}
                </section>
            </div>

            {/* Ajout d'un padding de fin pour l'espace */}
            <div className="pt-12" />
        </div>
    );
}