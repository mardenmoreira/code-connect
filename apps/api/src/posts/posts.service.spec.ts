import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CreatePostInput, PostsRepository } from './posts.repository.js';
import { PostsService } from './posts.service.js';

const post = {
  id: 'post-id',
  title: 'A useful post',
  content: 'Post content',
  thumbnailUrl: null,
  tags: ['React'],
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  author: { id: 'author-id', name: 'Author' },
  likeCount: 0,
  commentCount: 0,
  likedByMe: false,
  comments: [],
};

const list = vi.fn<PostsRepository['list']>()
const exists = vi.fn<PostsRepository['exists']>()
const findById = vi.fn<PostsRepository['findById']>()
const create = vi.fn<PostsRepository['create']>()
const like = vi.fn<PostsRepository['like']>()
const unlike = vi.fn<PostsRepository['unlike']>()
const comment = vi.fn<PostsRepository['comment']>()

const repository: PostsRepository = {
  list,
  exists,
  findById,
  create,
  like,
  unlike,
  comment,
};

describe('PostsService', () => {
  let service: PostsService;

  beforeEach(() => {
    vi.resetAllMocks();
    service = new PostsService(repository);
  });

  it('passes full-text and tag filters to the repository and reports pagination', async () => {
    list.mockResolvedValue(
      Array.from({ length: 3 }, (_, index) => ({
        ...post,
        id: `post-${index}`,
        comments: undefined,
      })),
    );

    const result = await service.list(
      { q: '  React acessível ', tags: ' React, UI ,,', page: 2, limit: 2 },
      'user-id',
    );

    expect(list).toHaveBeenCalledWith({
      query: 'React acessível',
      tags: ['React', 'UI'],
      sort: 'recent',
      limit: 3,
      offset: 2,
      userId: 'user-id',
    });
    expect(result.items.map(({ id }) => id)).toEqual(['post-0', 'post-1']);
    expect(result).toMatchObject({ page: 2, hasMore: true });
  });

  it('normalizes new post content and duplicate tags', async () => {
    create.mockResolvedValue(post);

    await service.create(
      {
        title: ' A useful post ',
        content: ' Post content ',
        tags: [' React ', 'React', ' UI '],
      },
      'author-id',
    );

    expect(create).toHaveBeenCalledWith({
      authorId: 'author-id',
      title: 'A useful post',
      content: 'Post content',
      thumbnailUrl: null,
      tags: ['React', 'UI'],
    } satisfies CreatePostInput);
  });

  it('returns not found instead of creating an interaction for an unknown post', async () => {
    exists.mockResolvedValue(false);

    await expect(service.like('missing-id', 'user-id')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(like).not.toHaveBeenCalled();
  });
});
