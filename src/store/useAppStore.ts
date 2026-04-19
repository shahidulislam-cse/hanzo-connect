/**
 * Hanzo Connect — Application Store (Zustand)
 * ----------------------------------------------------------------------------
 * Single source of truth for all client-side state. Persisted to localStorage
 * via `zustand/middleware`. No backend — everything is mock data.
 *
 * Project created by Shahidul Islam.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CURRENT_USER_ID,
  initialChatMessages,
  initialComments,
  initialCommunities,
  initialEvents,
  initialNotifications,
  initialPosts,
  initialUsers,
  type ChatMessage,
  type Comment,
  type Community,
  type CommunityEvent,
  type Notification,
  type Post,
  type Role,
  type User,
} from "@/lib/mockData";

// ---------- State / Actions ----------

type State = {
  currentUserId: string;
  isAuthed: boolean;
  theme: "light" | "dark";
  users: User[];
  communities: Community[];
  posts: Post[];
  comments: Comment[];
  notifications: Notification[];
  events: CommunityEvent[];
  chatMessages: ChatMessage[];
};

type Actions = {
  // Auth + theme
  login: () => void;
  logout: () => void;
  toggleTheme: () => void;

  // Profile
  updateProfile: (patch: Partial<Pick<User, "name" | "bio" | "avatar">>) => void;

  // Community membership
  /**
   * Request to join a community. Public communities approve instantly,
   * private communities place the user into the pending list.
   * Returns the resulting state for UI feedback.
   */
  requestJoin: (id: string) => "joined" | "pending" | "already_member";
  approveJoin: (communityId: string, userId: string) => void;
  rejectJoin: (communityId: string, userId: string) => void;
  leaveCommunity: (id: string) => void;
  setMemberRole: (communityId: string, userId: string, role: Role) => void;

  // Community lifecycle
  createCommunity: (data: {
    name: string;
    description: string;
    icon: string;
    privacy: "public" | "private";
    coverImage?: string;
  }) => string;
  updateCommunityCover: (id: string, coverImage: string) => void;

  // Posts
  createPost: (data: { communityId: string; content: string; image?: string; video?: string }) => void;
  sharePost: (id: string) => void;
  editPost: (id: string, content: string) => void;
  deletePost: (id: string) => void;
  toggleLike: (postId: string) => void;

  // Comments
  addComment: (postId: string, content: string) => void;
  editComment: (id: string, content: string) => void;
  deleteComment: (id: string) => void;

  // Notifications
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  // Events
  createEvent: (data: Omit<CommunityEvent, "id" | "attendeeIds" | "createdAt" | "hostId">) => void;
  toggleAttendEvent: (eventId: string) => void;
  deleteEvent: (id: string) => void;

  // Chat
  sendChatMessage: (communityId: string, content: string) => void;
  deleteChatMessage: (id: string) => void;
};

// ---------- Utilities ----------

const uid = () => Math.random().toString(36).slice(2, 10);
const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------- Store ----------

