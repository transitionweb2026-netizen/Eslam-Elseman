import type { Metadata } from "next";
import { bodyMetadata, PageBody } from "@/components/sections/page-body";

export async function generateMetadata({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> {
  return bodyMetadata((await params).lang, "articles");
}

export default async function ArticlesPage({ params }: PageProps<"/[lang]/articles">) {
  return <PageBody lang={(await params).lang} page="articles" />;
}
