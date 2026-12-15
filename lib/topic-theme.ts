export interface TopicVisual {
  label: string;
  plateWash: string;
  badgeClass: string;
  dotColor: string;
  accentHex: string;
}

export const TOPIC_VISUALS: Record<string, TopicVisual> = {
  technology: {
    label: "Technology",
    plateWash: "bg-[#EEF4FA]",
    badgeClass: "border-[#1D4ED8]/35 bg-[#DBEAFE]/70 text-[#1E3A8A]",
    dotColor: "#1D4ED8",
    accentHex: "#1D4ED8",
  },
  finance: {
    label: "Finance",
    plateWash: "bg-[#EEF6F2]",
    badgeClass: "border-[#047857]/35 bg-[#D1FAE5]/70 text-[#065F46]",
    dotColor: "#047857",
    accentHex: "#047857",
  },
  news: {
    label: "World & News",
    plateWash: "bg-[#F9F4EC]",
    badgeClass: "border-[#B45309]/35 bg-[#FEF3C7]/75 text-[#78350F]",
    dotColor: "#B45309",
    accentHex: "#B45309",
  },
  sports: {
    label: "Sports",
    plateWash: "bg-[#FBF0F1]",
    badgeClass: "border-[#B91C1C]/35 bg-[#FEE2E2]/75 text-[#7F1D1D]",
    dotColor: "#B91C1C",
    accentHex: "#B91C1C",
  },
  health: {
    label: "Health",
    plateWash: "bg-[#EFF6F5]",
    badgeClass: "border-[#0F766E]/35 bg-[#CCFBF1]/70 text-[#134E4A]",
    dotColor: "#0F766E",
    accentHex: "#0F766E",
  },
  travel: {
    label: "Travel",
    plateWash: "bg-[#F0F4FA]",
    badgeClass: "border-[#0369A1]/35 bg-[#E0F2FE]/75 text-[#0C4A6E]",
    dotColor: "#0369A1",
    accentHex: "#0369A1",
  },
  foodanddrink: {
    label: "Food & Drink",
    plateWash: "bg-[#FAF2EC]",
    badgeClass: "border-[#C2410C]/35 bg-[#FFEDD5]/75 text-[#7C2D12]",
    dotColor: "#C2410C",
    accentHex: "#C2410C",
  },
  autos: {
    label: "Autos",
    plateWash: "bg-[#F3F2FA]",
    badgeClass: "border-[#4338CA]/35 bg-[#E0E7FF]/75 text-[#312E81]",
    dotColor: "#4338CA",
    accentHex: "#4338CA",
  },
};

export const ALL_TOPICS = Object.keys(TOPIC_VISUALS);

export function getTopicVisual(topic: string): TopicVisual {
  return (
    TOPIC_VISUALS[topic] ?? {
      label: topic,
      plateWash: "bg-[#F5F4F6]",
      badgeClass: "border-[#C9C7C4] bg-[#F5F4F6] text-[#16181A]",
      dotColor: "#4A4D52",
      accentHex: "#4A4D52",
    }
  );
}

export function formatRelativeHours(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - Date.parse(isoDate));
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
