import { useEffect, useState } from 'react';
import {Arrival, sbahnApiCall} from "@/components/server-action/sbahn-api-call";

export const useSbahnArrivals = (stopid:string, duration:number) => {
    const [sbahnArrivals, setSbahnArrivals] = useState<Arrival[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const data = await sbahnApiCall(stopid, duration);
                if (isMounted) {
                    setSbahnArrivals(data);
                    setLoading(false);
                }
            } catch (error) {
                console.error("News API fetch error:", error);
            }
        };

        fetchData();
        const intervalId = setInterval(fetchData, 10 * 60 * 1000); // Refresh every 10 minutes

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, []);

    return { sbahnArrivals, loading };
};
