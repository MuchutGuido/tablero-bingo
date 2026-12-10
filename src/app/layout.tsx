import type { Metadata } from "next";
import { SCRIPT_TEMA } from "@/lib/tema.mjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bingo",
  description: "Bingo interactivo con tablero en vivo y modo claro/oscuro.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: SCRIPT_TEMA agrega la clase del tema antes de hidratar.
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
