"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { newsApiCall, NewsItem } from "../server-action/news-api-call";
import { formatDistanceToNow } from "date-fns";
import { de } from "date-fns/locale";

type NewsCardProps = {
    className?: string;
};

export default function NewsCard({ className }: NewsCardProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [duration, setDuration] = useState("60s");

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const data = await newsApiCall();
                if (isMounted) {
                    setNews(data);
                    setLoading(false);
                }
            } catch (error) {
                console.error("News API fetch error:", error);
            }
        };

        fetchData();
        const intervalId = setInterval(fetchData, 10 * 60 * 1000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, []);

    // Dynamische Dauer berechnen
    useEffect(() => {
        if (trackRef.current) {
            const totalWidth = trackRef.current.scrollWidth;
            const speedPxPerSecond = 30;
            const durationSeconds = totalWidth / 2 / speedPxPerSecond;
            setDuration(`${durationSeconds}s`);
        }
    }, [news]);

    if (loading) {
        return (
            <div className={`${className} h-full flex justify-center items-center text-4xl`}>
                <p>Lade Newsfeed...</p>
            </div>
        );
    }

    const displayItems = [...news, ...news];

    return (
        <div className={`${className} w-full overflow-hidden`}>
            <div className="scroll-wrapper">
                <div
                    ref={trackRef}
                    className="scroll-track"
                    style={{ animationDuration: duration }}
                >
                    {displayItems.map((item, index) => (
                        <Card key={index} className="h-full mx-2">
                            <CardContent className="pt-1 text-muted-foreground h-full">
                                <p className="text-2xl -mt-2">
                                    {formatDistanceToNow(new Date(item.pubDate), {
                                        addSuffix: true,
                                        locale: de,
                                    })}
                                </p>
                                <p className="text-3xl text-foreground whitespace-nowrap">
                                    {item.title}
                                </p>
                                <p className="text-xl">{item.source}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}