import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { wlApiCall } from "../server-action/wl-api-call";
import { mdiWheelchairAccessibility } from '@mdi/js';
import Icon from "@mdi/react";

type UbahnCardProps = {
  rbl: string;
  className?: string;
  count?: number;
  fallBackName: string;
  fallBackRichtung: string;
};

type Departure = {
  departureTime: departureTime;
  vehicle: Vehicle | undefined;
};

type Vehicle = {
  trafficjam: boolean;
  barrierFree: boolean;
}

type departureTime = {
  countdown: number;
}

type Line = {
  name: string;
  towards: string;
  barrierFree: boolean;
  trafficjam: boolean;
  departures: { departure: Departure[] };
};

type Monitor = {
  locationStop: {
    properties: {
      title: string;
    };
  };
  lines: Line[];
};

export function UbahnCard({ rbl, className, count = 3, fallBackName, fallBackRichtung }: UbahnCardProps) {
  const [monitorData, setMonitorData] = useState<Monitor | null>(null);
  useEffect(() => {
  let intervalId: NodeJS.Timeout;

  async function fetchData(rbl: string) {
    try {
      const data = await wlApiCall(rbl);
      const monitor = data.data.monitors[0];
      setMonitorData(monitor);
    } catch (error) {
      console.error("Fehler beim Laden der Daten", error);
    }
  }

  fetchData(rbl);

  intervalId = setInterval(() => {
    fetchData(rbl);
  }, 30000);

  return () => clearInterval(intervalId);
}, [rbl]);

  if (!monitorData) return (
    <Card className={className}>
      <CardTitle className="text-3xl ml-5 flex flex-col">
        <span>{fallBackName}</span>
        <span className="text-muted-foreground">» {fallBackRichtung}</span>
      </CardTitle>
      <CardContent>
        <span className="text-3xl">Fährt nicht mehr!</span>
      </CardContent>
    </Card>
  );

  const line = monitorData.lines[0];
  const departures = line.departures.departure.slice(0, count);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-3xl flex flex-col">
          <span>{monitorData.locationStop.properties.title} {line.name}</span>
          <span className="text-muted-foreground">» {line.towards.trim()}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="ml-5 -mt-4">
        <ul className="list-disc pl-4 text-base">
          {departures.map((d, idx) => (
            <li
              key={idx}
              className={`text-3xl ${d.vehicle?.trafficjam ? 'text-orange-500' : 'text-green-500'}`}
            >
              <span className="text-card-foreground flex flex-row">
                {d.departureTime.countdown} Min{' '} {d.vehicle?.barrierFree && <Icon className="mt-1.5 ml-2" path={mdiWheelchairAccessibility} size={1.1} />}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}