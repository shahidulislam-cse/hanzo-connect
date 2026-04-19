import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Users, Copy, Check } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { ComposePost } from "@/components/ComposePost";
import { PostCard } from "@/components/PostCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Route = createFileRoute("/communities/$slug")({
  component: CommunityPage,
  notFoundComponent: () => (
    <div className="p-12 text-center">
      <p>Community not found.</p>
      <Link to="/communities" className="text-primary hover:underline">
        Back
      </Link>
    </div>
  ),
});

function CommunityPage() {
  const { slug } = Route.useParams();
  const communities = useAppStore((s) => s.communities);
  const community = useMemo(
    () => communities.find((c) => c.slug === slug),
    [communities, slug]
  );
  const users = useAppStore((s) => s.users);
  const allPosts = useAppStore((s) => s.posts);
  const posts = useMemo(
    () =>
      [...allPosts]
        .filter((p) => p.communityId === community?.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [allPosts, community?.id]
  );
  const currentUserId = useAppStore((s) => s.currentUserId);
  const join = useAppStore((s) => s.joinCommunity);
  const leave = useAppStore((s) => s.leaveCommunity);
  const [copied, setCopied] = useState(false);

  if (!community) throw notFound();
  const isMember = community.memberIds.includes(currentUserId);
  const members = community.memberIds.map((id) => users.find((u) => u.id === id)).filter(Boolean);

  const inviteLink = `https://hanzo.connect/invite/${community.slug}-${Math.random().toString(36).slice(2, 8)}`;

  return (
    <div>
      <div className="h-40 sm:h-56" style={{ background: community.cover }} />
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="-mt-10 flex flex-wrap items-end justify-between gap-4 pb-6">
          <div className="flex items-end gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-background bg-card text-4xl shadow-card">
              {community.icon}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">{community.name}</h1>
              <p className="text-sm text-muted-foreground">
                {community.memberIds.length} members
              </p>
            </div>
          </div>
          <Button
            variant={isMember ? "outline" : "default"}
            onClick={() => (isMember ? leave(community.id) : join(community.id))}
          >
            {isMember ? "Leave" : "Join"}
          </Button>
        </div>

        <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_300px]">
          <div className="space-y-5">
            <p className="rounded-2xl border border-border bg-card p-5 text-sm shadow-soft">
              {community.description}
            </p>
            {isMember && <ComposePost defaultCommunityId={community.id} />}
            {posts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
                No posts yet. Be the first to share something.
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((p) => (
                  <PostCard key={p.id} post={p} showCommunity={false} />
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-6 lg:h-fit">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Users className="h-4 w-4 text-primary" /> Members
              </div>
              <div className="space-y-3">
                {members.map((u) =>
                  u ? (
                    <div key={u.id} className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={u.avatar} />
                        <AvatarFallback>{u.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{u.name}</div>
                        <div className="truncate text-xs text-muted-foreground">@{u.username}</div>
                      </div>
                    </div>
                  ) : null
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="mb-2 text-sm font-semibold">Invite people</div>
              <p className="mb-3 text-xs text-muted-foreground">
                Share this link with anyone you'd like to invite.
              </p>
              <div className="flex items-center gap-2 rounded-xl border border-border bg-muted px-3 py-2 text-xs">
                <span className="truncate flex-1">{inviteLink}</span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteLink);
                    setCopied(true);
                    toast.success("Invite link copied");
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="text-primary"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
