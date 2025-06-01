"use server";

import { createClient } from 'hafas-client';
import { profile as oebbProfile } from 'hafas-client/p/oebb/index.js';

const userAgent = 'lukasbrainovic@gmail.com';

export type Arrival = {
  provenance: string | undefined;
  when: string | undefined;         // ISO date string
  delay: number | undefined;        // Delay in seconds
  platform: string | undefined;
};

export const sbahnApiCall = async (
  stopid: string,
  duration: number
): Promise<Arrival[]> => {
  try {
    const client = createClient(oebbProfile, userAgent);
    const arrivals = await client.arrivals(stopid, { duration });

    const dataArray: Arrival[] = arrivals.arrivals.map((arrival) => ({
      provenance: arrival.provenance,
      when: arrival.when,
      delay: arrival.delay,
      platform: arrival.platform,
    }));

    return dataArray;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error("Error fetching data: " + error.message);
    } else {
      throw new Error("Unknown error while fetching data.");
    }
  }
};