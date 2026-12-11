import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuthService } from '../auth/auth.service.js';
import { JwtService } from '@nestjs/jwt';
import type { User } from './user.interface.js';
import type { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

function createUsersRepository(): UsersRepository {
  const users = new Map<string, User>();

  return {
    async findByEmail(email) {
      return [...users.values()].find((user) => user.email === email) ?? null;
    },
    async create(input) {
      if ([...users.values()].some((user) => user.email === input.email)) {
        return null;
      }

      const user: User = { ...input, id: randomUUID() };
      users.set(user.id, user);
      return user;
    },
    async findById(id) {
      return users.get(id) ?? null;
    },
  };
}

describe('UsersService', () => {
  it('creates a public user and rejects a duplicate email', async () => {
    const service = new UsersService(createUsersRepository());
    const dto = {
      name: 'Maria Silva',
      email: 'Maria@example.com',
      password: 'strong-password',
    };

    const created = await service.create(dto);
    expect(created).toMatchObject({
      name: dto.name,
      email: 'maria@example.com',
    });
    expect(created).not.toHaveProperty('password');
    expect(created).not.toHaveProperty('passwordHash');
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects a duplicate found during insertion', async () => {
    const repository = createUsersRepository();
    repository.findByEmail = async () => null;
    repository.create = async () => null;
    const service = new UsersService(repository);

    await expect(
      service.create({
        name: 'Maria Silva',
        email: 'maria@example.com',
        password: 'strong-password',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});

describe('AuthService', () => {
  it('returns a token for valid credentials and rejects invalid credentials', async () => {
    const users = new UsersService(createUsersRepository());
    await users.create({
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'strong-password',
    });
    const jwt = new JwtService({ secret: 'test-secret' });
    const service = new AuthService(users, jwt);

    await expect(service.login('maria@example.com', 'wrong-password')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(service.login('maria@example.com', 'strong-password')).resolves.toHaveProperty(
      'accessToken',
    );
  });
});
