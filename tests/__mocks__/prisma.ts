/**
 * Mock Prisma Client for testing
 * Provides a mock implementation of Prisma's database operations
 */

export const mockHero = {
  id: 1,
  heroId: 1,
  heroName: 'Test Hero',
  imgSrc: '/test-hero.jpg',
  role: '["Assassin"]',
  lane: '["Jungle"]',
  speciality: '["Burst"]',
  tier: 'SS',
  previousTier: 'S',
  score: 950.5,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
}

export const mockHeroes = [
  mockHero,
  {
    id: 2,
    heroId: 2,
    heroName: 'Another Hero',
    imgSrc: '/another-hero.jpg',
    role: '["Fighter", "Tank"]',
    lane: '["Exp Lane"]',
    speciality: '["Charge"]',
    tier: 'S',
    previousTier: 'S',
    score: 850.0,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
]

// Create a factory function that returns mocks with jest.fn()
// This ensures jest.fn() is called when the mock is actually used
function createMock() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const jest = require('@jest/globals').jest
  return {
    hero: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  }
}

export default createMock()
