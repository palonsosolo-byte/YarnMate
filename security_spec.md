# Security Specification — YarnMate Firestore Rules

## 1. Data Invariants
1. All cloud data is strictly owner-isolated under `/users/{userId}/...` where `userId == request.auth.uid`.
2. PII (`email`, `displayName`, `photoURL`) is isolated in `/users/{userId}/private/profile` and never readable by other users.
3. Cloud state sync lives in `/users/{userId}/syncState/main` as a single native Firestore map (`appData`), never as a JSON string.
4. Every write requires an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`).
5. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
6. No `allow list` rules are granted anywhere in the ruleset; clients read only exact owner document paths.
7. All document IDs (`userId`) match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
8. Payload lists inside `appData` are size-bounded (`projects <= 150`, `sessions <= 1000`, `yarnStash <= 300`, `customCharts <= 80`, `pdfMetas <= 150`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read of profile**: `GET /users/u1/private/profile` with `auth = null` -> `PERMISSION_DENIED`.
2. **Cross-user read of PII**: `GET /users/u1/private/profile` with `auth.uid = 'u2'` -> `PERMISSION_DENIED`.
3. **Unverified email write**: `SET /users/u1/syncState/main` with `email_verified = false` -> `PERMISSION_DENIED`.
4. **Owner spoofing on create**: `SET /users/u1/syncState/main` with `ownerId: 'u2'` while `auth.uid = 'u1'` -> `PERMISSION_DENIED`.
5. **Owner mutation on update**: `UPDATE /users/u1/syncState/main` changing `ownerId` -> `PERMISSION_DENIED`.
6. **Shadow/ghost field injection**: `SET /users/u1/private/profile` with extra `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Timestamp forgery**: `SET /users/u1/syncState/main` with client `createdAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Immutable createdAt overwrite**: `UPDATE /users/u1/syncState/main` changing `createdAt` -> `PERMISSION_DENIED`.
9. **ID poisoning**: `SET /users/bad$id!.../private/profile` -> `PERMISSION_DENIED`.
10. **Oversized string poisoning**: `SET /users/u1/private/profile` with `displayName` > 120 chars -> `PERMISSION_DENIED`.
11. **Unbounded array denial-of-wallet**: `SET /users/u1/syncState/main` with `appData.projects.size() > 150` -> `PERMISSION_DENIED`.
12. **Unauthorized collection list**: `LIST /users/u1/syncState` -> `PERMISSION_DENIED`.
