"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, Snowflake, Wind, Droplet, Radiation, Loader } from "lucide-react";
import { cn } from "@/lib/utils";

interface WeatherCardProps {
  className?: string;
}

interface WeatherData {
  temperature: number;
  windSpeed: number;
  weatherCode: number;
  humidity: number | null;
  uvIndex: number | null;
}

const getWeatherIcon = (weatherCode: number) => {
  switch (weatherCode) {
    case 0:
      return <Sun size="2.5vh" className="text-yellow-400" />;
    case 1:
    case 2:
    case 3:
      return <Cloud size="2.5vh" className="text-gray-500" />;
    case 5:
    case 6:
    case 7:
      return <CloudRain size="2.5vh" className="text-blue-400" />;
    case 13:
    case 14:
      return <Snowflake size="2.5vh" className="text-white" />;
    default:
      return <Sun size="2.5vh" className="text-gray-500" />;
  }
};

const getUvColor = (uvIndex: number | null) => {
  if (uvIndex === null) return "text-muted-foreground";
  if (uvIndex < 3) return "text-blue-500"; // Low
  if (uvIndex < 6) return "text-yellow-500"; // Moderate
  if (uvIndex < 8) return "text-orange-500"; // High
  return "text-red-500"; // Very High
};

export default function WeatherCard({ className }: WeatherCardProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=48.21&longitude=16.37&current_weather=true&hourly=relative_humidity_2m,uv_index&timezone=auto"
        );
        const data = await res.json();

        const current = data.current_weather;
        const currentTime = new Date(current.time);

        // Find closest hourly index (fallback in case exact match fails)
        let closestIndex = 0;
        let minDiff = Infinity;
        data.hourly.time.forEach((time: string, i: number) => {
          const timeDate = new Date(time);
          const diff = Math.abs(timeDate.getTime() - currentTime.getTime());
          if (diff < minDiff) {
            minDiff = diff;
            closestIndex = i;
          }
        });

        setWeather({
          temperature: current.temperature,
          windSpeed: current.windspeed,
          weatherCode: current.weathercode,
          humidity: data.hourly.relative_humidity_2m[closestIndex] ?? null,
          uvIndex: data.hourly.uv_index[closestIndex] ?? null,
        });
      } catch (err) {
        console.error("Failed to fetch weather:", err);
      }
    };

    fetchWeather();
  }, []);

  if (!weather) {
    return (
      <Card className={cn(className, "flex flex-col items-center justify-center h-full w-full")}>
        <Loader className="animate-spin text-muted-foreground w-8 h-8" />
        <p className="mt-2 text-sm text-muted-foreground">Loading weather...</p>
      </Card>
    );
  }

  return (
    <Card className={`${className} w-full h-full`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-4xl">Vienna</span>
          <div>{getWeatherIcon(weather.weatherCode)}</div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center mt-[-1.5vh]">
        <div className="text-5xl font-bold">{Math.round(weather.temperature)}°C</div>
        <div className="text-2xl text-muted-foreground">Wind: {weather.windSpeed} km/h</div>
        <div className="flex items-center space-x-4 mt-2">
          {weather.humidity !== null && (
            <div className="flex items-center space-x-1 text-2xl">
              <Droplet className="h-[2vh] text-blue-400" />
              <span>{weather.humidity}%</span>
            </div>
          )}
          {weather.uvIndex !== null && (
            <div className="flex items-center space-x-1 text-2xl">
              <Radiation className={`h-[2vh] ${getUvColor(weather.uvIndex)}`} />
              <span>UV: {weather.uvIndex.toFixed(1)}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}