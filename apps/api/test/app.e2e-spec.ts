import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { randomUUID } from 'node:crypto';
import type { User } from '../src/users/user.interface.js';
import { USERS_REPOSITORY, type UsersRepository } from '../src/users/users.repository.js';
import {
  POSTS_REPOSITORY,
  type PostDetails,
  type PostsRepository,
} from '../src/posts/posts.repository.js';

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

function createPostsRepository(): PostsRepository {
  const samplePost: PostDetails = {
    id: '00000000-0000-4000-8000-000000000301',
    title: 'Post de teste',
    content: 'Conteúdo do post de teste.',
    thumbnailUrl: null,
    tags: ['React'],
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    author: { id: 'author-id', name: 'Maria Silva' },
    likeCount: 0,
    commentCount: 0,
    likedByMe: false,
    comments: [],
  };

  return {
    async list() {
      return [];
    },
    async exists() {
      return true;
    },
    async findById(id) {
      return { ...samplePost, id };
    },
    async create(input) {
      return {
        ...samplePost,
        id: randomUUID(),
        author: { id: input.authorId, name: 'Maria Silva' },
        title: input.title,
        content: input.content,
        tags: input.tags,
      };
    },
    async like() {},
    async unlike() {},
    async comment() {},
  };
}

describe('Authentication endpoints (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    if (!process.env.DATABASE_URL) {
      process.env.DATABASE_URL =
        'postgresql://code_connect:local-dev-password@localhost:5432/code_connect';
    }
    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(USERS_REPOSITORY)
      .useValue(createUsersRepository())
      .overrideProvider(POSTS_REPOSITORY)
      .useValue(createPostsRepository())
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('registers, logs in and returns the authenticated user', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'Maria Silva',
        email: 'maria@example.com',
        password: 'strong-password',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          name: 'Maria Silva',
          email: 'maria@example.com',
        });
        expect(body).not.toHaveProperty('passwordHash');
      });

    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'maria@example.com',
        password: 'strong-password',
      })
      .expect(200);

    await request(app.getHttpServer())
      .get('/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          name: 'Maria Silva',
          email: 'maria@example.com',
        });
      });
  });

  it('rejects duplicate users, invalid credentials and unauthenticated profile access', async () => {
    const user = {
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'strong-password',
    };
    await request(app.getHttpServer()).post('/users').send(user).expect(201);
    await request(app.getHttpServer()).post('/users').send(user).expect(409);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: user.email, password: 'wrong-password' })
      .expect(401);

    await request(app.getHttpServer()).get('/users/me').expect(401);
  });

  it('rejects invalid registration input', async () => {
    await request(app.getHttpServer())
      .post('/users')
      .send({
        name: 'M',
        email: 'not-an-email',
        password: 'short',
      })
      .expect(400);
  });

  it('allows guests to read the feed but rejects post interactions', async () => {
    await request(app.getHttpServer())
      .get('/posts')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ items: [], page: 1, hasMore: false });
      });

    const postId = randomUUID();
    await request(app.getHttpServer())
      .get(`/posts/${postId}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ id: postId, title: 'Post de teste' });
      });
    await request(app.getHttpServer())
      .post('/posts')
      .send({ title: 'A new post', content: 'Post content' })
      .expect(401);
    await request(app.getHttpServer())
      .post(`/posts/${postId}/likes`)
      .expect(401);
    await request(app.getHttpServer())
      .post(`/posts/${postId}/comments`)
      .send({ content: 'A comment' })
      .expect(401);
  });

  it('allows authenticated users to create, like and comment on posts', async () => {
    const user = {
      name: 'Maria Silva',
      email: 'maria@example.com',
      password: 'strong-password',
    };
    await request(app.getHttpServer()).post('/users').send(user).expect(201);
    const login = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: user.email, password: user.password })
      .expect(200);
    const authorization = `Bearer ${login.body.accessToken}`;

    const createdPost = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', authorization)
      .send({
        title: 'Minha publicação',
        content: 'Conteúdo publicado pela usuária.',
        tags: ['React'],
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/posts/${createdPost.body.id}/likes`)
      .set('Authorization', authorization)
      .expect(200)
      .expect({ liked: true });

    await request(app.getHttpServer())
      .post(`/posts/${createdPost.body.id}/comments`)
      .set('Authorization', authorization)
      .send({ content: 'Ótima publicação!' })
      .expect(201);
  });
});
