"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { trafficApiCall, TrafficMessage } from "@/components/server-action/traffic-api-call";
import { RoadMessages } from "./RoadMessages";

// Constants
const SCROLL_SPEED = 12; // Viewport heights per second
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes
const DEFAULT_DURATION = "60s";

interface TrafficCardProps {
    className?: string;
}

interface GroupedMessages {
    [road: string]: TrafficMessage[];
}

export default function TrafficCard({ className }: TrafficCardProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [messages, setMessages] = useState<TrafficMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [duration, setDuration] = useState(DEFAULT_DURATION);
    // Fetch traffic data
    const fetchData = useCallback(async () => {
        try {
            const data = await trafficApiCall();
            setMessages(data);
            setLoading(false);
            setError(null);
        } catch (error) {
            console.error("Traffic API fetch error:", error);
            setError("Fehler beim Laden der Verkehrsmeldungen");
            setLoading(false);
        }
    }, []);

    // Initialize data fetching and refresh interval
    useEffect(() => {
        fetchData();
        const intervalId = setInterval(fetchData, REFRESH_INTERVAL);
        return () => clearInterval(intervalId);
    }, [fetchData]);

    // Calculate animation duration based on content height
    useEffect(() => {
        if (!trackRef.current) return;

        const vh = window.innerHeight;
        const scrollHeight = trackRef.current.scrollHeight;
        const seconds = scrollHeight / vh * SCROLL_SPEED;
        setDuration(`${seconds}s`);
    }, [messages]);

    // Group messages by road
    const groupedMessages = useMemo(() => {
        return messages.reduce((acc, msg) => {
            if (!acc[msg.road]) acc[msg.road] = [];
            acc[msg.road].push(msg);
            return acc;
        }, {} as GroupedMessages);
    }, [messages]);

    // Handle loading and error states
    if (loading) {
        return (
            <div className={cn("h-full flex justify-center items-center text-4xl", className)}>
                <p>Lade Verkehrsmeldungen...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={cn("h-full flex justify-center items-center text-4xl text-red-500", className)}>
                <p>{error}</p>
            </div>
        );
    }

    // Create duplicated content for continuous scrolling
    const content = [...Array(2)].flatMap((_, repeatIndex) =>
        Object.entries(groupedMessages).map(([road, roadMessages], index) => (
            <RoadMessages
                key={`${repeatIndex}-${index}`}
                road={road}
                messages={roadMessages}
                repeatIndex={repeatIndex}
                index={index}
            />
        ))
    );

    return (
        <div className={cn("vertical-scroll-wrapper", className)}>
            <div
                className="vertical-scroll-track"
                ref={trackRef}
                style={{ animationDuration: duration }}
            >
                {content}
            </div>
        </div>
    );
}