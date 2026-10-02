import React from 'react';
import { OFFICIAL_100_SPEAKING_PDF_URL } from '../data/official100SpeakingTestsData';
import DirectPDFViewer from './DirectPDFViewer';

export default function OfficialSpeakingTestsBank() {
  return <DirectPDFViewer pdfUrl={OFFICIAL_100_SPEAKING_PDF_URL} />;
}
