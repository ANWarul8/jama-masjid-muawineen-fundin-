# Security Specification for Masjid & Muawineen Fund Tracker

## Data Invariants
1. Mosque settings `/mosque_settings/{settingId}` has valid document ID and allowed fields.
2. Muawin document `/muawineen/{muawinId}` requires `name`, `monthlyPledge`, and `status`.
3. Transaction document `/transactions/{transactionId}` requires `type` ('income' | 'expense'), `fundBucket`, `category`, `amount` > 0, `date`, `paymentMode`, `donorOrPayeeName`.
4. Audit logs `/audit_logs/{logId}` are append-only.

## Access Policy
- Public Read: Mosque accounts and Muawineen summary records are open for community transparency.
- Write Operations: Authenticated users can create and manage mosque records, ensuring synchronized updates across all committee members and devices.
