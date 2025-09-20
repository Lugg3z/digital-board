"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import { Arrival, sbahnApiCall } from "@/components/server-action/sbahn-api-call";
import { SBahnDestinationGroup } from "./SBahnDestinationGroup";
import { cn } from "@/lib/utils";

// Constants for animation and data fetching
const PIXELS_PER_SECOND = 100; // Pixels to scroll per second (consistent across screen sizes)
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
    const [pendingArrivals, setPendingArrivals] = useState<Arrival[] | null>(null);
    const [animationDuration, setAnimationDuration] = useState("60s");
    const [shouldAnimate, setShouldAnimate] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Fetch arrival data at regular intervals
    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await sbahnApiCall(stopid, duration);
                if (!isAnimating) {
                    setArrivals(data);
                } else {
                    setPendingArrivals(data);
                }
            } catch (error) {
                console.error("Fehler beim Laden der SBahn-Daten:", error);
                setArrivals(null);
                setPendingArrivals(null);
            }
        };

        fetchData();
        const intervalId = setInterval(fetchData, REFRESH_INTERVAL);
        return () => clearInterval(intervalId);
    }, [stopid, duration, isAnimating]);    // Handle animation completion
    const handleAnimationEnd = () => {
        setIsAnimating(false);
        if (pendingArrivals) {
            setArrivals(pendingArrivals);
            setPendingArrivals(null);
        }
    };    // Calculate animation duration
    useEffect(() => {
        if (!trackRef.current || !wrapperRef.current) return;

        const scrollHeight = trackRef.current.scrollHeight;
        const wrapperHeight = wrapperRef.current.clientHeight;
        
        // Only calculate duration if content is taller than container
        if (scrollHeight > wrapperHeight) {
            // Calculate how long it should take to scroll based on fixed pixel speed
            const seconds = Math.round(scrollHeight / PIXELS_PER_SECOND);
   
            setAnimationDuration(`${seconds}s`);
            setShouldAnimate(true);
        } else {
            setShouldAnimate(false);
        }
    }, [arrivals]);// Handle animation start
    const handleAnimationStart = () => {
        setIsAnimating(true);
    };    // Render empty state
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
        );    return (
        <Card className={cn("h-full w-full", className)}>
            <CardHeader className="-mb-5">
                <CardTitle className="text-3xl pb-3 border-b-2">
                    {fallBackName}
                </CardTitle>
            </CardHeader>
            <div 
                className={cn(
                    "w-full h-full vertical-scroll-wrapper",
                    "transform-gpu" // Force GPU acceleration
                )} 
                ref={wrapperRef}
            >
                <div
                    className={cn(
                        shouldAnimate && "vertical-scroll-track",
                        "transform-gpu" // Force GPU acceleration
                    )}
                    ref={trackRef}
                    style={{
                        animationDuration,
                        willChange: shouldAnimate ? 'transform' : 'auto',
                    }}
                    onAnimationStart={handleAnimationStart}
                    onAnimationEnd={handleAnimationEnd}
                >
                    <CardContent>
                        {filteredGroupedArrivals.map(([destination, arrivals], index) => (
                            <SBahnDestinationGroup
                                key={`${destination}-${index}-${arrivals[0]?.when ?? "unknown"}`}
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