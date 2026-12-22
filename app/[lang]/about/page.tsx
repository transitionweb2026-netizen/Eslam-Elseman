import type { Metadata } from "next";
import { bodyMetadata, PageBody } from "@/components/sections/page-body";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  return bodyMetadata((await params).lang, "about");
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  return <PageBody lang={(await params).lang} page="about" />;
}
