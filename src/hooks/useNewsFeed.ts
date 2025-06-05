import { useEffect, useState } from 'react';
import { newsApiCall, NewsItem } from '../components/server-action/news-api-call';

export const useNewsFeed = () => {
    const [news, setNews] = useState<NewsItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const fetchData = async () => {
            try {
                const data = await newsApiCall();
                if (isMounted) {
                    setNews(data);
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

    return { news, loading };
};
