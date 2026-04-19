import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-start gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{user.name[0]}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold">{user.name}</h1>
            <p className="text-sm text-muted-foreground">@{user.username}</p>
            <p className="mt-2 text-sm">{user.bio}</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/settings">Edit profile</Link>
          </Button>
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
