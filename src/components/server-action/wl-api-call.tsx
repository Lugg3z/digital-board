"use server";

import axios from "axios";

export const wlApiCall = async (rbl: string): Promise<any> => {
  try {
    const response = await axios.get(`https://www.wienerlinien.at/ogd_realtime/monitor?stopId=${rbl}`);
    return response.data;
  } catch (error: any) {
    throw new Error("Error fetching data: " + error.message);
  }
};