# Security Specification for Masjid & Muawineen Fund Tracker

## Data Invariants
1. Mosque settings `/mosque_settings/{settingId}` has valid document ID and allowed fields.
2. Muawin document `/muawineen/{muawinId}` requires `name`, `monthlyPledge`, and `status`.
3. Transaction document `/transactions/{transactionId}` requires `type` ('income' | 'expense'), `fundBucket`, `category`, `amount` > 0, `date`, `paymentMode`, `donorOrPayeeName`.
4. Audit logs `/audit_logs/{logId}` are append-only.
5. Push subscriptions `/push_subscriptions/{subId}` require valid alphanumeric ID, `https://` endpoint URL, `p256dh` and `auth` keys, platform enum (`android` | `ios` | `desktop`), and strict string length bounds.
6. Native Android APK device tokens `/android_device_tokens/{tokenId}` require valid alphanumeric ID, `fcmToken` string length bounds (20..512), platform `'android_apk'`, optional `deviceLabel`, and strict allowed key validation.

## Access Policy
- Public Read: Mosque accounts and Muawineen summary records are open for community transparency.
- Write Operations: Authenticated users can create and manage mosque records, ensuring synchronized updates across all committee members and devices.
