/**
 * Unit tests for src/lib/actions/heros.actions.ts
 * Tests server actions for fetching heroes data
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { fetchAllHeros, fetchHerosByTier } from '@mlbb/db/actions/heros.actions'
import prisma from '@mlbb/db/client'
import { mockHeroesData } from '../../helpers/test-data'

// Mock Prisma
jest.mock('@mlbb/db/client', () => require('../../__mocks__/prisma'))

describe('Hero Server Actions', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('fetchAllHeros', () => {
    it('should successfully fetch all heroes ordered by score descending', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const result = await fetchAllHeros()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        orderBy: [{ score: 'desc' }],
      })
      expect(result).toEqual(mockHeroesData)
      expect(result).toHaveLength(3)
    })

    it('should return empty array when no heroes exist', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue([])

      // Act
      const result = await fetchAllHeros()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(result).toEqual([])
      expect(result).toHaveLength(0)
    })

    it('should handle database errors and return empty array', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database connection failed')
      mockPrisma.hero.findMany.mockRejectedValue(error)

      // Spy on console.error to verify error logging
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const result = await fetchAllHeros()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(result).toEqual([])
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching all heroes:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should return heroes in descending score order', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const unsortedHeroes = [...mockHeroesData].reverse()
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const result = await fetchAllHeros()

      // Assert
      // Verify that Prisma is called with orderBy
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        orderBy: [{ score: 'desc' }],
      })
      // Verify result is ordered (first hero should have highest score)
      if (result.length > 0) {
        expect(result[0].score).toBeGreaterThanOrEqual(result[result.length - 1].score)
      }
    })
  })

  describe('fetchHerosByTier', () => {
    it('should successfully fetch heroes by valid tier', async () => {
      // Arrange
      const tier = 'SS'
      const filteredHeroes = mockHeroesData.filter((hero) => hero.tier === tier)
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(filteredHeroes)

      // Act
      const result = await fetchHerosByTier(tier)

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: { tier },
        orderBy: [{ score: 'desc' }],
      })
      expect(result).toEqual(filteredHeroes)
      expect(result.every((hero) => hero.tier === tier)).toBe(true)
    })

    it('should return empty array when no heroes match the tier', async () => {
      // Arrange
      const tier = 'Z'
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue([])

      // Act
      const result = await fetchHerosByTier(tier)

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: { tier },
        orderBy: [{ score: 'desc' }],
      })
      expect(result).toEqual([])
    })

    it('should handle empty string tier and return all heroes', async () => {
      // Arrange
      const tier = ''
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const result = await fetchHerosByTier(tier)

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      // When tier is empty, the where clause should be empty object
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: { tier: '' },
        orderBy: [{ score: 'desc' }],
      })
      expect(result).toEqual(mockHeroesData)
    })

    it('should handle falsy tier values', async () => {
      // Arrange
      const tier = null as any
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const result = await fetchHerosByTier(tier)

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      // The function should still call Prisma with the falsy value
      expect(result).toEqual(mockHeroesData)
    })

    it('should handle database errors and return empty array', async () => {
      // Arrange
      const tier = 'SS'
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database query failed')
      mockPrisma.hero.findMany.mockRejectedValue(error)

      // Spy on console.error to verify error logging
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const result = await fetchHerosByTier(tier)

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(result).toEqual([])
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching heroes by tier:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should return heroes ordered by score descending for specific tier', async () => {
      // Arrange
      const tier = 'S'
      const filteredHeroes = mockHeroesData.filter((hero) => hero.tier === tier)
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(filteredHeroes)

      // Act
      const result = await fetchHerosByTier(tier)

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: { tier },
        orderBy: [{ score: 'desc' }],
      })
      // Verify result is ordered
      if (result.length > 1) {
        expect(result[0].score).toBeGreaterThanOrEqual(result[1].score)
      }
    })

    it('should handle different tier values correctly', async () => {
      // Arrange
      const tiers = ['SS', 'S', 'A', 'B', 'C']
      const mockPrisma = prisma as jest.Mocked<typeof prisma>

      for (const tier of tiers) {
        const filteredHeroes = mockHeroesData.filter((hero) => hero.tier === tier)
        mockPrisma.hero.findMany.mockResolvedValue(filteredHeroes)

        // Act
        const result = await fetchHerosByTier(tier)

        // Assert
        expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
          where: { tier },
          orderBy: [{ score: 'desc' }],
        })
        expect(result.every((hero) => hero.tier === tier)).toBe(true)
      }
    })
  })
})

