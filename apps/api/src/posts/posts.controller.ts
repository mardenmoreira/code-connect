import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { ListPostsDto } from './dto/list-posts.dto.js';
import { PostsService } from './posts.service.js';

interface PostsRequest extends Request {
  user?: { sub: string };
}

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOkResponse({ description: 'Public, searchable post feed' })
  list(
    @Query() query: ListPostsDto,
    @Req() request: PostsRequest,
  ) {
    return this.postsService.list(query, request.user?.sub ?? null);
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOkResponse({ description: 'Public post details and comments' })
  findById(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: PostsRequest,
  ) {
    return this.postsService.findById(id, request.user?.sub ?? null);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiCreatedResponse({ description: 'Post created' })
  create(
    @Body() dto: CreatePostDto,
    @Req() request: Request & { user: { sub: string } },
  ) {
    return this.postsService.create(dto, request.user.sub);
  }

  @Post(':id/likes')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Post liked' })
  like(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: Request & { user: { sub: string } },
  ) {
    return this.postsService.like(id, request.user.sub);
  }

  @Delete(':id/likes')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Post unliked' })
  unlike(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: Request & { user: { sub: string } },
  ) {
    return this.postsService.unlike(id, request.user.sub);
  }

  @Post(':id/comments')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiCreatedResponse({ description: 'Comment created' })
  comment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateCommentDto,
    @Req() request: Request & { user: { sub: string } },
  ) {
    return this.postsService.comment(id, request.user.sub, dto.content);
  }
}
