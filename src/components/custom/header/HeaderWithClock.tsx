"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface HeaderWithClockProps {
    className?: string;
    title?: string;
}

const UPDATE_INTERVAL = 1000; // Update every second
const DEFAULT_TITLE = "Digital Board";

/**
 * HeaderWithClock Component
 * Displays a header with the current date and time in Austrian format
 */
export function HeaderWithClock({ 
    className = "",
    title = DEFAULT_TITLE 
}: HeaderWithClockProps) {
    const [currentTime, setCurrentTime] = useState<Date | null>(null);

    useEffect(() => {
        // Initialize with current time
        setCurrentTime(new Date());

        // Update time every second
        const interval = setInterval(
            () => setCurrentTime(new Date()), 
            UPDATE_INTERVAL
        );

        // Cleanup interval on unmount
        return () => clearInterval(interval);
    }, []);

    if (!currentTime) return null;

    const formattedDateTime = format(currentTime, "PPpp", { locale: de });

    return (
        <header className={cn(
            "flex justify-between items-center m-3",
            className
        )}>
            <h1 className="text-4xl font-semibold">{title}</h1>
            <time className="text-3xl" dateTime={currentTime.toISOString()}>
                {formattedDateTime}
            </time>
        </header>
    );
}
