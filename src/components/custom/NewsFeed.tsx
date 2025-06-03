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
    const containerRef = useRef<HTMLDivElement>(null);
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);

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

    useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const speedRatio = 0.005; // 0.1% des Viewports pro Schritt
    const intervalTime = 30; // ms

    const scroll = () => {
        const dynamicStep = container.clientWidth * speedRatio;
        container.scrollLeft += dynamicStep;

        if (container.scrollLeft >= container.scrollWidth / 2) {
            container.scrollLeft = 0;
        }
    };

    const intervalId = setInterval(scroll, intervalTime);

    return () => clearInterval(intervalId);
}, [news]);

    if (loading) {
        return (
            <div className={`${className} h-full flex justify-center items-center text-4xl`}>
                <p>Lade Newsfeed...</p>
            </div>
        );
    }

    const displayItems = [...news, ...news]; // doppelt für Endlosschleife

    return (
        <div
            ref={containerRef}
            className={`${className} w-full overflow-x-auto whitespace-nowrap scroll-smooth no-scrollbar`}
        >
            <div className="flex flex-nowrap gap-3 h-[72%]">
                {displayItems.map((item, index) => (
                    <Card key={index}>
                        <CardContent className="pt-1 text-muted-foreground">
                            <p className="text-2xl">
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
    );
}