import React from "react";
import MonthlyLeaderboard from "./MonthlyLeaderboard";
import { CrownId } from "./CrownBadge";

interface WeeklyLeaderboardProps {
  candidateName?: string;
  candidateAvatar?: string | null;
  targetBand?: string;
  equippedCrown?: CrownId | null;
  historicalScores?: any[];
  onNavClick?: (navId: string) => void;
  onSelectModule?: (module: "reading" | "writing" | "listening" | "speaking" | "submission-desk" | "full-mock", testId: number) => void;
}

export default function WeeklyLeaderboard(props: WeeklyLeaderboardProps) {
  return <MonthlyLeaderboard {...props} />;
}
