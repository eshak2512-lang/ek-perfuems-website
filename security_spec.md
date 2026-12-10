# E.K PERFUMES — Security Specification

## 1. Data Invariants
1. **Product Integrity**: Only verified administrators (`isAdmin()`) may create, update, or delete products. Public customers may read active products.
2. **Order PII Isolation**: Order documents contain customer PII (`customerName`, `phone`, `email`, `address`, `city`). Guests can create an order with initial `status == 'Pending'`, but cannot `get` or `list` orders. Signed-in users may only `get` or `list` their own orders (`resource.data.userId == request.auth.uid`). Only verified admins can view all orders and update order or payment statuses.
3. **Inquiry PII Isolation**: Anyone can submit a contact inquiry (`status == 'New'`), but only verified admins can read, update, or delete inquiries.
4. **Role Escalation Prevention**: Only existing verified admins can add or modify documents in `admins/{uid}`. The primary store owner (`eshak2512@gmail.com` with `email_verified == true`) is bootstrapped in rules.
5. **Immutable Timestamps & Keys**: `createdAt` must equal `request.time` on creation and cannot be mutated on update. All writes validate strict allowed keys (`hasAll` + `hasOnly`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Product Creation**: Non-admin attempts to create `/products/hacked`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection on Order**: Guest creates `/orders/ord_1` with extra `isAdminOverride: true` key. Expected: `PERMISSION_DENIED`.
3. **Pre-Confirmed Order Status**: Guest creates `/orders/ord_2` with `status: 'Delivered'` instead of `'Pending'`. Expected: `PERMISSION_DENIED`.
4. **Negative Order Total**: Guest creates `/orders/ord_3` with `totalPkr: -500`. Expected: `PERMISSION_DENIED`.
5. **Empty Cart Order**: Guest creates `/orders/ord_4` with `items: []`. Expected: `PERMISSION_DENIED`.
6. **Oversized ID Poisoning**: Client writes `/orders/<150-char-id>` or `/orders/bad$id`. Expected: `PERMISSION_DENIED`.
7. **Cross-User Order Scraping**: Authenticated customer A attempts `list` on `/orders` without scoping to their own `userId`. Expected: `PERMISSION_DENIED`.
8. **Guest Order Read**: Unauthenticated client attempts `get` on `/orders/ord_1`. Expected: `PERMISSION_DENIED`.
9. **Inquiry PII Scrape**: Unauthenticated or non-admin user attempts `get` or `list` on `/inquiries`. Expected: `PERMISSION_DENIED`.
10. **Self-Admin Escalation**: Authenticated non-admin user writes `/admins/<their_uid>` with `role: 'admin'`. Expected: `PERMISSION_DENIED`.
11. **Unverified Admin Email Spoof**: User with `email: 'eshak2512@gmail.com'` but `email_verified: false` attempts admin write. Expected: `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Client creates `/orders/ord_5` with backdated `createdAt` not matching `request.time`. Expected: `PERMISSION_DENIED`.
