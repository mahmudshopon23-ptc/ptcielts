import React from "react";
import OfficialWritingTestsBank from "./OfficialWritingTestsBank";
import OfficialSpeakingTestsBank from "./OfficialSpeakingTestsBank";
import OfficialVocabTestsBank from "./OfficialVocabTestsBank";
import ResourcesCenter from "./ResourcesCenter";

interface PracticeStationProps {
  activeNav: string; // e.g. "practice_writing", "practice_speaking", "practice_vocab"
  isPremium?: boolean;
  onUpgradeClick?: () => void;
  onNavClick?: (id: string) => void;
}

export default function PracticeStation({ 
  activeNav, 
  isPremium = true, 
  onUpgradeClick = () => {},
  onNavClick
}: PracticeStationProps) {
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
