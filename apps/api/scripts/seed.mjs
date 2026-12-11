import { config } from 'dotenv';
import pg from 'pg';
import { fileURLToPath } from 'node:url';

config({ path: fileURLToPath(new URL('../../../.env', import.meta.url)) });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set to seed posts');
}

const demoUsers = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    name: 'Júlio Costa',
    email: 'demo.julio@codeconnect.local',
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    name: 'Marina Alves',
    email: 'demo.marina@codeconnect.local',
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    name: 'Rafael Lima',
    email: 'demo.rafael@codeconnect.local',
  },
];

const demoPosts = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    authorId: demoUsers[0].id,
    title: 'Como compor interfaces React acessíveis',
    content:
      'Uma introdução prática a componentes reutilizáveis, navegação por teclado e semântica HTML para criar experiências mais inclusivas.',
    thumbnailUrl: '/post-thumbnails/card-1.png',
    tags: ['Front-end', 'React', 'Acessibilidade'],
    ageInDays: 1,
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    authorId: demoUsers[1].id,
    title: 'Criando um painel de design system',
    content:
      'Tokens, estados e componentes consistentes ajudam o time a evoluir um produto sem perder clareza visual.',
    thumbnailUrl: '/post-thumbnails/card-2.png',
    tags: ['Design', 'UI', 'Front-end'],
    ageInDays: 2,
  },
  {
    id: '00000000-0000-4000-8000-000000000203',
    authorId: demoUsers[2].id,
    title: 'Pequenos detalhes que melhoram a experiência',
    content:
      'Veja como feedbacks de interação, hierarquia e estados vazios podem deixar uma aplicação mais simples de usar.',
    thumbnailUrl: '/post-thumbnails/card-3.png',
    tags: ['UX', 'Design', 'Acessibilidade'],
    ageInDays: 3,
  },
  {
    id: '00000000-0000-4000-8000-000000000204',
    authorId: demoUsers[0].id,
    title: 'Lidando com dados no navegador',
    content:
      'Uma visão geral de estados assíncronos, carregamento e mensagens de erro que mantêm a interface previsível.',
    thumbnailUrl: '/post-thumbnails/card-4.png',
    tags: ['React', 'Front-end'],
    ageInDays: 4,
  },
  {
    id: '00000000-0000-4000-8000-000000000205',
    authorId: demoUsers[1].id,
    title: 'Acessibilidade como parte do processo',
    content:
      'Contraste, foco visível e descrições úteis são cuidados contínuos que beneficiam todas as pessoas.',
    thumbnailUrl: '/post-thumbnails/card-5.png',
    tags: ['Acessibilidade', 'UI'],
    ageInDays: 5,
  },
  {
    id: '00000000-0000-4000-8000-000000000206',
    authorId: demoUsers[2].id,
    title: 'Seu próximo componente pode ser mais simples',
    content:
      'Antes de criar uma abstração nova, procure padrões existentes e prefira uma composição pequena e clara.',
    thumbnailUrl: '/post-thumbnails/card-6.png',
    tags: ['React', 'Boas práticas'],
    ageInDays: 6,
  },
  {
    id: '00000000-0000-4000-8000-000000000207',
    authorId: demoUsers[0].id,
    title: 'Publicação sem imagem de capa',
    content:
      'O conteúdo continua legível e consistente mesmo quando uma publicação ainda não possui uma imagem de capa.',
    thumbnailUrl: null,
    tags: ['Front-end', 'UX'],
    ageInDays: 7,
  },
];

const demoLikes = [
  {
    postId: '00000000-0000-4000-8000-000000000201',
    userEmail: demoUsers[1].email,
  },
  {
    postId: '00000000-0000-4000-8000-000000000201',
    userEmail: demoUsers[2].email,
  },
  {
    postId: '00000000-0000-4000-8000-000000000202',
    userEmail: demoUsers[0].email,
  },
  {
    postId: '00000000-0000-4000-8000-000000000203',
    userEmail: demoUsers[0].email,
  },
  {
    postId: '00000000-0000-4000-8000-000000000203',
    userEmail: demoUsers[1].email,
  },
];

const demoComments = [
  {
    id: '00000000-0000-4000-8000-000000000401',
    postId: '00000000-0000-4000-8000-000000000201',
    authorEmail: demoUsers[1].email,
    content: 'Ótimas dicas para aplicar no próximo projeto!',
    ageInDays: 0,
  },
  {
    id: '00000000-0000-4000-8000-000000000402',
    postId: '00000000-0000-4000-8000-000000000202',
    authorEmail: demoUsers[2].email,
    content: 'Manter os tokens consistentes ajuda muito o time.',
    ageInDays: 1,
  },
];

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  for (const user of demoUsers) {
    await pool.query(
      `insert into users (id, name, email, password_hash)
       values ($1, $2, $3, 'seed-only')
       on conflict (email) do nothing`,
      [user.id, user.name, user.email],
    );
  }

  const { rows: users } = await pool.query(
    'select id, email from users where email = any($1::varchar[])',
    [demoUsers.map(({ email }) => email)],
  );
  const userIds = new Map(users.map(({ email, id }) => [email, id]));

  for (const post of demoPosts) {
    const authorEmail = demoUsers.find((user) => user.id === post.authorId)?.email;
    const authorId = authorEmail ? userIds.get(authorEmail) : undefined;
    if (!authorId) {
      throw new Error(`Seed author not found for post ${post.id}`);
    }

    await pool.query(
      `insert into posts (id, author_id, title, content, thumbnail_url, tags, created_at)
       values ($1, $2, $3, $4, $5, $6, now() - ($7::int * interval '1 day'))
       on conflict (id) do nothing`,
      [
        post.id,
        authorId,
        post.title,
        post.content,
        post.thumbnailUrl,
        post.tags,
        post.ageInDays,
      ],
    );
  }

  for (const like of demoLikes) {
    const userId = userIds.get(like.userEmail);
    if (!userId) {
      throw new Error(`Seed user not found: ${like.userEmail}`);
    }

    await pool.query(
      `insert into post_likes (post_id, user_id)
       values ($1, $2)
       on conflict (post_id, user_id) do nothing`,
      [like.postId, userId],
    );
  }

  for (const comment of demoComments) {
    const authorId = userIds.get(comment.authorEmail);
    if (!authorId) {
      throw new Error(`Seed user not found: ${comment.authorEmail}`);
    }

    await pool.query(
      `insert into post_comments (id, post_id, author_id, content, created_at)
       values ($1, $2, $3, $4, now() - ($5::int * interval '1 day'))
       on conflict (id) do nothing`,
      [
        comment.id,
        comment.postId,
        authorId,
        comment.content,
        comment.ageInDays,
      ],
    );
  }

  console.log(
    `Seeded ${demoPosts.length} sample posts, ${demoLikes.length} likes and ${demoComments.length} comments.`,
  );
} finally {
  await pool.end();
}
