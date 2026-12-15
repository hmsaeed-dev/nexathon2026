"use client";

import type { UserProfile } from "@/types";

interface UserSelectorProps {
  users: UserProfile[];
  selectedUserId: string;
  onSelect: (userId: string) => void;
}

export function UserSelector({
  users,
  selectedUserId,
  onSelect,
}: UserSelectorProps) {
  return (
    <div>
      <label htmlFor="user-selector">Active Persona</label>
      <select
        id="user-selector"
        value={selectedUserId}
        onChange={(e) => onSelect(e.target.value)}
      >
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} ({u.handle})
          </option>
        ))}
      </select>
    </div>
  );
}
