"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ALL_TOPICS, getTopicVisual } from "@/lib/topic-theme";

interface CreateUserDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: { name: string; interests: string[] }) => void;
}

export function CreateUserDialog({
  open,
  onClose,
  onCreate,
}: CreateUserDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function toggleTopic(topic: string) {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim() || "Guest Judge";
    onCreate({ name: trimmed, interests: selectedTopics });
    setName("");
    setSelectedTopics([]);
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="create-user-title"
      onClose={onClose}
      onClick={(e) => {
        const dialog = dialogRef.current;
        if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
        if (e.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= e.clientY &&
          e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX &&
          e.clientX <= rect.left + rect.width;
        if (!isInside) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md border border-[#16181A] bg-[#FFFFFF] p-6 text-[#16181A]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#C9C7C4] pb-4">
        <div>
          <h2
            id="create-user-title"
            className="text-lg font-semibold tracking-[-0.02em] text-[#16181A]"
          >
            Create Test User
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#4A4D52]">
            Leave all topics unselected to verify cold-start discovery, or choose explicit starting interests.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="border border-[#C9C7C4] p-1.5 text-[#4A4D52] hover:border-[#16181A] hover:text-[#16181A]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div>
          <label
            htmlFor="new-user-name"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#16181A]"
          >
            Display Name
          </label>
          <input
            id="new-user-name"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Judge Test #1"
            className="mt-2 w-full border border-[#C9C7C4] bg-[#F5F4F6] px-3 py-2 text-sm text-[#16181A] placeholder:text-[#71717A] focus:border-[#16181A] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#16181A]">
            Initial Explicit Interests (Optional)
          </span>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {ALL_TOPICS.map((topic) => {
              const active = selectedTopics.includes(topic);
              const visual = getTopicVisual(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => toggleTopic(topic)}
                  aria-pressed={active}
                  className={`border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? "border-[#16181A] bg-[#16181A] text-[#FFFFFF]"
                      : "border-[#C9C7C4] bg-[#FAF6F5] text-[#4A4D52] hover:border-[#16181A] hover:text-[#16181A]"
                  }`}
                >
                  {visual.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#C9C7C4] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="border border-[#C9C7C4] bg-[#FFFFFF] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#16181A] hover:border-[#16181A]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="border border-[#16181A] bg-[#16181A] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#2C2F33]"
          >
            Create &amp; Open Feed
          </button>
        </div>
      </form>
    </dialog>
  );
}
