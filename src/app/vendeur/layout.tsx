'use client';

import { SellerRouteGuard } from '@/components/guards/SellerRouteGuard';

export default function VendeurLayout({
                                          children,
                                      }: {
    children: React.ReactNode;
}) {
    return (
        <SellerRouteGuard>
            {children}
        </SellerRouteGuard>
    );
}
