const stageInfo = [
  { id: 'incoming', title: 'Incoming report', explanation: 'A location QR code attaches a campus location to each report.' },
  { id: 'redaction', title: 'Redaction', explanation: 'Pattern-based redaction removes contact details before analysis.' },
  { id: 'moderation', title: 'Moderation', explanation: 'A flagged report stays out of the issue queue until it is approved.' },
  { id: 'sentiment', title: 'Sentiment and aspects', explanation: 'Aspect-level analysis preserves the topic and the words behind the sentiment. A VADER and keyword fallback handles model failures.' },
  { id: 'clustering', title: 'Embedding clustering', explanation: 'Compare negative aspects with open issues from the same location and category using cosine similarity.' },
  { id: 'insight', title: 'Actionable insight', explanation: 'The priority score multiplies recency-weighted reports, the negative share and the urgency multiplier.' },
] as const

export const priority = { recent: 3, olderWeight: 0.5, negativeShare: 1, urgency: 2 }
export const priorityScore = (priority.recent + priority.olderWeight) * priority.negativeShare * priority.urgency

export const echoFixture = {
  stages: stageInfo,
  samples: {
    library: {
      label: 'Library report', location: 'Central Library', approved: true,
      raw: 'The library Wi-Fi drops. Email reader@example.org.',
      redacted: 'The library Wi-Fi drops. Email [EMAIL].',
      aspect: 'Connectivity · negative',
    },
    held: {
      label: 'Held for review', location: 'Central Library', approved: false,
      raw: 'Visit Example Shop today! Visit Example Shop today! Visit Example Shop today!',
      redacted: 'Visit Example Shop today! Visit Example Shop today! Visit Example Shop today!',
      aspect: 'Promotional text · no campus issue assigned',
    },
  },
}

export type EchoSample = keyof typeof echoFixture.samples
