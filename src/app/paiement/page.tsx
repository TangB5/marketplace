'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import apiClient from '@/lib/api/client';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Building,
    Truck,
    CreditCard,
    Banknote,
    Smartphone,
    ShieldCheck,
    ArrowRight,
    ShoppingBag,
    CheckCircle2,
    Lock
} from 'lucide-react';
import { motion } from 'framer-motion';
import {formatPrice} from "@/utils/format";

export default function CheckoutPage() {
    const router = useRouter();
    const { items, clearCart, getSubtotal, getShippingCost, getTaxAmount, getTotal } = useCartStore();
    const user = useAuthStore((state) => state.user);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // État étendu pour gérer le fournisseur Mobile Money spécifique
    const [mobileProvider, setMobileProvider] = useState<'mtn' | 'orange' | null>(null);

    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        postalCode: '',
        country: 'Cameroun', // Par défaut Cameroun
        paymentMethod: 'mobile_money', // Par défaut Mobile Money (très populaire)
        shippingMethod: 'standard',
    });

    const subtotal = getSubtotal();
    const shippingCost = getShippingCost();
    const taxAmount = getTaxAmount();
    const total = getTotal();



    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4 bg-slate-50/50">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                    <ShoppingBag className="w-10 h-10 text-slate-400" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Votre panier est vide</h2>
                <p className="text-slate-500 mb-8">Ajoutez des articles pour passer commande.</p>
                <Link
                    href="/categories"
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 font-medium transition-colors"
                >
                    Retour à la boutique
                </Link>
            </div>
        );
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Gestion spécifique pour la sélection de méthode de paiement
    const handlePaymentMethodSelect = (method: string, provider?: 'mtn' | 'orange') => {
        setFormData({ ...formData, paymentMethod: method });
        if (provider) setMobileProvider(provider);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation basique Mobile Money
        if (formData.paymentMethod === 'mobile_money' && !mobileProvider) {
            setError('Veuillez sélectionner votre opérateur (MTN ou Orange).');
            return;
        }

        setLoading(true);

        try {
            const orderData = {
                items: items.map((item) => ({
                    productId: item.productId,
                    quantity: item.quantity,
                })),
                shippingAddress: {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phone: formData.phone,
                    street: formData.street,
                    city: formData.city,
                    postalCode: formData.postalCode || '00000', // Code postal souvent optionnel au Cameroun
                    country: formData.country,
                },
                paymentMethod: formData.paymentMethod,
                // On pourrait ajouter le mobileProvider dans les metadata de la commande si l'API le permet
                paymentDetails: { provider: mobileProvider },
                shippingMethod: formData.shippingMethod,
            };

            const response = await apiClient.post('/orders', orderData);

            if (response.data.status === 'success') {
                clearCart();
                router.push(`/profil/commandes?success=true&orderNumber=${response.data.data.order.orderNumber}`);
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Une erreur est survenue lors de la commande.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2 mb-8">
                    <h1 className="text-3xl font-extrabold text-slate-900">Validation de commande</h1>
                    <Lock className="w-5 h-5 text-slate-400" />
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3 animate-pulse">
                        <ShieldCheck className="w-5 h-5" />
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Colonne Gauche : Formulaire */}
                    <div className="lg:col-span-2 space-y-6">
                        <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">

                            {/* 1. Informations Personnelles */}
                            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600"><User className="w-4 h-4" /></div>
                                    Coordonnées
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <InputField
                                        icon={User}
                                        name="firstName"
                                        placeholder="Prénom"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                    <InputField
                                        icon={User}
                                        name="lastName"
                                        placeholder="Nom"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                    <InputField
                                        icon={Mail}
                                        type="email"
                                        name="email"
                                        placeholder="Email"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                    <InputField
                                        icon={Phone}
                                        type="tel"
                                        name="phone"
                                        placeholder="Téléphone (ex: 6xxxxxxxx)"
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />
                                </div>
                            </section>

                            {/* 2. Adresse de Livraison */}
                            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600"><MapPin className="w-4 h-4" /></div>
                                    Adresse de livraison
                                </h2>
                                <div className="space-y-4">
                                    <InputField
                                        icon={MapPin}
                                        name="street"
                                        placeholder="Quartier, Rue, Repère..."
                                        value={formData.street}
                                        onChange={handleChange}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <InputField
                                            icon={Building}
                                            name="city"
                                            placeholder="Ville (ex: Douala)"
                                            value={formData.city}
                                            onChange={handleChange}
                                        />
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                                <MapPin className="h-5 w-5" />
                                            </div>
                                            <input
                                                type="text"
                                                name="country"
                                                value="Cameroun"
                                                disabled
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* 3. Méthode de Paiement (Adapté Cameroun) */}
                            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                    <div className="bg-blue-100 p-1.5 rounded-lg text-blue-600"><CreditCard className="w-4 h-4" /></div>
                                    Moyen de paiement
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                    {/* Option 1: Mobile Money */}
                                    <div
                                        className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                            formData.paymentMethod === 'mobile_money'
                                                ? 'border-blue-600 bg-blue-50/30'
                                                : 'border-slate-100 hover:border-slate-300'
                                        }`}
                                        onClick={() => handlePaymentMethodSelect('mobile_money')}
                                    >
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="bg-yellow-100 p-2 rounded-lg text-yellow-700">
                                                <Smartphone className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">Mobile Money</p>
                                                <p className="text-xs text-slate-500">Paiement instantané</p>
                                            </div>
                                        </div>

                                        {/* Sélection Opérateur */}
                                        {formData.paymentMethod === 'mobile_money' && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                className="grid grid-cols-2 gap-2 mt-2"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setMobileProvider('mtn'); }}
                                                    className={`px-3 py-2 rounded-lg text-sm font-bold border transition-colors ${
                                                        mobileProvider === 'mtn'
                                                            ? 'bg-yellow-400 text-black border-yellow-500 shadow-sm'
                                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-yellow-50'
                                                    }`}
                                                >
                                                    MTN MoMo
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setMobileProvider('orange'); }}
                                                    className={`px-3 py-2 rounded-lg text-sm font-bold border transition-colors ${
                                                        mobileProvider === 'orange'
                                                            ? 'bg-orange-500 text-white border-orange-600 shadow-sm'
                                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-orange-50'
                                                    }`}
                                                >
                                                    Orange Money
                                                </button>
                                            </motion.div>
                                        )}
                                    </div>

                                    {/* Option 2: Cash à la livraison */}
                                    <div
                                        className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                            formData.paymentMethod === 'cash_on_delivery'
                                                ? 'border-green-600 bg-green-50/30'
                                                : 'border-slate-100 hover:border-slate-300'
                                        }`}
                                        onClick={() => handlePaymentMethodSelect('cash_on_delivery')}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="bg-green-100 p-2 rounded-lg text-green-700">
                                                <Banknote className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">Paiement à la livraison</p>
                                                <p className="text-xs text-slate-500">Payer en espèces au livreur</p>
                                            </div>
                                            {formData.paymentMethod === 'cash_on_delivery' && (
                                                <CheckCircle2 className="w-5 h-5 text-green-600 ml-auto" />
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-start gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
                                    <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                    <p>Toutes les transactions sont sécurisées et cryptées. Pour le paiement à la livraison, merci de prévoir l'appoint si possible.</p>
                                </div>
                            </section>
                        </form>
                    </div>

                    {/* Colonne Droite : Résumé */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 sticky top-6">
                            <h2 className="text-xl font-bold text-slate-900 mb-6">Résumé</h2>

                            {/* Liste Produits (Scrollable si trop longue) */}
                            <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {items.map((item) => (
                                    <div key={item.productId} className="flex gap-3 text-sm">
                                        <div className="w-12 h-12 bg-slate-100 rounded-lg flex-shrink-0 overflow-hidden">
                                            {item.product?.images[0]?.url ? (
                                                <img src={item.product.images[0].url} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center"><ShoppingBag className="w-4 h-4 text-slate-300"/></div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-slate-900 line-clamp-2">{item.product?.name}</p>
                                            <p className="text-slate-500">x{item.quantity}</p>
                                        </div>
                                        <p className="font-semibold text-slate-900">
                                            {formatPrice((item.product?.discountPrice || item.product?.price || 0) * item.quantity)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Totaux */}
                            <div className="space-y-3 pt-4 border-t border-slate-100 text-sm">
                                <div className="flex justify-between text-slate-600">
                                    <span>Sous-total</span>
                                    <span>{formatPrice(subtotal)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span className="flex items-center gap-1"><Truck className="w-3 h-3"/> Livraison</span>
                                    <span>{shippingCost === 0 ? 'Gratuite' : formatPrice(shippingCost)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600">
                                    <span>TVA estimée</span>
                                    <span>{formatPrice(taxAmount)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-3 border-t border-dashed border-slate-200">
                                    <span className="text-lg font-bold text-slate-900">Total à payer</span>
                                    <span className="text-xl font-extrabold text-blue-600">{formatPrice(total)}</span>
                                </div>
                            </div>

                            {/* Bouton d'action lié au formulaire externe */}
                            <button
                                type="submit"
                                form="checkout-form"
                                disabled={loading}
                                className="w-full mt-8 bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 hover:shadow-lg disabled:bg-slate-300 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 group"
                            >
                                {loading ? (
                                    <>Traitement...</>
                                ) : (
                                    <>
                                        Confirmer la commande
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>

                            <p className="text-center text-xs text-slate-400 mt-4">
                                En confirmant, vous acceptez nos CGV et notre politique de confidentialité.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const InputField = ({ icon: Icon, className, ...props }: any) => (
    <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Icon className="h-5 w-5" />
        </div>
        <input
            {...props}
            required
            className={`w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400 text-slate-900 ${className}`}
        />
    </div>
);