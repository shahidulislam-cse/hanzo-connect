/**
 * CommunityCard — list/grid card with smart Join/Pending/Joined states.
 * Project created by Shahidul Islam.
 */
import { Link } from "@tanstack/react-router";
import { Users, Check, Lock, Clock } from "lucide-react";
import { toast } from "sonner";
import type { Community } from "@/lib/mockData";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { LeaveCommunityDialog } from "@/components/LeaveCommunityDialog";

export function CommunityCard({ community }: { community: Community }) {
  const currentUserId = useAppStore((s) => s.currentUserId);
  const requestJoin = useAppStore((s) => s.requestJoin);
  const leave = useAppStore((s) => s.leaveCommunity);
  const isMember = community.memberIds.includes(currentUserId);
  const isPending = community.pendingRequests.includes(currentUserId);

  const handleJoin = () => {
    const result = requestJoin(community.id);
    if (result === "joined") toast.success(`Joined ${community.name}`);
    else if (result === "pending") toast.info("Request sent — awaiting approval");
  };

  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
      <div
        className="aspect-[16/9] w-full bg-cover bg-center"
        style={
          community.coverImage
            ? { backgroundImage: `url(${community.coverImage})` }
            : { background: community.cover }
        }
      />
      <div className="p-4">
        <div className="-mt-10 mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-card bg-card text-2xl shadow-soft">
          {community.icon}
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/communities/$slug"
            params={{ slug: community.slug }}
            className="block text-base font-semibold hover:text-primary"
          >
            {community.name}
          </Link>
          {community.privacy === "private" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              <Lock className="h-2.5 w-2.5" /> Private
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{community.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            {community.memberIds.length} members
          </span>
          {isMember ? (
            <LeaveCommunityDialog
              communityName={community.name}
              onConfirm={() => {
                leave(community.id);
                toast.success(`Left ${community.name}`);
              }}
            />
          ) : isPending ? (
            <Button size="sm" variant="outline" disabled className="rounded-full gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Pending
            </Button>
          ) : (
            <Button
              size="sm"
              className="rounded-full gradient-brand text-white shadow-glow hover:opacity-90"
              onClick={handleJoin}
            >
              {community.privacy === "private" ? "Request" : "Join"}
            </Button>
          )}
          {isMember && (
            <span className="hidden">
              <Check className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
