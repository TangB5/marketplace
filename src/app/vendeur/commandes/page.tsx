'use client';

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import apiClient from '@/lib/api/client';
import {useAuthStore} from '@/store/authStore';
import {Order, UserPublic} from '@/types';
import SellerNav from '@/components/seller/SellerNav';
import {
    Package,
    Truck,
    CheckCircle2,
    Clock,
    AlertCircle,
    XCircle,
    MapPin,
    User,
    CreditCard,
    ShoppingBag,
} from 'lucide-react';
import {formatPrice} from "@/utils/format";

// Configuration des couleurs et icônes par statut
const getStatusConfig = (status: string) => {
    switch (status) {
        case 'pending':
            return {color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock, label: 'En attente'};
        case 'confirmed':
            return {color: 'bg-blue-50 text-blue-700 border-blue-200', icon: CheckCircle2, label: 'Confirmée'};
        case 'processing':
            return {color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: Package, label: 'En traitement'};
        case 'shipped':
            return {color: 'bg-violet-50 text-violet-700 border-violet-200', icon: Truck, label: 'Expédiée'};
        case 'delivered':
            return {color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, label: 'Livrée'};
        case 'cancelled':
            return {color: 'bg-rose-50 text-rose-700 border-rose-200', icon: XCircle, label: 'Annulée'};
        default:
            return {color: 'bg-slate-50 text-slate-700 border-slate-200', icon: AlertCircle, label: status};
    }
};
const allowedStatuses = [
    { value: "pending", label: "En attente" },
    { value: "confirmed", label: "Confirmée" },
    { value: "processing", label: "En traitement" },
    { value: "shipped", label: "Expédiée" },
    { value: "delivered", label: "Livrée" },
    { value: "cancelled", label: "Annulée" }
] as const;

export type OrderStatus = typeof allowedStatuses[number]["value"];

