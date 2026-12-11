import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { CreatePostDto } from './dto/create-post.dto.js';
import type { ListPostsDto } from './dto/list-posts.dto.js';
import {
  POSTS_REPOSITORY,
  type PostDetails,
  type PostSummary,
  type PostsRepository,
} from './posts.repository.js';

@Injectable()
export class PostsService {
  constructor(
    @Inject(POSTS_REPOSITORY)
    private readonly postsRepository: PostsRepository,
  ) {}

  async list(
    query: ListPostsDto,
    userId: string | null,
  ): Promise<{ items: PostSummary[]; page: number; hasMore: boolean }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const items = await this.postsRepository.list({
      query: query.q?.trim() ?? '',
      tags: query.tags
        ?.split(',')
        .map((tag) => tag.trim())
        .filter(Boolean) ?? [],
      sort: query.sort ?? 'recent',
      limit: limit + 1,
      offset: (page - 1) * limit,
      userId,
    });

    return {
      items: items.slice(0, limit),
      page,
      hasMore: items.length > limit,
    };
  }

  async findById(
    id: string,
    userId: string | null,
  ): Promise<PostDetails> {
    const post = await this.postsRepository.findById(id, userId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  create(dto: CreatePostDto, authorId: string): Promise<PostDetails> {
    return this.postsRepository.create({
      authorId,
      title: dto.title.trim(),
      content: dto.content.trim(),
      thumbnailUrl: dto.thumbnailUrl?.trim() || null,
      tags: [...new Set(dto.tags?.map((tag) => tag.trim()).filter(Boolean) ?? [])],
    });
  }

  async like(postId: string, userId: string): Promise<{ liked: true }> {
    await this.ensurePostExists(postId);
    await this.postsRepository.like(postId, userId);
    return { liked: true };
  }

  async unlike(postId: string, userId: string): Promise<{ liked: false }> {
    await this.ensurePostExists(postId);
    await this.postsRepository.unlike(postId, userId);
    return { liked: false };
  }

  async comment(
    postId: string,
    authorId: string,
    content: string,
  ): Promise<PostDetails> {
    await this.ensurePostExists(postId);
    await this.postsRepository.comment(postId, authorId, content.trim());
    return this.findById(postId, authorId);
  }

  private async ensurePostExists(id: string): Promise<void> {
    if (!(await this.postsRepository.exists(id))) {
      throw new NotFoundException('Post not found');
    }
  }
}
