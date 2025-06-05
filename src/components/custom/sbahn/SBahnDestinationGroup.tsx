"use client";

import { Arrival } from "@/components/server-action/sbahn-api-call";
import { SBahnArrival } from "./SBahnArrival";

interface SBahnDestinationGroupProps {
    destination: string;
    arrivals: Arrival[];
}

export function SBahnDestinationGroup({ destination, arrivals }: SBahnDestinationGroupProps) {
    return (
        <div className="mb-3">
            <h3 className="text-3xl">{destination}</h3>
            <ul className="space-y-1 text-base">
                {arrivals.map((arrival, idx) => (
                    <SBahnArrival key={idx} arrival={arrival} />
                ))}
            </ul>
        </div>
    );
}
