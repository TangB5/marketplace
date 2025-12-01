'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    AlertCircle,
    CheckCircle,
    Loader2
} from 'lucide-react';
import {AnimatePresence, motion} from 'framer-motion';

// --- Composant helper : Jauge de force du mot de passe ---
const PasswordStrengthIndicator = ({ password }: { password: string }) => {
    // Calcul de la force basée sur des critères simples
    const getStrength = (pass: string) => {
        let score = 0;
        if (pass.length < 1) return 0;
        if (pass.length < 8) score += 1; // Longueur minimale
        else score += 2;

        if (pass.match(/[a-z]/) && pass.match(/[A-Z]/)) score += 1; // Maj/Min
        if (pass.match(/[0-9]/)) score += 1; // Chiffres
        if (pass.match(/[^a-zA-Z0-9]/)) score += 1; // Caractères spéciaux

        return score;
    };

    const strength = useMemo(() => getStrength(password), [password]);

    const strengthMap: { [key: number]: { label: string, color: string } } = {
        0: { label: 'Invalide', color: 'bg-gray-300' },
        1: { label: 'Faible', color: 'bg-red-500' },
        2: { label: 'Moyen', color: 'bg-orange-500' },
        3: { label: 'Bon', color: 'bg-yellow-500' },
        4: { label: 'Excellent', color: 'bg-green-500' },
        5: { label: 'Excellent', color: 'bg-green-600' },
    };

    const { label, color } = strengthMap[strength > 5 ? 5 : strength];

    return (
        <div className="pt-2">
            <div className="flex w-full h-1.5 rounded-full overflow-hidden mb-1">
                {/* Jauge visuelle */}
                <div
                    className={`h-full ${strength >= 1 ? strengthMap[1].color : 'bg-gray-200'} transition-all`}
                    style={{ width: `${Math.min(25, strength * 5)}%` }}
                />
                <div
                    className={`h-full ${strength >= 2 ? strengthMap[2].color : 'bg-gray-200'} transition-all`}
                    style={{ width: `${Math.min(25, strength * 5)}%` }}
                />
                <div
                    className={`h-full ${strength >= 3 ? strengthMap[3].color : 'bg-gray-200'} transition-all`}
                    style={{ width: `${Math.min(25, strength * 5)}%` }}
                />
                <div
                    className={`h-full ${strength >= 4 ? strengthMap[4].color : 'bg-gray-200'} transition-all`}
                    style={{ width: `${Math.min(25, strength * 5)}%` }}
                />
            </div>
            {password.length > 0 && (
                <p className={`text-xs font-semibold ${strength > 1 ? 'text-gray-700' : 'text-gray-500'}`}>
                    Force: <span className={`${color.replace('bg-', 'text-')}`}>{label}</span>
                </p>
            )}
        </div>
    );
};


// --- Composant helper : Champ de mot de passe avec toggle de visibilité ---
const PasswordInput = ({
                           name,
                           value,
                           onChange,
                           label,
                           showStrength = false
                       }: {
    name: string,
    value: string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    label: string,
    showStrength?: boolean
}) => {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
                {label}
            </label>
            <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type={isVisible ? 'text' : 'password'}
                    name={name}
                    value={value}
                    onChange={onChange}
                    required
                    className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 transition-shadow"
                    placeholder="••••••••"
                />
                <button
                    type="button"
                    onClick={() => setIsVisible(!isVisible)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600 transition-colors"
                    aria-label={isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                    {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {showStrength && <PasswordStrengthIndicator password={value} />}
        </div>
    );
};

// --- Composant Principal : RegisterPage ---
export default function RegisterPage() {
    const router = useRouter();
    const register = useAuthStore((state) => state.register);
    const isLoading = useAuthStore((state) => state.isLoading);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError('');
        setSuccessMessage('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');

        if (formData.password !== formData.confirmPassword) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        if (formData.password.length < 8) {
            setError('Le mot de passe doit avoir au moins 8 caractères.');
            return;
        }

        // Validation basique de l'email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Veuillez entrer une adresse email valide.");
            return;
        }

        try {
            await register(
                formData.email,
                formData.password,
                formData.firstName,
                formData.lastName
            );
            setSuccessMessage('Inscription réussie! Redirection vers l\'accueil...');
            setTimeout(() => router.push('/'), 2000);
        } catch (error: any) {
            console.error(error);
            setError(
                error.response?.data?.message || "Une erreur est survenue lors de l'inscription. Veuillez réessayer."
            );
        }
    };

    // Style de la page
    const InputIconWrapper = ({ children }: { children: React.ReactNode }) => (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            {children}
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-lg"
            >
                <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-10 border border-gray-100">
                    <h1 className="text-3xl font-extrabold text-gray-900 text-center mb-2">
                        Créer votre compte
                    </h1>
                    <p className="text-center text-gray-500 mb-8">
                        Rejoignez la communauté MarketPlace en quelques secondes.
                    </p>

                    {/* Messages d'état */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-start gap-3"
                            >
                                <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                                <p className="text-sm font-medium">{error}</p>
                            </motion.div>
                        )}

                        {successMessage && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded-xl mb-6 flex items-start gap-3"
                            >
                                <CheckCircle size={20} className="mt-0.5 flex-shrink-0" />
                                <p className="text-sm font-medium">{successMessage}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>


                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Noms : Utilisation d'une grille pour l'alignement */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                            {/* Prénom */}
                            <div className="relative">
                                <label htmlFor="firstName" className="sr-only">Prénom</label>
                                <InputIconWrapper><User size={18} /></InputIconWrapper>
                                <input
                                    id="firstName"
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 transition-shadow"
                                    placeholder="Prénom"
                                />
                            </div>

                            {/* Nom */}
                            <div className="relative">
                                <label htmlFor="lastName" className="sr-only">Nom</label>
                                <InputIconWrapper><User size={18} /></InputIconWrapper>
                                <input
                                    id="lastName"
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 transition-shadow"
                                    placeholder="Nom"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="relative">
                            <label htmlFor="email" className="sr-only">Email</label>
                            <InputIconWrapper><Mail size={18} /></InputIconWrapper>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 transition-shadow"
                                placeholder="Adresse Email"
                            />
                        </div>

                        {/* Password & Strength */}
                        <PasswordInput
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            label="Mot de passe"
                            showStrength={true}
                        />

                        {/* Confirm Password */}
                        <PasswordInput
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            label="Confirmer le mot de passe"
                        />

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors duration-300 shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:shadow-none mt-4 flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={20} className="animate-spin" />
                                    Inscription en cours...
                                </>
                            ) : (
                                "S'inscrire"
                            )}
                        </button>
                    </form>

                    {/* Links Footer */}
                    <div className="mt-8 pt-6 border-t border-gray-100 space-y-4">
                        <div className="text-center text-gray-600 text-sm">
                            Vous avez déjà un compte?{' '}
                            <Link
                                href="/connexion"
                                className="text-blue-600 hover:text-blue-700 font-semibold transition-colors"
                            >
                                Se connecter
                            </Link>
                        </div>
                        <div className="text-center">
                            <Link
                                href="/vendeur/inscription"
                                className="inline-flex items-center gap-2 text-sm text-green-600 hover:text-green-700 font-semibold transition-colors"
                            >
                                <CheckCircle size={16} /> Devenir vendeur et créer une boutique
                            </Link>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}