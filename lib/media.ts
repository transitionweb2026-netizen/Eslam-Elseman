import {
  articles,
  isArticlePublished,
  isVideoPublished,
  mediaTopics,
  videos,
  type MediaTopic,
} from "@/content/media";
import type { Dictionary } from "@/content/dictionaries/ar";
import { services } from "@/content/services";
import type { Locale } from "@/content/types";
import { picture, type Picture } from "./images";
import { anchors, pageHref } from "./site";
import { parseVideo, type VideoSource } from "./video";

type Related = { name: string; href: string } | null;

/** Serializable shapes passed to the (client) media libraries. */
export type VideoItem = {
  id: string;
  number: string;
  topic: MediaTopic;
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
  topic: MediaTopic;
  topicLabel: string;
  title: string;
  excerpt: string;
  points: string[];
  image: Picture;
  /** Formatted publication date. */
  date: string | null;
  minutes: number | null;
  url: string | null;
  published: boolean;
  related: Related;
};

export type TopicOption = { id: MediaTopic; label: string; count: number };

/** Labels for the video popup. */
export function videoLabels(t: Dictionary) {
  return {
    close: t.a11y.close,
    planned: t.videos.planned,
    related: t.videos.related,
    book: t.cta.primary,
    soon: t.videos.soon,
  };
}

/** Labels for article cards and the article summary popup. */
export function articleLabels(t: Dictionary) {
  return {
    close: t.a11y.close,
    planned: t.articles.planned,
    read: t.articles.read,
    summary: t.articles.summary,
    points: t.articles.points,
    fullSoon: t.articles.fullSoon,
    minutes: t.articles.minutes,
    related: t.videos.related,
    book: t.cta.primary,
  };
}

export type ArticleLabels = ReturnType<typeof articleLabels>;

const topicLabel = (locale: Locale, topic: MediaTopic) =>
  mediaTopics.find((t) => t.id === topic)?.label[locale] ?? topic;

const related = (locale: Locale, serviceId?: string): Related => {
  const service = serviceId ? services.find((s) => s.id === serviceId) : undefined;
  return service
    ? {
        name: service.name[locale],
        href: pageHref(locale, "services", { query: { procedure: service.id }, hash: anchors.procedures }),
      }
    : null;
};

export function videoItems(locale: Locale): VideoItem[] {
  // Published videos first, in their listed order.
  const ordered = [...videos.filter(isVideoPublished), ...videos.filter((v) => !isVideoPublished(v))];
  return ordered.map((video, i) => ({
    id: video.id,
    number: String(i + 1).padStart(2, "0"),
    topic: video.topic,
    topicLabel: topicLabel(locale, video.topic),
    title: video.title[locale],
    description: video.description[locale],
    cover: picture(video.cover, locale),
    source: parseVideo(video.src, video.orientation),
    duration: video.duration,
    related: related(locale, video.serviceId),
  }));
}

export function articleItems(locale: Locale): ArticleItem[] {
  const format = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", { dateStyle: "long" });
  const published = articles
    .filter(isArticlePublished)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const ordered = [...published, ...articles.filter((a) => !isArticlePublished(a))];
  return ordered.map((article, i) => ({
    id: article.id,
    number: String(i + 1).padStart(2, "0"),
    topic: article.topic,
    topicLabel: topicLabel(locale, article.topic),
    title: article.title[locale],
    excerpt: article.excerpt[locale],
    points: article.points[locale],
    image: picture(article.image, locale),
    date: article.publishedAt ? format.format(new Date(article.publishedAt)) : null,
    minutes: article.readingMinutes,
    url: article.url,
    published: isArticlePublished(article),
    related: related(locale, article.serviceId),
  }));
}

export function topicOptions(locale: Locale, items: { topic: MediaTopic }[]): TopicOption[] {
  return mediaTopics
    .map((t) => ({ id: t.id, label: t.label[locale], count: items.filter((item) => item.topic === t.id).length }))
    .filter((t) => t.count > 0);
}
