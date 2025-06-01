"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { newsApiCall, NewsItem } from "../server-action/news-api-call";
import { formatDistanceToNow } from "date-fns";
import { de } from 'date-fns/locale';
import { Separator } from "@radix-ui/react-separator";


type NewsCardProps = {
    className?: string;
};

export default function NewsCard({ className }: NewsCardProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollPositionRef = useRef(0);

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

        const intervalId = setInterval(fetchData, 10 * 60 * 1000); // alle 10 Minuten

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let scrollSpeed = 0.4;
        let rafId: number;

        const scroll = () => {
            if (!container) return;

            scrollPositionRef.current += scrollSpeed;
            container.scrollLeft = Math.floor(scrollPositionRef.current);

            if (scrollPositionRef.current >= container.scrollWidth / 2) {
                scrollPositionRef.current = 0;
                container.scrollLeft = 0;
            }

            rafId = requestAnimationFrame(scroll);
        };

        rafId = requestAnimationFrame(scroll);

        return () => cancelAnimationFrame(rafId);
    }, [news]);

    if (loading) {
        return (
            <div className={`${className} h-full flex justify-center items-center text-4xl`}>
                <p>Lade Newsfeed...</p>
            </div>
        );
    }

    const displayItems = [...news, ...news]; // doppelt für Endlos-Scroll-Effekt

    return (
        <div
            ref={containerRef}
            className={`${className} no-scrollbar w-full overflow-x-auto pb-3`}
        >
            <div className="flex flex-nowrap gap-3 h-[72%]">
                {displayItems.map((item, index) => (
                    <Card key={index} className="h-full">
                        <CardContent className="text-muted-foreground pt-1">
                            <p className="text-muted-foreground text-2xl">
                                {formatDistanceToNow(new Date(item.pubDate), { addSuffix: true, locale: de})}
                            </p>
                            <p className="text-3xl text-foreground whitespace-nowrap">
                                {item.title}
                            </p>
                            <p className="text-xl">
                                {item.source}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}