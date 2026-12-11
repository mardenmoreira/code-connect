import { InjectDrizzle } from '@nestjs/drizzle';
import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { Database } from '../database/database.js';
import { users, type UserRecord } from '../database/schema.js';

export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

export interface UsersRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  create(user: Omit<UserRecord, 'id'>): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
}

@Injectable()
export class DrizzleUsersRepository implements UsersRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return user ?? null;
  }

  async create(user: Omit<UserRecord, 'id'>): Promise<UserRecord | null> {
    const [createdUser] = await this.db
      .insert(users)
      .values(user)
      .onConflictDoNothing({ target: users.email })
      .returning();
    return createdUser ?? null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return user ?? null;
  }
}
