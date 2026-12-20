export const TRIAGE_CATEGORIES = [
  'Shipment delay',
  'Damaged goods',
  'Billing question',
  'Refund request',
  'Address change',
  'Pickup booking',
  'Spam / Fake',
  'Other',
] as const;

export type TriageCategory = (typeof TRIAGE_CATEGORIES)[number];

export const URGENCY_LEVELS = ['High', 'Medium', 'Low'] as const;
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

export const CUSTOMER_MOODS = ['Calm', 'Frustrated', 'Angry'] as const;
export type CustomerMood = (typeof CUSTOMER_MOODS)[number];

export type YesNo = 'Yes' | 'No';

export interface TriageResult {
  category: TriageCategory;
  urgency: UrgencyLevel;
  urgencyReason: string;
  customerMood: CustomerMood;
  summary: string;
  draftReply: string;
  needsPerson: YesNo;
  needsPersonReason: string;
}

export interface TriagedHistoryItem {
  id: string;
  timestamp: string;
  emailSnippet: string;
  rawEmail: string;
  result: TriageResult;
}

export interface SampleEmail {
  id: string;
  label: string;
  body: string;
}
