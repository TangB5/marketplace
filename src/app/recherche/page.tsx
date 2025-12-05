// app/recherche/page.tsx
import { Suspense } from "react";
import SearchPageClient from "./SearchPageClient";

export const dynamic = "force-dynamic"; // évite cache + renforce sécurité

export default function SearchPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center">
                    Chargement…
                </div>
            }
        >
            <SearchPageClient />
        </Suspense>
    );
}
