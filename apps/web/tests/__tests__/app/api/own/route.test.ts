import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NextRequest } from 'next/server';

jest.mock('@mlbb/db/actions/own-api.actions', () => ({
  fetchOwnHomeData: jest.fn(),
  fetchOwnHeroTierData: jest.fn(),
  fetchOwnHeroByName: jest.fn(),
  fetchOwnHeroesBatch: jest.fn(),
}));

const ownApiActions = jest.requireMock('@mlbb/db/actions/own-api.actions') as {
  // @ts-nocheck
  fetchOwnHomeData: jest.MockedFunction<() => Promise<any>>;
  fetchOwnHeroTierData: jest.MockedFunction<() => Promise<any>>;
  fetchOwnHeroByName: jest.MockedFunction<(hero: string) => Promise<any>>;
  fetchOwnHeroesBatch: jest.MockedFunction<(ids: string[]) => Promise<any>>;
};

describe('Own API routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the home payload from the own API service', async () => {
    const { GET: getHomeRoute } = await import('@/app/api/own/home/route');
    ownApiActions.fetchOwnHomeData.mockResolvedValue({
      success: true,
      message: 'ok',
      data: {
        topHeroesByPickRate: [],
        topHeroesByWinRate: [],
        topItems: [],
        latestPosts: [],
        topTierHeroes: [],
        currentMetaHeroes: [],
      },
    });

    const response = await getHomeRoute();
    const payload = await response.json();

    expect(ownApiActions.fetchOwnHomeData).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
    expect(payload.data.topHeroesByPickRate).toEqual([]);
  });

  it('returns the tier payload from the own API service', async () => {
    const { GET: getTierRoute } = await import('@/app/api/own/tier/route');
    ownApiActions.fetchOwnHeroTierData.mockResolvedValue({
      success: true,
      message: 'ok',
      data: { heroes: [], lastUpdated: 'now' },
    });

    const response = await getTierRoute();
    const payload = await response.json();

    expect(ownApiActions.fetchOwnHeroTierData).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(200);
    expect(payload.data.heroes).toEqual([]);
  });

  it('returns the hero detail payload for a requested hero name', async () => {
    const { GET: getHeroRoute } = await import('@/app/api/own/heroes/[hero]/route');
    ownApiActions.fetchOwnHeroByName.mockResolvedValue({
      success: true,
      message: 'ok',
      data: {
        id: 1,
        hero_name: 'Miya',
        channel_id: 1,
        img_src: '/miya.png',
        role: ['Marksman'],
        lane: ['Gold Lane'],
        speciality: ['Burst'],
        tier: 'S',
        previous_tier: 'A',
        score: 90,
        statistics: [],
        counters: [],
        weakAgainst: [],
        synergies: [],
        skills: [],
      },
    });

    const response = await getHeroRoute({
      url: 'http://localhost/api/own/heroes/miya',
    } as Request, {
      params: Promise.resolve({ hero: 'miya' }),
    });
    const payload = await response.json();

    expect(ownApiActions.fetchOwnHeroByName).toHaveBeenCalledWith('miya');
    expect(response.status).toBe(200);
    expect(payload.data.hero_name).toBe('Miya');
  });

  it('returns batch heroes from the own API service', async () => {
    const { GET: getHeroesBatchRoute } = await import('@/app/api/own/heroes-batch/route');
    ownApiActions.fetchOwnHeroesBatch.mockResolvedValue({
      success: true,
      data: {
        heroes: [],
        count: 0,
      },
    });

    const request = new NextRequest('http://localhost/api/own/heroes-batch?ids=miya,ling');
    const response = await getHeroesBatchRoute(request);
    const payload = await response.json();

    expect(ownApiActions.fetchOwnHeroesBatch).toHaveBeenCalledWith(['miya', 'ling']);
    expect(response.status).toBe(200);
    expect(payload.data.count).toBe(0);
  });
});
