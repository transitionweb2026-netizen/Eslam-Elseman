import type { Metadata } from "next";
import { bodyMetadata, PageBody } from "@/components/sections/page-body";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  return bodyMetadata((await params).lang, "home");
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  return <PageBody lang={(await params).lang} page="home" />;
}
