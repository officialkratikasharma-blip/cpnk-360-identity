import { useState } from "react";
import { toast } from "sonner";
import { MEMORY_CATEGORIES } from "@/lib/cpnk-content";
import { DemoTag, EmptyState, Pill } from "@/components/cpnk/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Memory } from "@/lib/cpnk-types";

export function MemoryBook({ memories }: { memories: Memory[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="mb-7 flex flex-wrap gap-2">
        {MEMORY_CATEGORIES.map((c) => (
          <Pill key={c}>{c}</Pill>
        ))}
      </div>

      {memories.length === 0 ? (
        <EmptyState
          title="No memories yet."
          hint="Your CPNK story starts here."
          action={<AddMemoryDialog open={open} setOpen={setOpen} />}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memories.map((m) => (
              <article key={m.id} className="surface overflow-hidden">
                <div className="flex h-32 items-end bg-secondary p-4">
                  <Pill tone="gold">{m.category}</Pill>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-lg leading-tight">{m.title}</p>
                    <DemoTag />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.caption}</p>
                  <p className="mt-4 text-xs tracking-[0.16em] text-muted-foreground uppercase">
                    {m.date}
                  </p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6">
            <AddMemoryDialog open={open} setOpen={setOpen} />
          </div>
        </>
      )}
    </div>
  );
}

function AddMemoryDialog({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add a Memory</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Add a Memory</DialogTitle>
          <DialogDescription>
            Coming soon. Photo memories will be saved to your CPNK profile once uploads go live.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="memory-title">Title</Label>
            <Input id="memory-title" placeholder="The day we finished organic" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="memory-caption">Caption</Label>
            <Textarea id="memory-caption" placeholder="What made this moment worth keeping?" />
          </div>
          <Button
            onClick={() => {
              setOpen(false);
              toast("Memory uploads are coming soon to CPNK 360°.");
            }}
          >
            Save memory
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
