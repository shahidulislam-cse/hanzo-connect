import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/communities/new")({
  component: NewCommunityPage,
  head: () => ({ meta: [{ title: "New community — Hanzo Connect" }] }),
});

const ICONS = ["✨", "🎨", "🚀", "📸", "📚", "🎮", "🍳", "🎵", "💡", "🌱", "⚽", "🧠"];

function NewCommunityPage() {
  const create = useAppStore((s) => s.createCommunity);
  const communities = useAppStore((s) => s.communities);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("✨");

  return (
    <div className="mx-auto max-w-xl px-4 py-6 lg:px-8 lg:py-8">
      <h1 className="font-display text-2xl font-bold tracking-tight">Create a community</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Set up a new space and invite people to join.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const id = create({ name: name.trim(), description: description.trim(), icon });
          const c = communities.find((x) => x.id === id);
          navigate({ to: "/communities/$slug", params: { slug: c?.slug ?? "" } });
          // fallback: list page
          if (!c) navigate({ to: "/communities" });
        }}
        className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
      >
        <div className="space-y-1.5">
          <Label>Icon</Label>
          <div className="flex flex-wrap gap-2">
            {ICONS.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIcon(i)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg transition ${
                  icon === i
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "bg-muted hover:bg-accent"
                }`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Indie Game Devs" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="desc">Description</Label>
          <Textarea
            id="desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="What is this community about?"
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => navigate({ to: "/communities" })}>
            Cancel
          </Button>
          <Button type="submit">Create</Button>
        </div>
      </form>
    </div>
  );
}