export default function SellerOrdersPage() {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');


    useEffect(() => {
        if (!isAuthenticated || !user?.isSeller) {
            router.push('/connexion');
            return;
        }

        const fetchOrders = async () => {
            try {
                const response = await apiClient.get('/orders/seller/dashboard');
                setOrders(response.data.data.orders || []);
            } catch (error) {
                console.error('Erreur lors du chargement des commandes:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [isAuthenticated, user, router]);

    const filteredOrders = orders.filter((o) => {
        if (filter === 'pending') return o.status === 'pending';
        if (filter === 'processing') return o.status === 'processing';
        if (filter === 'shipped') return o.status === 'shipped';
        if (filter === 'completed') return o.status === 'delivered';
        return true;
    });

    const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

    const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
        const targetOrder = orders.find((o) => o._id === orderId);
        if (!targetOrder) {
            console.warn("Tentative de modification d'une commande inexistante ou inaccessible.");
            return;
        }


        const isValidStatus = allowedStatuses.some(s => s.value === newStatus);
        if (!isValidStatus) {
            console.error("Statut invalide détecté:", newStatus);
            alert("Statut non autorisé.");
            return;
        }

        const prevStatus = targetOrder.status;

        // Mise à jour Optimiste (UI)
        setOrders((prevOrders) =>
            prevOrders.map((o) =>
                o._id === orderId ? { ...o, status: newStatus } : o
            )
        );

        setUpdatingOrderId(orderId);

        try {
            // Appel API
            await apiClient.patch(`/orders/${orderId}/status`, { status: newStatus });

        } catch (err) {
            console.error("Erreur API:", err);

            setOrders((prevOrders) =>
                prevOrders.map((o) =>
                    o._id === orderId ? { ...o, status: prevStatus } : o
                )
            );

            alert('Échec de la mise à jour du statut. Veuillez réessayer.');
        } finally {
            setUpdatingOrderId(null);
        }
    };

    // SKELETON LOADER
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                    <div className="h-10 w-64 bg-gray-200 rounded animate-pulse"/>
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="bg-white h-64 rounded-xl border border-slate-100 animate-pulse"/>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                <SellerNav/>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h1 className="text-2xl font-bold text-slate-900">Gestion des commandes</h1>
                    <span
                        className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                        {orders.length} commande{orders.length > 1 ? 's' : ''} au total
                    </span>
                </div>

                {/* Filters */}
                <div
                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-1.5 flex flex-wrap gap-1 sm:inline-flex overflow-x-auto">
                    {[
                        {value: 'all', label: 'Toutes'},
                        {value: 'pending', label: 'En attente'},
                        {value: 'processing', label: 'En cours'},
                        {value: 'shipped', label: 'Expédiées'},
                        {value: 'completed', label: 'Livrées'},
                    ].map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setFilter(f.value)}
                            className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-all duration-200 ${
                                filter === f.value
                                    ? 'bg-slate-900 text-white shadow-md'
                                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Orders List */}
                <div className="space-y-6">
                    {filteredOrders.length === 0 ? (
                        <div
                            className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                <ShoppingBag className="w-8 h-8 text-slate-400"/>
                            </div>
                            <h3 className="text-lg font-medium text-slate-900">Aucune commande trouvée</h3>
                            <p className="text-slate-500 mt-1">
                                {filter === 'all'
                                    ? "Vous n'avez pas encore reçu de commande."
                                    : "Aucune commande ne correspond à ce statut."}
                            </p>
                        </div>
                    ) : (filteredOrders.map((order) => {
                            const statusConfig = getStatusConfig(order.status);
                            const StatusIcon = statusConfig.icon;
                        function isUserPopulated(userId: any): userId is UserPublic {
                            return userId && typeof userId === "object" && "firstName" in userId;
                        }

                        let userFirstName = "Inconnu";
                        let userLastName = "";
                        let userPublicId = "---";

                        if (isUserPopulated(order.userId)) {
                            userFirstName = order.userId.firstName;
                            userLastName = order.userId.lastName;
                            userPublicId = order.userId.publicId;
                        }
                            return (
                                <div
                                    key={order._id}
                                    className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden"
                                >
                                    {/* Header de la carte */}
                                    <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-white p-2 rounded-lg border border-slate-200">
                                                <span className="font-mono font-bold text-slate-700">#{order.orderNumber}</span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                                <User className="w-4 h-4" />
                                                <span className="font-medium">
                            Client: {userFirstName} {userLastName} (ID: {userPublicId})
                        </span>
                                            </div>
                                        </div>

                                        <div
                                            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig.color}`}
                                        >
                                            <StatusIcon className="w-3 h-3" />
                                            {statusConfig.label.toUpperCase()}
                                        </div>
                                    </div>

                                    {/* Détails de la commande */}
                                    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        <div className="lg:col-span-2 space-y-4">
                                            <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                <Package className="w-4 h-4 text-indigo-500" />
                                                Détails de la commande ({order.items.length})
                                            </h4>
                                            <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                                                {order.items.map((item, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="flex justify-between items-center text-sm border-b border-slate-200 last:border-0 pb-3 last:pb-0"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <span className="font-medium text-slate-700">{item.quantity}x</span>
                                                            <span className="text-slate-600">{item.productName}</span>
                                                        </div>
                                                        <span className="font-medium text-slate-900">
                                    {formatPrice(item.price * item.quantity)}
                                </span>
                                                    </div>
                                                ))}
                                                <div className="flex justify-between items-center pt-3 mt-2 border-t border-slate-200 font-bold text-slate-900">
                                                    <span>Total</span>
                                                    <span className="text-lg text-indigo-600">{formatPrice(order.totalAmount)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Colonne Shipping & Actions */}
                                        <div className="space-y-6">
                                            {/* Shipping Info */}
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                    <MapPin className="w-4 h-4 text-rose-500" />
                                                    Livraison
                                                </h4>
                                                <div className="text-sm text-slate-600 space-y-1 pl-6">
                                                    <p className="font-medium text-slate-900">
                                                        {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                                                    </p>
                                                    <p>{order.shippingAddress.street}</p>
                                                    <p>
                                                        {order.shippingAddress.postalCode} {order.shippingAddress.city},{' '}
                                                        {order.shippingAddress.country}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Payment Info */}
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                    <CreditCard className="w-4 h-4 text-emerald-500" />
                                                    Paiement
                                                </h4>
                                                <div className="pl-6">
                            <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${
                                    order.paymentStatus === 'completed'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {order.paymentStatus === 'completed' ? 'Payé' : 'En attente'}
                            </span>
                                                </div>
                                            </div>

                                            {/* ACTIONS : mise à jour du statut */}
                                            <div className="space-y-3">
                                                <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                                    <Truck className="w-4 h-4 text-blue-500" />
                                                    Statut de la commande
                                                </h4>

                                                <select
                                                    value={order.status}
                                                    // AJOUT DE: as OrderStatus
                                                    onChange={(e) => handleStatusChange(order._id, e.target.value as OrderStatus)}
                                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                                >
                                                    {allowedStatuses.map((s) => (
                                                        <option key={s.value} value={s.value}>
                                                            {s.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                        </div>
                                    </div>
                                </div>
                            );
                        }))}

                        </div>
            </div>
        </div>
    );
}