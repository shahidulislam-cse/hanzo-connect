/**
 * Profile — the signed-in user's own activity: communities they belong to and
 * the posts they've authored. Fully dynamic from store state.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Bookmark, MessageCircle, Heart } from "lucide-react";
import { useAppStore, useCurrentUser } from "@/store/useAppStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PostCard } from "@/components/PostCard";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Profile — Hanzo Connect" }] }),
});

function ProfilePage() {
  const user = useCurrentUser();
  const communities = useAppStore((s) => s.communities);
  const posts = useAppStore((s) => s.posts);
  const comments = useAppStore((s) => s.comments);
  const currentUserId = useAppStore((s) => s.currentUserId);

  const myCommunities = useMemo(
    () => communities.filter((c) => c.memberIds.includes(currentUserId)),
    [communities, currentUserId]
  );
  const myPosts = useMemo(
    () =>
      [...posts]
        .filter((p) => p.authorId === currentUserId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [posts, currentUserId]
  );
  const stats = useMemo(() => {
    const likesReceived = posts
      .filter((p) => p.authorId === currentUserId)
      .reduce((sum, p) => sum + p.likedBy.length, 0);
    const commentsMade = comments.filter((c) => c.authorId === currentUserId).length;
    return { likesReceived, commentsMade };
  }, [posts, comments, currentUserId]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        {/* Header banner */}
        <div className="h-28 gradient-brand" />
        <div className="p-6 pt-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="-mt-12 flex items-end gap-4">
              <Avatar className="h-24 w-24 ring-4 ring-card">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name[0]}</AvatarFallback>
              </Avatar>
              <div className="pb-1">
                <h1 className="font-display text-2xl font-bold">{user.name}</h1>
                <p className="text-sm text-muted-foreground">@{user.username}</p>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link to="/settings">Edit profile</Link>
            </Button>
          </div>

          {user.bio && <p className="mt-4 text-sm">{user.bio}</p>}

          {/* Stats */}
          <div className="mt-5 grid grid-cols-4 gap-2 rounded-xl border border-border bg-muted/30 p-3 text-center">
            <Stat label="Posts" value={myPosts.length} />
            <Stat label="Communities" value={myCommunities.length} icon={<MessageCircle className="h-3.5 w-3.5" />} />
            <Stat label="Likes" value={stats.likesReceived} icon={<Heart className="h-3.5 w-3.5" />} />
            <Stat label="Comments" value={stats.commentsMade} icon={<Bookmark className="h-3.5 w-3.5" />} />
          </div>

          <div className="mt-6 border-t border-border pt-4">
            <h3 className="mb-2 text-sm font-semibold">Communities</h3>
            {myCommunities.length === 0 ? (
              <p className="text-sm text-muted-foreground">Not a member of any community yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {myCommunities.map((c) => (
                  <Link
                    key={c.id}
                    to="/communities/$slug"
                    params={{ slug: c.slug }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground hover:bg-primary/15"
                  >
                    <span>{c.icon}</span> {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 font-display text-lg font-bold">Your posts</h2>
        {myPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            You haven't posted anything yet.
          </div>
        ) : (
          <div className="space-y-4">
            {myPosts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="font-display text-xl font-bold tabular-nums">{value}</div>
      <div className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-muted-foreground">
        {icon} {label}
      </div>
    </div>
  );
}
