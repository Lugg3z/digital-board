"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import { Arrival, sbahnApiCall } from "../server-action/sbahn-api-call";

type SBahnCardProps = {
    stopid: string;
    className?: string;
    fallBackName: string;
    fallBackPlatform?: string;
    filter?: string;
    duration: number;
};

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

    useEffect(() => {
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
        const intervalId = setInterval(fetchData, 65000);
        return () => clearInterval(intervalId);
    }, [stopid]);

    useEffect(() => {
        if (trackRef.current && wrapperRef.current) {
            const scrollHeight = trackRef.current.scrollHeight;
            const vh = window.innerHeight;
            const vhPerSec = 25;
            const scrollSeconds = scrollHeight / vh * vhPerSec;
            const pauseSeconds = 2;
            setAnimationDuration(`${scrollSeconds + pauseSeconds}s`);

            const wrapperHeight = wrapperRef.current.clientHeight;
            setShouldAnimate(scrollHeight > wrapperHeight);
        }
    }, [arrivals]);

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

    const groupedArrivals = arrivals.reduce<Record<string, Arrival[]>>((groups, arrival) => {
        const destination = arrival.provenance ?? "Unbekannt";
        if (!groups[destination]) groups[destination] = [];
        groups[destination].push(arrival);
        return groups;
    }, {});

    const filteredGroupedArrivals = Object.entries(groupedArrivals).filter(
        ([destination]) => !filter || !destination.toLowerCase().includes(filter.toLowerCase())
    );

    const content = filteredGroupedArrivals.map(([destination, arrivals], i) => (
        <div className="mb-3" key={i}>
            <h3 className="text-3xl">{destination}</h3>
            <ul className="space-y-1 text-base">
                {arrivals.map((arrival, idx2) => {
                    const when = arrival.when ?? "no Data";
                    const delay = arrival.delay ?? -5;
                    const arrivalTime = new Date(when).toLocaleTimeString("de-AT", {
                        hour: "2-digit",
                        minute: "2-digit",
                    });
                    const delayMin = delay !== null ? Math.round(delay / 60) : 0;
                    const platform = arrival.platform ?? "-";

                    return (
                        <li
                            key={idx2}
                            className={`text-3xl ${delayMin > 5
                                ? "text-red-600"
                                : delayMin > 0
                                    ? "text-orange-500"
                                    : "text-green-500"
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
    ));

    return (
        <Card className={`${className} h-full w-full`}>
            <CardHeader className="-mb-5">
                <CardTitle className="text-3xl pb-3 border-b-2">
                    {fallBackName}
                </CardTitle>
            </CardHeader>
            <div className={`w-full h-full vertical-scroll-wrapper`} ref={wrapperRef}>
                <div
                    className={shouldAnimate ? "vertical-scroll-track-reset" : ""}
                    ref={trackRef}
                    style={{ animationDuration: animationDuration }}>
                    <CardContent>
                        {content}
                    </CardContent>
                </div>
            </div>
        </Card>
    );
}