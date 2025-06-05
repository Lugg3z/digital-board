"use client";

import React, { useEffect, useRef, useState } from "react";
import { useNewsFeed } from "@/hooks/useNewsFeed";
import { NewsItemCard } from "./NewsItemCard";

type NewsFeedProps = {
    className?: string;
};

const VIEWPORT_SPEED = 70; // Viewport width per second

export default function NewsFeed({ className }: NewsFeedProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const { news, loading } = useNewsFeed();
    const [duration, setDuration] = useState("60s"); // fallback

    // Calculate animation duration based on content width
    useEffect(() => {
        if (!trackRef.current) return;
        
        const viewportWidth = window.innerWidth;
        const contentWidth = trackRef.current.scrollWidth / 2;
        const durationInSeconds = (contentWidth / viewportWidth) * VIEWPORT_SPEED;
        
        setDuration(`${durationInSeconds}s`);
    }, [news]);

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

    const displayItems = [...news, ...news]; // dupliziert für Endlos-Loop    const displayItems = [...news, ...news]; // duplicate for infinite loop

    return (
        <div className={`${className} scroll-wrapper h-full`}>
            <div
                ref={trackRef}
                className="scroll-track h-[65%] pt-1"
                style={{ animationDuration: duration }}
            >
                {displayItems.map((item, index) => (
                    <NewsItemCard key={index} item={item} />
                ))}
            </div>
        </div>
    );
}
