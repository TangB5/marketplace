import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Header from '@/components/layout/Header';
import AuthProvider from '@/components/providers/AuthProvider';
import './globals.css';
import Footer from "@/components/layout/Footer";

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'E-Commerce Platform',
    description: 'Une plateforme e-commerce moderne avec Next.js et Express',
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr">
        <body className={inter.className}>
        <AuthProvider>
            <Header />
            <main className="min-h-screen bg-gray-50">
                {children}
            </main>
            <Footer />
        </AuthProvider>
        </body>
        </html>
    );
}