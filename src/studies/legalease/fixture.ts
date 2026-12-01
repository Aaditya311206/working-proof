export const documentFixture = {
  extraction: { pdf: 'pdf-parse → extracted text', image: 'English OCR with Tesseract → extracted text' },
  clauses: [
    { topic: 'Renewal', quote: 'The agreement renews every 30 days.', note: 'Renewal repeats every 30 days.' },
    { topic: 'Notice', quote: 'Give 14 days’ notice before the next renewal.', note: 'The notice period in this sample is 14 days.' },
    { topic: 'Amendments', quote: 'Both parties must approve changes in writing.', note: 'A change needs written approval from both parties.' },
  ],
}
