'use client';

import { useState } from 'react';

// ======================================================================
// Each STEP now also carries:
//   env:     [{ key, desc, example }] -> shown as a "Keys & URLs" box at
//            the bottom of the step, with one combined copy-as-.env button
//   envNote: '' -> shown instead, when a step introduces no new variables
// Everything else (agentPrompt, sections, needs, points, flash, code)
// is unchanged from before.
// ======================================================================

const STEPS = [
  {
    id: 'start',
    kind: 'box',
    title: 'Start',
    items: ['You have an app idea'],
    heading: 'Idea, MVP Scope & User Journeys',
    agentPrompt:
`I'm starting a food delivery app called Flash. Create a file at docs/PROJECT_PLAN.md containing:
1) A one-sentence description of the app.
2) An MVP feature list using MoSCoW (Must/Should/Could/Won't): customer signup/login, role-based access for customer/vendor/rider/admin, delivery address, restaurant search and menus, cart, checkout, payment, order tracking, order history, ratings, and support. Customers can self-register; vendors and riders are created by admins after their profile/business data is saved in the database; admins provision their login credentials. Admin accounts are not publicly self-registered. Put subscriptions, group ordering, grocery delivery, and advanced recommendations under "Won't (v1)".
3) A full tap-by-tap user journey (including every error state) for: customer signup/login, admin creating a vendor or rider record and provisioning their account, vendor/rider first login and password setup, choosing an address, placing an order, and tracking/cancelling an order.
4) Define permissions for each role and require the backend to verify role permissions on every protected API request. Never trust a role supplied by the client.
Write it clearly enough that I could hand it to another developer with no other context.`,
    agentCommands: `mkdir -p docs\ntouch docs/PROJECT_PLAN.md`,
    envNote: 'No environment variables needed yet — this step is just planning on paper.',
    sections: [
      {
        h: 'Define the idea',
        needs: ['A notes doc', '2-3 competitor apps installed'],
        points: [
          'Write one sentence describing who the app is for and what it does.',
          'Open 2-3 similar apps and note one thing each does well.',
          'Name your "core loop" — the one action a user repeats every single time they open the app.',
        ],
        flash:
          'A food-delivery app\u2019s core loop: set a delivery address \u2192 browse nearby restaurants \u2192 choose dishes \u2192 place an order \u2192 track delivery \u2192 reorder a favourite.',
      },
      {
        h: 'Scope the MVP (MoSCoW method)',
        needs: [],
        points: [
          'MUST — the app is useless without these.',
          'SHOULD — important, but can wait for version 1.1.',
          'COULD — nice extras, build only if time allows.',
          'WON\u2019T (yet) — write these down so you stop re-adding them mid-build.',
        ],
        code:
`MUST   : Customer signup/login, Admin-provisioned vendor/rider accounts, Role-based permissions, Delivery address, Restaurant search, Menu, Cart, Checkout, Order tracking
SHOULD : Ratings, Order history, Customer support, Notifications
COULD  : Dark mode, Saved favourites, Scheduled orders
WON'T  : Subscriptions, Group ordering, Grocery delivery, Advanced recommendations`,
        flash:
          'Keep the first release focused on safe access and reliable ordering: customers self-register, while admins create vendor/rider profiles in the database before provisioning those accounts. Give each role only its own dashboard and permissions.',
      },
      {
        h: 'Write your user journeys',
        needs: [],
        points: [
          'For every MUST feature, write the exact tap-by-tap sequence.',
          'Write what happens on every error too — not just the happy path.',
          'One journey per feature becomes your real screen list later.',
        ],
        code:
`Order journey:
1. Choose a saved delivery address or add a new one
2. Browse available restaurants and open a menu
3. Add dishes to the cart and review item totals, taxes, and delivery fees
4. Choose a payment method and tap "Place order"
5. Success -> show the order confirmation and live status
6. Failure (restaurant closed or item unavailable) -> explain what changed and let the user edit the cart
7. Failure (payment declined or no internet) -> keep the cart and offer a safe retry

Role and account journey:
1. Customer -> self-registers and receives only the customer role
2. Admin -> signs in to the protected admin area, adds vendor business or rider profile data to the database, then provisions that account
3. Vendor/Rider -> receives a one-time invitation or temporary credential from the admin team, sets a new password on first login, and enters the correct role dashboard
4. Any unauthorized role/action -> backend rejects the request; changing the app screen or submitted role cannot grant access`,
        flash:
          'Make both onboarding paths clear: customers can sign up normally, while vendor and rider accounts become usable only after the admin has saved their records and provisioned access. Require first-login password setup and enforce permissions on the server.',
      },
    ],
  },

  {
    id: 'write',
    kind: 'box',
    title: 'Write your code',
    items: ['Node.js installed', 'VS Code (editor)', 'Expo project created'],
    heading: 'Tools, App Architecture & Core Features',
    agentPrompt:
`Set up a new Expo + TypeScript React Native project called flash using Expo Router. Create this folder structure: app/ for screens, src/components, src/services (with an api.js that will centralize every network call), src/hooks, src/state, src/utils. Scaffold screens for customer signup/login, address, restaurant search and menus, cart, checkout, order tracking, and role dashboards for customer, vendor, rider, and admin. Implement customer self-registration; do not expose vendor/rider/admin registration publicly. Admins must add vendor business or rider profile data to the database before provisioning credentials. Give vendor/rider accounts a one-time invite or temporary credential and require password setup at first login. Store roles from trusted backend records, enforce permissions on every protected API request, and add tests proving client-supplied role changes cannot grant access.`,
    agentCommands:
`npx create-expo-app@latest flash --template
cd flash
npm install --global eas-cli
npx expo start`,
    env: [
      {
        key: 'EXPO_PUBLIC_API_URL',
        desc: 'Your backend\u2019s base URL. Every screen calls through this one value — never hard-code a URL inside a screen.',
        example: 'http://192.168.1.5:4000',
      },
    ],
    sections: [
      {
        h: 'Install your tools',
        needs: ['Node.js (LTS)', 'VS Code', 'Git', 'EAS CLI'],
        points: [
          'Install Node.js from nodejs.org, or on Mac run "brew install node".',
          'Install VS Code from code.visualstudio.com.',
          'Confirm Git is present (it usually ships with macOS).',
          'Install the EAS CLI now — you\u2019ll need it later to build and submit.',
        ],
        code:
`node -v                         # confirm Node is installed
npm -v
npx create-expo-app@latest flash
cd flash
npm install --global eas-cli
npx expo start                  # confirms the project runs`,
      },
      {
        h: 'Set up the architecture',
        needs: [],
        points: [
          'Create folders: app/ for screens, src/components, src/services, src/hooks, src/state, src/utils.',
          'Put all network calls in ONE file (services/api.js) — screens should never call fetch() directly.',
          'Use Expo Router (file-based): app/login.js automatically becomes the /login screen.',
        ],
        code:
`flash/
  app/                 <- screens (file-based routing)
  src/
    components/        <- Button, RestaurantCard, MenuItem, OrderStatus etc.
    services/
      api.js           <- the ONLY place that calls fetch()
    hooks/
    state/
    utils/
  app.json
  eas.json
  .env                 <- EXPO_PUBLIC_API_URL lives here`,
        flash:
          'Keep restaurant search, menus, cart, checkout, and delivery tracking behind a shared API layer. Screens should use service functions rather than making network requests directly.',
      },
      {
        h: 'Role-based access and account provisioning',
        needs: ['Backend authentication API', 'Admin-only account provisioning'],
        points: [
          'Customer: allow normal self-registration and assign the customer role on the server.',
          'Customer permissions: manage their own profile, addresses, and orders.',
          'Vendor permissions: manage only their own restaurant, menu, and incoming orders.',
          'Rider permissions: view and update only deliveries assigned to them.',
          'Admin permissions: manage accounts and operations. Admin accounts must also be provisioned securely; never allow public admin signup.',
          'Admin: protect the admin area; only an authorized admin can add vendor business data or rider profile data to the database.',
          'After saving a vendor/rider record, let the admin provision its login. Send a one-time invite or temporary credential and require a password change at first login.',
          'Vendor and rider accounts must sign in before their role-specific dashboard is available. Do not offer public vendor/rider/admin signup.',
          'Enforce role permissions in the backend for every protected API request; hiding a button or route in the app is not authorization.',
          'Store passwords using a proven password-hashing/authentication provider. Never store or send plaintext passwords.',
        ],
        code:
`Roles: customer | vendor | rider | admin
Account state: invitation_pending -> active -> suspended

Customer signup -> server assigns customer role
Admin adds vendor/rider profile -> database record saved
Admin provisions account -> one-time invite/temporary credential
First vendor/rider login -> verify invite -> set password -> role dashboard
Vendor -> own restaurant/menu/orders | Rider -> assigned deliveries only
Customer -> own profile/addresses/orders | Admin -> account and operations management
Every protected API request -> authenticate session -> check server-side role`,
        flash:
          'For Flash, a vendor account should be tied to its approved restaurant and a rider account to its rider profile. Admin-created records and trusted server-side role checks decide what each login can access.',
      },
      {
        h: 'Build features in this exact order',
        needs: [],
        points: [
          '1. Splash screen + Onboarding',
          '2. Customer signup/login and role-aware authentication',
          '3. Admin area: add vendor/rider data, then provision their accounts',
          '4. Vendor/rider first login, password setup, and role-specific dashboards',
          '5. Restaurant discovery — the entry point to the core ordering loop',
          '6. Restaurant menu + item availability',
          '7. Cart, checkout, payment, order confirmation, and delivery tracking',
          '8. Order history, ratings, support, settings, and account deletion',
        ],
        flash:
          'Build the order path in sequence: users must be able to sign in and set an address before browsing, and checkout must work before adding ratings or other post-order features.',
      },
    ],
  },

  {
    id: 'test',
    kind: 'box',
    title: 'Test on your phone',
    items: ['Your phone', 'Expo Go app', 'Same WiFi as laptop'],
    heading: 'Expo Go, Development Builds & Devices',
    agentPrompt:
`Start my Expo dev server and tell me, step by step, how to open the running app on an iPhone and on an Android phone using Expo Go, assuming my phone and laptop are on the same WiFi network. If any current file in this project imports a native module that Expo Go doesn't support, tell me exactly which one, and instead set up and explain an EAS development build for the affected platform.`,
    agentCommands:
`npx expo start
# if a development build is needed instead:
eas build --profile development --platform android
npx expo start --dev-client`,
    env: [
      {
        key: 'EXPO_PUBLIC_API_URL',
        desc: 'While testing on your phone, point this at your computer\u2019s LOCAL network IP, not "localhost" — your phone can\u2019t resolve that.',
        example: 'http://192.168.1.5:4000',
      },
    ],
    sections: [
      {
        h: 'Expo Go — use this for most testing',
        needs: ['Expo Go app (free)', 'Phone + laptop on same WiFi'],
        points: [
          'Install the free "Expo Go" app from the App Store or Play Store.',
          'Run "npx expo start" on your laptop.',
          'Scan the QR code it prints with your phone.',
        ],
        code: `npx expo start\n# scan the printed QR code with your phone camera (iOS) or the Expo Go app (Android)`,
        flash:
          'Open your food-ordering app on a phone while the Expo dev server is running; each saved code change reloads the app so you can test the ordering flow immediately.',
      },
      {
        h: 'Development build — once Expo Go isn\u2019t enough',
        needs: [],
        points: [
          'Needed the moment you add a native module Expo Go doesn\u2019t include (certain camera/payment SDKs).',
          'Build one in the cloud, install it like a real app, then connect to it instead of Expo Go.',
        ],
        code:
`eas build --profile development --platform android
# after it finishes, install the file on your phone, then:
npx expo start --dev-client`,
      },
      {
        h: 'Simulator vs. real phone',
        needs: [],
        points: [
          'Android emulator / iOS Simulator are fast for most UI checks.',
          'Always test camera, upload, and notifications on a real phone at least once.',
          'Test on an older Android phone AND a recent iPhone, not just your own flagship.',
        ],
        flash:
          'Test address entry, menu browsing, checkout, and order-status updates on a slower phone and connection too; the ordering flow must stay usable outside flagship-device conditions.',
      },
    ],
  },

  {
    id: 'decision1',
    kind: 'decision',
    title: 'Does it work fine?',
    heading: 'Release Readiness & Test Checklist',
    agentPrompt:
`Review my current React Native/Expo food-delivery app and check: (1) customer signup/login success and error cases, (2) public signup always creates a customer account and cannot select vendor, rider, or admin, (3) an admin can add vendor business or rider profile data to the database and then provision credentials, (4) vendor/rider first login requires a valid admin-issued one-time invite or temporary credential and password setup, (5) each role reaches only its intended dashboard and backend APIs reject cross-role access, forged client roles, and suspended accounts, (6) the saved delivery address survives force-close and reopen, (7) restaurant search and menus handle loading, empty, and unavailable states, (8) changing cart quantities updates taxes, fees, and totals correctly, (9) tapping "Place order" repeatedly never creates duplicate orders, (10) declined or interrupted payment preserves the cart and reports the real payment status, (11) order tracking shows valid status changes and delivery details, and (12) account deletion logs the user out and removes or anonymizes personal data as documented. For each item, tell me PASS or FAIL, and for every FAIL point to the exact file and line causing it.`,
    agentCommands: `npm test\n# or simply ask the agent to trace through the relevant screens' code`,
    envNote: 'No new variables — this step just checks behaviour using the EXPO_PUBLIC_API_URL already set in "Test on your phone".',
    sections: [
      {
        h: 'Functional checklist',
        needs: [],
        points: [
          'Signup with a new email works and logs you in',
          'Signup with an already-used email shows a clear error, no crash',
          'Login with the wrong password shows an error, no crash',
          'Public signup always assigns the customer role; the client cannot choose a privileged role',
          'An admin can save a vendor business or rider profile record before provisioning that account',
          'Vendor/rider accounts cannot sign in until provisioned and must set a password on first login',
          'Vendor, rider, customer, and admin each get only their permitted dashboard and API access',
          'Changing a client-side role or directly calling another role API is rejected by the backend',
          'Suspended accounts lose access, and admin provisioning actions are auditable',
          'Force-close and reopen the app — still logged in',
          'Searching for restaurants returns relevant results and handles no matches',
          'Unavailable restaurants and menu items cannot be ordered',
          'Changing cart quantities recalculates the complete total correctly',
          'Repeated taps on "Place order" do not create duplicate orders',
          'A declined payment keeps the cart and shows an actionable error',
          'Order status updates correctly from confirmation through delivery',
          'Cancelling an order follows the displayed cancellation rules',
          'Offline shows a clear message, not a frozen screen',
          'Deleting the account actually logs out and removes data',
        ],
        flash:
          'Test the complete ordering loop with real edge cases: switch addresses, remove an item that becomes unavailable, retry a failed payment, and reopen tracking after a network interruption.',
      },
      {
        h: 'Non-functional checklist',
        needs: [],
        points: [
          'No crash in the first 5 minutes of normal use — time it with a timer',
          'Images load within ~2 seconds on normal WiFi',
          'No layout breakage on a small screen AND a large one',
        ],
      },
      {
        h: 'The decision rule',
        needs: [],
        points: [
          'Any unchecked MUST-have \u2192 go to "Fix the bugs" first.',
          'Everything checked \u2192 move on to "Build the app".',
        ],
      },
    ],
  },

  {
    id: 'fixbugs',
    kind: 'box',
    parent: 'decision1',
    branchLabel: 'No',
    title: 'Fix the bugs',
    items: ['Read the error message', 'Edit the code, try again'],
    heading: 'Reproduce, Diagnose & Retest',
    agentPrompt:
`Here is an error I'm seeing: [PASTE YOUR EXACT ERROR MESSAGE HERE]. It happens when I: [DESCRIBE THE EXACT STEPS, e.g. "add a dish to the cart, apply an offer, then continue to checkout"]. Find the root cause in my codebase, explain it to me in one plain sentence, then make the smallest possible code change that fixes exactly this. After fixing it, list 2-3 nearby features I should manually re-test to make sure nothing else broke.`,
    agentCommands: `# no fixed commands — paste the real error text from your terminal or phone screen into the prompt above`,
    envNote: 'No new variables — if the bug is a "Network request failed" error, double-check EXPO_PUBLIC_API_URL is still correct first.',
    sections: [
      {
        h: 'Reproduce it reliably',
        needs: [],
        points: [
          'Write the exact steps that cause it ("open menu \u2192 add dish \u2192 apply offer \u2192 checkout error").',
          'Note the device and OS version, and whether it happens every time.',
          'If you can\u2019t trigger it on demand, you can\u2019t confirm it\u2019s fixed later.',
        ],
      },
      {
        h: 'Diagnose the cause',
        needs: [],
        points: [
          'Read the red error overlay first — the top line names the exact file and line.',
          'Check the Metro terminal for the fuller stack trace.',
          'Add temporary console.log() lines, reload, read the output.',
        ],
        code:
`"Unable to resolve module X"                  -> run: npm install
"Text strings must be rendered within
 a <Text> component"                           -> bare text like {name} sitting
                                                   outside a <Text> tag
"Network request failed"                       -> check EXPO_PUBLIC_API_URL and
                                                   that the backend is running
"undefined is not an object
 (evaluating 'user.name')"                     -> reading data before it loaded;
                                                   add a loading check first`,
      },
      {
        h: 'Fix, then retest properly',
        needs: [],
        points: [
          'Make the smallest change that fixes exactly the reproduced steps.',
          'Re-run the exact same steps to confirm it\u2019s fixed.',
          'Re-check 2-3 nearby features you didn\u2019t touch (a fix can break something else).',
          'Go back to "Does it work fine?" and re-check the full list.',
        ],
        flash:
          'When an ordering bug occurs, record the address, restaurant, cart contents, payment state, and exact order status before changing code; these details help reproduce the failure without causing a duplicate order.',
      },
    ],
  },

  {
    id: 'build',
    kind: 'box',
    title: 'Build the app',
    items: ['EAS CLI installed', 'Expo account', 'Command: eas build'],
    heading: 'Android/iOS Builds & Signing',
    agentPrompt:
`Configure eas.json in this project with a "production" build profile (autoIncrement enabled for Android) and a "submit" profile for both platforms. Check app.json has a unique, permanent applicationId/bundleIdentifier set (not the default). Then explain, step by step, what will happen when I run the Android and iOS production build commands, and what output file I should expect at the end of each.`,
    agentCommands:
`eas build:configure
eas build --platform android --profile production
eas build --platform ios --profile production`,
    env: [
      {
        key: 'EAS_PROJECT_ID',
        desc: 'Generated automatically in app.json by "eas build:configure" — links this project to your Expo account. You won\u2019t type this by hand.',
        example: 'a1b2c3d4-5678-90ab-cdef-expoprojectid',
      },
      {
        key: 'ANDROID_PACKAGE_NAME',
        desc: 'Your permanent Android applicationId, set in app.json. Cannot change after your first Play Store release — pick it carefully.',
        example: 'com.yourname.flash',
      },
      {
        key: 'IOS_BUNDLE_IDENTIFIER',
        desc: 'Your permanent iOS bundle identifier, set in app.json. Must match what you later register in App Store Connect.',
        example: 'com.yourname.flash',
      },
      {
        key: 'EXPO_TOKEN',
        desc: 'Only needed if you trigger builds from a CI pipeline (e.g. GitHub Actions) instead of your own laptop.',
        example: 'expo_xxxxxxxxxxxxxxxxxxxxxxxxxxxx',
      },
    ],
    sections: [
      {
        h: 'Before you build',
        needs: ['eas.json with a production profile'],
        points: [
          'Bump the version in app.json. Android\u2019s versionCode must increase on every release, no exceptions.',
          'Confirm eas.json has a "production" profile defined.',
        ],
        code:
`{
  "build": {
    "production": { "autoIncrement": true }
  },
  "submit": { "production": {} }
}`,
        flash:
          'Choose a unique Android application ID and iOS bundle identifier for your release, such as com.yourname.flash. These identifiers are permanent once published, so verify availability and ownership before submitting.',
      },
      {
        h: 'Android build & signing',
        needs: [],
        points: [
          'EAS generates and stores your Android signing key for you (Google Play App Signing) — no keystore file to manage yourself.',
          'Output is an .aab file — the required format for new Google Play apps.',
        ],
        code: `eas build --platform android --profile production`,
      },
      {
        h: 'iOS build & signing',
        needs: [],
        points: [
          'EAS can generate your iOS certificate and provisioning profile automatically — answer "yes" when asked.',
          'Requires an active, paid Apple Developer Program membership first.',
        ],
        code: `eas build --platform ios --profile production`,
      },
      {
        h: 'What to expect',
        needs: [],
        points: [
          'Each command takes roughly 10-20 minutes on EAS\u2019s servers.',
          'You get a download link when done, or EAS can send it straight to the store next.',
        ],
      },
    ],
  },

  {
    id: 'accounts',
    kind: 'box',
    title: 'Create store accounts',
    items: ['Google Play: $25 once', 'Apple: $99 per year', 'ID for verification'],
    heading: 'Personal Google Play Account & Apple Developer Enrollment',
    agentPrompt:
`I'm about to register a Google Play Console Personal developer account (based in India) and enroll in the Apple Developer Program. Give me a complete checklist of every exact piece of information and document I should have ready before I start on each platform (legal name format, ID type, payment method, phone verification, D-U-N-S number if relevant), and flag anything that commonly causes extra verification delays, based on each platform's current published requirements.`,
    agentCommands: `# this step is done on each platform's website — there is no terminal command`,
    env: [
      {
        key: 'APPLE_TEAM_ID',
        desc: 'Your 10-character Apple Developer Team ID, visible in your account once enrolled. You\u2019ll need this for iOS signing config.',
        example: 'A1B2C3D4E5',
      },
    ],
    sections: [
      {
        h: 'Google Play Console — Personal account (India)',
        needs: ['Government photo ID', 'Payment card', '$25 one-time fee', 'A verified phone number'],
        points: [
          'Register with a Google Account, choose Personal. Account holder must be 18+; select India as the country.',
          'Enter legal name and address matching your ID and Google Payments profile. Choose a separate developer display name — check what stays public.',
          'Provide a verified email, verified phone number, legal address, and payment method.',
          'Pay the one-time registration fee — confirm the current amount in Play Console before paying.',
          'A D-U-N-S number is NOT required for a Personal account (only for Organization accounts).',
        ],
        link: 'https://play.google.com/console/signup',
        linkLabel: 'Start Google Play Console registration',
      },
      {
        h: 'Verification after registration',
        needs: [],
        points: [
          'Complete identity check with a government photo ID and any requested Google Payments verification.',
          'Verify email and phone with the codes Google sends.',
          'If asked for Android device verification, use the Play Console app on a physical, non-rooted Android 10+ phone.',
          'Finish every task shown in the account dashboard before requesting production access.',
        ],
      },
      {
        h: 'Planning time (estimates, not guarantees)',
        needs: [],
        points: [
          'Registration + payment: often same day. Email/phone checks: minutes. Device verification: under a minute.',
          'Identity/Payments checks can take longer — setup isn\u2019t complete until they clear.',
          'Google states production-access review usually \u2264 7 days, sometimes longer. First app review can also take several days.',
        ],
      },
      {
        h: 'Closed testing before production access',
        needs: ['12 testers minimum', '14 consecutive days'],
        points: [
          'For personal accounts created after Nov 13, 2023: run a closed test with at least 12 testers, opted in continuously for 14 days.',
          'Upload your .aab to a Closed testing track and invite testers; they must stay opted in the full 14 days.',
          'After the test, apply for Production access and wait for the decision. Re-check current Play Console Help requirements before relying on this.',
        ],
      },
      {
        h: 'Apple Developer Program',
        needs: ['Two-factor auth enabled', '$99/year fee'],
        points: [
          'Turn on two-factor authentication on your Apple Account first — required.',
          'Enroll at developer.apple.com/programs.',
          'Pay $99/year — same price for Individual or Organisation.',
          'Individual approval: ~1 day. Organisation: needs a D-U-N-S number, commonly 1-2 weeks.',
        ],
      },
      {
        h: 'What you\u2019ll be asked for',
        needs: [],
        points: [
          'Legal name, address, phone number, a valid payment card.',
          'D-U-N-S number only for Organization enrollment on either platform — not for a Google Play Personal account.',
        ],
      },
    ],
  },

  {
    id: 'submit',
    kind: 'box',
    title: 'Submit to the store',
    items: ['App icon', 'Screenshots', 'Privacy policy link'],
    heading: 'Listings, Privacy Forms & Review Submission',
    agentPrompt:
`Generate a single self-contained privacy-policy.html page for my food-delivery app, based on the data it actually uses: customer name, email, phone, delivery addresses, order history, location only when needed for delivery, payment status and processor tokens (never raw card details), account role and status, vendor restaurant/business profile details, rider identity/contact/vehicle details, and basic device information for crash reports. Do not expose or log passwords or temporary credentials; authentication should use a trusted provider or securely hashed passwords. Explain which service providers receive data to process payments, fulfill deliveries, send account invitations, and provide crash reporting, as applicable. Then write a markdown checklist of draft answers for Google Play's Data Safety form and Apple's App Privacy questionnaire that matches the real implementation. Finally, prepare and explain the EAS submit commands for both platforms.`,
    agentCommands:
`eas submit --platform android --profile production
eas submit --platform ios --profile production`,
    env: [
      {
        key: 'GOOGLE_SERVICE_ACCOUNT_KEY_PATH',
        desc: 'Path to the Google Play service account JSON key — lets "eas submit" upload to Play Console automatically.',
        example: './secrets/google-service-account.json',
      },
      {
        key: 'ASC_API_KEY_ID',
        desc: 'App Store Connect API Key ID, from Users and Access \u2192 Keys. Used by "eas submit" for iOS.',
        example: 'ABCD123XYZ',
      },
      {
        key: 'ASC_API_ISSUER_ID',
        desc: 'App Store Connect API Issuer ID — a UUID shown on the same Keys page as above.',
        example: '69a6de7f-1234-5678-9abc-issuerid0000',
      },
      {
        key: 'EXPO_PUBLIC_PRIVACY_POLICY_URL',
        desc: 'The exact public URL of your privacy policy page — this exact link goes into both store listings.',
        example: 'https://flash.example/privacy',
      },
    ],
    sections: [
      {
        h: 'Prepare your listing assets',
        needs: ['Icon: 1024\u00d71024px PNG', 'Feature graphic: 1024\u00d7500px', '2+ screenshots per device size'],
        points: [
          'Design a clean, simple icon — no transparency allowed.',
          'Write a short description (Google: max 80 characters) and a full description (~4000 characters max, both stores).',
          'Take real screenshots of your actual app, not mockups.',
        ],
        flash:
          'Create original restaurant listings, food photography, app icon, screenshots, and store copy. Use only assets you own or have permission to publish, and clearly identify any third-party restaurant brands.',
      },
      {
        h: 'Fill the privacy forms precisely',
        needs: ['A published privacy policy URL'],
        points: [
          'Google\u2019s Data Safety form and Apple\u2019s App Privacy questionnaire both ask what data you collect and why — answer based on what your code actually does.',
          'Publish a real, reachable privacy policy page and link that exact URL in both listings.',
        ],
        code:
`1. What we collect: name, email, phone, delivery addresses, order history, delivery location when enabled, payment status/token, role and account status, vendor business details, rider profile details, basic device info for crash reports
2. Why: to manage customer, vendor, rider, and admin accounts; fulfill and track orders; process payments; and fix bugs
3. Sharing: list payment, delivery, invitation/messaging, maps, and crash-reporting providers that actually receive data; explain whether data is sold or used for advertising
4. Your rights: how to access or correct account details and request account deletion
5. Contact: your support email`,
      },
      {
        h: 'Submit the build',
        needs: [],
        points: [
          'Attach your uploaded build to a release in each console.',
          'Google: start with Internal testing, or Production once past the closed-testing requirement.',
          'Apple: attach the build in App Store Connect, add reviewer notes PLUS a working demo login, then submit.',
        ],
        code:
`eas submit --platform android --profile production
eas submit --platform ios --profile production`,
      },
    ],
  },

  {
    id: 'decision2',
    kind: 'decision',
    title: 'Did it get approved?',
    heading: 'Review Status & Release Readiness',
    agentPrompt:
`Run eas build:list and submission status checks for my project, then explain in plain English what each current status means (Google Play and/or App Store Connect) and tell me exactly what, if anything, I need to do next.`,
    agentCommands: `eas build:list`,
    envNote: 'No new variables — this step reuses ASC_API_KEY_ID, ASC_API_ISSUER_ID, and GOOGLE_SERVICE_ACCOUNT_KEY_PATH from "Submit to the store" to check status.',
    sections: [
      {
        h: 'Where to check status',
        needs: [],
        points: [
          'Google Play Console: dashboard shows "In review", "Rejected", or "Published".',
          'App Store Connect: "Waiting for Review" \u2192 "In Review" \u2192 "Rejected" or "Ready for Sale".',
        ],
      },
      {
        h: 'Typical timing',
        needs: [],
        points: [
          'Google: often within a day, longer for new accounts or sensitive permissions.',
          'Apple: commonly 24-48 hours, longer around holidays.',
        ],
      },
      {
        h: 'Release readiness before going live',
        needs: [],
        points: [
          'Use a staged rollout (Google: start at 20%) or phased release (Apple: 7-day ramp-up) instead of 100% at once.',
          'Confirm your production backend is actually live and monitored.',
        ],
        flash:
          'Use a staged rollout for changes to ordering, payment, and delivery tracking. Monitor failed checkouts and order-status errors closely, and pause the rollout if core order completion is affected.',
      },
    ],
  },

  {
    id: 'fixissues',
    kind: 'box',
    parent: 'decision2',
    branchLabel: 'Fail',
    title: 'Fix the issues',
    items: ['Read the rejection reason', 'Fix it, then resubmit'],
    heading: 'Resolve Rejection & Resubmit',
    agentPrompt:
`Here is the exact rejection message from [Google Play Policy status / Apple Resolution Center]: [PASTE THE REJECTION TEXT HERE]. Identify the precise guideline or policy violated, tell me the exact code or metadata change needed to fix it, make that change in my codebase if it's a code issue, bump my version/build number in app.json, and give me the exact resubmission command to run.`,
    agentCommands:
`eas build --platform android --profile production   # if a new build is needed
eas submit --platform android --profile production`,
    envNote: 'No new variables — reuses whatever keys the original submission used (see "Submit to the store").',
    sections: [
      {
        h: 'Find the exact reason',
        needs: [],
        points: [
          'Google: Play Console \u2192 Policy status / App content tab shows which policy was violated.',
          'Apple: App Store Connect \u2192 Resolution Center shows the message and guideline number.',
        ],
      },
      {
        h: 'Common reasons & the precise fix',
        needs: [],
        points: [],
        code:
`Missing/invalid privacy policy link     -> publish the page, re-enter the exact URL
No working demo account for login       -> create a real test user; put exact
                                            username + password in reviewer notes
No account deletion option              -> add a real "Delete Account" button that
                                            calls your delete endpoint
Permission used but not explained       -> add a clear usage string, e.g.
                                            NSCameraUsageDescription in Info.plist
Crash during review                     -> reproduce on a clean install, fix it,
                                            bump the build number, rebuild`,
      },
      {
        h: 'Resubmit correctly',
        needs: [],
        points: [
          'Text/metadata-only issue \u2014 reply in the Resolution Center, no new build needed (Apple allows this).',
          'Code/behaviour issue \u2014 fix, bump version/build number, rebuild, resubmit.',
        ],
      },
    ],
  },

  {
    id: 'live',
    kind: 'box',
    title: 'App is live!',
    items: ['Anyone can get it'],
    heading: 'Rollout, Monitoring & Ongoing Support',
    agentPrompt:
`Set up Sentry crash reporting in this Expo project, including the install and init code in the app's entry file. Create a CHANGELOG.md file. Then write a day-1, day-14, and day-30 post-launch monitoring checklist as a markdown file at docs/LAUNCH_PLAN.md, tracking crash-free session rate, API error rate, checkout success and payment failure rates, delivery completion time, and order cancellations.`,
    agentCommands: `npx expo install sentry-expo`,
    env: [
      {
        key: 'SENTRY_DSN',
        desc: 'Your Sentry project\u2019s unique ingestion URL — crash reports get sent here. Find it in Sentry \u2192 Settings \u2192 Client Keys.',
        example: 'https://examplePublicKey@o0.ingest.sentry.io/0',
      },
      {
        key: 'EXPO_PUBLIC_API_URL',
        desc: 'Make sure this now points at your PRODUCTION backend, not your laptop\u2019s local IP from testing.',
        example: 'https://api.flash.example',
      },
    ],
    sections: [
      {
        h: 'Control your rollout',
        needs: [],
        points: [
          'Google: raise staged rollout gradually (20% \u2192 50% \u2192 100%) if stable.',
          'Apple: phased release spreads over 7 days automatically; pause it if a problem appears.',
        ],
      },
      {
        h: 'Monitor from day one',
        needs: ['A crash reporting tool (e.g. Sentry)'],
        points: [
          'Install a crash reporter BEFORE you have real users.',
          'Watch core signals daily: crash-free sessions, checkout success and payment failures, delayed or cancelled orders, and delivery completion time.',
        ],
        code:
`npx expo install sentry-expo
// in app entry file:
import * as Sentry from 'sentry-expo';
Sentry.init({ dsn: process.env.SENTRY_DSN, enableInExpoDevelopment: false });`,
      },
      {
        h: 'Your first 30 days',
        needs: [],
        points: [
          'Days 1-3: watch crashes closely; reply to every review and support message.',
          'Days 4-14: fix the most common bugs; confirm backups actually run.',
          'Days 15-30: ship your first small update based on real usage, not guesses.',
        ],
        flash:
          'Prioritize small releases informed by real customer feedback and operational metrics such as successful checkouts, payment failures, cancellations, and delivery-status accuracy.',
      },
    ],
  },
];

