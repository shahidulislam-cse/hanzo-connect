# Hanzo Connect

> A modern, frontend-only community engagement platform built with React, TanStack Start and Tailwind v4.
> **Project created by Shahidul Islam.**

Hanzo Connect is a beautifully designed, fully interactive community app that lets users join groups, post updates with media, attend live events, chat with members, and manage roles & permissions — all without a backend. Every piece of state lives in the browser via Zustand + `localStorage`, making it perfect for client demos, UI validation, or a startup pitch MVP.

---

## ✨ Features

### 👥 Communities
- Create **public** or **private** communities
- Upload a **cover photo** (auto-resized to 16:9, max 1200 px wide)
- **Join requests**: public groups join instantly; private groups require admin approval
- **Leave confirmation** dialog — no accidental exits
- **Member roles**: Owner, Admin, Moderator, Member (with color-coded badges)
- Admin **approve / reject** widget for pending requests
- Shareable invite link with one-click copy

### 📰 Posts
- Compose with text, **photo upload**, **video upload**, and emoji picker
- Like ❤️, comment 💬, and **share** (Web Share API + clipboard fallback)
- Edit / delete your own posts and comments
- Save posts to read later

### 📅 Events
- Dedicated `/events` page with grouping ("Your communities" + "Discover")
- Live **countdown timer** (days / hours / minutes / seconds)
- RSVP toggle, host-only delete
- Cover gradient picker, location, date & time

### 💬 Chat
- Per-community **group chat** with WhatsApp-style bubble UI
- Auto-scroll on new messages
- Members can delete their own messages
- Non-members see a "Join to chat" prompt

### 🎨 Design
- Custom design system with **OKLCH** color tokens
- Two-font pairing (Plus Jakarta Sans + Space Grotesk Display)
- Gradient brand identity, soft shadows, generous radii
- Polished **dark mode** that's actually dark

### 🔐 Mock Auth
- Login, Signup, Forgot Password, Google button (UI only)
- Profile editor

---

## 🛠 Tech Stack

| Layer | Tool |
|-------|------|
| Framework | React 19 + TanStack Start |
| Routing | TanStack Router (file-based) |
| State | Zustand (with `persist` middleware) |
| Styling | Tailwind CSS v4 (CSS-first config) |
| UI Primitives | shadcn/ui + Radix |
| Icons | lucide-react |
| Toasts | sonner |
| Date utils | date-fns |
| Build | Vite 7 |

---

## 🚀 Getting Started

```bash
# install
bun install        # or npm install / pnpm install

# develop
bun run dev        # http://localhost:5173

# build
bun run build
bun run start
```

---

## 🗂 Project Structure

```
src/
├── components/        Reusable UI building blocks
│   ├── ui/            shadcn/ui primitives
│   ├── AppShell.tsx   Sidebar + layout
│   ├── ChatWindow.tsx Per-community chat
│   ├── CommunityCard.tsx
│   ├── ComposePost.tsx
│   ├── CreateEventDialog.tsx
│   ├── EventCard.tsx  Card with live countdown
│   ├── JoinRequestManager.tsx
│   ├── LeaveCommunityDialog.tsx
│   └── PostCard.tsx
├── lib/
│   ├── imageResize.ts Canvas-based image resize/crop
│   ├── mockData.ts    Seeded users, communities, posts...
│   └── utils.ts
├── routes/            File-based routing
│   ├── __root.tsx
│   ├── index.tsx
│   ├── explore.tsx
│   ├── events.tsx
│   ├── communities.index.tsx
│   ├── communities.new.tsx
│   ├── communities.$slug.tsx
│   └── ...auth + profile + settings
├── store/
│   └── useAppStore.ts Zustand store + persisted slices
└── styles.css         Tailwind v4 + design tokens
```

---

## 🧠 State Model

All entities are typed in `src/lib/mockData.ts`:
`User`, `Community`, `Membership`, `Role`, `Post`, `Comment`,
`Notification`, `CommunityEvent`, `ChatMessage`.

The store is namespaced by concern (auth, profile, communities, posts,
comments, events, chat, notifications) and persists everything except the
`currentUserId` to `localStorage` under the key `hanzo-connect`.

---

## 🚦 Constraints (Frontend-only MVP)

- ❌ No backend, no database, no API calls
- ✅ Everything works offline after first load
- ✅ Fully responsive (mobile sidebar, adaptive grids)
- ✅ Production-ready UI quality

---

## 📜 License

MIT — built with ❤️ by **Shahidul Islam**.
