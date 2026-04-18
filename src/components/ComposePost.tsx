import { useState } from "react";
import { Image as ImageIcon, Send, X } from "lucide-react";
import { useAppStore, useCurrentUser } from "@/store/useAppStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export function ComposePost({ defaultCommunityId }: { defaultCommunityId?: string }) {
  const user = useCurrentUser();
  const communities = useAppStore((s) =>
    s.communities.filter((c) => c.memberIds.includes(s.currentUserId))
  );
  const createPost = useAppStore((s) => s.createPost);

  const [content, setContent] = useState("");
  const [communityId, setCommunityId] = useState(defaultCommunityId || communities[0]?.id || "");
  const [imageUrl, setImageUrl] = useState("");
  const [showImage, setShowImage] = useState(false);

  const submit = () => {
    if (!content.trim() || !communityId) return;
    createPost({ communityId, content: content.trim(), image: imageUrl || undefined });
    setContent("");
    setImageUrl("");
    setShowImage(false);
  };

  if (communities.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground shadow-soft">
        Join a community to start posting.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="flex gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={user.avatar} />
          <AvatarFallback>{user.name[0]}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-3">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share something with your community..."
            rows={3}
            className="resize-none border-0 bg-transparent px-0 text-[15px] focus-visible:ring-0"
          />

          {showImage && (
            <div className="relative">
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste image URL"
              />
              <button
                onClick={() => {
                  setShowImage(false);
                  setImageUrl("");
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="max-h-64 w-full rounded-xl border border-border object-cover"
            />
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {!defaultCommunityId && (
                <Select value={communityId} onValueChange={setCommunityId}>
                  <SelectTrigger className="h-9 w-auto gap-2 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {communities.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.icon} {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowImage((v) => !v)}
                className="gap-2"
              >
                <ImageIcon className="h-4 w-4" /> Image
              </Button>
            </div>
            <Button onClick={submit} disabled={!content.trim()} className="gap-2">
              <Send className="h-4 w-4" /> Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
