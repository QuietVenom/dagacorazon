import { ResourceHub } from "@/components/resource-hub";
import { pageMetadata } from "@/lib/page-metadata";

const texts = {
  title: { en: "Resources", es: "Recursos", pt: "Recursos" },
  description: {
    en: "The Daggerheart SRD adversaries, environments, and equipment in English, Spanish, and Portuguese, with your own creations, ready to search, copy, and take to the Table.",
    es: "Los adversarios, entornos y equipo del SRD de Daggerheart en español, inglés y portugués, junto con tus creaciones, listos para buscar, copiar y llevar a la Mesa.",
    pt: "Os adversários, ambientes e equipamentos do SRD de Daggerheart em português, inglês e espanhol, com as suas criações, prontos para buscar, copiar e levar à Mesa.",
  },
};

export const generateMetadata = () =>
  pageMetadata({ path: "/taller/recursos", ...texts });

export default function ResourcesPage() {
  return <ResourceHub />;
}
