"use client"

import { HeaderWithClock } from "@/components/custom/HeaderWithClock";
import NewsFeed from "@/components/custom/NewsFeed";
import { SBahnCard } from "@/components/custom/SBahnCard";
//import TrafficCard from "@/components/custom/TrafficCard";
import { UbahnCard } from "@/components/custom/UbahnCard";
import UserNachricht from "@/components/custom/UserNachricht";
import WeatherCard from "@/components/custom/WeatherCard";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  //to do
  //header sticky weird behaviour fixen
  //<TrafficCard className="row-span-9 col-span-5"/>
  return (
    <main className="h-screen w-screen flex flex-col">
      <HeaderWithClock className="h-[4vh]" />
      <Separator className="mb-2" />
      <div className="flex-1 grid grid-cols-12 w-full h-full gap-5 [grid-template-rows:repeat(12,_minmax(0,_1fr))]">
        <WeatherCard className="row-span-3 col-span-3" />
        <UbahnCard rbl="4428" count={5} fallBackName="Hietzing U4" fallBackRichtung="HÜTTELDORF" className="row-span-4 col-span-2" />
        <UbahnCard rbl="4409" count={5} fallBackName="Hietzing U4" fallBackRichtung="HEILIGENSTADT" className="row-span-4 col-span-2" />
        
        <div className="row-span-9 col-span-5"></div>
        <SBahnCard stopid="1291502" duration={30} fallBackName="Penzing S-Bahn" filter="" className="row-span-6 col-span-3"/>
        <UserNachricht className="row-span-5 col-span-4"/>
        <div className="row-span-3 col-span-12 flex flex-col">
          <Separator className="mb-2 -mt-2" />
          <NewsFeed className="flex-1" />
        </div>
      </div>
    </main>
  );
}