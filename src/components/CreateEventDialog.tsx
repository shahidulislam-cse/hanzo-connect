/**
 * CreateEventDialog — modal form for hosting a new community event.
 * Project created by Shahidul Islam.
 */
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

const COVERS = [
  "linear-gradient(135deg, oklch(0.68 0.22 285), oklch(0.7 0.2 320))",
  "linear-gradient(135deg, oklch(0.72 0.18 220), oklch(0.66 0.22 280))",
  "linear-gradient(135deg, oklch(0.72 0.2 30), oklch(0.62 0.22 350))",
  "linear-gradient(135deg, oklch(0.68 0.18 160), oklch(0.62 0.2 200))",
];

export function CreateEventDialog({ communityId }: { communityId: string }) {
  const create = useAppStore((s) => s.createEvent);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [cover, setCover] = useState(COVERS[0]);

  const submit = () => {
    if (!title.trim() || !date || !time) {
      toast.error("Title, date and time are required");
      return;
    }
    const startsAt = new Date(`${date}T${time}`).getTime();
    if (Number.isNaN(startsAt)) {
      toast.error("Invalid date/time");
      return;
    }
    create({
      communityId,
      title: title.trim(),
      description: description.trim(),
      location: location.trim() || "TBA",
      startsAt,
      cover,
    });
    toast.success("Event created 🎉");
    setOpen(false);
    setTitle(""); setDescription(""); setLocation(""); setDate(""); setTime("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 rounded-full gradient-brand text-white shadow-glow hover:opacity-90">
          <Plus className="h-4 w-4" /> New event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Host an event</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Cover</Label>
            <div className="flex gap-2">
              {COVERS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCover(c)}
                  className={`h-10 w-16 rounded-lg border-2 transition ${
                    cover === c ? "border-primary scale-105" : "border-transparent"
                  }`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ev-title">Title</Label>
            <Input id="ev-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Live workshop, meetup..." />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ev-desc">Description</Label>
            <Textarea id="ev-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ev-date">Date</Label>
              <Input id="ev-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ev-time">Time</Label>
              <Input id="ev-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ev-loc">Location</Label>
            <Input id="ev-loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Online · Zoom — or a city" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}>Create event</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
