"use client";

import { Arrival } from "@/components/server-action/sbahn-api-call";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface SBahnArrivalProps {
    arrival: Arrival;
}

export function SBahnArrival({ arrival }: SBahnArrivalProps) {
    const when = arrival.when ?? null;
    const delay = arrival.delay ?? -5;
    const delayMin = delay !== null ? Math.round(delay / 60) : 0;
    const platform = arrival.platform ?? "-";

    const arrivalTime = when
        ? format(new Date(when), "HH:mm", { locale: de })
        : "no Data";

    return (
        <li
            className={cn(
                "text-3xl",
                delayMin > 5 ? "text-red-600" :
                    delayMin > 0 ? "text-orange-500" :
                        "text-green-500"
            )}
        >
            <p className="text-muted-foreground">
                {arrivalTime}
                {delayMin !== 0 && ` (+${delayMin} min)`}
                {" | "}Gleis: {platform}
            </p>
        </li>
    );
}
