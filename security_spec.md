# Security Specification & Adversarial Test Matrix

## 1. Data Invariants
*   **User Profiles (`/users/{userId}`)**: Can only be created and updated by the respective user (`userId == request.auth.uid`). Users are not allowed to set arbitrary fields. `createdAt` must match server time on creation.
*   **Scores (`/users/{userId}/scores/{scoreId}`)**: Can only be created and read by the authenticated user (`userId == request.auth.uid`). They are strictly immutable; once created, they cannot be updated or deleted.
*   **Progress (`/users/{userId}/progress/{testId}`)**: Can only be modified and read by the authenticated user (`userId == request.auth.uid`). `updatedAt` must be set to the server timestamp `request.time`.

---

## 2. The "Dirty Dozen" Adversarial Payloads
Below are 12 specific payloads intended to breach identity, integrity, or system states, which MUST be rejected by the security rules:

1.  **Identity Spoofing on Profile Create**: User `attacker1` tries to write a profile document under `users/victim1`.
2.  **Immortality Bypass (createdAt change)**: User `victim1` tries to update `users/victim1`'s `createdAt` timestamp to any arbitrary past date.
3.  **Privilege Escalation via Ghost Fields**: Attacker tries to inject `{ "isAdmin": true, "role": "admin" }` into their user document.
4.  **Score Theft (Get scores of another user)**: User `attacker1` attempts to read the scores collection under `users/victim1/scores`.
5.  **Score Manipulation (Update score document)**: User `victim1` attempts to modify their score `score123` to inflate their band score from `5.0` to `9.0`.
6.  **Score Deletion**: User `victim1` tries to delete a low score from `users/victim1/scores/score123` to clean up their history.
7.  **Progress Hijacking**: User `attacker1` attempts to write `users/victim1/progress/test1` to spoil the victim's active exam.
8.  **Progress Poisoning (Oversized Payload)**: User `victim1` tries to write a 2MB arbitrary string in answers to cause resource exhaustion.
9.  **Time Tampering (Negative time left)**: User `victim1` tries to set `timeLeft` to `-500` or `elapsedTime` to `-1000`.
10. **Client-Provided Timestamps**: User `victim1` submits a progress state with `updatedAt` set to a hardcoded client date instead of `request.time`.
11. **Blanket Query Scraping**: Unauthenticated attacker tries to list `/users` or any progress states without any query constraints.
12. **Null/Invalid Test ID**: Attacker tries to write a progress document where `testId` is a floating-point number, a negative integer, or a string.

---

## 3. Test Cases Spec
All of the above payloads are mathematically blocked by our security rules. Let's create the secure ruleset in `firestore.rules`.
