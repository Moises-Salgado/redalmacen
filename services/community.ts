import { DEMO_DIRECTORY } from '@/constants/demoDirectory';
import { levelForPoints } from '@/constants/gamification';
import type {
  CommunityComment,
  CommunityMedia,
  CommunityPost,
  LeaderboardEntry,
} from '@/types';

function comment(
  authorName: string,
  authorAvatarColor: string,
  body: string,
  minutesAgo: number,
): CommunityComment {
  return {
    id: `c-${authorName}-${minutesAgo}-${Math.random().toString(36).slice(2, 6)}`,
    authorName,
    authorAvatarColor,
    body,
    createdAt: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
  };
}

const SEED_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    kind: 'alert_win',
    authorName: 'Botillería La Esquina',
    authorComuna: 'Maipú',
    authorAvatarColor: '#C81E1E',
    merchantId: 'demo-merchant-3',
    alertType: 'intento_estafa',
    title: '🚨 Alerta resuelta gracias a la red',
    body: 'Gracias a la alerta de esta mañana llegaron a tiempo y no hubo pérdidas. ¡Así se cuida el barrio!',
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    reactions: [
      { emoji: '🙏', count: 14, reactedByMe: false },
      { emoji: '🔥', count: 6, reactedByMe: false },
    ],
    comments: [
      comment('Minimarket Don Pedro', '#D97706', '¡Qué bueno! Nosotros también estamos atentos por acá.', 30),
      comment('Almacén Santa Rosa', '#0F6B63', 'Gracias por avisar altiro, así reaccionamos todos más rápido.', 12),
    ],
  },
  {
    id: 'post-2',
    kind: 'compra_milestone',
    authorName: 'Almacén Santa Rosa',
    authorComuna: 'Maipú',
    authorAvatarColor: '#0F6B63',
    merchantId: 'demo-merchant-5',
    title: '🎉 ¡Meta alcanzada!',
    body: 'Llegamos al 100% en la Compra Junta de bebidas 2 L. Ahorramos harto gracias a 18 comercios unidos.',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    reactions: [
      { emoji: '👏', count: 22, reactedByMe: false },
      { emoji: '💰', count: 9, reactedByMe: false },
    ],
    comments: [
      comment('Carnicería Los Andes', '#1D4E89', '¿Para cuándo la próxima ronda? Me interesa sumarme.', 90),
    ],
  },
  {
    id: 'post-3',
    kind: 'achievement',
    authorName: 'Minimarket Don Pedro',
    authorComuna: 'Maipú',
    authorAvatarColor: '#D97706',
    merchantId: 'demo-merchant-2',
    title: '🏆 Subió de nivel',
    body: 'Minimarket Don Pedro alcanzó el nivel Referente del Barrio con más de 400 puntos de confianza.',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    reactions: [{ emoji: '🎉', count: 11, reactedByMe: false }],
    comments: [
      comment('Botillería La Esquina', '#C81E1E', '¡Felicitaciones! Se nota el trabajo en la red.', 300),
    ],
  },
  {
    id: 'post-4',
    kind: 'marketplace',
    authorName: 'Carnicería Los Andes',
    authorComuna: 'Cerrillos',
    authorAvatarColor: '#1D4E89',
    merchantId: 'demo-merchant-4',
    marketplaceKind: 'machinery',
    title: '🛠️ Nuevo aviso en el Marketplace',
    body: 'Publiqué una vitrina refrigerada casi nueva. Si te interesa, revisa el Mercado del barrio.',
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    reactions: [
      { emoji: '👀', count: 8, reactedByMe: false },
      { emoji: '👍', count: 5, reactedByMe: false },
    ],
    comments: [],
  },
  {
    id: 'post-5',
    kind: 'review',
    authorName: 'Botillería La Esquina',
    authorComuna: 'Maipú',
    authorAvatarColor: '#C81E1E',
    merchantId: 'demo-merchant-3',
    title: '⭐ Nueva evaluación destacada',
    body: '"Siempre cumple con los horarios de la Compra Junta. Recomendado." — 5 estrellas de un comerciante vecino.',
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    reactions: [{ emoji: '⭐', count: 17, reactedByMe: false }],
    comments: [],
  },
  {
    id: 'post-6',
    kind: 'post',
    authorName: 'Almacén Santa Rosa',
    authorComuna: 'Maipú',
    authorAvatarColor: '#0F6B63',
    merchantId: 'demo-merchant-5',
    title: 'Comentario de la comunidad',
    body: '¿Alguien más notó movimiento sospechoso los viernes en la noche? Ojo comerciantes de Maipú 👀',
    createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    reactions: [
      { emoji: '👍', count: 4, reactedByMe: false },
      { emoji: '🙋', count: 2, reactedByMe: false },
    ],
    comments: [
      comment('Minimarket Don Pedro', '#D97706', 'Sí, el viernes pasado también. Buena onda avisar.', 600),
      comment('Snacks El Vecino', '#5C6F6B', 'Confirmado, ojo nomás vecinos.', 240),
    ],
  },
];

