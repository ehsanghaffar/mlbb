/**
 * Unit tests for src/lib/utils.ts
 * Tests the cn() utility function for class name merging
 */

import { describe, it, expect } from '@jest/globals'
import { cn } from '@mlbb/shared/utils'

describe('cn utility function', () => {
  describe('Basic class merging', () => {
    it('should merge multiple class strings', () => {
      // Arrange
      const classes = ['px-4', 'py-2', 'bg-blue-500']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('px-4 py-2 bg-blue-500')
    })

    it('should handle single class string', () => {
      // Arrange
      const singleClass = 'text-center'

      // Act
      const result = cn(singleClass)

      // Assert
      expect(result).toBe('text-center')
    })

    it('should handle empty string', () => {
      // Arrange
      const emptyString = ''

      // Act
      const result = cn(emptyString)

      // Assert
      expect(result).toBe('')
    })
  })

  describe('Tailwind class conflict resolution', () => {
    it('should resolve conflicting Tailwind classes (last wins)', () => {
      // Arrange
      const conflictingClasses = ['px-4', 'px-8']

      // Act
      const result = cn(...conflictingClasses)

      // Assert
      // tailwind-merge should keep px-8 and remove px-4
      expect(result).toBe('px-8')
    })

    it('should handle multiple conflicting classes', () => {
      // Arrange
      const classes = ['text-red-500', 'text-blue-500', 'text-green-500']

      // Act
      const result = cn(...classes)

      // Assert
      // Should keep the last one
      expect(result).toBe('text-green-500')
    })

    it('should merge non-conflicting classes correctly', () => {
      // Arrange
      const classes = ['px-4', 'py-2', 'text-center', 'bg-blue-500']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toContain('px-4')
      expect(result).toContain('py-2')
      expect(result).toContain('text-center')
      expect(result).toContain('bg-blue-500')
    })
  })

  describe('Handling undefined, null, and falsy values', () => {
    it('should filter out undefined values', () => {
      // Arrange
      const classes = ['px-4', undefined, 'py-2']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('px-4 py-2')
    })

    it('should filter out null values', () => {
      // Arrange
      const classes = ['px-4', null, 'py-2']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('px-4 py-2')
    })

    it('should filter out empty strings', () => {
      // Arrange
      const classes = ['px-4', '', 'py-2']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('px-4 py-2')
    })

    it('should handle all falsy values together', () => {
      // Arrange
      const classes = [undefined, null, '', 'px-4', false, 'py-2']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('px-4 py-2')
    })
  })

  describe('Conditional classes', () => {
    it('should handle conditional classes with boolean', () => {
      // Arrange
      const isActive = true
      const classes = ['px-4', isActive && 'bg-blue-500', 'py-2']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toContain('px-4')
      expect(result).toContain('bg-blue-500')
      expect(result).toContain('py-2')
    })

    it('should exclude conditional classes when condition is false', () => {
      // Arrange
      const isActive = false
      const classes = ['px-4', isActive && 'bg-blue-500', 'py-2']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toContain('px-4')
      expect(result).not.toContain('bg-blue-500')
      expect(result).toContain('py-2')
    })

    it('should handle ternary operators', () => {
      // Arrange
      const isError = true
      const classes = ['px-4', isError ? 'text-red-500' : 'text-green-500']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toContain('px-4')
      expect(result).toContain('text-red-500')
      expect(result).not.toContain('text-green-500')
    })
  })

  describe('Complex class combinations', () => {
    it('should handle arrays of classes', () => {
      // Arrange
      const baseClasses = ['px-4', 'py-2']
      const additionalClasses = ['bg-blue-500', 'text-white']

      // Act
      const result = cn(...baseClasses, ...additionalClasses)

      // Assert
      expect(result).toContain('px-4')
      expect(result).toContain('py-2')
      expect(result).toContain('bg-blue-500')
      expect(result).toContain('text-white')
    })

    it('should handle object-based conditional classes', () => {
      // Arrange
      const classes = [
        'px-4',
        {
          'bg-blue-500': true,
          'bg-red-500': false,
          'text-white': true,
        },
      ]

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toContain('px-4')
      expect(result).toContain('bg-blue-500')
      expect(result).not.toContain('bg-red-500')
      expect(result).toContain('text-white')
    })
  })

  describe('Edge cases', () => {
    it('should return empty string when no arguments provided', () => {
      // Arrange & Act
      const result = cn()

      // Assert
      expect(result).toBe('')
    })

    it('should handle only falsy values', () => {
      // Arrange
      const classes = [undefined, null, '', false]

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('')
    })

    it('should handle mixed valid and invalid inputs', () => {
      // Arrange
      const classes = [undefined, 'px-4', null, 'py-2', '', 'text-center']

      // Act
      const result = cn(...classes)

      // Assert
      expect(result).toBe('px-4 py-2 text-center')
    })
  })
})

