import type { Project, Stage } from '@/types/domain'

interface StageTemplate {
  key: string
  name: string
  order: number
  isCompletion: boolean
  isDefault: boolean
  isActive: boolean
}

export const DEFAULT_STAGE_TEMPLATES: readonly StageTemplate[] = [
  {
    key: 'backlog',
    name: 'Backlog',
    order: 0,
    isCompletion: false,
    isDefault: true,
    isActive: false,
  },
  {
    key: 'todo',
    name: 'To Do',
    order: 1,
    isCompletion: false,
    isDefault: false,
    isActive: false,
  },
  {
    key: 'in_progress',
    name: 'In Progress',
    order: 2,
    isCompletion: false,
    isDefault: false,
    isActive: true,
  },
  {
    key: 'review',
    name: 'Under Review',
    order: 3,
    isCompletion: false,
    isDefault: false,
    isActive: true,
  },
  {
    key: 'done',
    name: 'Completed',
    order: 4,
    isCompletion: true,
    isDefault: false,
    isActive: false,
  },
]

export function getStageId(projectId: Project['id'], key: string) {
  return `stg_${projectId}_${key}`
}

export function createDefaultStages(projectId: Project['id']): Stage[] {
  return DEFAULT_STAGE_TEMPLATES.map((template) => ({
    id: getStageId(projectId, template.key),
    projectId,
    name: template.name,
    order: template.order,
    isCompletion: template.isCompletion,
    isDefault: template.isDefault,
    isActive: template.isActive,
  }))
}
