import React from 'react';
import { OFFICIAL_100_WRITING_PDF_URL } from '../data/official100WritingTestsData';
import DirectPDFViewer from './DirectPDFViewer';

export default function OfficialWritingTestsBank() {
  return <DirectPDFViewer pdfUrl={OFFICIAL_100_WRITING_PDF_URL} />;
}
