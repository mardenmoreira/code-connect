import { InjectDrizzle } from '@nestjs/drizzle';
import { Injectable } from '@nestjs/common';
import {
  and,
  arrayOverlaps,
  asc,
  desc,
  eq,
  sql,
  type SQL,
} from 'drizzle-orm';
import type { Database } from '../database/database.js';
import {
  postComments,
  postLikes,
  posts,
  users,
} from '../database/schema.js';

export const POSTS_REPOSITORY = Symbol('POSTS_REPOSITORY');

export type PostSort = 'recent' | 'popular';

export interface ListPostsOptions {
  query: string;
  tags: string[];
  sort: PostSort;
  limit: number;
  offset: number;
  userId: string | null;
}

export interface PostComment {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    name: string;
  };
}

export interface PostSummary {
  id: string;
  title: string;
  content: string;
  thumbnailUrl: string | null;
  tags: string[];
  createdAt: Date;
  author: {
    id: string;
    name: string;
  };
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
}

export interface PostDetails extends PostSummary {
  comments: PostComment[];
}

export interface CreatePostInput {
  authorId: string;
  title: string;
  content: string;
  thumbnailUrl: string | null;
  tags: string[];
}

export interface PostsRepository {
  list(options: ListPostsOptions): Promise<PostSummary[]>;
  exists(id: string): Promise<boolean>;
  findById(id: string, userId: string | null): Promise<PostDetails | null>;
  create(input: CreatePostInput): Promise<PostDetails>;
  like(postId: string, userId: string): Promise<void>;
  unlike(postId: string, userId: string): Promise<void>;
  comment(postId: string, authorId: string, content: string): Promise<void>;
}

function selection(userId: string | null) {
  return {
    id: posts.id,
    title: posts.title,
    content: posts.content,
    thumbnailUrl: posts.thumbnailUrl,
    tags: posts.tags,
    createdAt: posts.createdAt,
    author: {
      id: users.id,
      name: users.name,
    },
    likeCount: sql<number>`(
      select count(*)::int from ${postLikes}
      where ${postLikes.postId} = ${posts.id}
    )`,
    commentCount: sql<number>`(
      select count(*)::int from ${postComments}
      where ${postComments.postId} = ${posts.id}
    )`,
    likedByMe: userId
      ? sql<boolean>`exists (
          select 1 from ${postLikes}
          where ${postLikes.postId} = ${posts.id}
            and ${postLikes.userId} = ${userId}::uuid
        )`
      : sql<boolean>`false`,
  };
}

@Injectable()
export class DrizzlePostsRepository implements PostsRepository {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async list(options: ListPostsOptions): Promise<PostSummary[]> {
    const conditions: SQL[] = [];
    if (options.query) {
      conditions.push(
        sql`(to_tsvector('simple', ${posts.title} || ' ' || ${posts.content}) || array_to_tsvector(${posts.tags}))
          @@ websearch_to_tsquery('simple', ${options.query})`,
      );
    }
    if (options.tags.length > 0) {
      conditions.push(arrayOverlaps(posts.tags, options.tags));
    }

    const order =
      options.sort === 'popular'
        ? [
            desc(
              sql`(select count(*) from ${postLikes} where ${postLikes.postId} = ${posts.id})`,
            ),
            desc(posts.createdAt),
          ]
        : [desc(posts.createdAt)];

    return this.db
      .select(selection(options.userId))
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(and(...conditions))
      .orderBy(...order)
      .limit(options.limit)
      .offset(options.offset);
  }

  async findById(
    id: string,
    userId: string | null,
  ): Promise<PostDetails | null> {
    const [post] = await this.db
      .select(selection(userId))
      .from(posts)
      .innerJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.id, id))
      .limit(1);

    if (!post) {
      return null;
    }

    const comments = await this.db
      .select({
        id: postComments.id,
        content: postComments.content,
        createdAt: postComments.createdAt,
        author: {
          id: users.id,
          name: users.name,
        },
      })
      .from(postComments)
      .innerJoin(users, eq(postComments.authorId, users.id))
      .where(eq(postComments.postId, id))
      .orderBy(asc(postComments.createdAt))
      .limit(100);

    return { ...post, comments };
  }

  async exists(id: string): Promise<boolean> {
    const [post] = await this.db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    return Boolean(post);
  }

  async create(input: CreatePostInput): Promise<PostDetails> {
    const [post] = await this.db
      .insert(posts)
      .values({
        authorId: input.authorId,
        title: input.title,
        content: input.content,
        thumbnailUrl: input.thumbnailUrl,
        tags: input.tags,
      })
      .returning({ id: posts.id });

    if (!post) {
      throw new Error('Post insert did not return a row');
    }

    const createdPost = await this.findById(post.id, input.authorId);
    if (!createdPost) {
      throw new Error('Created post could not be loaded');
    }
    return createdPost;
  }

  async like(postId: string, userId: string): Promise<void> {
    await this.db
      .insert(postLikes)
      .values({ postId, userId })
      .onConflictDoNothing();
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.db
      .delete(postLikes)
      .where(
        and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)),
      );
  }

  async comment(
    postId: string,
    authorId: string,
    content: string,
  ): Promise<void> {
    await this.db.insert(postComments).values({ postId, authorId, content });
  }
}
