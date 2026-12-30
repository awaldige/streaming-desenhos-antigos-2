import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Desenhos Antigos | Os clássicos nunca morrem",
  description: "Reviva os desenhos clássicos que marcaram gerações.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
