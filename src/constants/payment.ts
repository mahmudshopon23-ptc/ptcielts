// Centralized bKash payment configuration
// Single source of truth for all bKash manual payment details

export const BKASH_CONFIG = {
  NUMBER: "01703423364",
  ACCOUNT_TYPE: "Personal",
  REFERENCE: "PTCIELTS",
  COLOR: "#E2136E",
  STEPS: [
    {
      step: 1,
      title: "Open bKash & Select Send Money",
      desc: "Open your bKash app (or dial *247#) and select the Send Money option."
    },
    {
      step: 2,
      title: "Enter Number & Exact Amount",
      desc: "Send the required plan amount to our personal bKash number: 01703423364 (Ref: PTCIELTS)."
    },
    {
      step: 3,
      title: "Submit Transaction ID (TrxID) Here",
      desc: "Enter the 10-character Transaction ID received from bKash and submit for instant verification."
    }
  ]
} as const;

export const BKASH_NUMBER = BKASH_CONFIG.NUMBER;
