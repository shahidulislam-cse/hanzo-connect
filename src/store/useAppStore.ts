import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CURRENT_USER_ID,
  initialComments,
  initialCommunities,
  initialNotifications,
  initialPosts,
  initialUsers,
  type Comment,
  type Community,
  type Notification,
  type Post,
  type User,
} from "@/lib/mockData";

type State = {
  currentUserId: string;
  isAuthed: boolean;
  theme: "light" | "dark";
  users: User[];
  communities: Community[];
  posts: Post[];
  comments: Comment[];
  notifications: Notification[];
};

type Actions = {
  login: () => void;
  logout: () => void;
  toggleTheme: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "bio" | "avatar">>) => void;
  joinCommunity: (id: string) => void;
  leaveCommunity: (id: string) => void;
  createCommunity: (data: { name: string; description: string; icon: string }) => string;
  createPost: (data: { communityId: string; content: string; image?: string; video?: string }) => void;
  sharePost: (id: string) => void;
  editPost: (id: string, content: string) => void;
  deletePost: (id: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  editComment: (id: string, content: string) => void;
  deleteComment: (id: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const useAppStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      currentUserId: CURRENT_USER_ID,
      isAuthed: false,
      theme: "light",
      users: initialUsers,
      communities: initialCommunities,
      posts: initialPosts,
      comments: initialComments,
      notifications: initialNotifications,

      login: () => set({ isAuthed: true }),
      logout: () => set({ isAuthed: false }),
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", next === "dark");
        }
      },
      updateProfile: (patch) =>
        set((s) => ({
          users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)),
        })),
      joinCommunity: (id) =>
        set((s) => ({
          communities: s.communities.map((c) =>
            c.id === id && !c.memberIds.includes(s.currentUserId)
              ? { ...c, memberIds: [...c.memberIds, s.currentUserId] }
              : c
          ),
        })),
      leaveCommunity: (id) =>
        set((s) => ({
          communities: s.communities.map((c) =>
            c.id === id ? { ...c, memberIds: c.memberIds.filter((m) => m !== s.currentUserId) } : c
          ),
        })),
      createCommunity: ({ name, description, icon }) => {
        const id = uid();
        set((s) => ({
          communities: [
            {
              id,
              name,
              slug: slugify(name) || id,
              description,
              icon: icon || "✨",
              cover: "linear-gradient(135deg, oklch(0.7 0.2 285), oklch(0.65 0.22 320))",
              memberIds: [s.currentUserId],
            },
            ...s.communities,
          ],
        }));
        return id;
      },
      createPost: ({ communityId, content, image, video }) =>
        set((s) => ({
          posts: [
            {
              id: uid(),
              authorId: s.currentUserId,
              communityId,
              content,
              image,
              video,
              likedBy: [],
              shares: 0,
              createdAt: Date.now(),
            },
            ...s.posts,
          ],
        })),
      sharePost: (id) =>
        set((s) => ({
          posts: s.posts.map((p) => (p.id === id ? { ...p, shares: p.shares + 1 } : p)),
        })),
      editPost: (id, content) =>
        set((s) => ({ posts: s.posts.map((p) => (p.id === id ? { ...p, content } : p)) })),
      deletePost: (id) =>
        set((s) => ({
          posts: s.posts.filter((p) => p.id !== id),
          comments: s.comments.filter((c) => c.postId !== id),
        })),
      toggleLike: (postId) =>
        set((s) => ({
          posts: s.posts.map((p) => {
            if (p.id !== postId) return p;
            const liked = p.likedBy.includes(s.currentUserId);
            return {
              ...p,
              likedBy: liked
                ? p.likedBy.filter((u) => u !== s.currentUserId)
                : [...p.likedBy, s.currentUserId],
            };
          }),
        })),
      addComment: (postId, content) =>
        set((s) => ({
          comments: [
            ...s.comments,
            { id: uid(), postId, authorId: s.currentUserId, content, createdAt: Date.now() },
          ],
        })),
      editComment: (id, content) =>
        set((s) => ({
          comments: s.comments.map((c) => (c.id === id ? { ...c, content } : c)),
        })),
      deleteComment: (id) =>
        set((s) => ({ comments: s.comments.filter((c) => c.id !== id) })),
      markAllNotificationsRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
    }),
    {
      name: "community-app",
      partialize: (s) => ({
        isAuthed: s.isAuthed,
        theme: s.theme,
        users: s.users,
        communities: s.communities,
        posts: s.posts,
        comments: s.comments,
        notifications: s.notifications,
      }),
    }
  )
);

export const useCurrentUser = () => {
  const userId = useAppStore((s) => s.currentUserId);
  return useAppStore((s) => s.users.find((u) => u.id === userId)!);
};
