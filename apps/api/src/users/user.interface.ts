import type { UserRecord } from '../database/schema.js';

export type User = UserRecord;
export type PublicUser = Omit<User, 'passwordHash'>;
