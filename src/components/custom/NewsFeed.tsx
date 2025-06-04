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
    const [duration, setDuration] = useState("60s"); // fallback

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
        if (trackRef.current) {
            const vw = window.innerWidth;
            const width = trackRef.current.scrollWidth / 2;
            const vwPerSec = 70; // z.B. 1x Viewport-Breite pro Sekunde
            const seconds = width / vw * vwPerSec;
            setDuration(`${seconds}s`);
        }
    }, [news]);

    if (loading) {
        return (
            <div className={`${className} h-full flex justify-center items-center text-4xl`}>
                <p>Lade Newsfeed...</p>
            </div>
        );
    }

    const displayItems = [...news, ...news]; // dupliziert für Endlos-Loop

    return (
        <div className={`${className} scroll-wrapper h-full`}>
            <div
                ref={trackRef}
                className="scroll-track h-[65%] pt-1"
                style={{ animationDuration: duration }}
            >
                {displayItems.map((item, index) => (
                    <Card key={index} className="mr-3">
                        <CardContent className="pt-1 text-muted-foreground -mt-1">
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
