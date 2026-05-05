import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Inter, DM_Sans } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AppProviders } from '@/components/app-providers';
import './globals.css';
const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
});
const dmSans = DM_Sans({
    subsets: ['latin'],
    variable: '--font-dm-sans',
});
export const metadata = {
    title: 'MedCare - Your Trusted Healthcare Partner',
    description: 'Comprehensive healthcare services with top doctors, modern clinics, and world-class hospitals. Book appointments online.',
    icons: {
        icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
        apple: '/apple-icon.png',
    },
};
export const viewport = {
    themeColor: '#0d9488',
};
export default function RootLayout({ children, }) {
    return (_jsx("html", { lang: "en", children: _jsx("body", { className: `${inter.variable} ${dmSans.variable} font-sans antialiased`, children: _jsxs(AppProviders, { children: [_jsx(Navbar, {}), _jsx("main", { children: children }), _jsx(Footer, {}), _jsx(Analytics, {})] }) }) }));
}
