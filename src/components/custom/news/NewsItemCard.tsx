import { Card, CardContent } from "@/components/ui/card";
import { NewsItem } from "@/components/server-action/news-api-call";
import { formatDistanceToNow } from "date-fns";
import { de } from "date-fns/locale";

type NewsItemCardProps = {
    item: NewsItem;
};

export const NewsItemCard = ({ item }: NewsItemCardProps) => {
    return (
        <Card className="mr-3">
            <CardContent className="pt-1 text-muted-foreground -mt-1">
                <p className="text-2xl">
                    {formatDistanceToNow(new Date(item.pubDate), {
                        addSuffix: true,
                        locale: de,
                    })}
                </p>
                <p className="text-3xl text-foreground whitespace-nowrap">
                    {item.title}
                </p>
                <p className="text-xl">{item.source}</p>
            </CardContent>
        </Card>
    );
};
