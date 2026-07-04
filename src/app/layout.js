import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "../components/Providers"; // Yeni eklediğimiz Providers bileşeni

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Reeder Stok Paneli",
  description: "Reeder Teknoloji - Stok Yönetim Paneli",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        {/* Tüm uygulamayı React Query yetenekleriyle sarmalıyoruz */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}