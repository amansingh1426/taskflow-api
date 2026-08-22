import { PrismaClient, Priority, Role, Status } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.notificationJob.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.taskAssignment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.orgMember.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('Password@123', 12);
  const users = await Promise.all([
    prisma.user.create({ data: { name: 'Aman Admin', email: 'aman@taskflow.local', passwordHash } }),
    prisma.user.create({ data: { name: 'Riya Sharma', email: 'riya@taskflow.local', passwordHash } }),
    prisma.user.create({ data: { name: 'Arjun Mehta', email: 'arjun@taskflow.local', passwordHash } }),
    prisma.user.create({ data: { name: 'Neha Gupta', email: 'neha@taskflow.local', passwordHash } }),
    prisma.user.create({ data: { name: 'Kabir Singh', email: 'kabir@taskflow.local', passwordHash } })
  ]);

  const [org1, org2] = await Promise.all([
    prisma.organization.create({ data: { name: 'Acme Engineering' } }),
    prisma.organization.create({ data: { name: 'Northstar Labs' } })
  ]);

  await prisma.orgMember.createMany({ data: [
    { organizationId: org1.id, userId: users[0].id, role: Role.org_admin },
    { organizationId: org1.id, userId: users[1].id, role: Role.member },
    { organizationId: org1.id, userId: users[2].id, role: Role.member },
    { organizationId: org2.id, userId: users[3].id, role: Role.org_admin },
    { organizationId: org2.id, userId: users[4].id, role: Role.member }
  ] });

  const projects = await Promise.all([
    prisma.project.create({ data: { organizationId: org1.id, createdById: users[0].id, name: 'Platform Revamp', description: 'Core API modernization' } }),
    prisma.project.create({ data: { organizationId: org1.id, createdById: users[0].id, name: 'Analytics Dashboard', description: 'Reporting and operational metrics' } }),
    prisma.project.create({ data: { organizationId: org2.id, createdById: users[3].id, name: 'Mobile Launch', description: 'Mobile product launch backlog' } })
  ]);

  const statuses: Status[] = [Status.todo, Status.in_progress, Status.review, Status.done];
  const priorities: Priority[] = [Priority.low, Priority.medium, Priority.high, Priority.urgent];
  const tasks = [] as any[];
  for (let i = 0; i < 12; i++) {
    tasks.push(await prisma.task.create({ data: {
      projectId: projects[i % 3].id,
      title: `Seed task ${i + 1}`,
      description: `Example TaskFlow task ${i + 1}`,
      status: statuses[i % statuses.length],
      priority: priorities[i % priorities.length],
      dueDate: new Date(Date.now() + (i + 1) * 86_400_000)
    } }));
  }

  for (const task of tasks.slice(0, 8)) {
    const user = task.projectId === projects[2].id ? users[4] : users[1 + (task.id.charCodeAt(0) % 2)];
    await prisma.taskAssignment.create({ data: { taskId: task.id, userId: user.id } });
    await prisma.comment.create({ data: { taskId: task.id, authorId: users[0].id, body: 'Seed comment for demo.' } });
  }
  console.log('Seed complete');
  console.log('Demo credentials: aman@taskflow.local / Password@123');
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
