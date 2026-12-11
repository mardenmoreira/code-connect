import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { CreateUserDto } from './dto/create-user.dto.js';
import type { PublicUser, User } from './user.interface.js';
import { USERS_REPOSITORY, type UsersRepository } from './users.repository.js';

const scryptAsync = promisify(scrypt);

@Injectable()
export class UsersService {
  constructor(@Inject(USERS_REPOSITORY) private readonly usersRepository: UsersRepository) {}

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const email = dto.email.toLowerCase();
    if (await this.usersRepository.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await this.hashPassword(dto.password);
    const user = await this.usersRepository.create({
      name: dto.name,
      email,
      passwordHash,
    });
    if (!user) {
      throw new ConflictException('Email already registered');
    }

    return this.toPublicUser(user);
  }

  async findByCredentials(email: string, password: string): Promise<User | null> {
    const user = await this.usersRepository.findByEmail(email.toLowerCase());
    if (!user || !(await this.verifyPassword(password, user.passwordHash))) {
      return null;
    }
    return user;
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toPublicUser(user);
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${salt}:${derivedKey.toString('hex')}`;
  }

  private async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    const [salt, hash] = storedHash.split(':');
    if (!salt || !hash) {
      return false;
    }
    const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
    const hashBuffer = Buffer.from(hash, 'hex');
    return hashBuffer.length === derivedKey.length && timingSafeEqual(hashBuffer, derivedKey);
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  }
}
