import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useAppStore } from "@/store/useAppStore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Post } from "@/lib/mockData";

export function PostCard({ post, showCommunity = true }: { post: Post; showCommunity?: boolean }) {
  const users = useAppStore((s) => s.users);
  const communities = useAppStore((s) => s.communities);
  const comments = useAppStore((s) => s.comments.filter((c) => c.postId === post.id));
  const currentUserId = useAppStore((s) => s.currentUserId);
  const toggleLike = useAppStore((s) => s.toggleLike);
  const addComment = useAppStore((s) => s.addComment);
  const editComment = useAppStore((s) => s.editComment);
  const deleteComment = useAppStore((s) => s.deleteComment);
  const editPost = useAppStore((s) => s.editPost);
  const deletePost = useAppStore((s) => s.deletePost);

  const author = users.find((u) => u.id === post.authorId);
  const community = communities.find((c) => c.id === post.communityId);
  const liked = post.likedBy.includes(currentUserId);
  const isMine = post.authorId === currentUserId;

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");

  if (!author) return null;

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-soft transition hover:shadow-card">
      <header className="flex items-start gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={author.avatar} />
          <AvatarFallback>{author.name[0]}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
            <span className="font-semibold text-foreground">{author.name}</span>
            <span className="text-muted-foreground">@{author.username}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">
              {formatDistanceToNow(post.createdAt, { addSuffix: true })}
            </span>
          </div>
          {showCommunity && community && (
            <Link
              to="/communities/$slug"
              params={{ slug: community.slug }}
              className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              <span>{community.icon}</span> {community.name}
            </Link>
          )}
        </div>
        {isMine && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditing(true)}>
                <Pencil className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => deletePost(post.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>

      <div className="mt-3">
        {editing ? (
          <div className="space-y-2">
            <Textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={3} />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => {
                  editPost(post.id, editText);
                  setEditing(false);
                }}
              >
                Save
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-foreground">
            {post.content}
          </p>
        )}
      </div>

      {post.image && !editing && (
        <div className="mt-3 overflow-hidden rounded-xl border border-border">
          <img src={post.image} alt="" className="h-auto w-full object-cover" />
        </div>
      )}

      <footer className="mt-4 flex items-center gap-1 border-t border-border pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggleLike(post.id)}
          className={cn("gap-2", liked && "text-primary")}
        >
          <Heart className={cn("h-4 w-4", liked && "fill-current")} />
          <span>{post.likedBy.length}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowComments((v) => !v)}
          className="gap-2"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{comments.length}</span>
        </Button>
      </footer>

      {showComments && (
        <div className="mt-3 space-y-3 border-t border-border pt-3">
          {comments.map((c) => {
            const u = users.find((x) => x.id === c.authorId);
            if (!u) return null;
            const mine = c.authorId === currentUserId;
            return (
              <div key={c.id} className="flex items-start gap-2.5">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={u.avatar} />
                  <AvatarFallback>{u.name[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1 rounded-xl bg-muted px-3 py-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold">{u.name}</span>
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(c.createdAt, { addSuffix: true })}
                    </span>
                    {mine && (
                      <div className="ml-auto flex gap-1">
                        <button
                          onClick={() => {
                            setEditingCommentId(c.id);
                            setEditingCommentText(c.content);
                          }}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => deleteComment(c.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  {editingCommentId === c.id ? (
                    <div className="mt-1 space-y-1.5">
                      <Textarea
                        value={editingCommentText}
                        onChange={(e) => setEditingCommentText(e.target.value)}
                        rows={2}
                      />
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          onClick={() => {
                            editComment(c.id, editingCommentText);
                            setEditingCommentId(null);
                          }}
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingCommentId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-0.5 text-sm">{c.content}</p>
                  )}
                </div>
              </div>
            );
          })}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              addComment(post.id, commentText.trim());
              setCommentText("");
            }}
            className="flex items-start gap-2.5"
          >
            <Textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={1}
              placeholder="Write a comment..."
              className="min-h-10 resize-none"
            />
            <Button type="submit" size="sm" disabled={!commentText.trim()}>
              Post
            </Button>
          </form>
        </div>
      )}
    </article>
  );
}
