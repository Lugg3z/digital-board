import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TrafficMessage } from "@/components/server-action/traffic-api-call";
import { TrafficMessageItem } from "./TrafficMessageItem";

interface RoadMessagesProps {
    road: string;
    messages: TrafficMessage[];
    repeatIndex: number;
    index: number;
}


export const RoadMessages = React.memo(function RoadMessages({ 
    road, 
    messages, 
    repeatIndex, 
    index 
}: RoadMessagesProps) {
    return (
        <Card className="w-full mb-3" key={`${repeatIndex}-${index}`}>
            <CardContent className="text-muted-foreground">
                <h2 className="text-4xl font-bold text-foreground mb-4">{road}</h2>
                {messages.map((msg, idx) => (
                    <TrafficMessageItem key={idx} message={msg} />
                ))}
            </CardContent>
        </Card>
    );
});
