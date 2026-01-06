"use server";
import { HeroTierPage, MLBBHomeData, SingleHero } from "@/types/mlbb.io";

// Fetch directly from external API instead of self-referential API routes
// This is required because during build time, there is no server running to handle API requests
const MLBB_IO_API = process.env.NEXT_PUBLIC_MLBB_IO_API;
const headers = {
  'Content-Type': 'application/json',
  'X-Client-Secret': process.env.MLBB_X_CLIENT_SECRET || ''
};

export const fetchMLBBHomeData = async (): Promise<MLBBHomeData> => {
  const response = await fetch(`${MLBB_IO_API}dashboard/data`, {
    headers,
    cache: 'no-store'
  });
  if (!response.ok) {
    throw new Error('Failed to fetch MLBB home data');
  }
  const data = await response.json();
  return data;
}

export const fetchMLBBHeroTierData = async (): Promise<HeroTierPage> => {
  const response = await fetch(`${MLBB_IO_API}hero/hero-tiers`, {
    headers,
    cache: 'no-store'
  });
  if (!response.ok) {
    throw new Error('Failed to fetch MLBB hero tier data');
  }
  const data = await response.json();
  return data;
}

export const fetchSingleHeroFromMLBBIO = async (hero: string): Promise<SingleHero> => {
  const response = await fetch(`${MLBB_IO_API}hero/detail/${hero}`, {
    headers,
    cache: 'no-store'
  });
  if (!response.ok) {
    throw new Error('Failed to fetch MLBB hero data');
  }
  const data = await response.json();
  return data;
}