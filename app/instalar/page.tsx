import { InstallPage } from "@/components/app-install/install-page";
import { installCopy } from "@/components/app-install/copy";
import { pageMetadata } from "@/lib/page-metadata";

export const generateMetadata = () =>
  pageMetadata({ path: "/instalar", title: installCopy.title });

export default function Page() {
  return <InstallPage />;
}
