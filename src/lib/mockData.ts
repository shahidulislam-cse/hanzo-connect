export type User = {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
};

export type Community = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  memberIds: string[];
  cover: string;
};

export type Comment = {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: number;
};

export type Post = {
  id: string;
  authorId: string;
  communityId: string;
  content: string;
  image?: string;
  video?: string;
  likedBy: string[];
  shares: number;
  createdAt: number;
};

export type Notification = {
  id: string;
  type: "like" | "comment" | "invite";
  actorId: string;
  postId?: string;
  communityId?: string;
  message: string;
  createdAt: number;
  read: boolean;
};

const avatar = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

export const CURRENT_USER_ID = "u1";

export const initialUsers: User[] = [
  { id: "u1", name: "Alex Morgan", username: "alexm", avatar: avatar("alex"), bio: "Designer & community builder. Coffee enthusiast." },
  { id: "u2", name: "Priya Patel", username: "priya", avatar: avatar("priya"), bio: "Frontend dev. Love clean UI." },
  { id: "u3", name: "Marcus Lee", username: "marcus", avatar: avatar("marcus"), bio: "Indie hacker shipping weekly." },
  { id: "u4", name: "Sofia Reyes", username: "sofia", avatar: avatar("sofia"), bio: "Writer. Curating thoughtful reads." },
  { id: "u5", name: "Kenji Tanaka", username: "kenji", avatar: avatar("kenji"), bio: "Photographer based in Tokyo." },
  { id: "u6", name: "Nora Adebayo", username: "nora", avatar: avatar("nora"), bio: "Product manager & runner." },
];

export const initialCommunities: Community[] = [
  {
    id: "c1",
    name: "Design Systems",
    slug: "design-systems",
    description: "A space for designers and engineers building scalable design systems.",
    icon: "🎨",
    cover: "linear-gradient(135deg, oklch(0.7 0.22 285), oklch(0.65 0.22 320))",
    memberIds: ["u1", "u2", "u4"],
  },
  {
    id: "c2",
    name: "Indie Hackers",
    slug: "indie-hackers",
    description: "Share your journey shipping side projects and SaaS.",
    icon: "🚀",
    cover: "linear-gradient(135deg, oklch(0.7 0.18 220), oklch(0.65 0.22 280))",
    memberIds: ["u1", "u3", "u6"],
  },
  {
    id: "c3",
    name: "Photography",
    slug: "photography",
    description: "Show your shots, get feedback, talk gear.",
    icon: "📸",
    cover: "linear-gradient(135deg, oklch(0.7 0.2 30), oklch(0.62 0.22 350))",
    memberIds: ["u5", "u4"],
  },
  {
    id: "c4",
    name: "Bookworms",
    slug: "bookworms",
    description: "Book recommendations, reviews, and reading challenges.",
    icon: "📚",
    cover: "linear-gradient(135deg, oklch(0.68 0.18 160), oklch(0.62 0.2 200))",
    memberIds: ["u4", "u2"],
  },
];

const now = Date.now();
const minutes = (n: number) => now - n * 60_000;

export const initialPosts: Post[] = [
  {
    id: "p1",
    authorId: "u2",
    communityId: "c1",
    content: "Just shipped a token refactor in our design system — 40% fewer color variables and way more consistent. Anyone else doing semantic-only token migrations?",
    likedBy: ["u1", "u4"],
    shares: 3,
    createdAt: minutes(12),
  },
  {
    id: "p2",
    authorId: "u3",
    communityId: "c2",
    content: "Hit $1k MRR this month on my niche tool 🎉 Slow but real. Happy to share what worked.",
    likedBy: ["u1", "u6", "u2"],
    shares: 7,
    createdAt: minutes(48),
  },
  {
    id: "p3",
    authorId: "u5",
    communityId: "c3",
    content: "Foggy morning in Shinjuku. Shot on a 35mm prime, no edit.",
    image: "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=1200&q=80",
    likedBy: ["u4", "u1"],
    shares: 2,
    createdAt: minutes(120),
  },
  {
    id: "p4",
    authorId: "u4",
    communityId: "c4",
    content: "Finished 'Project Hail Mary'. Surprisingly emotional for a hard sci-fi. What should I read next?",
    likedBy: ["u2"],
    shares: 0,
    createdAt: minutes(240),
  },
  {
    id: "p5",
    authorId: "u6",
    communityId: "c2",
    content: "PMs: how do you balance roadmap commitments with discovery work? Always feels like a tug of war.",
    likedBy: ["u3"],
    shares: 1,
    createdAt: minutes(360),
  },
  {
    id: "p6",
    authorId: "u5",
    communityId: "c3",
    content: "Caught this short clip walking home tonight 🌃",
    video: "https://cdn.pixabay.com/video/2020/05/25/40130-424830797_tiny.mp4",
    likedBy: ["u1", "u4"],
    shares: 4,
    createdAt: minutes(420),
  },
];

export const initialComments: Comment[] = [
  { id: "cm1", postId: "p1", authorId: "u1", content: "Love this. We did the same and onboarding new devs got way easier.", createdAt: minutes(8) },
  { id: "cm2", postId: "p2", authorId: "u1", content: "Congrats! Would love a write-up.", createdAt: minutes(40) },
  { id: "cm3", postId: "p3", authorId: "u4", content: "Beautiful tones.", createdAt: minutes(100) },
];

export const initialNotifications: Notification[] = [
  { id: "n1", type: "like", actorId: "u2", postId: "p1", message: "liked your comment", createdAt: minutes(5), read: false },
  { id: "n2", type: "comment", actorId: "u4", postId: "p3", message: "commented on a post you follow", createdAt: minutes(60), read: false },
  { id: "n3", type: "invite", actorId: "u5", communityId: "c3", message: "invited you to join Photography", createdAt: minutes(180), read: true },
];
