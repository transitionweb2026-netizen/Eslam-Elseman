import type { Metadata } from "next";
import { bodyMetadata, PageBody } from "@/components/sections/page-body";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  return bodyMetadata((await params).lang, "services");
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  return <PageBody lang={(await params).lang} page="services" />;
}
