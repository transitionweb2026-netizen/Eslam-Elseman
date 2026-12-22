import type { UiTexts } from "@/lib/cms/interface-texts";
import type { Picture } from "./images";
import type { VideoSource } from "./video";

type Related = { name: string; href: string } | null;

/** Serializable shapes passed to the (client) media libraries. */
export type VideoItem = {
  id: string;
  slug: string;
  number: string;
  topic: string;
  topicLabel: string;
  title: string;
  description: string;
  cover: Picture;
  /** Null until the recording is published — the cover is shown instead. */
  source: VideoSource | null;
  duration: string | null;
  related: Related;
};

export type ArticleItem = {
  id: string;
  number: string;
  topic: string;
  topicLabel: string;
  title: string;
  excerpt: string;
  points: string[];
  /** Card image. */
  image: Picture;
  /** Large image of the popup and the article page. */
  cover: Picture;
  /** Formatted publication date. */
  date: string | null;
  minutes: number | null;
  /** Page with the full text, once it is written. */
  url: string | null;
  published: boolean;
  related: Related;
  featured: boolean;
};

export type TopicOption = { id: string; label: string; count: number };

/** Topics that have at least one of the listed items. */
export const topicsOf = (topics: TopicOption[], items: { topic: string }[]): TopicOption[] =>
  topics.map((topic) => ({ ...topic, count: items.filter((item) => item.topic === topic.id).length })).filter((topic) => topic.count > 0);

/** Labels for the video popup. */
export const videoLabels = (t: UiTexts) => ({
  close: t.common.close,
  planned: t.videos.planned,
  related: t.videos.related,
  watch: t.videos.watch,
  book: t.popup.book,
  soon: t.videos.soon,
});
export type VideoLabels = ReturnType<typeof videoLabels>;

/** Labels for article cards and the article summary popup. */
export const articleLabels = (t: UiTexts) => ({
  close: t.common.close,
  planned: t.articles.planned,
  read: t.articles.read,
  summary: t.articles.summary,
  points: t.articles.points,
  fullSoon: t.articles.fullSoon,
  minutes: t.articles.minutes,
  related: t.videos.related,
  book: t.popup.book,
});
export type ArticleLabels = ReturnType<typeof articleLabels>;
