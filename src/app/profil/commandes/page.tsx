'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import apiClient from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import { Order } from '@/types';

const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-purple-100 text-purple-800',
    shipped: 'bg-cyan-100 text-cyan-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800',
};

export default function OrdersPage() {
    const router = useRouter();
    const searchParams = useSearchParams()!;
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/connexion');
            return;
        }

        const message = searchParams.get('success');
        if (message === 'true') {
            setSuccessMessage('Commande créée avec succès!');
            setTimeout(() => setSuccessMessage(''), 5000);
        }

        const fetchOrders = async () => {
            try {
                const response = await apiClient.get(`/orders/user/${user?.id}`);
                setOrders(response.data.data.orders || []);
            } catch (error) {
                console.error('Erreur lors du chargement des commandes:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [isAuthenticated, user, router, searchParams]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 text-center">
                Chargement...
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-6">
                <Link href="/profil" className="text-blue-600 hover:underline">
                    ← Retour au profil
                </Link>
            </div>

            <h1 className="text-3xl font-bold mb-8">Mes commandes</h1>

            {successMessage && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-6">
                    ✓ {successMessage}
                </div>
            )}

            {orders.length === 0 ? (
                <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                    <p className="text-gray-600 mb-4">Vous n&rsquo;avez pas encore de commandes</p>
                    <Link
                        href="/categories"
                        className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                    >
                        Commencer vos achats
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order._id}
                            className="bg-white rounded-lg shadow hover:shadow-lg transition p-6"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                                <div>
                                    <p className="text-gray-600 text-sm">Numéro de commande</p>
                                    <p className="font-semibold">{order.orderNumber}</p>
                                </div>

                                <div>
                                    <p className="text-gray-600 text-sm">Date</p>
                                    <p className="font-semibold">
                                        {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-600 text-sm">Montant</p>
                                    <p className="font-semibold text-blue-600">
                                        {order.totalAmount.toFixed(2)}€
                                    </p>
                                </div>

                                <div>
                                    <p className="text-gray-600 text-sm">Statut</p>
                                    <span
                                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                            STATUS_COLORS[order.status] ||
                                            'bg-gray-100 text-gray-800'
                                        }`}
                                    >
                    {order.status}
                  </span>
                                </div>

                                <div>
                                    <p className="text-gray-600 text-sm">Paiement</p>
                                    <span
                                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                            order.paymentStatus === 'completed'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}
                                    >
                    {order.paymentStatus}
                  </span>
                                </div>
                            </div>

                            {/* Items */}
                            <div className="border-t pt-4">
                                <p className="text-sm text-gray-600 mb-2">
                                    {order.items.length} article(s)
                                </p>
                                <div className="space-y-1">
                                    {order.items.slice(0, 2).map((item, idx) => (
                                        <p key={idx} className="text-sm">
                                            {item.productName} x {item.quantity}
                                        </p>
                                    ))}
                                    {order.items.length > 2 && (
                                        <p className="text-sm text-gray-600">
                                            +{order.items.length - 2} article(s)
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Tracking */}
                            {order.trackingNumber && (
                                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                                    <p className="text-sm text-gray-600">Numéro de suivi:</p>
                                    <p className="font-mono font-semibold">{order.trackingNumber}</p>
                                </div>
                            )}

                            {/* View Details */}
                            <div className="mt-4">
                                <Link
                                    href={`/profil/commandes/${order._id}`}
                                    className="text-blue-600 hover:underline text-sm font-semibold"
                                >
                                    Voir les détails →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}