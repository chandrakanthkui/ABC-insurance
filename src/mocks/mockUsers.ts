import { User, Permission, UserRole } from '@types/index';

export interface MockUser extends User {
  password: string;
}

const adminRole: UserRole = {
  id: 'r1',
  name: 'admin',
  permissions: [
    { resource: 'claims', actions: ['read', 'write', 'edit', 'delete'] },
    { resource: 'documents', actions: ['view', 'edit'] },
    { resource: 'workflow', actions: ['assign', 'reassign'] },
  ],
  description: 'Full access admin user',
};

const adjusterRole: UserRole = {
  id: 'r2',
  name: 'adjuster',
  permissions: [
    { resource: 'claims', actions: ['read', 'write'] },
    { resource: 'documents', actions: ['view', 'edit'] },
  ],
  description: 'Claims adjuster with document access',
};

const viewerRole: UserRole = {
  id: 'r3',
  name: 'viewer',
  permissions: [
    { resource: 'claims', actions: ['read'] },
    { resource: 'documents', actions: ['view'] },
  ],
  description: 'Read-only viewer access',
};

export const mockUsers: MockUser[] = [
  {
    id: '1',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    roles: [adminRole],
    permissions: {
      claims: ['read', 'write', 'edit', 'delete'],
      documents: ['view', 'edit'],
      workflow: ['assign', 'reassign'],
      users: ['read', 'edit'],
      reports: ['read'],
    },
  },
  {
    id: '2',
    email: 'adjuster@example.com',
    password: 'adjuster123',
    name: 'Adjuster User',
    roles: [adjusterRole],
    permissions: {
      claims: ['read', 'write'],
      documents: ['view', 'edit'],
      workflow: ['assign'],
      users: [],
      reports: ['read'],
    },
  },
  {
    id: '3',
    email: 'viewer@example.com',
    password: 'viewer123',
    name: 'Viewer User',
    roles: [viewerRole],
    permissions: {
      claims: ['read'],
      documents: ['view'],
      workflow: [],
      users: [],
      reports: ['read'],
    },
  },
];
