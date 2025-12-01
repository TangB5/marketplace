'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    UserCircle,
    Store
} from 'lucide-react';


const NAV_ITEMS = [
    {
        href: '/vendeur/tableau-de-bord',
        label: 'Vue d\'ensemble',
        icon: LayoutDashboard,
        exact: true
    },
    {
        href: '/vendeur/produits',
        label: 'Produits',
        icon: Package,
        exact: false
    },
    {
        href: '/vendeur/commandes',
        label: 'Commandes',
        icon: ShoppingCart,
        exact: false
    },
    {
        href: '/profil',
        label: 'Paramètres',
        icon: UserCircle,
        exact: false
    },
];

export default function SellerNav() {
    const pathname = usePathname()!;

    // Fonction utilitaire pour vérifier si l'onglet est actif
    const isActiveLink = (itemHref: string, isExact: boolean) => {
        if (isExact) {
            return pathname === itemHref;
        }
        return pathname.startsWith(itemHref);
    };

    return (
        <nav className="mb-8 border-b border-slate-200 bg-white/50 backdrop-blur-sm sticky top-0 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 sm:bg-transparent sm:static">
            <div className="flex overflow-x-auto gap-8 no-scrollbar scroll-smooth">
                {NAV_ITEMS.map((item) => {
                    const isActive = isActiveLink(item.href, item.exact);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`
                                group flex items-center gap-2 py-4 px-1 border-b-2 text-sm font-medium whitespace-nowrap transition-all duration-200
                                ${
                                isActive
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                            }
                            `}
                        >
                            <Icon
                                className={`w-4 h-4 transition-colors duration-200 ${
                                    isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                                }`}
                            />
                            {item.label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}