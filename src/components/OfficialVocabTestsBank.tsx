import React from 'react';
import { VOCAB_2500_PDF_URL } from '../data/officialVocabTestsData';
import DirectPDFViewer from './DirectPDFViewer';

export default function OfficialVocabTestsBank() {
  return <DirectPDFViewer pdfUrl={VOCAB_2500_PDF_URL} />;
}
