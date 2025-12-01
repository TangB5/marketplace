'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import { useImageUpload } from '@/hooks/useImageUpload';
import { ImageUpload } from '@/components/common/ImageUpload';
import SellerNav from '@/components/seller/SellerNav';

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

export default function CreateProductPage() {
    const router = useRouter();
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const {
        images,
        error: imageError,
        setError: setImageError,
        handleDrop,
        handleFileChange,
        removeImage,
        setPrimaryImage,
        getImagesData,
    } = useImageUpload();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: '',
        price: '',
        discountPrice: '',
        stock: '',
        sku: '',
        seoTitle: '',
        seoDescription: '',
    });

    if (!isAuthenticated) {
        return null;
    }

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (images.length === 0) {
            setImageError('Veuillez ajouter au moins une image');
            return;
        }

        setLoading(true);

        try {
            const productData = {
                ...formData,
                price: parseFloat(formData.price),
                discountPrice: formData.discountPrice
                    ? parseFloat(formData.discountPrice)
                    : null,
                stock: parseInt(formData.stock),
                images: getImagesData(),
            };

            const response = await apiClient.post('/products', productData);

            if (response.data.status === 'success') {
                router.push('/vendeur/produits');
            }
        } catch (error: any) {
            setError(
                error.response?.data?.message || 'Erreur lors de la création'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <SellerNav />

            <h1 className="text-3xl font-bold mb-8">Ajouter un nouveau produit</h1>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Images */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">Images du produit *</h2>

                    <ImageUpload
                        images={images}
                        error={imageError}
                        onDrop={handleDrop}
                        onFileChange={handleFileChange}
                        onRemove={removeImage}
                        onSetPrimary={setPrimaryImage}
                    />
                </div>

                {/* Product Info */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">Informations produit</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Nom du produit *
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Ex: Smartphone XYZ Pro"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Description *
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                required
                                placeholder="Décrivez votre produit en détail..."
                                rows={4}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    Catégorie *
                                </label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                                >
                                    <option value="">Sélectionnez une catégorie</option>
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-gray-700 font-semibold mb-2">
                                    SKU *
                                </label>
                                <input
                                    type="text"
                                    name="sku"
                                    value={formData.sku}
                                    onChange={handleChange}
                                    required
                                    placeholder="Ex: PROD-001"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pricing & Stock */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">Prix et stock</h2>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Prix (€) *
                            </label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                step="0.01"
                                placeholder="0.00"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Prix réduit (€) - Optionnel
                            </label>
                            <input
                                type="number"
                                name="discountPrice"
                                value={formData.discountPrice}
                                onChange={handleChange}
                                step="0.01"
                                placeholder="0.00"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Stock *
                            </label>
                            <input
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                required
                                placeholder="0"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                        </div>
                    </div>
                </div>

                {/* SEO */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-4">SEO</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Titre SEO (max 60 caractères)
                            </label>
                            <input
                                type="text"
                                name="seoTitle"
                                value={formData.seoTitle}
                                onChange={handleChange}
                                maxLength={60}
                                placeholder="Titre pour les moteurs de recherche"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                            <p className="text-gray-500 text-sm mt-1">
                                {formData.seoTitle.length}/60
                            </p>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">
                                Description SEO (max 160 caractères)
                            </label>
                            <textarea
                                name="seoDescription"
                                value={formData.seoDescription}
                                onChange={handleChange}
                                maxLength={160}
                                rows={2}
                                placeholder="Description pour les moteurs de recherche"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                            <p className="text-gray-500 text-sm mt-1">
                                {formData.seoDescription.length}/160
                            </p>
                        </div>
                    </div>
                </div>

                {/* Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-800 text-sm">
                        💡 Le produit sera créé en tant que brouillon. Vous pourrez le
                        publier après vérification. Les images sont stockées en base64.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {loading ? 'Création en cours...' : 'Créer le produit'}
                    </button>
                    <Link
                        href="/vendeur/produits"
                        className="flex-1 bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg text-center hover:bg-gray-300"
                    >
                        Annuler
                    </Link>
                </div>
            </form>
        </div>
    );
}