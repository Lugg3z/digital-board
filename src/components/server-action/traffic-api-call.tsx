"use server";

import axios from "axios";
import Parser from "rss-parser";

export type TrafficMessage = {
  title: string;
  updated: string;
  rawContent: string;
  road: string;
  direction: string;
  location: string;
  reason: string;
  duration: string;
};

const parser = new Parser();

export const trafficApiCall = async (): Promise<TrafficMessage[]> => {
  try {
    const response = await axios.get(
      "https://publiccontent.asfinag.at/rss/feed/de/trafficmessages",
      { responseType: "text" }
    );

    const feed = await parser.parseString(response.data);

    const messages: TrafficMessage[] = feed.items.map((item) => {
      const content = item.content || item.contentSnippet || "";
      const parts = content.split(",");

      const road = parts[0]?.trim() ?? "";
      const direction = parts[1]?.trim() ?? "";
      const location = parts[2]?.trim() ?? "";
      const reasonAndDuration = parts.slice(3).join(",").trim();

      const [reasonPart, durationPart] = reasonAndDuration.split("Voraussichtliche Dauer:");
      const reason = reasonPart?.trim().replace(/,\s*$/, "") ?? "";
      const duration = durationPart?.trim() ?? "";

      return {
        title: `${road} – ${item.title || ""}`,
        updated: item.pubDate || "",
        rawContent: content,
        road,
        direction,
        location,
        reason,
        duration,
      };
    });

    return messages;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error("Error fetching data: " + error.message);
    } else {
      throw new Error("Unknown error while fetching traffic data.");
    }
  }
};