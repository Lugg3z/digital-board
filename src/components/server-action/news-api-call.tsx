"use server";

import Parser from "rss-parser";

export type NewsItem = {
    title: string;
    pubDate: string;
    source: string;
};

const parser = new Parser();

export const newsApiCall = async (): Promise<NewsItem[]> => {
    const feedUrl = "https://news.google.com/rss/search?q=wirtschaft+OR+unternehmen+OR+industrie+OR+startup+OR+arbeitsmarkt+site:at&hl=de-AT&gl=AT&ceid=AT:de";

    try {
        const feed = await parser.parseURL(feedUrl);
        const newsItems: NewsItem[] = feed.items.map((item) => {
            const fullTitle = item.title ?? "Kein Titel";
            const [titleWithoutSource, source] = fullTitle.includes(" - ")
                ? [fullTitle.substring(0, fullTitle.lastIndexOf(" - ")), fullTitle.substring(fullTitle.lastIndexOf(" - ") + 3)]
                : [fullTitle, "Unbekannte Quelle"];

            return {
                title: titleWithoutSource,
                pubDate: item.pubDate ?? "Kein Datum",
                source: source,
            };
        });

        return newsItems;
    } catch (error) {
        console.error("Fehler beim Laden des Feeds:", error);
        return [];
    }
};
