"use server";

import { createClient } from 'hafas-client';
import { profile as oebbProfile } from 'hafas-client/p/oebb/index.js';

const userAgent = 'lukasbrainovic@gmail.com';

export const sbahnApiCall = async (stopid: string, duration: number): Promise<any> => {
  try {
    const client = createClient(oebbProfile, userAgent);
    const arrivals = await client.arrivals(stopid, { duration });

    const dataArray = arrivals.arrivals.map(arrival => ({
      provenance: arrival.provenance,
      when: arrival.when,
      delay: arrival.delay,
      platform: arrival.platform,
    }));

    return dataArray;
  } catch (error: any) {
    throw new Error("Error fetching data: " + error.message);
  }
};