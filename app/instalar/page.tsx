import type { Metadata } from "next";
import { InstallPage } from "@/components/app-install/install-page";
import { installCopy } from "@/components/app-install/copy";
import { t } from "@/lib/i18n-core";
import { getCurrentLanguage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getCurrentLanguage();
  return { title: `${t(installCopy.title, language)} — Dagacorazón` };
}

export default function Page() {
  return <InstallPage />;
}
