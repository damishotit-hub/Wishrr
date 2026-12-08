# Roadmap

- [ ] Add a persistent light/dark header switch with flash-free loading, token-based dark surfaces, accessible labels and compact mobile placement; verify both modes and saved preference across phone and desktop pages.

- [x] Refine app-wide typography, spacing and hierarchy across navigation, page sections, cards, forms and reading pages; signed-in home, Explore, new wish, inbox, dashboard, privacy and giveaways verified at 320/390/768/1280px with no horizontal overflow or page errors; real wish detail and search open/Escape verified. Branding and business flows unchanged.

- [x] Add an admin-only complete member Excel export including email, location, join date and contextual badges; real workbook downloaded with every email populated, nine tests pass including 1,105-member completeness, desktop/390px spacing checked, and direct moderator/member/guest export calls rejected. Temporary access roles removed.

- [x] Fix the five critical database/storage scan findings; basic rescan found no issues, and five live owner/member/guest regression tests passed with temporary records/files removed. Previously issued signed links retain their original expiry; this change restricts new reads and signing, not existing bearer links.

- [x] Make wish cards more decorative and surface the wisher's thank-you note on granted cards and downloadable story artwork; verified signed-in on desktop/mobile with a temporary granted wish, PNG download checked, and test data removed.

- [x] Make Christmas gifting artwork more visible, especially on phones; larger, stronger token-colored artwork checked at 320/390px and desktop.
- [x] Offer optional platform support only after scrolling and site activity, with a dismissible invitation and the existing approved bank details; signed-in gates, bank copying, Not now and session dismissal verified at 320/390px and desktop, six tests pass.

- [x] Add subtle December-only Christmas gifts, ornaments, and pine background artwork; verified at 320/390px and desktop without blocking controls or changing the logo.

- [ ] Add email alerts for support/fulfillment, direct messages, giveaway selection, and admin signups (blocked: no owned sender domain configured; do not scaffold or promise sending before setup).
- [x] Add admin-controlled featured wishes and urgency-aware Explore priority; admin toggle persisted and non-admin changes rejected.
- [x] Record new registrations and notify admins in the existing notification center; real test signup produced an admin alert, then test alerts removed.
- [x] Add optional Support Wishr prompt after full-wish transfer reports using the approved Opay destination; live dialog/copy verified, pending wish balance remained zero, and test wish/report removed.
- [x] Add admin-vetted member checkmarks on profiles and wish cards, with protected verification changes; admin review and non-owner rendering verified.

- [x] Allow wishers to choose a standard category or enter a custom category; custom labels display on cards/details and group under Other for filtering; verified end-to-end with a temporary wish then removed.
- [x] Add School fees, Medical, Urgent bills, and Work tools categories; save and display Urgent/Soon/Flexible tags; Explore tabs verified with the expanded list.
- [x] Polish splash timing, scaling, blur, and exit transition; verified logo-first sequencing, 390px fit, and reduced-motion skip.

- [x] Add a brief brand-gradient opening animation: official symbol pops in first, then the Wishr name; verified timing, clean exit, 390px fit, reduced-motion skip, and no replay during in-app navigation.

- [x] Add contextual Giver and Receiver badges to wishers, supporters, offers, giveaway hosts/selected recipients, and profiles; both labels supported, four recognition tests pass and public desktop/mobile checks pass.
- [x] Verify badges on signed-in member activity using a temporary active wish and a non-owner giver.

- [x] Replace wish audio with optional camera recording/video uploads capped at 60 seconds, private storage, owner editing, and playback; five tests pass, signed-in recording/upload/saved playback/reload/removal and 390px layout verified with a temporary private wish then removed. Physical iOS/Android camera recording remains unverified.

- [x] Add live header notification center, exact unread badge, mark-all-read, and wish/chat/giveaway links; four destination tests pass.
- [x] Complete missing delivery/funding alerts; owner-only policy, grants and Realtime verified. Signed-in bell, mark-all-read, wish/chat navigation, cross-tab live updates, and 320/390px layouts verified using temporary alerts, then removed.

- [x] Replace story-card URL text with a clean QR label; browser-generated PNG verified with no UUID text, active-origin QR retained, and mobile preview checked.
- [x] Complete manifest-only iOS/Android home-screen support; manifest, mobile head tags, official icons, and absence of service workers verified. Physical-device installation remains unverified.

- [x] Record lightweight browser fingerprints at registration and show shared-device accounts to admins only; four tests passed, signup request and failure fallback checked, authenticated capture persisted, admin mobile review and private access verified.
- [ ] Verify two real registrations appear together in admin review (not exercised: no duplicate test accounts created; signup requests were intercepted).

- [x] Sweep typography to Plus Jakarta Sans throughout, replace interface green/lemon with graphite/white and restrained cool accents, preserve logo, and polish action/nav/scroll motion; verified public navigation, auth page, 320/390px layouts, reduced motion, and clean runtime/build checks.

- [x] Replace mobile navigation with a detached capsule, redesign story cards, and polish shared UI; verified 320/390px navigation, desktop layout, standalone PNG export, and clean runtime/build checks.
- [ ] Verify redesigned sharing on a real signed-in wish (blocked: preview session minting could not match the requester; requires a signed-in preview).

- [x] Add optional 60-second wish recording/upload, private storage, and card/detail playback; verified recording, upload rejection, saved playback, and phone-sized cards with a temporary private draft.

- [x] Apply the approved Wishr color palette without changing neo-brutalist styling.
- [x] Add the official Wishr logo to the main header and footer.
- [x] Derive and install the official favicon and app icon.
- [x] Verify the refreshed brand across mobile and desktop public pages.
- [x] Add private wish bank details, transfer reporting, owner confirmation and notifications.
- [x] Gate wish browsing for signed-out visitors.
- [x] Add profile name and photo editing.
- [x] Auto-save wish text drafts and mark the photo optional. Bank details and image files are not stored in localStorage.
- [x] Add the admin page and role assignment.
- [x] Grant the first admin account; authenticated admin access verified.
- [x] Add wish/giveaway reporting, in-kind offers with private chat, expanded footer and info pages.
- [x] Add giveaway details, entries, recipient flows, and giver dashboard.
- [ ] Add share images and dynamic wish social metadata.
- [x] Batch: live member/online count, Team management with capped moderators, location field, username claim onboarding + bold search, 1-on-1 messaging
