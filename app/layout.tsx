import type { Metadata, Viewport } from "next";
import { Cinzel, Crimson_Text, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { getCurrentLanguage } from "@/lib/i18n-server";
import { htmlLang, t, type LocalizedText } from "@/lib/i18n-core";
import { BRAND_COLORS } from "@/lib/brand-mark";
import { siteUrl } from "@/lib/site";
import { AppInstallProvider } from "@/components/app-install/app-install-provider";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { DiceRoller } from "@/components/dice-roller";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const crimson = Crimson_Text({
  variable: "--font-crimson",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const metadataText = {
  title: {
    en: "Dagacorazón — Daggerheart Homebrew Tools",
    es: "Dagacorazón — Homebrew de Daggerheart para LATAM",
    pt: "Dagacorazón — Homebrew de Daggerheart para a América Latina",
  },
  description: {
    en: "Create, share, and play Daggerheart homebrew in English, Spanish, and Portuguese: adversaries, colossi, environments, equipment, and a virtual game table.",
    es: "Crea, comparte y juega contenido casero de Daggerheart en español, inglés y portugués: adversarios, colosos, entornos, equipo y mesa de juego.",
    pt: "Crie, compartilhe e jogue conteúdo caseiro de Daggerheart em português, inglês e espanhol: adversários, colossos, ambientes, equipamentos e mesa de jogo.",
  },
} satisfies Record<string, LocalizedText>;

export async function generateMetadata(): Promise<Metadata> {
  const language = await getCurrentLanguage();
  const title = t(metadataText.title, language);
  const description = t(metadataText.description, language);

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    openGraph: { title, description, locale: htmlLang(language), type: "website" },
    twitter: { card: "summary_large_image", title, description },
    appleWebApp: {
      capable: true,
      title: "Dagacorazón",
      statusBarStyle: "black-translucent",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: BRAND_COLORS.abyss,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getCurrentLanguage();

  return (
    <html
      lang={htmlLang(language)}
      className={`${cinzel.variable} ${crimson.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        <LanguageProvider initialLanguage={language}>
          <AppInstallProvider>
            <SiteNav />
            <div className="flex-1">{children}</div>
            <SiteFooter />
            <DiceRoller />
          </AppInstallProvider>
        </LanguageProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
