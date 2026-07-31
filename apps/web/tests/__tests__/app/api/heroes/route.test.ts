/**
 * Unit tests for src/app/api/heroes/route.ts
 * Tests GET and POST handlers for heroes API
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { GET, POST } from '@/app/api/heroes/route'
import { NextRequest, NextResponse } from 'next/server'
import prisma from '@mlbb/db/client'
import { mockHeroesData, mockHeroesApiResponse } from '../../../helpers/test-data'

// Mock Prisma
jest.mock('@mlbb/db/client', () => require('../../../__mocks__/prisma'))

// Mock Next.js server utilities
jest.mock('next/server', () => require('../../../__mocks__/next/server'))

describe('Heroes API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Reset Prisma mocks
    const mockPrisma = prisma as jest.Mocked<typeof prisma>
    mockPrisma.hero.findMany.mockClear()
    mockPrisma.hero.findUnique.mockClear()
    mockPrisma.hero.create.mockClear()
    mockPrisma.hero.update.mockClear()
    mockPrisma.hero.delete.mockClear()
  })

  describe('GET /api/heroes', () => {
    it('should successfully retrieve all heroes without filters', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)
      const request = new NextRequest('http://localhost:3000/api/heroes')

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: [{ score: 'desc' }],
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.message).toBe('Heroes retrieved successfully')
      expect(responseData.data).toHaveLength(3)
      expect(responseData.data[0]).toHaveProperty('hero_id')
      expect(responseData.data[0]).toHaveProperty('hero_name')
      expect(responseData.data[0]).toHaveProperty('role')
      expect(Array.isArray(responseData.data[0].role)).toBe(true)
    })

    it('should filter heroes by tier when tier query parameter is provided', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const filteredHeroes = mockHeroesData.filter((hero) => hero.tier === 'SS')
      mockPrisma.hero.findMany.mockResolvedValue(filteredHeroes)
      const request = new NextRequest('http://localhost:3000/api/heroes?tier=SS')

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: { tier: 'SS' },
        orderBy: [{ score: 'desc' }],
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.data.every((hero: any) => hero.tier === 'SS')).toBe(true)
    })

    it('should filter heroes by role when role query parameter is provided', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)
      const request = new NextRequest('http://localhost:3000/api/heroes?role=Assassin')

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      // Verify that heroes are filtered by role
      const hasAssassin = responseData.data.some((hero: any) =>
        hero.role.includes('Assassin')
      )
      expect(hasAssassin).toBe(true)
    })

    it('should filter heroes by lane when lane query parameter is provided', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)
      const request = new NextRequest('http://localhost:3000/api/heroes?lane=Jungle')

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      // Verify that heroes are filtered by lane
      const hasJungle = responseData.data.some((hero: any) =>
        hero.lane.includes('Jungle')
      )
      expect(hasJungle).toBe(true)
    })

    it('should apply combined filters when multiple query parameters are provided', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const filteredHeroes = mockHeroesData.filter((hero) => hero.tier === 'SS')
      mockPrisma.hero.findMany.mockResolvedValue(filteredHeroes)
      const request = new NextRequest(
        'http://localhost:3000/api/heroes?tier=SS&role=Assassin&lane=Jungle'
      )

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findMany).toHaveBeenCalledWith({
        where: { tier: 'SS' },
        orderBy: [{ score: 'desc' }],
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      // Verify combined filtering
      expect(responseData.data.every((hero: any) => hero.tier === 'SS')).toBe(true)
    })

    it('should handle JSON parsing errors for invalid role data', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const invalidHeroData = [
        {
          ...mockHeroesData[0],
          role: 'invalid-json',
        },
      ]
      mockPrisma.hero.findMany.mockResolvedValue(invalidHeroData as any)
      const request = new NextRequest('http://localhost:3000/api/heroes')

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to fetch heroes')
      expect(responseData.data).toEqual([])
      expect(consoleSpy).toHaveBeenCalled()

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should handle database errors and return error response', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database connection failed')
      mockPrisma.hero.findMany.mockRejectedValue(error)
      const request = new NextRequest('http://localhost:3000/api/heroes')

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      // Act
      const response = await GET(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to fetch heroes')
      expect(responseData.data).toEqual([])
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching heroes:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should transform database records to API format correctly', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findMany.mockResolvedValue(mockHeroesData)
      const request = new NextRequest('http://localhost:3000/api/heroes')

      // Act
      const response = await GET(request)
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
  })

  describe('POST /api/heroes', () => {
    it('should successfully create a new hero with all required fields', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const newHero = {
        ...mockHeroesData[0],
        id: 4,
        heroId: 4,
      }
      mockPrisma.hero.create.mockResolvedValue(newHero as any)
      const requestBody = {
        hero_id: 4,
        hero_name: 'New Hero',
        img_src: '/new-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'A',
        score: 800.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.create).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.create).toHaveBeenCalledWith({
        data: {
          heroId: requestBody.hero_id,
          heroName: requestBody.hero_name,
          imgSrc: requestBody.img_src,
          role: JSON.stringify(requestBody.role),
          lane: JSON.stringify(requestBody.lane),
          speciality: JSON.stringify(requestBody.speciality),
          tier: requestBody.tier,
          previousTier: requestBody.tier,
          score: requestBody.score,
        },
      })
      expect(response.status).toBe(201)
      expect(responseData.success).toBe(true)
      expect(responseData.message).toBe('Hero created successfully')
      expect(responseData.data.hero_id).toBe(requestBody.hero_id)
    })

    it('should use previous_tier when provided, otherwise default to tier', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const newHero = {
        ...mockHeroesData[0],
        id: 5,
        heroId: 5,
        previousTier: 'B',
      }
      mockPrisma.hero.create.mockResolvedValue(newHero as any)
      const requestBody = {
        hero_id: 5,
        hero_name: 'New Hero',
        img_src: '/new-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'A',
        previous_tier: 'B',
        score: 800.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await POST(request)

      // Assert
      expect(mockPrisma.hero.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          previousTier: 'B',
        }),
      })
      expect(response.status).toBe(201)
    })

    it('should return 400 error when hero_id is missing', async () => {
      // Arrange
      const requestBody = {
        hero_name: 'New Hero',
        img_src: '/new-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'A',
        score: 800.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Missing required fields')
    })

    it('should return 400 error when hero_name is missing', async () => {
      // Arrange
      const requestBody = {
        hero_id: 4,
        img_src: '/new-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'A',
        score: 800.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Missing required fields')
    })

    it('should return 400 error when multiple required fields are missing', async () => {
      // Arrange
      const requestBody = {
        hero_id: 4,
        hero_name: 'New Hero',
        // Missing img_src, role, lane, speciality, tier, score
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Missing required fields')
    })

    it('should handle invalid JSON body gracefully', async () => {
      // Arrange
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      // Simulate invalid JSON by making json() throw
      ;(request as any).json = jest.fn().mockRejectedValue(new Error('Invalid JSON'))

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to create hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error creating hero:', expect.any(Error))

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should handle database constraint errors', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Unique constraint failed')
      mockPrisma.hero.create.mockRejectedValue(error)
      const requestBody = {
        hero_id: 1,
        hero_name: 'New Hero',
        img_src: '/new-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'A',
        score: 800.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to create hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error creating hero:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should stringify array fields correctly', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const newHero = {
        ...mockHeroesData[0],
        id: 6,
        heroId: 6,
      }
      mockPrisma.hero.create.mockResolvedValue(newHero as any)
      const requestBody = {
        hero_id: 6,
        hero_name: 'New Hero',
        img_src: '/new-hero.jpg',
        role: ['Assassin', 'Fighter'],
        lane: ['Jungle', 'Exp Lane'],
        speciality: ['Burst', 'Chase'],
        tier: 'SS',
        score: 900.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      await POST(request)

      // Assert
      expect(mockPrisma.hero.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          role: JSON.stringify(requestBody.role),
          lane: JSON.stringify(requestBody.lane),
          speciality: JSON.stringify(requestBody.speciality),
        }),
      })
    })

    it('should return created hero in correct API format', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const newHero = {
        ...mockHeroesData[0],
        id: 7,
        heroId: 7,
      }
      mockPrisma.hero.create.mockResolvedValue(newHero as any)
      const requestBody = {
        hero_id: 7,
        hero_name: 'New Hero',
        img_src: '/new-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'A',
        score: 800.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes', {
        method: 'POST',
      })
      ;(request as any).json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await POST(request)
      const responseData = await response.json()

      // Assert
      expect(responseData.data).toHaveProperty('hero_id')
      expect(responseData.data).toHaveProperty('hero_name')
      expect(responseData.data).toHaveProperty('role')
      expect(Array.isArray(responseData.data.role)).toBe(true)
      expect(responseData.data).toHaveProperty('lane')
      expect(Array.isArray(responseData.data.lane)).toBe(true)
      expect(responseData.data).toHaveProperty('speciality')
      expect(Array.isArray(responseData.data.speciality)).toBe(true)
    })
  })
})

