# Security Specification — Glow & Grace Studio

## 1. Data Invariants
1. **Product & Category Integrity**: Only verified store administrators (`isAdmin()`) can create, edit, or delete `categories`, `products`, `offers`, and `storeSettings`. Public users have read-only access.
2. **Review Parent Gate**: A review under `/products/{productId}/reviews/{reviewId}` cannot exist without an existing parent product document (`exists(/databases/$(database)/documents/products/$(productId))`), must have `userId == request.auth.uid`, and cannot store PII (`email`, `phone`, `address`).
3. **PII Isolation**: Customer profiles (`/users/{userId}`) and customer orders (`/orders/{orderId}`) contain PII and are strictly readable only by the owning user (`request.auth.uid == userId`) or `isAdmin()`. Blanket `list` on `/users` and `/orders` is forbidden for non-admins; non-admins can only list `/orders` when `resource.data.userId == request.auth.uid`.
4. **Non-PII Tracking Atomicity**: Creating an order at `/orders/{orderId}` must atomically create `/orderTracking/{orderNumber}` in the same write batch (`existsAfter` / `getAfter`), and `orderTracking` never permits `list` queries or stores PII.
5. **No Self-Assigned Roles**: `/users/{userId}` has no `role` or `isAdmin` field; admin privileges come strictly from `/admins/{uid}` or the verified runtime admin email (`a15997257@gmail.com` with `email_verified == true`).
6. **Terminal State & Update Partitioning**: Customers can only cancel their own `Pending` order (`status == 'Pending'` -> `'Cancelled'`, `affectedKeys().hasOnly(['status', 'updatedAt'])`). Once `Delivered` or `Cancelled`, only `isAdmin()` can adjust order status.
7. **Temporal & Volumetric Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`. All strings, IDs, numbers, and bounded arrays enforce strict size/range limits.

## 2. "Dirty Dozen" Adversarial Payloads
1. **Unverified Admin Email Spoof**: User with `email: "a15997257@gmail.com"`, `email_verified: false` tries to create a product -> `PERMISSION_DENIED`.
2. **Ghost Field Shadow Update on User Profile**: Authenticated user sends `{ role: "admin", isAdmin: true }` in `/users/{uid}` -> `PERMISSION_DENIED`.
3. **Cross-User Order Read**: Authenticated user B attempts `get` on user A's `/orders/{orderId}` -> `PERMISSION_DENIED`.
4. **Blanket Order List Scraping**: Authenticated customer attempts `list` on `/orders` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
5. **Orphaned Order Without Atomic Tracking**: Authenticated user writes `/orders/{orderId}` without atomically writing `/orderTracking/{orderNumber}` -> `PERMISSION_DENIED`.
6. **Price / Total Tampering on Update**: Customer tries to update `totalAmount: 1` or `status: "Delivered"` on their order -> `PERMISSION_DENIED`.
7. **Post-Terminal State Mutation**: Customer tries to cancel an order whose status is already `"Shipped"` or `"Delivered"` -> `PERMISSION_DENIED`.
8. **Orphaned Review Injection**: User creates a review under non-existent `/products/fake_id/reviews/r1` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: User attempts to write document with 1500-char ID or invalid characters -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Write payload passes backdated `createdAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
11. **Order Tracking Enumeration**: Unauthenticated or authenticated user runs `list` on `/orderTracking` -> `PERMISSION_DENIED`.
12. **Customer Product Creation**: Regular verified customer attempts `create` on `/products/{productId}` -> `PERMISSION_DENIED`.
