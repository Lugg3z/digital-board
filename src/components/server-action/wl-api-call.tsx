"use server";

import axios from "axios";

export type Departure = {
  departureTime: {
    countdown: number;
  };
  vehicle?: {
    trafficjam: boolean;
    barrierFree: boolean;
  };
};

export type Line = {
  name: string;
  towards: string;
  departures: {
    departure: Departure[];
  };
};

export type Monitor = {
  locationStop: {
    properties: {
      title: string;
    };
  };
  lines: Line[];
};

export const wlApiCall = async (rbl: string): Promise<{ data: { monitors: Monitor[] } }> => {
  try {
    const response = await axios.get(
      `https://www.wienerlinien.at/ogd_realtime/monitor?stopId=${rbl}`
    );
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error("Error fetching data: " + error.message);
    } else {
      throw new Error("Unknown error while fetching Wiener Linien data.");
    }
  }
};