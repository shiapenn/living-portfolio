/* AUTO-GENERATED FROM docs/design/contract/vocabulary.json — DO NOT EDIT BY HAND */
/* Regenerate with: node scripts/generate-design-contract.mjs */

export const CONTRACT_VOCAB_VERSION = "1.0.0" as const;

export const STATUS_VOCABULARY = [
  "Active",
  "Idle",
  "Pending",
  "Connected",
  "Error",
  "Not set up",
  "Accepted",
  "Ignored",
  "Suggested",
  "Paused",
  "Draft",
  "Public",
  "Unlisted",
  "Key invalid",
  "Unreachable",
  "Confirmed",
  "Declined",
  "Cancelled",
  "Discarded",
  "Revoked",
  "Current",
  "In use",
  "Unused",
  "High",
  "Medium",
  "Low",
  "Included",
  "Left out",
  "Archived"
] as const;

export type StatusVocabularyWord = (typeof STATUS_VOCABULARY)[number];

export const STATUS_VOCABULARY_SET: ReadonlySet<string> = new Set(STATUS_VOCABULARY);

export type ContractStatusTone = 'success' | 'warning' | 'danger' | 'neutral';

export const STATUS_TONES: Readonly<Record<string, ContractStatusTone>> = {
  "Active": "success",
  "Connected": "success",
  "Accepted": "success",
  "Public": "success",
  "Confirmed": "success",
  "Included": "success",
  "High": "success",
  "Pending": "warning",
  "Paused": "warning",
  "Low": "warning",
  "Suggested": "warning",
  "Error": "danger",
  "Key invalid": "danger",
  "Unreachable": "danger",
  "Idle": "neutral",
  "Not set up": "neutral",
  "Ignored": "neutral",
  "Draft": "neutral",
  "Declined": "neutral",
  "Cancelled": "neutral",
  "Discarded": "neutral",
  "Revoked": "neutral",
  "Current": "neutral",
  "In use": "neutral",
  "Unused": "neutral",
  "Left out": "neutral",
  "Medium": "neutral",
  "Unlisted": "neutral",
  "Archived": "neutral"
};

export function getStatusTone(label: string): ContractStatusTone {
  return STATUS_TONES[label] ?? 'neutral';
}

export const ENTRY_TYPES = [
  {
    "value": "work",
    "label": "Work",
    "defaultProfile": "case-study"
  },
  {
    "value": "writing",
    "label": "Writing",
    "defaultProfile": "freeform"
  },
  {
    "value": "build",
    "label": "Build",
    "defaultProfile": "build"
  }
] as const;

export type EntryTypeValue = (typeof ENTRY_TYPES)[number]['value'];

export const VERB_VOCABULARY = [
  "Save",
  "Insert",
  "Cancel",
  "Close",
  "Delete",
  "Remove",
  "Replace",
  "Undo",
  "Include",
  "Leave out",
  "Publish",
  "Unpublish",
  "Confirm",
  "Decline",
  "Revoke",
  "Restore",
  "Edit",
  "Review",
  "Import",
  "Export",
  "Run",
  "Test",
  "Add",
  "Create",
  "Continue",
  "Back"
] as const;

export const FORBIDDEN_VERB_SYNONYMS: Readonly<Record<string, string>> = {
  "Submit": "Use Save, Insert, or the specific action verb",
  "OK": "Use Confirm, Save, or Close",
  "Proceed": "Use Continue or the specific action verb",
  "Erase": "Use Delete or Remove"
};
