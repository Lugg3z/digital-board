"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import { Arrival, sbahnApiCall } from "@/components/server-action/sbahn-api-call";
import { SBahnDestinationGroup } from "./SBahnDestinationGroup";
import { cn } from "@/lib/utils";

// Constants for animation and data fetching
const SCROLL_SPEED = 25; // Viewport height per second
const PAUSE_DURATION = 2; // Seconds to pause at the end
const REFRESH_INTERVAL = 65000; // Milliseconds between API calls

interface SBahnCardProps {
    stopid: string;             // Station ID for the API
    className?: string;         // Additional CSS classes
    fallBackName: string;       // Station name to display
    fallBackPlatform?: string;  // Default platform if none available
    filter?: string;           // Filter string for destinations
    duration: number;          // How far in advance to fetch arrivals
}

export function SBahnCard({
    stopid,
    className,
    fallBackName,
    fallBackPlatform,
    filter,
    duration
}: SBahnCardProps) {
    const [arrivals, setArrivals] = useState<Arrival[] | null>(null);
    const [animationDuration, setAnimationDuration] = useState("60s");
    const trackRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [shouldAnimate, setShouldAnimate] = useState(false);

    // Fetch arrival data at regular intervals
    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await sbahnApiCall(stopid, duration);
                setArrivals(data);
            } catch (error) {
                console.error("Fehler beim Laden der SBahn-Daten:", error);
                setArrivals(null);
            }
        };

        fetchData();
        const intervalId = setInterval(fetchData, REFRESH_INTERVAL);
        return () => clearInterval(intervalId);
    }, [stopid, duration]);

    // Calculate animation duration based on content height
    useEffect(() => {
        if (!trackRef.current || !wrapperRef.current) return;

        const scrollHeight = trackRef.current.scrollHeight;
        const vh = window.innerHeight;
        const scrollSeconds = scrollHeight / vh * SCROLL_SPEED;
        const totalDuration = scrollSeconds + PAUSE_DURATION;
        
        setAnimationDuration(`${totalDuration}s`);

        const wrapperHeight = wrapperRef.current.clientHeight;
        setShouldAnimate(scrollHeight > wrapperHeight);
    }, [arrivals]);    // Render empty state
    if (!arrivals || arrivals.length === 0) {
        return (
            <Card className={className}>
                <CardTitle className="text-3xl ml-5 flex flex-col">
                    <span>{fallBackName}</span>
                    <span className="text-muted-foreground">
                        {fallBackPlatform ? `» Gleis ${fallBackPlatform}` : "Keine Ankünfte"}
                    </span>
                </CardTitle>
                <CardContent>
                    <span className="text-3xl">Keine aktuellen Ankünfte!</span>
                </CardContent>
            </Card>
        );
    }

    // Group arrivals by destination
    const groupedArrivals = arrivals.reduce<Record<string, Arrival[]>>((groups, arrival) => {
        const destination = arrival.provenance ?? "Unbekannt";
        if (!groups[destination]) groups[destination] = [];
        groups[destination].push(arrival);
        return groups;
    }, {});

    // Filter destinations if a filter is provided
    const filteredGroupedArrivals = Object.entries(groupedArrivals)
        .filter(([destination]) => 
            !filter || !destination.toLowerCase().includes(filter.toLowerCase())
        );

    return (
        <Card className={cn("h-full w-full", className)}>
            <CardHeader className="-mb-5">
                <CardTitle className="text-3xl pb-3 border-b-2">
                    {fallBackName}
                </CardTitle>
            </CardHeader>
            <div className="w-full h-full vertical-scroll-wrapper" ref={wrapperRef}>
                <div
                    className={shouldAnimate ? "vertical-scroll-track-reset" : ""}
                    ref={trackRef}
                    style={{ animationDuration }}
                >
                    <CardContent>
                        {filteredGroupedArrivals.map(([destination, arrivals], index) => (
                            <SBahnDestinationGroup
                                key={`${destination}-${index}`}
                                destination={destination}
                                arrivals={arrivals}
                            />
                        ))}
                    </CardContent>
                </div>
            </div>
        </Card>
    );
}