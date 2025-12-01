'use client';

import Link from 'next/link';
import {
    Facebook,
    Twitter,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    CreditCard,
    ArrowRight
} from 'lucide-react';
import { useState } from 'react';

export default function Footer() {
    const currentYear = new Date().getFullYear();
    const [email, setEmail] = useState('');

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        // Logique d'inscription newsletter ici
        alert(`Merci pour votre inscription avec ${email} !`);
        setEmail('');
    };

    return (
        <footer className="bg-gray-900 text-gray-300 border-t border-gray-800 font-sans">
            {/* --- Section Principale --- */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

                    {/* Colonne 1 : Marque & Infos */}
                    <div className="space-y-6">
                        <Link href="/" className="text-2xl font-bold text-white flex items-center gap-2">
                            <span className="text-blue-500">🛒</span> MarketPlace
                        </Link>
                        <p className="text-sm leading-relaxed text-gray-400">
                            Votre destination numéro un pour le shopping en ligne.
                            Qualité, rapidité et service client exceptionnel sont nos priorités.
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                            <SocialLink href="#" icon={<Facebook size={20} />} label="Facebook" />
                            <SocialLink href="#" icon={<Twitter size={20} />} label="Twitter" />
                            <SocialLink href="#" icon={<Instagram size={20} />} label="Instagram" />
                            <SocialLink href="#" icon={<Linkedin size={20} />} label="LinkedIn" />
                        </div>
                    </div>

                    {/* Colonne 2 : Liens Rapides (Shopping) */}
                    <div>
                        <h3 className="text-white font-semibold text-lg mb-6">Boutique</h3>
                        <ul className="space-y-4 text-sm">
                            <FooterLink href="/categories/nouveautes">Nouveautés</FooterLink>
                            <FooterLink href="/categories/meilleures-ventes">Meilleures ventes</FooterLink>
                            <FooterLink href="/categories/promotions">Promotions</FooterLink>
                            <FooterLink href="/vendeur/inscription">Devenir Vendeur</FooterLink>
                        </ul>
                    </div>

                    {/* Colonne 3 : Support Client */}
                    <div>
                        <h3 className="text-white font-semibold text-lg mb-6">Aide & Support</h3>
                        <ul className="space-y-4 text-sm">
                            <FooterLink href="/aide/faq">FAQ</FooterLink>
                            <FooterLink href="/aide/livraison">Livraison & Retours</FooterLink>
                            <FooterLink href="/aide/contact">Nous contacter</FooterLink>
                            <FooterLink href="/legal/conditions">Conditions générales</FooterLink>
                            <FooterLink href="/legal/confidentialite">Politique de confidentialité</FooterLink>
                        </ul>
                    </div>

                    {/* Colonne 4 : Newsletter */}
                    <div>
                        <h3 className="text-white font-semibold text-lg mb-6">Restez informé</h3>
                        <p className="text-sm text-gray-400 mb-4">
                            Inscrivez-vous pour recevoir nos offres exclusives et -10% sur votre première commande.
                        </p>
                        <form onSubmit={handleSubscribe} className="flex flex-col gap-3">
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="email"
                                    placeholder="Votre email"
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
                            >
                                S'inscrire <ArrowRight size={16} />
                            </button>
                        </form>
                    </div>
                </div>

                {/* --- Section Contact & Paiement (Ligne de séparation) --- */}
                <div className="mt-16 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex flex-col sm:flex-row gap-6 text-sm text-gray-400">
                        <div className="flex items-center gap-2">
                            <Phone size={16} className="text-blue-500" />
                            <span>+33 1 23 45 67 89</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-blue-500" />
                            <span>123 Avenue du Commerce, Paris</span>
                        </div>
                    </div>

                    {/* Badges de paiement (Simulés avec texte/icones pour l'exemple) */}
                    <div className="flex items-center gap-4 opacity-70 grayscale hover:grayscale-0 transition-all duration-300">
                        {/* Tu peux remplacer ceci par des images SVG réelles de Visa/Mastercard */}
                        <span className="flex items-center gap-1 text-xs font-bold border border-gray-600 rounded px-2 py-1"><CreditCard size={12}/> VISA</span>
                        <span className="flex items-center gap-1 text-xs font-bold border border-gray-600 rounded px-2 py-1"><CreditCard size={12}/> MC</span>
                        <span className="flex items-center gap-1 text-xs font-bold border border-gray-600 rounded px-2 py-1">PAYPAL</span>
                    </div>
                </div>
            </div>

            {/* --- Copyright Bottom Bar --- */}
            <div className="bg-gray-950 py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
                    <p>&copy; {currentYear} MarketPlace Inc. Tous droits réservés.</p>
                    <div className="flex gap-6">
                        <Link href="/sitemap" className="hover:text-white transition-colors">Plan du site</Link>
                        <Link href="/cookies" className="hover:text-white transition-colors">Gestion des cookies</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

// --- Petits composants helper pour garder le code propre ---

const SocialLink = ({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) => (
    <a
        href={href}
        aria-label={label}
        className="bg-gray-800 hover:bg-blue-600 text-gray-400 hover:text-white p-2 rounded-full transition-all duration-300 transform hover:-translate-y-1"
    >
        {icon}
    </a>
);

const FooterLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <li>
        <Link
            href={href}
            className="text-gray-400 hover:text-blue-400 transition-colors duration-200 flex items-center gap-1 group"
        >
            <span className="w-0 overflow-hidden group-hover:w-2 transition-all duration-300">•</span>
            {children}
        </Link>
    </li>
);