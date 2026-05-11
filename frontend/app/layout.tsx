import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "@rainbow-me/rainbowkit/styles.css";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "CardForge",
  description: "Marketplace descentralizado para cartas coleccionables como NFTs en Sepolia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full bg-bg-primary text-text-primary">
        <ClerkProvider>
          <AppProviders>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="mx-auto flex w-full max-w-7xl flex-1 px-4 pb-16 pt-10 sm:px-6 lg:px-8">
                <div className="page-shell">{children}</div>
              </main>
              <Footer />
            </div>
          </AppProviders>
        </ClerkProvider>
      </body>
    </html>
  );
}