function Box({ title, items, kind = 'box', selected, onClick }) {
  const base =
    'cursor-pointer select-none rounded-xl border px-4 py-3 text-center shadow-sm transition ' +
    'hover:shadow-md hover:-translate-y-0.5';
  const boxColors = selected ? 'bg-orange-200 border-orange-500' : 'bg-orange-50 border-orange-300';
  const diamondColors = 'bg-slate-800 border-slate-900 text-white';

  if (kind === 'decision') {
    return (
      <div
        onClick={onClick}
        className={`${base} ${diamondColors} w-40 h-40 flex items-center justify-center ${selected ? 'ring-2 ring-orange-400' : ''}`}
        style={{ clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' }}
      >
        <span className="text-sm font-semibold px-6">{title}</span>
      </div>
    );
  }

  return (
    <div onClick={onClick} className={`${base} ${boxColors} w-48`}>
      <div className="font-semibold text-sm text-orange-900 mb-1">{title}</div>
      {items.map((it) => (
        <div key={it} className="text-xs text-orange-800/80">{it}</div>
      ))}
    </div>
  );
}

function Arrow() {
  return <div className="text-slate-400 text-2xl px-1 select-none">&#8594;</div>;
}

function CopyButton({ text, label }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      // Clipboard can fail in some contexts (e.g. insecure/non-HTTPS); fail quietly.
      console.error('Copy failed', e);
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 transition"
    >
      {copied ? 'Copied!' : label || 'Copy'}
    </button>
  );
}

function CopyButtonTeal({ text, label }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      console.error('Copy failed', e);
    }
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs font-semibold px-2.5 py-1 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition"
    >
      {copied ? 'Copied!' : label || 'Copy'}
    </button>
  );
}

