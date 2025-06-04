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
  const trackRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<TrafficMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [duration, setDuration] = useState("60s");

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
    const intervalId = setInterval(fetchData, 5 * 60 * 1000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (trackRef.current) {
      const vh = window.innerHeight;
      const scrollHeight = trackRef.current.scrollHeight;
      const vhPerSec = 12;
      const seconds = scrollHeight / vh * vhPerSec;
      setDuration(`${seconds}s`);
    }
  }, [messages]);

  if (loading) {
    return (
      <div className={`${className} h-full flex justify-center text-4xl`}>
        <p>Lade Verkehrsmeldungen...</p>
      </div>
    );
  }

  const groupedMessages: GroupedMessages = messages.reduce((acc, msg) => {
    if (!acc[msg.road]) acc[msg.road] = [];
    acc[msg.road].push(msg);
    return acc;
  }, {} as GroupedMessages);

  const duplicatedContent = (
    <>
      {[...Array(2)].flatMap((_, repeatIndex) =>
        Object.entries(groupedMessages).map(([road, roadMessages], index) => (
          <Card className="w-full mb-3" key={`${repeatIndex}-${index}`}>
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
  );

  return (
    <div className={`${className} vertical-scroll-wrapper`}>
      <div
        className="vertical-scroll-track"
        ref={trackRef}
        style={{ animationDuration: duration }}
      >
        {duplicatedContent}
      </div>
    </div>
  );
}