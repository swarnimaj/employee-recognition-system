import { User, Team, Recognition, Notification, UserRole, VisibilityType } from '../models/types';

// Sample users for testing
export const users: User[] = [
  {
    id: 'u1',
    name: 'John Manager',
    email: 'john@example.com',
    role: UserRole.MANAGER,
    teamId: 't1',
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01')
  },
  {
    id: 'u2',
    name: 'Alice Employee',
    email: 'alice@example.com',
    role: UserRole.EMPLOYEE,
    teamId: 't1',
    managerId: 'u1',
    createdAt: new Date('2023-01-02'),
    updatedAt: new Date('2023-01-02')
  },
  {
    id: 'u3',
    name: 'Bob Employee',
    email: 'bob@example.com',
    role: UserRole.EMPLOYEE,
    teamId: 't1',
    managerId: 'u1',
    createdAt: new Date('2023-01-03'),
    updatedAt: new Date('2023-01-03')
  },
  {
    id: 'u4',
    name: 'Carol HR',
    email: 'carol@example.com',
    role: UserRole.HR,
    teamId: 't2',
    createdAt: new Date('2023-01-04'),
    updatedAt: new Date('2023-01-04')
  },
  {
    id: 'u5',
    name: 'Dave Admin',
    email: 'dave@example.com',
    role: UserRole.ADMIN,
    teamId: 't2',
    createdAt: new Date('2023-01-05'),
    updatedAt: new Date('2023-01-05')
  }
];

// Sample teams
export const teams: Team[] = [
  {
    id: 't1',
    name: 'Engineering',
    managerId: 'u1',
    departmentId: 'd1',
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01')
  },
  {
    id: 't2',
    name: 'HR & Admin',
    managerId: 'u4',
    departmentId: 'd2',
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01')
  }
];

// Sample recognitions
export const recognitions: Recognition[] = [
  {
    id: 'r1',
    senderId: 'u2',
    recipientId: 'u3',
    message: 'Thanks for helping with the project!',
    emoji: ['👍', '🚀'],
    visibility: VisibilityType.PUBLIC,
    tags: ['helpful', 'teamwork'],
    teamContext: 't1',
    createdAt: new Date('2023-02-01'),
    updatedAt: new Date('2023-02-01')
  },
  {
    id: 'r2',
    senderId: 'u1',
    recipientId: 'u2',
    message: 'Great job on the presentation!',
    emoji: ['👏', '🎯'],
    visibility: VisibilityType.PUBLIC,
    tags: ['presentation', 'excellence'],
    teamContext: 't1',
    createdAt: new Date('2023-02-05'),
    updatedAt: new Date('2023-02-05')
  },
  {
    id: 'r3',
    senderId: 'u3',
    recipientId: 'u2',
    message: 'Thanks for the code review',
    emoji: ['🔍', '💻'],
    visibility: VisibilityType.PRIVATE,
    tags: ['code-review'],
    teamContext: 't1',
    createdAt: new Date('2023-02-10'),
    updatedAt: new Date('2023-02-10')
  },
  {
    id: 'r4',
    senderId: 'u2',
    recipientId: 'u1',
    message: 'Appreciate your guidance on the project',
    emoji: ['🙏', '🧠'],
    visibility: VisibilityType.ANONYMOUS,
    tags: ['mentorship'],
    teamContext: 't1',
    createdAt: new Date('2023-02-15'),
    updatedAt: new Date('2023-02-15')
  }
];

// Sample notifications
export const notifications: Notification[] = [
  {
    id: 'n1',
    userId: 'u3',
    recognitionId: 'r1',
    read: true,
    deliveredAt: new Date('2023-02-01T10:00:00'),
    createdAt: new Date('2023-02-01T10:00:00')
  },
  {
    id: 'n2',
    userId: 'u2',
    recognitionId: 'r2',
    read: false,
    deliveredAt: new Date('2023-02-05T14:30:00'),
    createdAt: new Date('2023-02-05T14:30:00')
  },
  {
    id: 'n3',
    userId: 'u2',
    recognitionId: 'r3',
    read: false,
    deliveredAt: new Date('2023-02-10T09:15:00'),
    createdAt: new Date('2023-02-10T09:15:00')
  },
  {
    id: 'n4',
    userId: 'u1',
    recognitionId: 'r4',
    read: false,
    createdAt: new Date('2023-02-15T16:45:00')
  }
];

// Helper to generate unique IDs
export function generateId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).substr(2, 5)}`;
}