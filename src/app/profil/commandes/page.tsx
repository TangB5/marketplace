import { Suspense } from "react";
import OrdersListe from "./OrdersList";

export default function OrdersPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    Chargement...
                </div>
            }
        >
            <OrdersListe />
        </Suspense>
    );
}
