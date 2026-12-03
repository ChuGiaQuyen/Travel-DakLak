import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Đắk Lắk Travel - Khám phá đại ngàn, Chạm đến bản sắc",
    template: "%s | Đắk Lắk Travel",
  },
  description:
    "Nền tảng thông tin và hỗ trợ du lịch tỉnh Đắk Lắk. Khám phá điểm đến, văn hóa, ẩm thực, lưu trú và tạo lịch trình cá nhân hóa bằng AI.",
  keywords: [
    "Đắk Lắk",
    "du lịch",
    "travel",
    "Buôn Ma Thuột",
    "hồ Lắk",
    "thác Dray Nur",
    "vườn quốc gia Yok Đôn",
    "cà phê",
    "văn hóa Tây Nguyên",
  ],
  authors: [{ name: "Đắk Lắk Travel" }],
  creator: "Đắk Lắk Travel",
  publisher: "Đắk Lắk Travel",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "https://daklak-travel.vn",
    siteName: "Đắk Lắk Travel",
    title: "Đắk Lắk Travel - Khám phá đại ngàn, Chạm đến bản sắc",
    description:
      "Nền tảng thông tin và hỗ trợ du lịch tỉnh Đắk Lắk. Khám phá điểm đến, văn hóa, ẩm thực, lưu trú và tạo lịch trình cá nhân hóa bằng AI.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Đắk Lắk Travel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Đắk Lắk Travel",
    description: "Khám phá đại ngàn, Chạm đến bản sắc - Nền tảng du lịch thông minh tỉnh Đắk Lắk",
    images: ["/og-image.jpg"],
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: "#173f35",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${roboto.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--color-cream)] text-[var(--color-text-primary)]">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}