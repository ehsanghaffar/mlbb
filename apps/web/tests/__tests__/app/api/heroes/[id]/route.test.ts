/**
 * Unit tests for src/app/api/heroes/[id]/route.ts
 * Tests GET, PUT, and DELETE handlers for individual hero API
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { GET, PUT, DELETE } from '@/app/api/heroes/[id]/route'
import { NextRequest } from 'next/server'
import prisma from '@mlbb/db/client'
import { mockHeroData, mockHeroesData } from '../../../helpers/test-data'

// Mock Prisma
jest.mock('@mlbb/db/client', () => require('../../../__mocks__/prisma'))

// Mock Next.js server utilities
jest.mock('next/server', () => require('../../../__mocks__/next/server'))

describe('Hero ID API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET /api/heroes/[id]', () => {
    it('should successfully retrieve a hero by valid numeric ID', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findUnique.mockResolvedValue(mockHeroData as any)
      const params = Promise.resolve({ id: '1' })
      const request = new NextRequest('http://localhost:3000/api/heroes/1')

      // Act
      const response = await GET(request, { params })
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findUnique).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.findUnique).toHaveBeenCalledWith({
        where: { heroId: 1 },
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.message).toBe('Hero retrieved successfully')
      expect(responseData.data.hero_id).toBe(mockHeroData.heroId)
      expect(responseData.data.hero_name).toBe(mockHeroData.heroName)
      expect(Array.isArray(responseData.data.role)).toBe(true)
      expect(Array.isArray(responseData.data.lane)).toBe(true)
      expect(Array.isArray(responseData.data.speciality)).toBe(true)
    })

    it('should return 400 error when ID is not a valid number', async () => {
      // Arrange
      const params = Promise.resolve({ id: 'invalid' })
      const request = new NextRequest('http://localhost:3000/api/heroes/invalid')

      // Act
      const response = await GET(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Invalid hero ID')
    })

    it('should return 400 error when ID is empty string', async () => {
      // Arrange
      const params = Promise.resolve({ id: '' })
      const request = new NextRequest('http://localhost:3000/api/heroes/')

      // Act
      const response = await GET(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Invalid hero ID')
    })

    it('should return 404 error when hero does not exist', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findUnique.mockResolvedValue(null)
      const params = Promise.resolve({ id: '999' })
      const request = new NextRequest('http://localhost:3000/api/heroes/999')

      // Act
      const response = await GET(request, { params })
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.findUnique).toHaveBeenCalledWith({
        where: { heroId: 999 },
      })
      expect(response.status).toBe(404)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Hero not found')
    })

    it('should handle database errors and return error response', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database query failed')
      mockPrisma.hero.findUnique.mockRejectedValue(error)
      const params = Promise.resolve({ id: '1' })
      const request = new NextRequest('http://localhost:3000/api/heroes/1')

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const response = await GET(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to fetch hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error fetching hero:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should transform database record to API format correctly', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.findUnique.mockResolvedValue(mockHeroData as any)
      const params = Promise.resolve({ id: '1' })
      const request = new NextRequest('http://localhost:3000/api/heroes/1')

      // Act
      const response = await GET(request, { params })
      const responseData = await response.json()

      // Assert
      expect(responseData.data).toEqual({
        hero_id: mockHeroData.heroId,
        hero_name: mockHeroData.heroName,
        img_src: mockHeroData.imgSrc,
        role: JSON.parse(mockHeroData.role),
        lane: JSON.parse(mockHeroData.lane),
        speciality: JSON.parse(mockHeroData.speciality),
        tier: mockHeroData.tier,
        previous_tier: mockHeroData.previousTier,
        score: mockHeroData.score,
      })
    })
  })

  describe('PUT /api/heroes/[id]', () => {
    it('should successfully update a hero with partial data', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const updatedHero = {
        ...mockHeroData,
        tier: 'SS',
        score: 980.0,
      }
      mockPrisma.hero.update.mockResolvedValue(updatedHero as any)
      const params = Promise.resolve({ id: '1' })
      const requestBody = {
        tier: 'SS',
        score: 980.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await PUT(request, { params })
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.update).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.update).toHaveBeenCalledWith({
        where: { heroId: 1 },
        data: {
          tier: 'SS',
          score: 980.0,
        },
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.message).toBe('Hero updated successfully')
      expect(responseData.data.tier).toBe('SS')
      expect(responseData.data.score).toBe(980.0)
    })

    it('should successfully update a hero with full data', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const updatedHero = {
        ...mockHeroData,
        heroName: 'Updated Hero',
        imgSrc: '/updated-hero.jpg',
        role: '["Mage"]',
        lane: '["Mid Lane"]',
        speciality: '["Burst"]',
        tier: 'S',
        score: 900.0,
      }
      mockPrisma.hero.update.mockResolvedValue(updatedHero as any)
      const params = Promise.resolve({ id: '1' })
      const requestBody = {
        hero_name: 'Updated Hero',
        img_src: '/updated-hero.jpg',
        role: ['Mage'],
        lane: ['Mid Lane'],
        speciality: ['Burst'],
        tier: 'S',
        score: 900.0,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue(requestBody)

      // Act
      const response = await PUT(request, { params })
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.update).toHaveBeenCalledWith({
        where: { heroId: 1 },
        data: {
          heroName: 'Updated Hero',
          imgSrc: '/updated-hero.jpg',
          role: JSON.stringify(requestBody.role),
          lane: JSON.stringify(requestBody.lane),
          speciality: JSON.stringify(requestBody.speciality),
          tier: 'S',
          score: 900.0,
        },
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
    })

    it('should return 400 error when ID is not a valid number', async () => {
      // Arrange
      const params = Promise.resolve({ id: 'invalid' })
      const request = new NextRequest('http://localhost:3000/api/heroes/invalid', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue({ tier: 'SS' })

      // Act
      const response = await PUT(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Invalid hero ID')
    })

    it('should handle non-existent hero update and throw error', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Record to update not found')
      mockPrisma.hero.update.mockRejectedValue(error)
      const params = Promise.resolve({ id: '999' })
      const requestBody = { tier: 'SS' }
      const request = new NextRequest('http://localhost:3000/api/heroes/999', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue(requestBody)

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const response = await PUT(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to update hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error updating hero:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should stringify array fields when updating', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const updatedHero = {
        ...mockHeroData,
        role: '["Assassin", "Fighter"]',
        lane: '["Jungle", "Exp Lane"]',
      }
      mockPrisma.hero.update.mockResolvedValue(updatedHero as any)
      const params = Promise.resolve({ id: '1' })
      const requestBody = {
        role: ['Assassin', 'Fighter'],
        lane: ['Jungle', 'Exp Lane'],
      }
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue(requestBody)

      // Act
      await PUT(request, { params })

      // Assert
      expect(mockPrisma.hero.update).toHaveBeenCalledWith({
        where: { heroId: 1 },
        data: {
          role: JSON.stringify(requestBody.role),
          lane: JSON.stringify(requestBody.lane),
        },
      })
    })

    it('should handle undefined values and not include them in update', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.update.mockResolvedValue(mockHeroData as any)
      const params = Promise.resolve({ id: '1' })
      const requestBody = {
        tier: 'SS',
        score: undefined,
      }
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue(requestBody)

      // Act
      await PUT(request, { params })

      // Assert
      expect(mockPrisma.hero.update).toHaveBeenCalledWith({
        where: { heroId: 1 },
        data: {
          tier: 'SS',
          // score should not be included when undefined
        },
      })
    })

    it('should handle database errors and return error response', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database update failed')
      mockPrisma.hero.update.mockRejectedValue(error)
      const params = Promise.resolve({ id: '1' })
      const requestBody = { tier: 'SS' }
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'PUT',
      })
      request.json = jest.fn().mockResolvedValue(requestBody)

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const response = await PUT(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to update hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error updating hero:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })
  })

  describe('DELETE /api/heroes/[id]', () => {
    it('should successfully delete a hero by valid ID', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      mockPrisma.hero.delete.mockResolvedValue(mockHeroData as any)
      const params = Promise.resolve({ id: '1' })
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'DELETE',
      })

      // Act
      const response = await DELETE(request, { params })
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.delete).toHaveBeenCalledTimes(1)
      expect(mockPrisma.hero.delete).toHaveBeenCalledWith({
        where: { heroId: 1 },
      })
      expect(response.status).toBe(200)
      expect(responseData.success).toBe(true)
      expect(responseData.message).toBe('Hero deleted successfully')
    })

    it('should return 400 error when ID is not a valid number', async () => {
      // Arrange
      const params = Promise.resolve({ id: 'invalid' })
      const request = new NextRequest('http://localhost:3000/api/heroes/invalid', {
        method: 'DELETE',
      })

      // Act
      const response = await DELETE(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Invalid hero ID')
    })

    it('should handle non-existent hero deletion and throw error', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Record to delete does not exist')
      mockPrisma.hero.delete.mockRejectedValue(error)
      const params = Promise.resolve({ id: '999' })
      const request = new NextRequest('http://localhost:3000/api/heroes/999', {
        method: 'DELETE',
      })

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const response = await DELETE(request, { params })
      const responseData = await response.json()

      // Assert
      expect(mockPrisma.hero.delete).toHaveBeenCalledWith({
        where: { heroId: 999 },
      })
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to delete hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error deleting hero:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should handle database errors and return error response', async () => {
      // Arrange
      const mockPrisma = prisma as jest.Mocked<typeof prisma>
      const error = new Error('Database deletion failed')
      mockPrisma.hero.delete.mockRejectedValue(error)
      const params = Promise.resolve({ id: '1' })
      const request = new NextRequest('http://localhost:3000/api/heroes/1', {
        method: 'DELETE',
      })

      // Spy on console.error
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      // Act
      const response = await DELETE(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(500)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Failed to delete hero')
      expect(consoleSpy).toHaveBeenCalledWith('Error deleting hero:', error)

      // Cleanup
      consoleSpy.mockRestore()
    })

    it('should handle empty string ID', async () => {
      // Arrange
      const params = Promise.resolve({ id: '' })
      const request = new NextRequest('http://localhost:3000/api/heroes/', {
        method: 'DELETE',
      })

      // Act
      const response = await DELETE(request, { params })
      const responseData = await response.json()

      // Assert
      expect(response.status).toBe(400)
      expect(responseData.success).toBe(false)
      expect(responseData.message).toBe('Invalid hero ID')
    })
  })
})

