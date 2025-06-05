"use server";

import Parser from "rss-parser";

// Define constants for default values and configuration
const DEFAULT_TITLE = "Kein Titel";
const DEFAULT_DATE = "Kein Datum";
const DEFAULT_SOURCE = "Unbekannte Quelle";
const SOURCE_SEPARATOR = " - ";

// Base URL for Google News RSS feed targeting Austrian economic news
const GOOGLE_NEWS_RSS_URL = "https://news.google.com/rss/search" +
    "?q=wirtschaft+OR+unternehmen+OR+industrie+OR+startup+OR+arbeitsmarkt+site:at" +
    "&hl=de-AT&gl=AT&ceid=AT:de";

export type NewsItem = {
    title: string;    // The main headline without source
    pubDate: string;  // Publication date
    source: string;   // Source of the news article
};

/**
 * Extracts the title and source from a Google News RSS title string
 * @param fullTitle The complete title from the RSS feed
 * @returns Object containing separated title and source
 */
function parseTitleAndSource(fullTitle: string): { title: string; source: string } {
    if (!fullTitle.includes(SOURCE_SEPARATOR)) {
        return {
            title: fullTitle,
            source: DEFAULT_SOURCE
        };
    }

    const lastSeparatorIndex = fullTitle.lastIndexOf(SOURCE_SEPARATOR);
    return {
        title: fullTitle.substring(0, lastSeparatorIndex),
        source: fullTitle.substring(lastSeparatorIndex + SOURCE_SEPARATOR.length)
    };
}

const parser = new Parser();

/**
 * Fetches and parses economic news from Google News RSS feed
 * @returns Array of parsed news items
 */
export const newsApiCall = async (): Promise<NewsItem[]> => {
    try {
        const feed = await parser.parseURL(GOOGLE_NEWS_RSS_URL);
        
        return feed.items.map((item) => {
            const fullTitle = item.title ?? DEFAULT_TITLE;
            const { title, source } = parseTitleAndSource(fullTitle);

            return {
                title,
                pubDate: item.pubDate ?? DEFAULT_DATE,
                source,
            };
        });

    } catch (error) {
        console.error("Fehler beim Laden des News-Feeds:", error);
        return [];
    }
};
