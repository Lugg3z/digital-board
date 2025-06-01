"use server";

import fs from "fs/promises";
import path from "path";

export const readEditable = async (): Promise<{ header: string; body: string }> => {
  try {
    const filePath = path.join(process.cwd(), "public", "editable.json");
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error("Fehler beim Lesen der editable.json: " + error.message);
    } else {
      throw new Error("Unbekannter Fehler beim Lesen der editable.json");
    }
  }
};