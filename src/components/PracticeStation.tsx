import React from "react";
import OfficialWritingTestsBank from "./OfficialWritingTestsBank";
import OfficialSpeakingTestsBank from "./OfficialSpeakingTestsBank";
import OfficialVocabTestsBank from "./OfficialVocabTestsBank";
import PremiumResourceLockedState from "./PremiumResourceLockedState";
import ResourcesCenter from "./ResourcesCenter";

interface PracticeStationProps {
  activeNav: string; // e.g. "practice_writing", "practice_speaking", "practice_vocab"
  isPremium?: boolean;
  onUpgradeClick?: () => void;
  onNavClick?: (id: string) => void;
}

export default function PracticeStation({ 
  activeNav, 
  isPremium = false, 
  onUpgradeClick = () => {},
  onNavClick
}: PracticeStationProps) {
  // If user does not have an active premium subscription, lock the resources
  if (!isPremium) {
    return (
      <PremiumResourceLockedState
        activeNav={activeNav}
        onUpgradeClick={onUpgradeClick}
        onNavClick={onNavClick}
      />
    );
  }

  // Premium subscribers get direct access to official test banks & PDFs
  if (activeNav === "practice_writing") {
    return <OfficialWritingTestsBank />;
  }

  if (activeNav === "practice_speaking") {
    return <OfficialSpeakingTestsBank />;
  }

  if (activeNav === "practice_vocab") {
    return <OfficialVocabTestsBank />;
  }

  return (
    <ResourcesCenter 
      activeNav={activeNav} 
      isPremium={isPremium} 
      onUpgradeClick={onUpgradeClick} 
      onNavClick={onNavClick}
    />
  );
}
