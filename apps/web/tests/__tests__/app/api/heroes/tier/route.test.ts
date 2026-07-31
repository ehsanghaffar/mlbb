/**
 * Unit tests for src/app/api/heroes/tier/route.ts
 * Tests GET handler for hero tier data
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { GET } from '@/app/api/heroes/tier/route'
import prisma from '@mlbb/db/client'
import { mockHeroesData, mockHeroesApiResponse } from '../../../helpers/test-data'

// Mock Prisma
jest.mock('@mlbb/db/client', () => require('../../../__mocks__/prisma'))

describe('Hero Tier API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/heroes/tier', () => {
    it('should successfully retrieve all hero tier data', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        orderBy: [{ score: 'desc' }],
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.message).toBe('Hero tiers retrieved successfully')
      expect(responseData.data).toHaveLength(3)
      expect(Array.isArray(responseData.data)).toBe(true)
    })

    it('should return heroes ordered by score descending', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        orderBy: [{ score: 'desc' }],
      })
      // Verify that results are ordered by score (first should have highest score)
      if (responseData.data.length > 1) {
        expect(responseData.data[0].score).toBeGreaterThanOrEqual(
          responseData.data[responseData.data.length - 1].score
        )
      }
    })

    it('should transform database records to API format correctly', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(responseData.data[0]).toEqual({
        hero_id: mockHeroesData[0].heroId,
        hero_name: mockHeroesData[0].heroName,
        img_src: mockHeroesData[0].imgSrc,
        role: JSON.parse(mockHeroesData[0].role),
        lane: JSON.parse(mockHeroesData[0].lane),
        speciality: JSON.parse(mockHeroesData[0].speciality),
        tier: mockHeroesData[0].tier,
        previous_tier: mockHeroesData[0].previousTier,
        score: mockHeroesData[0].score,
      })
    })

    it('should parse JSON fields correctly (role, lane, speciality)', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      responseData.data.forEach((hero: any) => {
        expect(Array.isArray(hero.role)).toBe(true)
        expect(Array.isArray(hero.lane)).toBe(true)
        expect(Array.isArray(hero.speciality)).toBe(true)
      })
    })

    it('should return empty array when no heroes exist', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue([])

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.data).toEqual([])
      expect(responseData.data).toHaveLength(0)
    })

    it('should handle database errors and return error response', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database connection failed')
      mockPrisma.hero.findMany.mockRejectedValue(error)

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to fetch hero tiers')
      expect(responseData.data).toEqual([])
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching heroes:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should return correct response structure', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(responseData).toHaveProperty('success')
      expect(responseData).toHaveProperty('message')
      expect(responseData).toHaveProperty('data')
      expect(typeof responseData.success).toBe('boolean')
      expect(typeof responseData.message).toBe('string')
      expect(Array.isArray(responseData.data)).toBe(true)
    })

    it('should include all required hero fields in response', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      if (responseData.data.length > 0) {
        const hero = responseData.data[0]
        expect(hero).toHaveProperty('hero_id')
        expect(hero).toHaveProperty('hero_name')
        expect(hero).toHaveProperty('img_src')
        expect(hero).toHaveProperty('role')
        expect(hero).toHaveProperty('lane')
        expect(hero).toHaveProperty('speciality')
        expect(hero).toHaveProperty('tier')
        expect(hero).toHaveProperty('previous_tier')
        expect(hero).toHaveProperty('score')
      }
    })

    it('should handle JSON parsing errors gracefully', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const invalidHeroData = [
        {
          ...mockHeroesData[0],
          role: 'invalid-json-string',
        },
      ]
      mockPrisma.hero.findMany.mockResolvedValue(invalidHeroData as any)

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      // Act
      const response = await GET()
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to fetch hero tiers')
      expect(responseData.data).toEqual([])
      expect(consoleSpy).toHaveBeenCalled()

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should maintain data consistency across multiple calls', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)

      // Act
      const response1 = await GET()
      const response2 = await GET()
      const data1 = await response1.json()
      const data2 = await response2.json()

      // Assert
      expect(data1.data).toHaveLength(data2.data.length)
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(2)
    })
  })
})

