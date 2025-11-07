"use server"
import { TierData } from "@/types";

export const fetchHerosByTier = async (tier: string) => {
  try {
    const response = await fetch(`${process.env.URL}/api/heroes?tier=${tier}`);
    if (!response.ok) {
      throw new Error(`Error fetching heroes: ${response.statusText}`);
    }
    const data: TierData = await response.json();
    console.log(data);
    return data.data
  } catch (error) {
    console.error("Error fetching heroes by tier:", error);
    return [];
  }
}