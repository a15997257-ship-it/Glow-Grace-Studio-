/**
 * Security Rules Unit Verification Specification for Glow & Grace Studio
 * Documents expected PERMISSION_DENIED outcomes for the 12 adversarial payloads.
 */
export interface DirtyDozenTestCase {
  id: string;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unverified Admin Email Spoof',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isPrimaryAdmin() requires request.auth.token.email_verified == true'
  },
  {
    id: 'DD-02',
    name: 'Ghost Field Shadow Update on User Profile',
    collection: 'users',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidUserProfile() hasOnly + affectedKeys.hasOnly rejects role/isAdmin fields'
  },
  {
    id: 'DD-03',
    name: 'Cross-User Order Read',
    collection: 'orders',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'existing().userId == request.auth.uid blocks cross-customer order access'
  },
  {
    id: 'DD-04',
    name: 'Blanket Order List Scraping',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires resource.data.userId == request.auth.uid or isPrimaryAdmin()'
  },
  {
    id: 'DD-05',
    name: 'Orphaned Order Without Atomic Tracking',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'existsAfter(/orderTracking/$(incoming().orderNumber)) enforces atomic batch write'
  },
  {
    id: 'DD-06',
    name: 'Order Total Tampering on Update',
    collection: 'orders',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'affectedKeys().hasOnly([status, updatedAt]) blocks totalAmount mutation'
  },
  {
    id: 'DD-07',
    name: 'Post-Shipped Customer Cancellation',
    collection: 'orders',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'Customer cancel gate strictly requires existing().status == Pending'
  },
  {
    id: 'DD-08',
    name: 'Orphaned Review Injection',
    collection: 'products/nonexistent/reviews',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'exists(/products/$(productId)) Master Gate rejects orphaned reviews'
  },
  {
    id: 'DD-09',
    name: 'ID Poisoning (>128 chars or invalid regex)',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId() restricts IDs to ^[a-zA-Z0-9_\\-]+$ with size <= 128'
  },
  {
    id: 'DD-10',
    name: 'Client Timestamp Forgery',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdAt == request.time rejects forged client timestamps'
  },
  {
    id: 'DD-11',
    name: 'Order Tracking Collection Enumeration',
    collection: 'orderTracking',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list: if false prevents enumeration of tracking codes'
  },
  {
    id: 'DD-12',
    name: 'Non-Admin Product Write',
    collection: 'products',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isAdmin() strictly guards catalog mutations'
  }
];
