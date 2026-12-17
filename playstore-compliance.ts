import fs from 'fs';
import path from 'path';

export const PLAYSTORE_DEVELOPER_NAME = 'Muawineen Unified Hub';
export const PLAYSTORE_SUPPORT_EMAIL = 'r15anwarul80@gmail.com';
export const PLAYSTORE_DEFAULT_PACKAGE_NAME = 'com.muawineen.unifiedhub';
export const PLAYSTORE_APP_VERSION = '1.0.0';

const PACKAGE_NAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/;
const SHA256_FINGERPRINT_REGEX = /^([0-9A-Fa-f]{2}:){31}[0-9A-Fa-f]{2}$/;

export function getConfiguredPlayStorePackageName(): string {
  const raw = String(process.env.PLAYSTORE_PACKAGE_NAME || '').trim();
  if (raw && PACKAGE_NAME_REGEX.test(raw)) {
    return raw;
  }
  return PLAYSTORE_DEFAULT_PACKAGE_NAME;
}

export function getConfiguredSha256Fingerprints(): string[] {
  const raw = String(process.env.PLAYSTORE_SHA256_CERT_FINGERPRINTS || '').trim();
  if (!raw) return [];
  return raw
    .split(/[\s,;]+/)
    .map((item) => item.trim().toUpperCase())
    .filter((item) => SHA256_FINGERPRINT_REGEX.test(item));
}

