import { notFound } from "next/navigation";
import { schemas, schemaBySlug } from "@/lib/creators";
import { BrewCreator } from "@/components/brew-creator";
import { pageMetadata } from "@/lib/page-metadata";

export function generateStaticParams() {
  return schemas.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const schema = schemaBySlug(slug);
  if (!schema) return {};
  return pageMetadata({
    path: `/taller/${schema.slug}`,
    title: schema.title,
    description: schema.subtitle,
  });
}

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const schema = schemaBySlug(slug);
  if (!schema) notFound();

  return <BrewCreator schema={schema} />;
}
