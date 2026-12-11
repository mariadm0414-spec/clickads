import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

// Manual de marca ClickAds: Outfit para titulares (600/700/800), Inter para interfaz y texto (400/500/600).
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], display: "swap", weight: ["600", "700", "800", "900"], variable: "--font-outfit" });

export const viewport: Viewport = {
    themeColor: "#0C0D11",
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
};

const title = "ClickAds · Del producto al anuncio en un clic";
const description = "Crea anuncios que venden para tu ecommerce en minutos, sin depender de un diseñador ni de una agencia. Creativos listos para Meta Ads y TikTok Ads.";

export const metadata: Metadata = {
    metadataBase: new URL("https://clickads.tech"),
    title,
    description,
    keywords: ["Creativos IA", "Ecommerce", "Dropshipping", "Meta Ads", "TikTok Ads", "Generador de Anuncios"],
    authors: [{ name: "ClickAds" }],
    openGraph: {
        title,
        description,
        url: "https://clickads.tech",
        siteName: "ClickAds",
        images: [
            {
                url: "/brand/isotipo-512.png",
                width: 512,
                height: 512,
                alt: "ClickAds",
            },
        ],
        locale: "es_ES",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ["/brand/isotipo-512.png"],
    },
    icons: {
        icon: [
            { url: "/brand/isotipo.svg", type: "image/svg+xml" },
            { url: "/brand/isotipo-512.png", type: "image/png", sizes: "512x512" },
        ],
        apple: "/brand/apple-touch-icon.png",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" className={`${inter.className} ${inter.variable} ${outfit.variable}`}>
            <body style={{ backgroundColor: "#0C0D11", color: "#fff" }}>{children}</body>
        </html>
    );
}
