'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    AlertTriangle,
    LoaderCircle
} from 'lucide-react';
import {AnimatePresence, motion} from "framer-motion";
import {useAuthRedirect} from "@/hooks/useAuthRedirect";

export default function LoginPage() {
    const router = useRouter();
    const login = useAuthStore((state) => state.login);
    const authIsLoading = useAuthStore((state) => state.isLoading);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false); // État de chargement local pour le bouton

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            // Utilisation de la fonction du store
            await login(formData.email, formData.password);
            router.push('/');
        } catch (error: any) {
            // Affichage d'un message d'erreur plus convivial
            const errorMessage = error.response?.data?.message ||
                'Vos identifiants ne correspondent pas ou une erreur réseau est survenue.';
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const isSubmitting = isLoading || authIsLoading;
    const { isChecking } = useAuthRedirect();

    if (isChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <LoaderCircle size={40} className="animate-spin text-blue-600" />
            </div>
        );
    }
    return (
        // Centrage vertical et fond subtil
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full">

                {/* Branding/Logo Context */}
                <div className="text-center mb-10">
                    <Link href="/" className="text-4xl font-extrabold text-blue-600">
                        MarketPlace
                    </Link>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        Connectez-vous à votre compte
                    </h2>
                </div>

                <div className="bg-white rounded-xl shadow-2xl p-8 sm:p-10 border border-gray-100">

                    {/* Alerte d'Erreur Stylisée */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="bg-red-50 border border-red-300 text-red-800 px-5 py-3 rounded-lg flex items-start gap-3 mb-6"
                                role="alert"
                            >
                                <AlertTriangle size={20} className="mt-0.5 flex-shrink-0" />
                                <span className="text-sm font-medium">{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email Input Group */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                Adresse Email
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    <Mail size={20} />
                                </span>
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    placeholder="votre@email.com"
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        {/* Password Input Group */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                    Mot de passe
                                </label>
                                <Link
                                    href="/mot-de-passe-oublie"
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium hover:underline"
                                >
                                    Mot de passe oublié?
                                </Link>
                            </div>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                    <Lock size={20} />
                                </span>
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                />
                                {/* Password Toggle Button (UX Improvement) */}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700 transition-colors"
                                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button with Loading Spinner */}
                        <motion.button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:shadow-none"
                            whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                        >
                            {isSubmitting ? (
                                <>
                                    <LoaderCircle size={20} className="animate-spin" />
                                    Connexion en cours...
                                </>
                            ) : (
                                'Se connecter'
                            )}
                        </motion.button>
                    </form>

                    {/* Footer Links (Separated by a divider) */}
                    <div className="mt-8 pt-6 border-t border-gray-100 space-y-3 text-center text-sm">
                        <p className="text-gray-600">
                            Pas encore de compte?{' '}
                            <Link
                                href="/inscription"
                                className="text-blue-600 hover:text-blue-700 font-semibold hover:underline transition-colors"
                            >
                                S&rsquo;inscrire maintenant
                            </Link>
                        </p>
                        <p className="text-gray-600">
                            Vous êtes un professionnel?{' '}
                            <Link
                                href="/vendeur/inscription"
                                className="text-green-600 hover:text-green-700 font-semibold hover:underline transition-colors"
                            >
                                Créer une boutique
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}