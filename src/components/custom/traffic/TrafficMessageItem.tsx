import React from "react";
import { TrafficMessage } from "@/components/server-action/traffic-api-call";

interface TrafficMessageItemProps {
    message: TrafficMessage;
}

export const TrafficMessageItem = React.memo(function TrafficMessageItem({ 
    message 
}: TrafficMessageItemProps) {
    return (
        <div className="mb-4 border-b pb-4 last:border-b-0 last:pb-0">
            <div className="text-2xl mb-1">
                <strong>Richtung:</strong> <span>{message.direction}</span>
            </div>
            <div className="text-2xl mb-1">
                <strong>Ort:</strong> {message.location}
            </div>
            <div className="text-2xl mb-1">
                <strong>Grund:</strong> {message.reason}
            </div>
            {message.duration && (
                <div className="text-2xl">
                    <strong>Dauer:</strong> {message.duration}
                </div>
            )}
        </div>
    );
});
