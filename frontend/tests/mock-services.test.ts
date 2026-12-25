import { describe, expect, it } from 'vitest'
import { createFixtureDatabase } from '@/mocks/fixtures'
import {
  createTestServices,
  expectServiceError,
  readStoredMockDatabase,
  TEST_NOW_ISO,
} from './helpers/mockTestUtils'

describe('typed mock service adapter', () => {
  it('serves a default mock session and persists mock identity switching', async () => {
    const { services, mock, storage } = createTestServices()

    const session = await services.session.getSession()
    expect(session).toMatchObject({
      effectiveRole: 'owner',
      workspace: { id: 'ws_northstar', name: 'Northstar Studio' },
      user: { id: 'usr_maya', name: 'Maya Chen' },
      membership: { id: 'mem_northstar_maya' },
    })

    const identities = await mock.listIdentities()
    expect(identities).toHaveLength(10)
    expect(new Set(identities.map((identity) => identity.workspaceId))).toEqual(
      new Set(['ws_northstar', 'ws_cedar']),
    )
    expect(new Set(identities.map((identity) => identity.effectiveRole))).toEqual(
      new Set(['owner', 'admin', 'project_manager', 'member', 'viewer']),
    )
    expect(
      identities.find((identity) => identity.membershipId === 'mem_northstar_priya'),
    ).toMatchObject({
      userName: 'Priya Nair',
      effectiveRole: 'project_manager',
    })
    expect(
      identities.find((identity) => identity.membershipId === 'mem_cedar_grace'),
    ).toMatchObject({
      userName: 'Grace Park',
      workspaceName: 'Cedar Field Co.',
      effectiveRole: 'viewer',
    })

    const switched = await mock.switchIdentity('mem_northstar_sam')
    expect(switched).toMatchObject({
      effectiveRole: 'member',
      membership: { id: 'mem_northstar_sam' },
      user: { name: 'Sam Rivera' },
    })

    const refreshed = createTestServices({ storage })
    expect((await refreshed.services.session.getSession()).user.id).toBe('usr_sam')
    expect(readStoredMockDatabase(storage).session.activeMembershipId).toBe('mem_northstar_sam')

    const cedarViewer = await refreshed.mock.switchIdentity('mem_cedar_grace')
    expect(cedarViewer.workspace.id).toBe('ws_cedar')
    expect(cedarViewer.effectiveRole).toBe('viewer')
    await expectServiceError(refreshed.mock.switchIdentity('mem_missing'), {
      code: 'NOT_FOUND',
      status: 404,
    })
  })

  it('persists project and task CRUD across refresh and resets deterministically', async () => {
    const { services, storage } = createTestServices()

    expect((await services.projects.listProjects()).map((project) => project.id)).toEqual([
      'prj_website',
      'prj_onboarding',
      'prj_launch',
      'prj_brand',
    ])
    expect(
      (await services.projects.listProjects({ includeArchived: true })).map(
        (project) => project.id,
      ),
    ).toContain('prj_legacy')

    const project = await services.projects.createProject({
      name: '  Launch Site  ',
      description: '  Marketing site  ',
      deadline: '2027-03-01',
    })
    expect(project).toMatchObject({
      name: 'Launch Site',
      description: 'Marketing site',
      deadline: '2027-03-01',
      version: 1,
      archivedAt: null,
      workspaceId: 'ws_northstar',
      createdAt: TEST_NOW_ISO,
      updatedAt: TEST_NOW_ISO,
    })

    const stages = await services.projects.listStages(project.id)
    expect(stages.map((stage) => stage.name)).toEqual([
      'Backlog',
      'To Do',
      'In Progress',
      'Under Review',
      'Completed',
    ])
    const defaultStage = stages.find((stage) => stage.isDefault)
    expect(defaultStage?.name).toBe('Backlog')

    await expectServiceError(
      services.projects.updateProject({
        projectId: project.id,
        expectedVersion: 99,
        name: 'Nope',
      }),
      { code: 'CONFLICT', status: 409, details: { currentVersion: 1 } },
    )
    const updatedProject = await services.projects.updateProject({
      projectId: project.id,
      expectedVersion: 1,
      name: 'Launch Site v2',
      description: 'Updated scope',
      deadline: '2027-03-15',
    })
    expect(updatedProject).toMatchObject({
      name: 'Launch Site v2',
      description: 'Updated scope',
      deadline: '2027-03-15',
      version: 2,
      updatedAt: TEST_NOW_ISO,
    })

    const task = await services.tasks.createTask({
      projectId: project.id,
      title: '  Draft launch sitemap ',
      description: 'Initial map',
      assigneeId: 'mem_northstar_sam',
      priority: 'high',
      deadline: '2026-12-28',
      estimateMinutes: 120,
    })
    expect(task).toMatchObject({
      projectId: project.id,
      stageId: defaultStage?.id,
      title: 'Draft launch sitemap',
      description: 'Initial map',
      assigneeId: 'mem_northstar_sam',
      priority: 'high',
      deadline: '2026-12-28',
      estimateMinutes: 120,
      position: 0,
      version: 1,
      archivedAt: null,
    })

    const updatedTask = await services.tasks.updateTask({
      taskId: task.id,
      expectedVersion: 1,
      title: 'Draft launch sitemap and routes',
      description: 'Reviewed scope',
      priority: 'urgent',
      deadline: '2027-03-20',
      estimateMinutes: 90,
    })
    expect(updatedTask).toMatchObject({
      title: 'Draft launch sitemap and routes',
      description: 'Reviewed scope',
      priority: 'urgent',
      deadline: '2027-03-20',
      estimateMinutes: 90,
      version: 2,
    })
    await expectServiceError(
      services.tasks.updateTask({
        taskId: task.id,
        expectedVersion: 1,
        title: 'Stale write',
      }),
      { code: 'CONFLICT', status: 409, details: { currentVersion: 2 } },
    )

    const secondTask = await services.tasks.createTask({
      projectId: project.id,
      title: 'Collect launch assets',
    })
    expect(secondTask).toMatchObject({
      position: 1,
      priority: 'medium',
      assigneeId: null,
      estimateMinutes: null,
      deadline: null,
    })
    const archivedTask = await services.tasks.setTaskArchived({
      taskId: secondTask.id,
      archived: true,
      expectedVersion: 1,
    })
    expect(archivedTask).toMatchObject({ version: 2, archivedAt: TEST_NOW_ISO })
    expect(
      (await services.tasks.listTasks({ projectId: project.id })).map((item) => item.id),
    ).toEqual([task.id])
    expect(
      (await services.tasks.listTasks({ projectId: project.id, includeArchived: true })).map(
        (item) => item.id,
      ),
    ).toEqual([task.id, secondTask.id])

    const archivedProject = await services.projects.setProjectArchived({
      projectId: project.id,
      archived: true,
      expectedVersion: 2,
    })
    expect(archivedProject).toMatchObject({ version: 3, archivedAt: TEST_NOW_ISO })
    expect((await services.projects.listProjects()).some((item) => item.id === project.id)).toBe(
      false,
    )
    expect(
      (await services.projects.listProjects({ includeArchived: true })).some(
        (item) => item.id === project.id,
      ),
    ).toBe(true)
    await expectServiceError(
      services.tasks.createTask({ projectId: project.id, title: 'Blocked in archive' }),
      { code: 'CONFLICT', status: 409, details: { reason: 'project_archived' } },
    )

    const refreshed = createTestServices({ storage })
    const refreshedProject = (
      await refreshed.services.projects.listProjects({ includeArchived: true })
    ).find((item) => item.id === project.id)
    expect(refreshedProject).toMatchObject({
      name: 'Launch Site v2',
      version: 3,
      archivedAt: TEST_NOW_ISO,
    })
    const refreshedTasks = await refreshed.services.tasks.listTasks({
      projectId: project.id,
      includeArchived: true,
    })
    expect(refreshedTasks.find((item) => item.id === task.id)).toMatchObject({
      title: 'Draft launch sitemap and routes',
      version: 2,
    })
    expect(refreshedTasks.find((item) => item.id === secondTask.id)?.archivedAt).toBe(TEST_NOW_ISO)
    expect((await refreshed.services.projects.getProject(project.id)).archivedAt).toBe(TEST_NOW_ISO)

    const resetSession = await refreshed.mock.resetData()
    expect(resetSession.membership.id).toBe('mem_northstar_maya')
    expect(
      (await refreshed.services.projects.listProjects({ includeArchived: true })).map(
        (item) => item.id,
      ),
    ).toEqual(['prj_website', 'prj_onboarding', 'prj_launch', 'prj_brand', 'prj_legacy'])
    await expectServiceError(refreshed.services.projects.getProject(project.id), {
      code: 'NOT_FOUND',
      status: 404,
    })
    expect(readStoredMockDatabase(storage)).toEqual(createFixtureDatabase())

    await refreshed.mock.resetData()
    expect(readStoredMockDatabase(storage)).toEqual(createFixtureDatabase())
    const afterReset = createTestServices({ storage })
    expect(
      (await afterReset.services.projects.listProjects()).some((item) => item.id === project.id),
    ).toBe(false)
  })

  it('enforces role capabilities, project access and workspace isolation', async () => {
    const { services, mock } = createTestServices()

    await expectServiceError(services.projects.getProject('prj_portal'), {
      code: 'NOT_FOUND',
      status: 404,
    })
    await expectServiceError(services.tasks.getTask('tsk_portal_sso'), {
      code: 'NOT_FOUND',
      status: 404,
    })
    expect((await services.workspace.listMembers()).map((member) => member.user.name)).toEqual([
      'Maya Chen',
      'Jonas Weber',
      'Priya Nair',
      'Sam Rivera',
      'Elena Rossi',
    ])
    expect((await services.projects.listProjects()).map((project) => project.id)).toEqual([
      'prj_website',
      'prj_onboarding',
      'prj_launch',
      'prj_brand',
    ])

    await mock.switchIdentity('mem_northstar_elena')
    expect((await services.projects.listProjects()).map((project) => project.id)).toEqual([
      'prj_website',
    ])
    await expectServiceError(services.projects.getProject('prj_brand'), {
      code: 'FORBIDDEN',
      status: 403,
    })
    await expectServiceError(services.projects.createProject({ name: 'Viewer project' }), {
      code: 'FORBIDDEN',
      status: 403,
    })
    await expectServiceError(
      services.projects.updateProject({
        projectId: 'prj_website',
        expectedVersion: 3,
        name: 'Viewer edit',
      }),
      { code: 'FORBIDDEN', status: 403 },
    )
    await expectServiceError(
      services.tasks.createTask({ projectId: 'prj_website', title: 'Viewer task' }),
      { code: 'FORBIDDEN', status: 403 },
    )
    await expectServiceError(
      services.tasks.updateTask({
        taskId: 'tsk_web_homepage',
        expectedVersion: 2,
        title: 'Viewer edit',
      }),
      { code: 'FORBIDDEN', status: 403 },
    )
    await expectServiceError(services.tasks.getTask('tsk_onb_map'), {
      code: 'FORBIDDEN',
      status: 403,
    })
    const viewerTasks = await services.tasks.listTasks()
    expect(viewerTasks.length).toBeGreaterThan(0)
    expect(viewerTasks.every((task) => task.projectId === 'prj_website')).toBe(true)

    await mock.switchIdentity('mem_northstar_sam')
    await expectServiceError(services.projects.createProject({ name: 'Member project' }), {
      code: 'FORBIDDEN',
      status: 403,
    })
    await expectServiceError(
      services.projects.updateProject({
        projectId: 'prj_website',
        expectedVersion: 3,
        name: 'Member edit',
      }),
      { code: 'FORBIDDEN', status: 403 },
    )
    const samTask = await services.tasks.createTask({
      projectId: 'prj_website',
      title: 'Fix trust row',
      assigneeId: 'mem_northstar_sam',
    })
    expect(samTask.projectId).toBe('prj_website')
    const samUpdated = await services.tasks.updateTask({
      taskId: samTask.id,
      expectedVersion: 1,
      title: 'Fix homepage trust row',
    })
    expect(samUpdated.title).toBe('Fix homepage trust row')
    await expectServiceError(
      services.tasks.createTask({ projectId: 'prj_brand', title: 'No access' }),
      { code: 'FORBIDDEN', status: 403 },
    )

    await mock.switchIdentity('mem_northstar_priya')
    await expectServiceError(services.projects.createProject({ name: 'Manager project' }), {
      code: 'FORBIDDEN',
      status: 403,
    })
    const managerUpdated = await services.projects.updateProject({
      projectId: 'prj_website',
      expectedVersion: 3,
      description: 'Updated by project manager',
    })
    expect(managerUpdated.version).toBe(4)
    const managerTask = await services.tasks.createTask({
      projectId: 'prj_onboarding',
      title: 'Confirm handoff fields',
    })
    expect(managerTask.projectId).toBe('prj_onboarding')

    await mock.switchIdentity('mem_northstar_jonas')
    expect((await services.projects.createProject({ name: 'Admin-led project' })).version).toBe(1)

    await mock.switchIdentity('mem_cedar_nora')
    expect((await services.projects.listProjects()).map((project) => project.id)).toEqual([
      'prj_portal',
      'prj_retreat',
    ])
    expect((await services.workspace.listMembers()).map((member) => member.user.name)).toEqual([
      'Nora Blake',
      'Marcus Lee',
      'Aisha Khan',
      'Daniel Ortiz',
      'Grace Park',
    ])
    const cedarTasks = await services.tasks.listTasks()
    expect(cedarTasks.length).toBeGreaterThan(0)
    expect(
      cedarTasks.every(
        (task) => task.projectId === 'prj_portal' || task.projectId === 'prj_retreat',
      ),
    ).toBe(true)
    await expectServiceError(services.projects.getProject('prj_website'), {
      code: 'NOT_FOUND',
      status: 404,
    })
    await expectServiceError(services.tasks.getTask('tsk_web_homepage'), {
      code: 'NOT_FOUND',
      status: 404,
    })
    await expectServiceError(services.tasks.listTasks({ projectId: 'prj_website' }), {
      code: 'NOT_FOUND',
      status: 404,
    })
  })

  it('validates inputs and keeps failed mutations out of persisted state', async () => {
    const { services, storage } = createTestServices()
    const before = readStoredMockDatabase(storage)

    await expectServiceError(services.projects.createProject({ name: '   ' }), {
      code: 'VALIDATION_ERROR',
      status: 400,
      details: { field: 'Project name' },
    })
    await expectServiceError(
      services.projects.createProject({ name: 'Bad date', deadline: '2027-02-30' }),
      { code: 'VALIDATION_ERROR', status: 400, details: { field: 'Deadline' } },
    )
    await expectServiceError(
      services.projects.updateProject({
        projectId: 'prj_website',
        expectedVersion: 0,
        name: 'Bad version',
      }),
      { code: 'VALIDATION_ERROR', status: 400 },
    )
    await expectServiceError(
      services.projects.updateProject({
        projectId: 'prj_legacy',
        expectedVersion: 5,
        name: 'Archived edit',
      }),
      { code: 'CONFLICT', status: 409, details: { reason: 'project_archived' } },
    )
    await expectServiceError(
      services.tasks.createTask({
        projectId: 'prj_website',
        title: 'Bad estimate',
        estimateMinutes: 0,
      }),
      { code: 'VALIDATION_ERROR', status: 400, details: { field: 'Estimate' } },
    )
    await expectServiceError(
      services.tasks.createTask({
        projectId: 'prj_website',
        title: 'Bad assignee',
        assigneeId: 'usr_maya',
      }),
      { code: 'VALIDATION_ERROR', status: 400, details: { field: 'Assignee' } },
    )
    await expectServiceError(
      services.tasks.createTask({
        projectId: 'prj_website',
        title: 'Wrong stage',
        stageId: 'stg_prj_onboarding_todo',
      }),
      { code: 'VALIDATION_ERROR', status: 400, details: { field: 'Stage' } },
    )
    await expectServiceError(
      services.tasks.createTask({ projectId: 'prj_legacy', title: 'Archived project task' }),
      { code: 'CONFLICT', status: 409, details: { reason: 'project_archived' } },
    )
    await expectServiceError(
      services.tasks.createTask({ projectId: 'prj_missing', title: 'Missing project' }),
      { code: 'NOT_FOUND', status: 404 },
    )
    await expectServiceError(
      services.tasks.updateTask({ taskId: 'tsk_missing', expectedVersion: 1, title: 'Missing' }),
      { code: 'NOT_FOUND', status: 404 },
    )
    await expectServiceError(
      services.tasks.setTaskArchived({
        taskId: 'tsk_web_homepage',
        expectedVersion: 2,
        archived: 'yes' as unknown as boolean,
      }),
      { code: 'VALIDATION_ERROR', status: 400 },
    )

    expect(readStoredMockDatabase(storage)).toEqual(before)
    expect(await services.projects.listProjects({ includeArchived: true })).toHaveLength(5)
  })
})
