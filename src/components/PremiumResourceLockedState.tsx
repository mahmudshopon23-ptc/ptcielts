import React from "react";
import PremiumFeatureGate from "./PremiumFeatureGate";

interface PremiumResourceLockedStateProps {
  activeNav: string;
  onUpgradeClick: () => void;
  onNavClick?: (navId: string) => void;
}

export default function PremiumResourceLockedState({
  activeNav,
  onUpgradeClick,
  onNavClick
}: PremiumResourceLockedStateProps) {
  const getResourceTitle = () => {
    switch (activeNav) {
      case "practice_writing":
        return "Writing Practice Bank";
      case "practice_speaking":
        return "Speaking Practice Bank";
      case "practice_vocab":
      default:
        return "Vocab & Lexical Resource";
    }
  };

  const getResourceDescription = () => {
    switch (activeNav) {
      case "practice_writing":
        return "Access 100+ recent official exam questions, Band 9.0 model structures, and real-time AI scoring.";
      case "practice_speaking":
        return "Access 100+ recent IELTS speaking tests with Part 1-3 cue cards, audio recordings, and examiner criteria.";
      case "practice_vocab":
      default:
        return "Access high-yield academic vocabulary sets, collocations, and contextual sentence templates.";
    }
  };

  return (
    <PremiumFeatureGate
      title={getResourceTitle()}
      badge="PRO RESOURCE"
      description={getResourceDescription()}
      onUpgrade={onUpgradeClick}
      onBackToDashboard={() => {
        if (onNavClick) {
          onNavClick("dashboard");
        }
      }}
    />
  );
}
