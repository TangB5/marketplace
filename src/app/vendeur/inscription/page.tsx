'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';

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

export default function SellerRegisterPage() {
    const router = useRouter();
    const registerSeller = useAuthStore((state) => state.registerSeller);
    const isLoading = useAuthStore((state) => state.isLoading);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
        shopName: '',
        categories: [] as string[],
    });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
    };

    const handleCategoryChange = (category: string) => {
        setFormData((prev) => ({
            ...prev,
            categories: prev.categories.includes(category)
                ? prev.categories.filter((c) => c !== category)
                : [...prev.categories, category],
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (formData.password !== formData.confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        if (formData.password.length < 6) {
            setError('Le mot de passe doit avoir au moins 6 caractères');
            return;
        }

        if (formData.categories.length === 0) {
            setError('Veuillez sélectionner au moins une catégorie');
            return;
        }

        try {
            await registerSeller(
                formData.email,
                formData.password,
                formData.firstName,
                formData.lastName,
                formData.shopName
            );
            setSuccessMessage('Boutique créée! Redirection...');
            setTimeout(() => router.push('/vendeur/tableau-de-bord'), 2000);
        } catch (error: any) {
            setError(
                error.response?.data?.message || 'Une erreur est survenue'
            );
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-12">
            <div className="bg-white rounded-lg shadow-lg p-8">
                <h1 className="text-3xl font-bold text-center mb-2">
                    Créer votre boutique
                </h1>
                <p className="text-center text-gray-600 mb-8">
                    Rejoignez notre plateforme et commencez à vendre
                </p>

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {successMessage && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-6">
                        {successMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Personal Info */}
                    <div>
                        <h2 className="text-lg font-bold mb-4">Informations personnelles</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                placeholder="Prénom"
                                className="col-span-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                                placeholder="Nom"
                                className="col-span-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                        </div>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="Email"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 mt-4"
                        />
                    </div>

                    {/* Shop Info */}
                    <div>
                        <h2 className="text-lg font-bold mb-4">Informations de la boutique</h2>
                        <input
                            type="text"
                            name="shopName"
                            value={formData.shopName}
                            onChange={handleChange}
                            required
                            placeholder="Nom de votre boutique"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                        />
                    </div>

                    {/* Categories */}
                    <div>
                        <h2 className="text-lg font-bold mb-4">Catégories de produits</h2>
                        <p className="text-sm text-gray-600 mb-3">
                            Sélectionnez au moins une catégorie
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {CATEGORIES.map((category) => (
                                <label
                                    key={category}
                                    className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                                >
                                    <input
                                        type="checkbox"
                                        checked={formData.categories.includes(category)}
                                        onChange={() => handleCategoryChange(category)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <h2 className="text-lg font-bold mb-4">Sécurité</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Mot de passe"
                                className="col-span-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                placeholder="Confirmer le mot de passe"
                                className="col-span-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600"
                            />
                        </div>
                    </div>

                    {/* Terms */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
                        En créant une boutique, vous acceptez nos conditions générales et
                        conditions d'utilisation vendeur.
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 text-lg"
                    >
                        {isLoading ? 'Création en cours...' : 'Créer ma boutique'}
                    </button>
                </form>

                {/* Link */}
                <div className="mt-6 text-center text-gray-600">
                    Vous avez déjà une boutique?{' '}
                    <Link
                        href="/connexion"
                        className="text-green-600 hover:underline font-semibold"
                    >
                        Se connecter
                    </Link>
                </div>
            </div>
        </div>
    );
}