import { isValidDateOnly } from '@/lib/dateOnly'
import { ServiceError } from '@/lib/serviceError'
import type { DateOnly, TaskPriority } from '@/types/domain'
import { TASK_PRIORITIES } from '@/types/domain'

function validationError(message: string, details?: Record<string, unknown>): never {
  throw new ServiceError({
    code: 'VALIDATION_ERROR',
    status: 400,
    message,
    details,
  })
}

export function requireText(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    validationError(`${label} is required.`, { field: label })
  }
  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    validationError(`${label} must be ${maxLength} characters or fewer.`, { field: label })
  }
  return trimmed
}

export function optionalText(
  value: unknown,
  fallback: string,
  label: string,
  maxLength: number,
): string {
  if (value === undefined) return fallback
  if (typeof value !== 'string') {
    validationError(`${label} must be text.`, { field: label })
  }
  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    validationError(`${label} must be ${maxLength} characters or fewer.`, { field: label })
  }
  return trimmed
}

export function validateDeadline(value: unknown, label = 'Deadline'): DateOnly | null {
  if (value === null) return null
  if (!isValidDateOnly(value)) {
    validationError(`${label} must be a valid date in YYYY-MM-DD format.`, { field: label })
  }
  return value
}

export function validateEstimateMinutes(value: unknown): number | null {
  if (value === null) return null
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 100_000) {
    validationError('Estimate must be a positive whole number of minutes or left empty.', {
      field: 'Estimate',
    })
  }
  return value
}

export function validatePriority(value: unknown): TaskPriority {
  if (typeof value !== 'string' || !TASK_PRIORITIES.includes(value as TaskPriority)) {
    validationError('Priority must be low, medium, high, or urgent.', { field: 'Priority' })
  }
  return value as TaskPriority
}

export function assertExpectedVersion(actual: number, expected: unknown, entityLabel: string) {
  if (typeof expected !== 'number' || !Number.isInteger(expected) || expected < 1) {
    validationError('A valid expected version is required.', { field: 'expectedVersion' })
  }
  if (actual !== expected) {
    throw new ServiceError({
      code: 'CONFLICT',
      status: 409,
      message: `${entityLabel} changed since you loaded it. Refresh and try again.`,
      details: { expectedVersion: expected, currentVersion: actual },
    })
  }
}
