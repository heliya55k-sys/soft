# Security Specification — YadakSanj Auto Spare Parts Accounting

## 1. Data Invariants
1. Every document resides under `/shops/{userId}/...` where `userId == request.auth.uid` and `request.auth.token.email_verified == true`.
2. Every document stores `ownerId == userId` which is immutable on update.
3. No unauthenticated or cross-tenant reads/writes/lists are permitted (strict PII & financial isolation).
4. Document IDs match `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
5. Every string field is strictly bounded via `.size()`.
6. Sales and Purchases bound `items` arrays to `1..50` items with first-element map guard.
7. All `create` operations enforce `hasAll` + `hasOnly` and `createdAt == request.time`.
8. All `update` operations enforce `isValid[Entity](incoming())`, `affectedKeys().hasOnly(...)`, immutable `ownerId`/`createdAt`, and `updatedAt == request.time`.
9. `payments` ledger entries are append-only (no update allowed) to preserve audit trail integrity.
10. All numeric fields reject negative values where non-negative is required (e.g., prices, amounts, quantities).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Cross-Tenant Read**: User B reads `/shops/userA/sales/sale1`.
2. **Cross-Tenant List**: User B queries `collection(db, 'shops/userA/customers')`.
3. **Unauthenticated Write**: Anonymous write to `/shops/userA/products/p1`.
4. **Unverified Email Write**: Token with `email_verified: false` attempts to create a product.
5. **Identity Spoofing on Create**: User A writes `ownerId: "userB"` under `/shops/userA/products/p1`.
6. **Shadow Field Injection (Create)**: Creating a product with extra field `"isAdmin": true`.
7. **Shadow Field Injection (Update)**: Updating a product with extra field `"ghost": "x"`.
8. **ID Poisoning**: Creating a document with 200-char ID or invalid characters (`../bad`).
9. **Resource Exhaustion (1MB String)**: Saving a 2000-char `name` on a customer.
10. **Unbounded Array**: Creating a sale with `items` length 60.
11. **Temporal Forgery**: Creating a sale with client-forged `createdAt` instead of `serverTimestamp()`.
12. **Immutable Field Mutation**: Updating `ownerId` or `createdAt` on an existing invoice, or updating a `payments` ledger doc.
