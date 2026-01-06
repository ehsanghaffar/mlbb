"use server";
import { HeroTierPage, MLBBHomeData } from "@/types/mlbb.io";

export const fetchMLBBHomeData = async (): Promise<MLBBHomeData> => {
  const response = await fetch(`${process.env.URL}/api/mlbb/home`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('Failed to fetch MLBB home data');
  }
  const data = await response.json();
  return data
}

export const fetchMLBBHeroTierData = async (): Promise<HeroTierPage> => {
  const response = await fetch(`${process.env.URL}/api/mlbb/tier`, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('Failed to fetch MLBB hero tier data');
  }
  const data = await response.json();
  return data
}