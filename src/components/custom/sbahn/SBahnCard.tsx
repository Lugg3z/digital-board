"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import { Arrival } from "@/components/server-action/sbahn-api-call";
import { SBahnDestinationGroup } from "./SBahnDestinationGroup";
import { cn } from "@/lib/utils";
import {useSbahnArrivals} from "@/hooks/useSbahnArrivals";

interface SBahnCardProps {
    stopid: string;             // Station ID for the API
    className?: string;         // Additional CSS classes
    fallBackName: string;       // Station name to display
    fallBackPlatform?: string;  // Default platform if none available
    filter?: string;           // Filter string for destinations
    fetchDuration: number;          // How far in advance to fetch arrivals
}

export function SBahnCard({
    stopid,
    className,
    fallBackName,
    fallBackPlatform,
    filter,
    fetchDuration
}: SBahnCardProps) {
    const [duration, setDuration] = useState("60s");
    const {sbahnArrivals, loading } = useSbahnArrivals(stopid, fetchDuration);
    const [shouldAnimate, setShouldAnimate] = useState(false);

    const trackRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if(!trackRef.current || !wrapperRef.current){
            return;
        }

        const scrollSpeed = 8;
        const vh = wrapperRef.current.clientHeight;
        const scrollHeight = trackRef.current.scrollHeight;
        const seconds = scrollHeight / vh * scrollSpeed;
        setDuration(`${seconds}s`);

        setShouldAnimate(scrollHeight > vh);
    }, [sbahnArrivals]);

    if (!sbahnArrivals || sbahnArrivals.length === 0 || loading) {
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

    const groupedArrivals = sbahnArrivals.reduce<Record<string, Arrival[]>>((groups, arrival) => {
        const destination = arrival.provenance ?? "Unbekannt";
        if (!groups[destination]) groups[destination] = [];
        groups[destination].push(arrival);
        return groups;
    }, {});

    let filteredGroupedArrivals = Object.entries(groupedArrivals).filter(([destination]) =>
        !filter || !destination.toLowerCase().includes(filter.toLowerCase()));

    if(shouldAnimate){
        filteredGroupedArrivals = [...filteredGroupedArrivals, ...filteredGroupedArrivals];
    }

    return (
        <Card className={cn("h-full w-full", className)}>
        <CardHeader className="-mb-5">
            <CardTitle className="text-3xl pb-3 border-b-2">
                {fallBackName}
            </CardTitle>
        </CardHeader>
        <div
            className={cn("w-full h-full vertical-scroll-wrapper", "transform-gpu")}
            ref={wrapperRef}
        >
            <div
                className={cn(shouldAnimate && "vertical-scroll-track", "transform-gpu")}
                ref={trackRef}
                style={{animationDuration: duration}}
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