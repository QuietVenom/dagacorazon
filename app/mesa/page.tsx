import { TableCanvas } from "@/components/table-canvas";
import { pageMetadata } from "@/lib/page-metadata";

const texts = {
  title: { en: "Table", es: "La Mesa", pt: "A Mesa" },
  description: {
    en: "A free canvas for your Daggerheart session: tokens, images, and your creations ready for the encounter.",
    es: "Un lienzo libre para tu sesión de Daggerheart: tokens, imágenes y tus creaciones listas para el encuentro.",
    pt: "Uma tela livre para a sua sessão de Daggerheart: tokens, imagens e suas criações prontas para o encontro.",
  },
};

export const generateMetadata = () => pageMetadata({ path: "/mesa", ...texts });

export default function TablePage() {
  return <TableCanvas />;
}
