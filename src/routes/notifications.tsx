import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { formatDistanceToNow } from "date-fns";
import { Bell, Heart, MessageCircle, UserPlus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Route = createFileRoute("/notifications")({
  component: NotificationsPage,
  head: () => ({ meta: [{ title: "Notifications — Hanzo Connect" }] }),
});

const iconFor = (type: string) => {
  if (type === "like") return Heart;
  if (type === "comment") return MessageCircle;
  return UserPlus;
};

function NotificationsPage() {
  const rawNotifications = useAppStore((s) => s.notifications);
  const notifications = useMemo(
    () => [...rawNotifications].sort((a, b) => b.createdAt - a.createdAt),
    [rawNotifications]
  );
  const users = useAppStore((s) => s.users);
  const markAll = useAppStore((s) => s.markAllNotificationsRead);
  const markOne = useAppStore((s) => s.markNotificationRead);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-sm text-muted-foreground">Recent activity from your communities.</p>
        </div>
        <Button variant="outline" size="sm" onClick={markAll}>
          Mark all read
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-12 text-center">
            <Bell className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">You're all caught up.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {notifications.map((n) => {
              const Icon = iconFor(n.type);
              const actor = users.find((u) => u.id === n.actorId);
              if (!actor) return null;
              return (
                <li
                  key={n.id}
                  onClick={() => markOne(n.id)}
                  className={`flex cursor-pointer items-start gap-3 p-4 transition hover:bg-muted/50 ${
                    !n.read ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={actor.avatar} />
                      <AvatarFallback>{actor.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Icon className="h-3 w-3" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{actor.name}</span>{" "}
                      <span className="text-muted-foreground">{n.message}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                    </p>
                  </div>
                  {!n.read && <div className="mt-2 h-2 w-2 rounded-full bg-primary" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Looking for more?{" "}
        <Link to="/explore" className="text-primary hover:underline">
          Explore communities
        </Link>
      </p>
    </div>
  );
}