function AgentPromptBox({ prompt, commands }) {
  const combined = commands ? `${prompt}\n\nCommands to run:\n${commands}` : prompt;
  return (
    <div className="mb-6 bg-indigo-50 border border-indigo-300 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-bold text-indigo-700 uppercase tracking-wide">
          AI Agent Prompt &mdash; paste into Claude Code, Antigravity, Cursor, or Copilot
        </div>
        <CopyButton text={combined} label="Copy prompt + commands" />
      </div>
      <pre className="whitespace-pre-wrap text-sm text-indigo-900 bg-white border border-indigo-200 rounded-lg p-3 mb-2">
        {prompt}
      </pre>
      {commands && (
        <>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-indigo-500 mb-1">
            Commands
          </div>
          <pre className="bg-slate-800 text-slate-100 text-xs rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
            {commands}
          </pre>
        </>
      )}
    </div>
  );
}

function EnvVarsBox({ env, note }) {
  if ((!env || env.length === 0) && note) {
    return (
      <div className="mt-6 bg-teal-50 border border-teal-200 rounded-xl p-4">
        <div className="text-xs font-bold text-teal-700 uppercase tracking-wide mb-1">
          Keys, Vars &amp; URLs for this step
        </div>
        <p className="text-sm text-teal-800 italic">{note}</p>
      </div>
    );
  }
  if (!env || env.length === 0) return null;

  const asEnvFile = env.map((e) => `${e.key}=${e.example}`).join('\n');

  return (
    <div className="mt-6 bg-teal-50 border border-teal-300 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-bold text-teal-700 uppercase tracking-wide">
          Keys, Vars &amp; URLs for this step
        </div>
        <CopyButtonTeal text={asEnvFile} label="Copy as .env" />
      </div>
      <div className="space-y-3">
        {env.map((e, i) => (
          <div key={i} className="bg-white border border-teal-200 rounded-lg p-3">
            <div className="font-mono text-sm font-bold text-teal-900">{e.key}</div>
            <div className="text-xs text-slate-600 mt-0.5 mb-1.5">{e.desc}</div>
            <div className="font-mono text-xs text-teal-700 bg-teal-50 rounded px-2 py-1 inline-block">
              {e.key}={e.example}
            </div>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-teal-600 mt-3">
        Store real values in a <span className="font-mono">.env</span> file (never commit it) or in EAS Secrets for
        anything used in a build/submit command.
      </p>
    </div>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState(null);
  const [isNavOpen, setIsNavOpen] = useState(false);

  const mainFlow = STEPS.filter((s) => !s.parent);
  const selected = STEPS.find((s) => s.id === selectedId);

  return (
    <main id="app-development" className="min-h-screen bg-white p-6 md:p-10">
      <button
        type="button"
        aria-label={isNavOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isNavOpen}
        aria-controls="side-navigation"
        onClick={() => setIsNavOpen((open) => !open)}
        className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-xl text-white shadow-lg hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
      >
        <span aria-hidden="true">{isNavOpen ? '×' : '☰'}</span>
      </button>

      {isNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsNavOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40"
        />
      )}
      <aside
        id="side-navigation"
        aria-label="Side navigation"
        hidden={!isNavOpen}
        className="fixed inset-y-0 left-0 z-40 w-72 bg-slate-900 px-6 pt-20 text-white shadow-xl"
      >
        <nav>
          <button
            type="button"
            onClick={() => {
              setIsNavOpen(false);
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="block w-full rounded-lg px-4 py-3 text-left font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400"
          >
            App Development
          </button>
        </nav>
      </aside>

      <h1 className="pt-12 text-2xl font-bold text-slate-800 mb-1">App Development and Deployment Guide - Balaji Marpally</h1>
      <p className="text-slate-500 mb-8">
        Click any box to see the full steps, a Flash food-delivery example, a ready-to-paste AI agent prompt, and the keys/URLs you&rsquo;ll need.
      </p>

      <div className="flex flex-col gap-8">
        {/* ---------- The flowchart ---------- */}
        <div className="overflow-x-auto pb-4">
          <div className="flex items-center gap-1 min-w-max">
            {mainFlow.map((step, idx) => {
              const branch = step.kind === 'decision' ? STEPS.find((s) => s.parent === step.id) : null;
              return (
                <div key={step.id} className="flex items-center">
                  {idx > 0 && <Arrow />}
                  <div className="flex flex-col items-center gap-3">
                    <Box
                      title={step.title}
                      items={step.items}
                      kind={step.kind}
                      selected={selectedId === step.id}
                      onClick={() => setSelectedId(step.id)}
                    />
                    {branch && (
                      <>
                        <div className="text-slate-400 text-xl">&#8595;</div>
                        <div className="text-xs text-slate-500 -mt-2 mb-1">{branch.branchLabel}</div>
                        <Box
                          title={branch.title}
                          items={branch.items}
                          selected={selectedId === branch.id}
                          onClick={() => setSelectedId(branch.id)}
                        />
                        <div className="text-xs text-slate-400">&#8592; loops back to retry</div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ---------- The detail panel ---------- */}
        <div className="border border-slate-200 rounded-xl p-5 h-fit w-full bg-slate-50">
          {!selected ? (
            <p className="text-slate-400 text-sm">Click a box above to see the full steps here.</p>
          ) : (
            <>
              <h2 className="font-bold text-lg text-slate-800">{selected.title}</h2>
              <h3 className="text-sm font-semibold text-orange-700 mb-4">{selected.heading}</h3>

              {selected.agentPrompt && (
                <AgentPromptBox prompt={selected.agentPrompt} commands={selected.agentCommands} />
              )}

              {selected.sections.map((sec, i) => (
                <div key={i} className="mb-6 pb-6 border-b border-slate-200 last:border-b-0 last:pb-0">
                  <div className="text-sm font-bold text-slate-800 mb-2">{sec.h}</div>

                  {sec.needs && sec.needs.length > 0 && (
                    <div className="mb-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
                        You&rsquo;ll need
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {sec.needs.map((n, k) => (
                          <span
                            key={k}
                            className="inline-block bg-orange-100 border border-orange-300 text-orange-900 text-xs font-medium rounded-full px-2.5 py-1"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {sec.points && sec.points.length > 0 && (
                    <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700 mb-2">
                      {sec.points.map((p, j) => (
                        <li key={j}>{p}</li>
                      ))}
                    </ol>
                  )}

                  {sec.link && (
                    <a
                      href={sec.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-sm font-medium text-orange-700 underline underline-offset-2 mb-2"
                    >
                      {sec.linkLabel || sec.link}
                    </a>
                  )}

                  {sec.code && (
                    <pre className="bg-slate-800 text-slate-100 text-xs rounded-lg p-3 overflow-x-auto whitespace-pre-wrap leading-relaxed mb-2">
                      {sec.code}
                    </pre>
                  )}

                  {sec.flash && (
                    <div className="mt-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                      <div className="text-[11px] font-semibold text-orange-600 mb-0.5">
                        Flash example
                      </div>
                      <div className="text-sm text-orange-900">{sec.flash}</div>
                    </div>
                  )}
                </div>
              ))}

              <EnvVarsBox env={selected.env} note={selected.envNote} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}