export const useAppStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      // Initial state
      currentUserId: CURRENT_USER_ID,
      isAuthed: false,
      theme: "light",
      users: initialUsers,
      communities: initialCommunities,
      posts: initialPosts,
      comments: initialComments,
      notifications: initialNotifications,
      events: initialEvents,
      chatMessages: initialChatMessages,

      // ---------- Auth + theme ----------
      login: () => set({ isAuthed: true }),
      logout: () => set({ isAuthed: false }),
      toggleTheme: () => {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", next === "dark");
        }
      },

      // ---------- Profile ----------
      updateProfile: (patch) =>
        set((s) => ({
          users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)),
        })),

      // ---------- Community membership ----------
      requestJoin: (id) => {
        const state = get();
        const community = state.communities.find((c) => c.id === id);
        if (!community) return "already_member";
        const me = state.currentUserId;
        if (community.memberIds.includes(me)) return "already_member";

        if (community.privacy === "public") {
          set((s) => ({
            communities: s.communities.map((c) =>
              c.id === id
                ? {
                    ...c,
                    memberIds: [...c.memberIds, me],
                    roles: { ...c.roles, [me]: "member" },
                    pendingRequests: c.pendingRequests.filter((u) => u !== me),
                  }
                : c
            ),
          }));
          return "joined";
        }

        if (community.pendingRequests.includes(me)) return "pending";
        set((s) => ({
          communities: s.communities.map((c) =>
            c.id === id ? { ...c, pendingRequests: [...c.pendingRequests, me] } : c
          ),
        }));
        return "pending";
      },

      approveJoin: (communityId, userId) =>
        set((s) => ({
          communities: s.communities.map((c) =>
            c.id === communityId
              ? {
                  ...c,
                  memberIds: c.memberIds.includes(userId) ? c.memberIds : [...c.memberIds, userId],
                  roles: { ...c.roles, [userId]: c.roles[userId] ?? "member" },
                  pendingRequests: c.pendingRequests.filter((u) => u !== userId),
                }
              : c
          ),
        })),

      rejectJoin: (communityId, userId) =>
        set((s) => ({
          communities: s.communities.map((c) =>
            c.id === communityId
              ? { ...c, pendingRequests: c.pendingRequests.filter((u) => u !== userId) }
              : c
          ),
        })),

      leaveCommunity: (id) =>
        set((s) => ({
          communities: s.communities.map((c) => {
            if (c.id !== id) return c;
            const { [s.currentUserId]: _removed, ...rolesRest } = c.roles;
            return {
              ...c,
              memberIds: c.memberIds.filter((m) => m !== s.currentUserId),
              roles: rolesRest,
            };
          }),
        })),

      setMemberRole: (communityId, userId, role) =>
        set((s) => ({
          communities: s.communities.map((c) =>
            c.id === communityId ? { ...c, roles: { ...c.roles, [userId]: role } } : c
          ),
        })),

      // ---------- Community lifecycle ----------
      createCommunity: ({ name, description, icon, privacy, coverImage }) => {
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
              coverImage,
              memberIds: [s.currentUserId],
              roles: { [s.currentUserId]: "owner" },
              pendingRequests: [],
              privacy,
              createdAt: Date.now(),
            },
            ...s.communities,
          ],
        }));
        return id;
      },

      updateCommunityCover: (id, coverImage) =>
        set((s) => ({
          communities: s.communities.map((c) => (c.id === id ? { ...c, coverImage } : c)),
        })),

      // ---------- Posts ----------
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

      // ---------- Comments ----------
      addComment: (postId, content) =>
        set((s) => ({
          comments: [
            ...s.comments,
            { id: uid(), postId, authorId: s.currentUserId, content, createdAt: Date.now() },
          ],
        })),
      editComment: (id, content) =>
        set((s) => ({ comments: s.comments.map((c) => (c.id === id ? { ...c, content } : c)) })),
      deleteComment: (id) =>
        set((s) => ({ comments: s.comments.filter((c) => c.id !== id) })),

      // ---------- Notifications ----------
      markAllNotificationsRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      // ---------- Events ----------
      createEvent: (data) =>
        set((s) => ({
          events: [
            {
              ...data,
              id: uid(),
              hostId: s.currentUserId,
              attendeeIds: [s.currentUserId],
              createdAt: Date.now(),
            },
            ...s.events,
          ],
        })),
      toggleAttendEvent: (eventId) =>
        set((s) => ({
          events: s.events.map((e) => {
            if (e.id !== eventId) return e;
            const going = e.attendeeIds.includes(s.currentUserId);
            return {
              ...e,
              attendeeIds: going
                ? e.attendeeIds.filter((u) => u !== s.currentUserId)
                : [...e.attendeeIds, s.currentUserId],
            };
          }),
        })),
      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      // ---------- Chat ----------
      sendChatMessage: (communityId, content) =>
        set((s) => ({
          chatMessages: [
            ...s.chatMessages,
            {
              id: uid(),
              communityId,
              authorId: s.currentUserId,
              content,
              createdAt: Date.now(),
            },
          ],
        })),
      deleteChatMessage: (id) =>
        set((s) => ({ chatMessages: s.chatMessages.filter((m) => m.id !== id) })),
    }),
    {
      name: "hanzo-connect",
      version: 2,
      partialize: (s) => ({
        isAuthed: s.isAuthed,
        theme: s.theme,
        users: s.users,
        communities: s.communities,
        posts: s.posts,
        comments: s.comments,
        notifications: s.notifications,
        events: s.events,
        chatMessages: s.chatMessages,
      }),
    }
  )
);

/** Convenience hook to access the currently signed-in user. */
export const useCurrentUser = () => {
  const userId = useAppStore((s) => s.currentUserId);
  return useAppStore((s) => s.users.find((u) => u.id === userId)!);
};
