import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Minha Vida Financeira — Organize, Economize e Invista", template: "%s · Minha Vida Financeira" },
  description: "Plataforma de educação e organização financeira: saia das dívidas, monte sua reserva de emergência e aprenda a investir do zero.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0d2242", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