let demoPosts: CommunityPost[] = SEED_POSTS.map((p) => ({
  ...p,
  reactions: p.reactions.map((r) => ({ ...r })),
  comments: p.comments.map((c) => ({ ...c })),
}));

export const communityService = {
  async listFeed(): Promise<CommunityPost[]> {
    return [...demoPosts].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    );
  },

  async react(postId: string, emoji: string): Promise<{ posts: CommunityPost[]; didReact: boolean }> {
    let didReact = false;
    demoPosts = demoPosts.map((post) => {
      if (post.id !== postId) return post;
      const reactions = post.reactions.map((reaction) => {
        if (reaction.emoji !== emoji) return reaction;
        const reactedByMe = !reaction.reactedByMe;
        didReact = reactedByMe;
        return {
          ...reaction,
          count: reactedByMe ? reaction.count + 1 : Math.max(0, reaction.count - 1),
          reactedByMe,
        };
      });
      return { ...post, reactions };
    });
    return { posts: await this.listFeed(), didReact };
  },

  async addComment(
    postId: string,
    input: { authorName: string; authorAvatarColor: string; body: string },
  ): Promise<CommunityPost[]> {
    const trimmed = input.body.trim();
    if (trimmed.length === 0) return this.listFeed();

    demoPosts = demoPosts.map((post) => {
      if (post.id !== postId) return post;
      const newComment: CommunityComment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        authorName: input.authorName,
        authorAvatarColor: input.authorAvatarColor,
        body: trimmed,
        createdAt: new Date().toISOString(),
      };
      return { ...post, comments: [...post.comments, newComment] };
    });
    return this.listFeed();
  },

  async createPost(input: {
    authorName: string;
    authorComuna: string;
    authorAvatarColor: string;
    body: string;
    media?: CommunityMedia;
  }): Promise<CommunityPost[]> {
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      kind: 'post',
      authorName: input.authorName,
      authorComuna: input.authorComuna,
      authorAvatarColor: input.authorAvatarColor,
      title: 'Comentario de la comunidad',
      body: input.body.trim(),
      media: input.media,
      createdAt: new Date().toISOString(),
      reactions: [
        { emoji: '👍', count: 0, reactedByMe: false },
        { emoji: '🙌', count: 0, reactedByMe: false },
      ],
      comments: [],
      isMine: true,
    };
    demoPosts = [post, ...demoPosts];
    return this.listFeed();
  },

  async leaderboard(
    myPoints: number,
    myName: string,
    myComuna: string,
    myMerchantId: string,
  ): Promise<LeaderboardEntry[]> {
    const entries: LeaderboardEntry[] = [
      ...DEMO_DIRECTORY.map((entry) => ({
        merchantId: entry.id,
        businessName: entry.businessName,
        comuna: entry.comuna,
        points: entry.points,
        levelName: levelForPoints(entry.points).name,
      })),
      {
        merchantId: myMerchantId,
        businessName: myName,
        comuna: myComuna,
        points: myPoints,
        levelName: levelForPoints(myPoints).name,
        isMe: true,
      },
    ];
    return entries.sort((a, b) => b.points - a.points);
  },

  resetDemo() {
    demoPosts = SEED_POSTS.map((p) => ({
      ...p,
      reactions: p.reactions.map((r) => ({ ...r })),
      comments: p.comments.map((c) => ({ ...c })),
    }));
  },
};