export function buildPlayStoreAssetLinksJson(): Array<{
  relation: string[];
  target: {
    namespace: string;
    package_name: string;
    sha256_cert_fingerprints: string[];
  };
}> {
  const packageName = getConfiguredPlayStorePackageName();
  const fingerprints = getConfiguredSha256Fingerprints();
  return [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeOrigin(origin: string): string {
  const cleaned = String(origin || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[a-zA-Z0-9._:-]+$/.test(cleaned)) {
    return cleaned;
  }
  return 'https://muawineen-unified-hub.app';
}

function renderPolicyPageShell(options: {
  title: string;
  subtitle: string;
  origin: string;
  activePath: string;
  bodyHtml: string;
}): string {
  const safeOrigin = escapeHtml(sanitizeOrigin(options.origin));
  const safeTitle = escapeHtml(options.title);
  const safeSubtitle = escapeHtml(options.subtitle);
  const navLinks = [
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/delete-account', label: 'Account & Data Deletion' },
  ];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — ${PLAYSTORE_DEVELOPER_NAME}</title>
  <meta name="description" content="${safeSubtitle}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#064E3B" />
  <link rel="icon" type="image/svg+xml" href="/icon.svg" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      background: #FBF9F5;
      color: #1C1917;
      line-height: 1.7;
    }
    .wrap {
      max-width: 820px;
      margin: 0 auto;
      padding: 28px 18px 56px;
    }
    .sheet {
      background: #FBF6EC;
      border: 1.5px solid #064E3B;
      border-radius: 14px;
      padding: 6px;
      box-shadow: 0 12px 32px -18px rgba(28, 25, 23, 0.25);
    }
    .inner {
      border: 1px solid rgba(180, 83, 9, 0.45);
      border-radius: 10px;
      padding: 28px 24px;
      background: #FBF6EC;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 16px;
      margin-bottom: 22px;
      border-bottom: 1px solid #C9B794;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: #064E3B;
      font-weight: 800;
      font-size: 16px;
    }
    .brand img {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      border: 1px solid #D8C9AA;
      background: #ffffff;
    }
    .nav {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 13px;
      font-weight: 700;
    }
    .nav a {
      color: #6B5B45;
      text-decoration: none;
      padding-bottom: 2px;
    }
    .nav a.active, .nav a:hover {
      color: #064E3B;
      border-bottom: 2px solid #064E3B;
    }
    h1 {
      margin: 0 0 6px;
      font-size: 26px;
      color: #064E3B;
      line-height: 1.3;
    }
    .meta {
      margin: 0 0 22px;
      font-size: 13px;
      color: #6B5B45;
      font-weight: 600;
    }
    h2 {
      margin: 24px 0 8px;
      font-size: 17px;
      color: #064E3B;
      border-bottom: 1px solid #E5D9C0;
      padding-bottom: 4px;
    }
    p, li {
      font-size: 15px;
      color: #292524;
    }
    ul, ol {
      padding-left: 20px;
    }
    li {
      margin-bottom: 6px;
    }
    .box {
      background: #F5ECD9;
      border: 1px solid #D8C9AA;
      border-radius: 10px;
      padding: 14px 16px;
      margin: 16px 0;
    }
    .cta {
      display: inline-block;
      margin-top: 8px;
      background: #064E3B;
      color: #ffffff !important;
      text-decoration: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 14px;
    }
    .footer {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid #C9B794;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 10px;
      font-size: 12.5px;
      color: #6B5B45;
    }
    a { color: #064E3B; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="sheet">
      <div class="inner">
        <div class="topbar">
          <a class="brand" href="${safeOrigin}/">
            <img src="/icon.svg" alt="${PLAYSTORE_DEVELOPER_NAME}" />
            <span>${PLAYSTORE_DEVELOPER_NAME}</span>
          </a>
          <nav class="nav" aria-label="Legal navigation">
            ${navLinks
              .map(
                (link) =>
                  `<a href="${link.href}" class="${link.href === options.activePath ? 'active' : ''}">${link.label}</a>`
              )
              .join('')}
          </nav>
        </div>

        <h1>${safeTitle}</h1>
        <p class="meta">Developer: ${PLAYSTORE_DEVELOPER_NAME} · Version ${PLAYSTORE_APP_VERSION} · Effective Date: 2026</p>

        ${options.bodyHtml}

        <div class="footer">
          <span>&copy; ${new Date().getFullYear()} ${PLAYSTORE_DEVELOPER_NAME}</span>
          <span>Support: <a href="mailto:${PLAYSTORE_SUPPORT_EMAIL}">${PLAYSTORE_SUPPORT_EMAIL}</a></span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function renderPrivacyPolicyHtml(appOrigin: string): string {
  const safeOrigin = escapeHtml(sanitizeOrigin(appOrigin));
  return renderPolicyPageShell({
    title: 'Privacy Policy',
    subtitle: `Official Privacy Policy for ${PLAYSTORE_DEVELOPER_NAME} mobile and web application.`,
    origin: appOrigin,
    activePath: '/privacy-policy',
    bodyHtml: `
      <p><strong>${PLAYSTORE_DEVELOPER_NAME}</strong> ("we", "our", or "the App") respects your privacy and is committed to protecting your personal information. This Privacy Policy explains what information the App collects, how it is used, and how you can manage or delete your data.</p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li><strong>Public Reading &amp; Library Use (No Account Required):</strong> You can read Islamic books (Ahadis-e-Mubarka, 12 Months Taqreer, Fazail-e-Amaal, Islamic Names, Feerozul Lughat), view the Islamic clock and Masjid calendar, and print pages without creating an account.</li>
        <li><strong>Account Information (Optional Sign-In):</strong> If you choose to sign in using Google Sign-In or Email/Password (powered by Firebase Authentication), we receive your email address, display name, and unique user identifier to sync your saved bookmarks, preferences, or authorized committee records.</li>
        <li><strong>Device Preferences &amp; Bookmarks:</strong> Language preference (Urdu, Hindi, English), font size, and bookmarked chapters are stored locally on your device and optionally synced when signed in.</li>
        <li><strong>Optional Notification Tokens:</strong> Only if you explicitly enable prayer or community notifications, a device push token is stored to deliver the alerts you requested.</li>
        <li><strong>Optional Camera &amp; Microphone Access:</strong> Camera and microphone permissions are requested strictly when you manually join a live community audio/video meeting. Audio/video is never recorded or accessed in the background.</li>
      </ul>

      <h2>2. How We Use Information</h2>
      <ul>
        <li>To provide multilingual Islamic reading resources, offline caching, and printable book pages.</li>
        <li>To authenticate authorized users and sync their chosen preferences or mosque accounting records securely via Google Firebase.</li>
        <li>To send prayer timing reminders or announcements only when enabled by the user.</li>
        <li>To respond to user feedback and support inquiries.</li>
      </ul>

      <h2>3. Data Sharing, Advertising &amp; Security</h2>
      <div class="box">
        <strong>Zero Third-Party Ads &amp; Zero Data Selling:</strong> ${PLAYSTORE_DEVELOPER_NAME} does <strong>not</strong> sell, rent, or trade your personal data, and does <strong>not</strong> include third-party advertising SDKs or cross-app behavioral trackers.
      </div>
      <ul>
        <li>All network communication is encrypted in transit using HTTPS / TLS.</li>
        <li>Cloud authentication and database services are hosted on Google Cloud / Firebase infrastructure with role-based access security rules.</li>
      </ul>

      <h2>4. Account &amp; Data Deletion</h2>
      <p>You may permanently delete your account and associated personal data at any time directly inside the App (<strong>Settings &rarr; Legal, Privacy &amp; Account &rarr; Delete Account</strong>) or by visiting our public Account Deletion page:</p>
      <p><a class="cta" href="${safeOrigin}/delete-account">Open Account &amp; Data Deletion Instructions</a></p>

      <h2>5. Children's Privacy</h2>
      <p>The App provides educational and religious reading content suitable for a general audience. We do not knowingly collect personal information from children under 13 without parental consent. If you believe a child has submitted personal data, contact us and we will promptly delete it.</p>

      <h2>6. Contact Us</h2>
      <p>If you have questions about this Privacy Policy or your data rights, please contact <strong>${PLAYSTORE_DEVELOPER_NAME}</strong> at <a href="mailto:${PLAYSTORE_SUPPORT_EMAIL}">${PLAYSTORE_SUPPORT_EMAIL}</a>.</p>
    `,
  });
}

export function renderTermsOfServiceHtml(appOrigin: string): string {
  return renderPolicyPageShell({
    title: 'Terms of Service',
    subtitle: `Terms of Service for ${PLAYSTORE_DEVELOPER_NAME}.`,
    origin: appOrigin,
    activePath: '/terms',
    bodyHtml: `
      <p>By downloading, installing, or using <strong>${PLAYSTORE_DEVELOPER_NAME}</strong>, you agree to the following Terms of Service.</p>

      <h2>1. Purpose of the Application</h2>
      <p>${PLAYSTORE_DEVELOPER_NAME} provides an Islamic digital library (Hadith collections, 12-month Islamic speeches, Fazail-e-Amaal, Islamic names, Urdu dictionary), Islamic clock and calendar utilities, and optional authorized community management tools.</p>

      <h2>2. Acceptable Use</h2>
      <ul>
        <li>You may read, bookmark, print, and export content for personal, educational, and non-commercial community benefit.</li>
        <li>You agree not to misuse authentication systems, attempt unauthorized access to administrative accounts, or disrupt service availability.</li>
      </ul>

      <h2>3. Religious &amp; Educational Content</h2>
      <p>All Hadiths, translations, and Islamic literature are presented with care for educational benefit. Users seeking formal jurisprudential rulings (Fatwa) should consult qualified Islamic scholars.</p>

      <h2>4. Accounts &amp; Termination</h2>
      <p>You are responsible for maintaining the confidentiality of your login credentials. You may delete your account at any time from Settings or via <a href="/delete-account">/delete-account</a>.</p>

      <h2>5. Support &amp; Contact</h2>
      <p>For questions, corrections, or technical assistance, email <a href="mailto:${PLAYSTORE_SUPPORT_EMAIL}">${PLAYSTORE_SUPPORT_EMAIL}</a>.</p>
    `,
  });
}

export function renderAccountDeletionHtml(appOrigin: string): string {
  const safeOrigin = escapeHtml(sanitizeOrigin(appOrigin));
  return renderPolicyPageShell({
    title: 'Account & Data Deletion',
    subtitle: `Request account and personal data deletion for ${PLAYSTORE_DEVELOPER_NAME}.`,
    origin: appOrigin,
    activePath: '/delete-account',
    bodyHtml: `
      <p>Users of <strong>${PLAYSTORE_DEVELOPER_NAME}</strong> have full control over their account and personal data. You can permanently delete your account immediately inside the app or submit a web/email deletion request below.</p>

      <h2>Option 1: Instant Deletion Inside the App (Recommended)</h2>
      <ol>
        <li>Open <strong>${PLAYSTORE_DEVELOPER_NAME}</strong> and sign in to the account you want to remove.</li>
        <li>Open the <strong>Settings</strong> tab.</li>
        <li>Scroll to <strong>Privacy, Legal &amp; Account</strong> and tap <strong>Delete My Account &amp; Data</strong>.</li>
        <li>Confirm deletion — your Firebase Authentication account, personal profile records, and local device cache are deleted immediately.</li>
      </ol>

      <h2>Option 2: Request Deletion by Email</h2>
      <div class="box">
        <p style="margin-top:0;">If you no longer have the app installed, email us from your registered account address:</p>
        <p><strong>Email:</strong> <a href="mailto:${PLAYSTORE_SUPPORT_EMAIL}?subject=Account%20Deletion%20Request%20-%20Muawineen%20Unified%20Hub">${PLAYSTORE_SUPPORT_EMAIL}</a><br />
        <strong>Subject:</strong> Account Deletion Request - ${PLAYSTORE_DEVELOPER_NAME}</p>
        <a class="cta" href="mailto:${PLAYSTORE_SUPPORT_EMAIL}?subject=Account%20Deletion%20Request%20-%20Muawineen%20Unified%20Hub&body=Please%20permanently%20delete%20my%20account%20and%20personal%20data%20associated%20with%20this%20email%20address.">Send Deletion Request Email</a>
      </div>

      <h2>What Data Is Deleted vs. Retained</h2>
      <ul>
        <li><strong>Permanently Deleted Immediately (or within 7 days for email requests):</strong> Your login account (Firebase Auth UID &amp; email), personal user profile, device push notification subscriptions, and locally cached app preferences/bookmarks.</li>
        <li><strong>Institutional Ledger Integrity:</strong> If you were an authorized mosque officer who recorded public mosque financial ledger entries, historical accounting entries belonging to the institution remain in the mosque ledger for audit transparency without retaining your personal login account.</li>
      </ul>

      <p><a href="${safeOrigin}/">&larr; Return to ${PLAYSTORE_DEVELOPER_NAME}</a></p>
    `,
  });
}

// ============================================================================
// PURE NODE.JS ZIP BUILDER FOR GOOGLE PLAY STORE READY ANDROID AAB PROJECT
// (Android 15 / compileSdk 35 / targetSdk 35 / Play-Safe Permissions / Keystore)
// ============================================================================

interface ZipEntryInput {
  name: string;
  content: string | Buffer;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoreZip(entries: ZipEntryInput[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/^\/+/, ''), 'utf-8');
    const dataBuf = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf-8');
    const crc = crc32(dataBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, dataBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralSize = centralParts.reduce((acc, b) => acc + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function tryReadPublicBinary(relPath: string): Buffer | null {
  try {
    const publicRoot = path.resolve(process.cwd(), 'public');
    const full = path.resolve(publicRoot, relPath);
    if (!full.startsWith(publicRoot + path.sep)) return null;
    if (fs.existsSync(full)) {
      return fs.readFileSync(full);
    }
  } catch {
    // ignore missing asset
  }
  return null;
}

export function buildPlayStoreAndroidAabProjectZip(appBaseUrl: string): Buffer {
  const safeBaseUrl = sanitizeOrigin(appBaseUrl);
  const packageName = getConfiguredPlayStorePackageName();
  const packagePath = packageName.replace(/\./g, '/');

  const icon512 = tryReadPublicBinary('pwa-512x512.png');
  const icon192 = tryReadPublicBinary('pwa-192x192.png');

  const files: ZipEntryInput[] = [
    {
      name: 'PLAYSTORE_UPLOAD_GUIDE.txt',
      content: `======================================================================
MUAWINEEN UNIFIED HUB — GOOGLE PLAY STORE READY ANDROID AAB PROJECT
======================================================================

App URL:         ${safeBaseUrl}
Package Name:    ${packageName}
Compile/Target:  Android 15 (API 35) — 2025/2026 Google Play Mandatory
Min SDK:         Android 7.0 (API 24)
Developer:       ${PLAYSTORE_DEVELOPER_NAME}
Support Email:   ${PLAYSTORE_SUPPORT_EMAIL}

PLAY STORE POLICY SAFEGUARDS ALREADY BUILT IN:
  1. Target SDK 35 (Android 15) + Edge-to-Edge System Bar Safe Insets.
  2. Play-Safe Permissions ONLY (no restricted Battery Exemption,
     no USE_FULL_SCREEN_INTENT, no SCHEDULE_EXACT_ALARM rejection triggers).
  3. Camera & Microphone are requested ONLY when the user joins a meeting.
  4. Real Brand Launcher Icons included (no default system placeholder icons).
  5. Hardware Back button navigates cleanly inside the app before exit.
  6. Public Privacy Policy, Terms & Account Deletion URLs live on server:
     - Privacy Policy:   ${safeBaseUrl}/privacy-policy
     - Terms of Service: ${safeBaseUrl}/terms
     - Delete Account:   ${safeBaseUrl}/delete-account
     - Asset Links JSON: ${safeBaseUrl}/.well-known/assetlinks.json

STEPS TO BUILD YOUR SIGNED RELEASE .AAB FOR PLAY CONSOLE:
1. Extract this ZIP and open the folder in Android Studio (Ladybug / Meerkat or newer).
2. Create your upload keystore (one time only):
   In Android Studio: Build -> Generate Signed App Bundle / APK -> Android App Bundle
   -> Create new keystore -> Save as 'upload-keystore.jks' in a safe private folder!
   (OR create 'keystore.properties' from 'keystore.properties.example' to use CLI.)
3. Run Build -> Generate Signed App Bundle (or './gradlew bundleRelease').
4. Upload the generated file:
   app/build/outputs/bundle/release/app-release.aab
   to Google Play Console (Internal Testing / Closed Testing / Production).
5. In Google Play Console -> App Integrity -> App Signing, copy the
   'SHA-256 certificate fingerprint' and paste it into your server env var:
   PLAYSTORE_SHA256_CERT_FINGERPRINTS="AA:BB:..."
   so Android App Links / TWA verifies seamlessly.
`,
    },
    {
      name: 'keystore.properties.example',
      content: `# Copy this file to 'keystore.properties' (NEVER commit keystore.properties to Git!)
storeFile=/absolute/path/to/upload-keystore.jks
storePassword=YOUR_KEYSTORE_PASSWORD
keyAlias=upload
keyPassword=YOUR_KEY_PASSWORD
`,
    },
    {
      name: '.gitignore',
      content: `.gradle/
build/
app/build/
local.properties
keystore.properties
*.jks
*.keystore
.idea/
`,
    },
    {
      name: 'settings.gradle.kts',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "MuawineenUnifiedHub"
include(":app")
`,
    },
    {
      name: 'gradle.properties',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      name: 'build.gradle.kts',
      content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`,
    },
    {
      name: 'app/build.gradle.kts',
      content: `import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(FileInputStream(keystorePropertiesFile))
}

android {
    namespace = "${packageName}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${packageName}"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "${PLAYSTORE_APP_VERSION}"
        buildConfigField("String", "APP_BASE_URL", "\\"${safeBaseUrl}\\"")
    }

    signingConfigs {
        if (keystorePropertiesFile.exists()) {
            create("release") {
                storeFile = file(keystoreProperties.getProperty("storeFile"))
                storePassword = keystoreProperties.getProperty("storePassword")
                keyAlias = keystoreProperties.getProperty("keyAlias")
                keyPassword = keystoreProperties.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            if (keystorePropertiesFile.exists()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    bundle {
        language {
            enableSplit = false
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
}
`,
    },
    {
      name: 'app/proguard-rules.pro',
      content: `# Preserve JavaScript bridge methods for Muawineen Unified Hub WebView
-keepclassmembers class ${packageName}.MainActivity$MasjidAndroidBridge { *; }
-keepattributes *Annotation*
`,
    },
    {
      name: 'app/src/main/AndroidManifest.xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Play Store Safe Standard Permissions Only -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- Mark camera/mic as optional so tablets and devices without them are still supported on Play Store -->
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.MuawineenHub"
        android:usesCleartextTraffic="false">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:configChanges="orientation|screenSize|screenLayout|smallestScreenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="${safeBaseUrl.replace(/^https?:\/\//, '').split('/')[0]}" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
    },
    {
      name: `app/src/main/java/${packagePath}/MainActivity.kt`,
      content: `package ${packageName}

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var pendingWebPermissionRequest: PermissionRequest? = null

    private val permLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {
        val pending = pendingWebPermissionRequest ?: return@registerForActivityResult
        pendingWebPermissionRequest = null
        grantPermittedWebResources(pending)
    }

    private fun grantPermittedWebResources(request: PermissionRequest) {
        val allowed = mutableListOf<String>()
        for (res in request.resources) {
            when (res) {
                PermissionRequest.RESOURCE_VIDEO_CAPTURE -> {
                    if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        allowed.add(res)
                    }
                }
                PermissionRequest.RESOURCE_AUDIO_CAPTURE -> {
                    if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        allowed.add(res)
                    }
                }
                else -> allowed.add(res)
            }
        }
        runOnUiThread {
            try {
                if (allowed.isNotEmpty()) request.grant(allowed.toTypedArray()) else request.deny()
            } catch (_: Exception) {
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        // Android 15 Edge-to-Edge Safe Insets so content never hides behind status/nav bars
        ViewCompat.setOnApplyWindowInsetsListener(webView) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = false
            allowContentAccess = true
            userAgentString = "\$userAgentString MuawineenPlayStoreApp/${PLAYSTORE_APP_VERSION}"
        }

        webView.addJavascriptInterface(MasjidAndroidBridge(), "MasjidAndroidBridge")

        webView.webChromeClient = object : WebChromeClient() {
            // Contextual permission requests ONLY when user activates a camera/mic feature
            override fun onPermissionRequest(request: PermissionRequest?) {
                if (request == null) return
                runOnUiThread {
                    val needed = mutableListOf<String>()
                    if (request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE) &&
                        ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED
                    ) {
                        needed.add(Manifest.permission.CAMERA)
                    }
                    if (request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE) &&
                        ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED
                    ) {
                        needed.add(Manifest.permission.RECORD_AUDIO)
                    }

                    if (needed.isEmpty()) {
                        grantPermittedWebResources(request)
                    } else {
                        pendingWebPermissionRequest?.let { prev ->
                            try { prev.deny() } catch (_: Exception) {}
                        }
                        pendingWebPermissionRequest = request
                        permLauncher.launch(needed.toTypedArray())
                    }
                }
            }

            override fun onPermissionRequestCanceled(request: PermissionRequest?) {
                if (pendingWebPermissionRequest == request) {
                    pendingWebPermissionRequest = null
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val target = request?.url ?: return false
                val scheme = target.scheme?.lowercase() ?: ""
                if (scheme == "mailto" || scheme == "tel" || scheme == "whatsapp") {
                    try { startActivity(Intent(Intent.ACTION_VIEW, target)) } catch (_: Exception) {}
                    return true
                }
                val host = target.host ?: ""
                val appHost = Uri.parse(BuildConfig.APP_BASE_URL).host ?: ""
                if (host.isNotEmpty() && (host == appHost || host.endsWith(".$appHost") || host.contains("firebaseapp.com") || host.contains("accounts.google.com"))) {
                    return false
                }
                try { startActivity(Intent(Intent.ACTION_VIEW, target)) } catch (_: Exception) {}
                return true
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
                    view?.loadDataWithBaseURL(
                        null,
                        """
                        <!doctype html><html><body style="font-family:sans-serif;background:#FBF6EC;color:#1C1917;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
                        <div style="max-width:340px;border:1.5px solid #064E3B;border-radius:14px;padding:24px;background:#fff;">
                          <h2 style="color:#064E3B;margin-top:0;">${PLAYSTORE_DEVELOPER_NAME}</h2>
                          <p style="font-size:14px;color:#57534E;">Internet connection is currently offline. Please reconnect and tap retry.</p>
                          <button onclick="location.href='${safeBaseUrl}'" style="background:#064E3B;color:#fff;border:none;border-radius:10px;padding:12px 20px;font-weight:700;font-size:14px;">Retry</button>
                        </div></body></html>
                        """.trimIndent(),
                        "text/html",
                        "UTF-8",
                        null
                    )
                }
            }
        }

        // Smooth Android hardware/gesture Back navigation inside WebView
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        val launchData = intent?.data?.toString()
        if (!launchData.isNullOrBlank() && launchData.startsWith(BuildConfig.APP_BASE_URL)) {
            webView.loadUrl(launchData)
        } else {
            webView.loadUrl("\${BuildConfig.APP_BASE_URL}/?source=playstore")
        }
    }

    inner class MasjidAndroidBridge {
        @android.webkit.JavascriptInterface
        fun isNativeApk(): Boolean = true

        @android.webkit.JavascriptInterface
        fun isPlayStoreApp(): Boolean = true

        @android.webkit.JavascriptInterface
        fun printCurrentPage(jobTitle: String) {
            runOnUiThread {
                val printManager = getSystemService(PRINT_SERVICE) as? PrintManager ?: return@runOnUiThread
                val adapter = webView.createPrintDocumentAdapter(jobTitle.ifBlank { "${PLAYSTORE_DEVELOPER_NAME}" })
                printManager.print(jobTitle.ifBlank { "${PLAYSTORE_DEVELOPER_NAME}" }, adapter, PrintAttributes.Builder().build())
            }
        }
    }
}
`,
    },
    {
      name: 'app/src/main/res/values/strings.xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${PLAYSTORE_DEVELOPER_NAME}</string>
</resources>
`,
    },
    {
      name: 'app/src/main/res/values/themes.xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.MuawineenHub" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="android:statusBarColor">#064E3B</item>
        <item name="android:navigationBarColor">#FBF6EC</item>
        <item name="android:windowBackground">#064E3B</item>
    </style>
</resources>
`,
    },
  ];

  // Embed real brand PNG launcher icons directly into Android mipmap directories
  if (icon512) {
    files.push({
      name: 'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
      content: icon512,
    });
  }
  if (icon192) {
    files.push({
      name: 'app/src/main/res/mipmap-xxhdpi/ic_launcher.png',
      content: icon192,
    });
    files.push({
      name: 'app/src/main/res/mipmap-xhdpi/ic_launcher.png',
      content: icon192,
    });
    files.push({
      name: 'app/src/main/res/mipmap-hdpi/ic_launcher.png',
      content: icon192,
    });
  }

  return buildStoreZip(files);
}
