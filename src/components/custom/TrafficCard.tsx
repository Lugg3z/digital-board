"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { trafficApiCall, TrafficMessage } from "../server-action/traffic-api-call";

type TrafficCardProps = {
  className?: string;
};

type GroupedMessages = {
  [road: string]: TrafficMessage[];
};

export default function TrafficCard({ className }: TrafficCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollPositionRef = useRef(0);

  const [messages, setMessages] = useState<TrafficMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const data = await trafficApiCall();
        if (isMounted) {
          setMessages(data);
          setLoading(false);
        }
      } catch (error) {
        console.error("Traffic API fetch error:", error);
      }
    };

    fetchData();

    const intervalId = setInterval(fetchData, 5 * 60 * 1000); // every 5 minutes

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scrollSpeed = 0.6;
    let rafId: number;

    const scroll = () => {
      if (!container) return;

      scrollPositionRef.current += scrollSpeed;
      container.scrollTop = Math.floor(scrollPositionRef.current);

      if (scrollPositionRef.current >= container.scrollHeight / 2) {
        scrollPositionRef.current = 0;
        container.scrollTop = 0;
      }

      rafId = requestAnimationFrame(scroll);
    };

    rafId = requestAnimationFrame(scroll);

    return () => cancelAnimationFrame(rafId);
  }, [messages]);

  if (loading) {
    return (
      <div className={`${className} h-full flex justify-center text-4xl`}>
        <p>Lade Verkehrsmeldungen...</p>
      </div>
    );
  }

  // Group messages by 'road'
  const groupedMessages: GroupedMessages = messages.reduce((acc, msg) => {
    if (!acc[msg.road]) acc[msg.road] = [];
    acc[msg.road].push(msg);
    return acc;
  }, {} as GroupedMessages);

  return (
    <div ref={containerRef} className={`${className} overflow-y-scroll h-full no-scrollbar`}>
      <div className="flex flex-col gap-3">
        <>
          {[...Array(2)].flatMap((_, repeatIndex) =>
            Object.entries(groupedMessages).map(([road, roadMessages], index) => (
              <Card className="w-full" key={`${repeatIndex}-${index}`}>
                <CardContent className="text-muted-foreground">
                  <h2 className="text-4xl font-bold text-foreground mb-4">{road}</h2>
                  {roadMessages.map((msg, idx) => (
                    <div key={idx} className="mb-4 border-b pb-4 last:border-b-0 last:pb-0">
                      <div className="text-2xl mb-1">
                        <strong>Richtung:</strong> <span>{msg.direction}</span>
                      </div>
                      <div className="text-2xl mb-1">
                        <strong>Ort:</strong> {msg.location}
                      </div>
                      <div className="text-2xl mb-1">
                        <strong>Grund:</strong> {msg.reason}
                      </div>
                      {msg.duration && (
                        <div className="text-2xl">
                          <strong>Dauer:</strong> {msg.duration}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))
          )}
        </>
      </div>
    </div>
  );
}