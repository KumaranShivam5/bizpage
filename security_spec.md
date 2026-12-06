# Security Specification — BazaarGuide Firestore Rules

## 1. Data Invariants
1. Unauthenticated or non-admin users may only read (`get`, `list`) documents in `/businesses/{businessId}` where `isPublished == true`.
2. Only verified Admins (`email_verified == true` and bootstrapped admin email or `/admins/{uid}` membership) may create, update, or delete `/businesses/{businessId}` or manage `/admins/{adminId}`.
3. Document IDs across all collections must match `^[a-zA-Z0-9_-]+$` and be <= 128 characters.
4. `ownerUid` and `createdAt` on `/businesses/{businessId}` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. `layoutId`, `fontId`, and `themeId` must be integers strictly in `[1, 10]`.
6. No arbitrary shadow keys are permitted on create (`hasAll` + `hasOnly`) or update (`affectedKeys().hasOnly(...)`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `create` on `/businesses/store-1`
2. Authenticated non-admin `create` on `/businesses/store-2`
3. Unverified email (`email_verified: false`) claiming admin email on `write`
4. Non-admin `list` on `/businesses` where `isPublished == false`
5. Non-admin `get` on `/admins/{uid}`
6. Non-admin self-promotion `create` on `/admins/{ownUid}` with `{ role: 'admin' }`
7. Admin `create` on `/businesses/bad` with shadow field `{ isVerified: true }`
8. Admin `create` on `/businesses/bad` with oversized `name` (> 120 chars)
9. Admin `create` on `/businesses/bad` with invalid `slug` (`"Bad Slug!"`)
10. Admin `create` on `/businesses/bad` with out-of-range `layoutId: 99`
11. Admin `create` on `/businesses/bad` with spoofed `createdAt` != `request.time`
12. Admin `update` on `/businesses/store-1` mutating immutable `ownerUid` or `createdAt`
