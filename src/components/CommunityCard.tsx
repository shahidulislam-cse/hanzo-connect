import { Link } from "@tanstack/react-router";
import { Users, Check } from "lucide-react";
import { toast } from "sonner";
import type { Community } from "@/lib/mockData";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";

export function CommunityCard({ community }: { community: Community }) {
  const currentUserId = useAppStore((s) => s.currentUserId);
  const join = useAppStore((s) => s.joinCommunity);
  const leave = useAppStore((s) => s.leaveCommunity);
  const isMember = community.memberIds.includes(currentUserId);

  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition hover:shadow-card">
      <div className="h-20" style={{ background: community.cover }} />
      <div className="p-4">
        <div className="-mt-10 mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-card bg-card text-2xl shadow-soft">
          {community.icon}
        </div>
        <Link
          to="/communities/$slug"
          params={{ slug: community.slug }}
          className="block text-base font-semibold hover:text-primary"
        >
          {community.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{community.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            {community.memberIds.length} members
          </span>
          <Button
            size="sm"
            variant={isMember ? "outline" : "default"}
            className={isMember ? "rounded-full" : "rounded-full gradient-brand text-white shadow-glow hover:opacity-90"}
            onClick={() => {
              if (isMember) {
                leave(community.id);
                toast.success(`Left ${community.name}`);
              } else {
                join(community.id);
                toast.success(`Joined ${community.name}`);
              }
            }}
          >
            {isMember ? (<><Check className="h-3.5 w-3.5" /> Joined</>) : "Join"}
          </Button>
        </div>
      </div>
    </div>
  );
}
