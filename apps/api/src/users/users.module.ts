import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { UsersService } from './users.service.js';
import { DrizzleUsersRepository, USERS_REPOSITORY } from './users.repository.js';

@Module({
  imports: [DatabaseModule],
  providers: [
    UsersService,
    {
      provide: USERS_REPOSITORY,
      useClass: DrizzleUsersRepository,
    },
  ],
  exports: [UsersService],
})
export class UsersModule {}
