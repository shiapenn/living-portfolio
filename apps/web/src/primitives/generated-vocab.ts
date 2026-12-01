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
  "Latest",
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
