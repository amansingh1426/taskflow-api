import request from 'supertest';
import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';

const enabled = Boolean(process.env.TEST_DATABASE_URL);

describe.skipIf(!enabled)('TaskFlow API integration', () => {
  let app: any;
  let prisma: any;
  let adminToken = '';
  let memberToken = '';
  let projectId = '';
  let taskId = '';
  let memberId = '';
  let org2ProjectId = '';

  it('requires authentication to list projects', async () => {
    await request(app).get('/projects').expect(401);
  });

  beforeAll(async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
    ({ app } = await import('../../src/app'));
    ({ prisma } = await import('../../src/utils/prisma'));
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.notificationJob.deleteMany();
    await prisma.comment.deleteMany();
    await prisma.taskAssignment.deleteMany();
    await prisma.task.deleteMany();
    await prisma.project.deleteMany();
    await prisma.orgMember.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.organization.deleteMany();
    await prisma.user.deleteMany();

    const a = await request(app)
      .post('/auth/register')
      .send({
        name: 'Admin',
        email: 'admin@test.local',
        password: 'Password@123',
        organizationName: 'Org One'
      });

    adminToken = a.body.accessToken;
    const m = await request(app)
      .post('/members')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Member',
        email: 'member@test.local',
        password: 'Password@123',
        role: 'member',
      });
    if (m.status !== 201) {
      throw new Error(`Member creation failed: ${m.status} ${JSON.stringify(m.body)}`);
    }

    memberId = m.body.user.id;
    const loginMember = await request(app).post('/auth/login').send({ email: 'member@test.local', password: 'Password@123' });
    memberToken = loginMember.body.accessToken;
    const o2 = await request(app).post('/auth/register').send({ name: 'Other Admin', email: 'other@test.local', password: 'Password@123', organizationName: 'Org Two' });
    const org2Token = o2.body.accessToken;
    const p1 = await request(app).post('/projects').set('Authorization', `Bearer ${adminToken}`).send({ name: 'Project One' });
    projectId = p1.body.id;
    const t = await request(app).post('/tasks').set('Authorization', `Bearer ${adminToken}`).send({ projectId, title: 'Task One' });
    taskId = t.body.id;
    const p2 = await request(app).post('/projects').set('Authorization', `Bearer ${org2Token}`).send({ name: 'Other Project' });
    org2ProjectId = p2.body.id;
  });

  afterAll(async () => { await prisma.$disconnect(); });

  it('completes login and task CRUD', async () => {
    const login = await request(app).post('/auth/login').send({ email: 'admin@test.local', password: 'Password@123' });
    expect(login.status).toBe(200);
    const update = await request(app).patch(`/tasks/${taskId}`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'in_progress' });
    expect(update.status).toBe(200);
    expect(update.body.status).toBe('in_progress');
  });

  it('blocks cross-tenant resource access with 403', async () => {
    const response = await request(app).get(`/projects/${org2ProjectId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(response.status).toBe(403);
    expect(response.body.code).toBe('CROSS_TENANT_ACCESS');
  });

  it('rejects invalid task input', async () => {
    const response = await request(app).post('/tasks').set('Authorization', `Bearer ${memberToken}`).send({ projectId: 'bad', title: '' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('creates an assignment and persists its async notification job', async () => {
    const response = await request(app)
      .post(`/tasks/${taskId}/assignments`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ userId: memberId });

    expect(response.status).toBe(201);
    expect(response.body.assignment).toBeDefined();
    expect(response.body.assignment.id).toBeDefined();
    expect(response.body.notificationJobId).toBeDefined();

    const job = await prisma.notificationJob.findUnique({
      where: { id: response.body.notificationJobId }
    });

    expect(job).toBeDefined();
    expect(job?.assignmentId).toBe(response.body.assignment.id);
  });
});
