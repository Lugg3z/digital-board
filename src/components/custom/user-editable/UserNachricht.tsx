"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { readEditable } from "@/components/server-action/read-Editable";

type UserNachrichtProps = {
    className?: string;
};

type EditableData = {
    header: string;
    body: string;
};

export default function UserNachricht({ className }: UserNachrichtProps) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<EditableData | null>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const jsonData: EditableData = await readEditable()

                if (isMounted) {
                    setData(jsonData);
                    setLoading(false);
                }
            } catch (error) {
                console.error("Read error:", error);
            }
        };

        fetchData();

        const intervalId = setInterval(fetchData, 30000); // alle 30 Sekunden

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, []);

    if (loading) {
        return (
            <div className={`${className} h-full flex justify-center text-3xl`}>
                <p>Lade Custom Message...</p>
            </div>
        );
    }

    return (
        <Card className={`${className} overflow-y-hidden h-full w-full`}>
            <CardContent>
                <p className="text-3xl mb-3">{data?.header ?? "Kein Header gefunden"}</p>
                <p className="text-2xl text-wrap">{data?.body ?? "Kein Body gefunden"}</p>
            </CardContent>
        </Card>
    );
}