/**
 * Shared test data for unit tests
 * Provides realistic mock data matching the domain models
 */

import { HeroModel } from '@mlbb/shared/types/prisma'

export const mockHeroData: HeroModel = {
  id: 1,
  heroId: 1,
  heroName: 'Ling',
  imgSrc: '/ling.jpg',
  role: '["Assassin"]',
  lane: '["Jungle"]',
  speciality: '["Burst", "Chase"]',
  tier: 'SS',
  previousTier: 'S',
  score: 950.5,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
}

export const mockHeroesData: HeroModel[] = [
  mockHeroData,
  {
    id: 2,
    heroId: 2,
    heroName: 'Khufra',
    imgSrc: '/khufra.jpg',
    role: '["Tank", "Fighter"]',
    lane: '["Roam", "Exp Lane"]',
    speciality: '["Charge", "Crowd Control"]',
    tier: 'S',
    previousTier: 'A',
    score: 875.0,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
  },
  {
    id: 3,
    heroId: 3,
    heroName: 'Lunox',
    imgSrc: '/lunox.jpg',
    role: '["Mage"]',
    lane: '["Mid Lane"]',
    speciality: '["Burst", "Poke"]',
    tier: 'A',
    previousTier: 'A',
    score: 750.0,
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-01T00:00:00Z'),
  },
]

export const mockHeroApiResponse = {
  hero_id: 1,
  hero_name: 'Ling',
  img_src: '/ling.jpg',
  role: ['Assassin'],
  lane: ['Jungle'],
  speciality: ['Burst', 'Chase'],
  tier: 'SS',
  previous_tier: 'S',
  score: 950.5,
}

export const mockHeroesApiResponse = mockHeroesData.map((hero) => ({
  hero_id: hero.heroId,
  hero_name: hero.heroName,
  img_src: hero.imgSrc,
  role: JSON.parse(hero.role),
  lane: JSON.parse(hero.lane),
  speciality: JSON.parse(hero.speciality),
  tier: hero.tier,
  previous_tier: hero.previousTier,
  score: hero.score,
}))

