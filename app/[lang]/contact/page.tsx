import type { Metadata } from "next";
import { bodyMetadata, PageBody } from "@/components/sections/page-body";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  return bodyMetadata((await params).lang, "contact");
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  return <PageBody lang={(await params).lang} page="contact" />;
}
