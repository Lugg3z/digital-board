"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import { sbahnApiCall } from "../server-action/sbahn-api-call";

type SBahnCardProps = {
    stopid: string;
    className?: string;
    count?: number;
    fallBackName: string;
    fallBackPlatform?: string;
    filter?: string;
    duration: number;
};

type Arrival = {
    provenance: string | null;
    when: string;          // ISO date string
    delay: number | null;  // delay in seconds (possibly null)
    platform: string | null;
};

export function SBahnCard({
    stopid,
    className,
    count = 30,
    fallBackName,
    fallBackPlatform,
    filter,
    duration
}: SBahnCardProps) {
    const [arrivals, setArrivals] = useState<Arrival[] | null>(null);

    // Ref fürs Scroll-Element und Scrollposition
    const containerRef = useRef<HTMLDivElement>(null);
    const scrollPositionRef = useRef(0);

    useEffect(() => {
        let intervalId: NodeJS.Timeout;

        async function fetchData() {
            try {
                const data = await sbahnApiCall(stopid, duration);
                setArrivals(data);
            } catch (error) {
                console.error("Fehler beim Laden der SBahn-Daten", error);
                setArrivals(null);
            }
        }

        fetchData();
        intervalId = setInterval(fetchData, 30000);

        return () => clearInterval(intervalId);
    }, [stopid]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let scrollSpeed = 0.6;
        let rafId: number;

        const scroll = () => {
            if (!container) return;

            scrollPositionRef.current += scrollSpeed;
            container.scrollTop = Math.floor(scrollPositionRef.current);

            // Wenn unten angekommen, sofort zurück zum Anfang springen
            if (scrollPositionRef.current >= container.scrollHeight - container.clientHeight) {
                scrollPositionRef.current = 0;
                container.scrollTop = 0;
            }

            rafId = requestAnimationFrame(scroll);
        };

        rafId = requestAnimationFrame(scroll);

        return () => cancelAnimationFrame(rafId);
    }, [arrivals]);

    if (!arrivals || arrivals.length === 0)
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

    const shownArrivals = arrivals.slice(0, count * 2);

    const groupedArrivals = shownArrivals.reduce<Record<string, Arrival[]>>((groups, arrival) => {
        const destination = arrival.provenance ?? "Unbekannt";
        if (!groups[destination]) groups[destination] = [];
        groups[destination].push(arrival);
        return groups;
    }, {});

    const filteredGroupedArrivals = Object.entries(groupedArrivals).filter(
        ([destination]) => !filter || !destination.toLowerCase().includes(filter.toLowerCase())
    );

    const displayItems = [...filteredGroupedArrivals];

    return (
        <Card className={`${className} overflow-y-scroll no-scrollbar`} ref={containerRef}>
            <CardHeader
                className="sticky top-0 bg-background z-10"
                style={{ backgroundColor: "inherit" }} // falls du Tailwind oder eigenes CSS benutzt
            >
                <CardTitle className="text-3xl flex flex-col">
                    <span>{fallBackName}</span>
                    <span className="text-muted-foreground">{fallBackPlatform ? `» Gleis ${fallBackPlatform}` : ""}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="ml-1 -mt-4 space-y-6">
                {filteredGroupedArrivals.length === 0 ? (
                    <p className="text-3xl text-muted-foreground">Keine Ankünfte nach Filter</p>
                ) : (
                    displayItems.map(([destination, arrivals], idx) => (
                        <div key={`${destination}-${idx}`}>
                            <h3 className="text-3xl mb-2">{destination}</h3>
                            <ul className="space-y-1 text-base">
                                {arrivals.slice(0, count).map((arrival, idx2) => {
                                    const arrivalTime = new Date(arrival.when).toLocaleTimeString("de-AT", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    });
                                    const now = Date.now();
                                    //const countdown = Math.max(0, Math.round((arrivalTime - now) / 60000));
                                    const delayMin = arrival.delay !== null ? Math.round(arrival.delay / 60) : 0;
                                    const platform = arrival.platform ?? "-";

                                    return (
                                        <li
                                            key={idx2}
                                            className={`text-3xl ${delayMin > 5 ? "text-red-600" : delayMin > 0 ? "text-orange-500" : "text-green-500"
                                                }`}
                                        >
                                            <p className="text-muted-foreground">
                                                {arrivalTime} {delayMin !== 0 && `( +${delayMin} min )`} | Gleis: {platform}
                                            </p>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))
                )}
            </CardContent>
        </Card>
    );
}