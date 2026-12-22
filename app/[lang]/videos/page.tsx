import type { Metadata } from "next";
import { bodyMetadata, PageBody } from "@/components/sections/page-body";

export async function generateMetadata({ params }: PageProps<"/[lang]/videos">): Promise<Metadata> {
  return bodyMetadata((await params).lang, "videos");
}

export default async function VideosPage({ params }: PageProps<"/[lang]/videos">) {
  return <PageBody lang={(await params).lang} page="videos" />;
}
