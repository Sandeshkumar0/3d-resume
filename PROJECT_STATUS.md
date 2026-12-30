# House V3 · feature/house-v3

Stage | State | Evidence or next action
---|---|---
Scope and stack | Passed | Audited e8658157, Next 16, R3F 9 and the 71s reference. Keep /resume, independent tour, Ginger, moderation and Neon unchanged.
Baseline | Passed | Production Chromium SwiftShader 1280×720, project view 189 draws, 26,781 triangles, 3.0 FPS. Seven room maps requested, seven point lights across the house, no shadow passes. Discrete camera waits for Ginger.
Architecture | Passed | Built a continuous aisle with side bays and shared instances. Original milestone cards in place of unavailable certificate scans.
Integration | Passed | Native scroll drives camera, original Ginger rig and active exhibit. Long jumps blend toward the aisle. Native dialogs preserve scroll and support Escape and Back.
Verification | Local checks passed | 12 unit tests, initial 17 Playwright flows, Prettier, ESLint, typecheck and rebuilt production bundle. All 17 browser checks also passed in Actions on ebc65a7. Guestbook writes isolated to test storage and a mocked browser POST.
GitHub / CI / preview | Preview ready | ebc65a7 passed Actions 52386805215. Protected Vercel preview returned HTTP 200 for /house and both guestbook reads. Production remains on main. Verify the follow-up label and visitor wall corrections on the new preview.

## Production profiling
Windows Chromium, Iris Xe via ANGLE D3D11, 1280×720, 3.2-second stationary samples. Porch 227 → 95 draws, project 122 → 46. Both maintained 60 FPS. Median GPU queries 7.65 / 6.75 ms. Geometry increased from 31,447 / 22,115 to 48,881 / 28,109 triangles. Adaptive resolution was 1024 pixels wide on the porch and 1280 at project one. Resource transfer through project one fell from 1,691,547 to 1,036,403 bytes. These figures do not measure sustained phone performance or continuous travel.


## Visual follow-up
The 390×844 end frame exposed a conflict between the visitor wall header and farewell. Removed the duplicate header, moved note cards lower, wrapped long project names away from Ginger and stabilized the exhibit callback to avoid rebuilding neighboring displays. Repeat the motion and narrow viewport checks on the final build.

## Final checks and guestbook readiness
The corrected mobile farewell and labels passed visual inspection. On 3f0592d, continuous travel averaged 48.4 FPS at 1280x720 and 57.2 FPS at an emulated 390x844 on Iris Xe. Both stationary stops reached 60 FPS. SwiftShader ranged from 3.3 to 11.2 FPS. The 49-second recording and before/after captures use this tour build.
Actions 52387736965 passed 16 browser scenarios and timed out on keyboard signing. The submit handler could ignore input during initial loading. Disabled the button with visible loading feedback and held the stats response in the test to exercise this case. Recheck the suite and preview before review. Production unchanged.

## Interior study and separate tour navigation
The original tour at / was active. Added distinct links from the résumé and guided tour. Preserved the original room images. Updated guided wall textures, trim, gallery mats, lighting and experience camera framing using original geometry and generated materials. Reference links and eight views are in the local Interior-review.html.
Production build, lint and 12 unit tests passed. Chromium visited seven rooms at 960x600, resized to 390x844 and returned via Original house tour. No new physical-device or performance benchmark. Local review only. Next step is visual review before deployment.

## Ginger tour interaction pass
Reused ginger.glb, project images and the existing terminal. Click cards or use left/right arrows. Project posters accept /display and /reset locally. Idle walking resumes on the porch and project floor. Production build, lint, type check, 12 unit tests and mobile card/terminal and reduced-motion browser checks passed before final label adjustment. Software WebGL averaged 181 ms/frame over 32 frames at 880x610. Hardware performance remains unverified. Next check poster text clearance.
Final rebuild passed. Verified Hello Ginger clears the plant in the eUdyaan poster at 880x610. Local preview on port 3313.

## Studio redesign · local /house
|Stage|State|Evidence or next action|
|---|---|---|
|Audit|Passed|Next 16.5.3 / R3F, eight resume entries, three screenshots, existing procedural Ginger and instanced joinery. Baselines in outputs/cards.png, terminal.png, display.png, awards.png. Previous 880×610 software baseline 181 ms/frame.|
|Implementation|In progress|Replace overlapping dialogs, isolate terminal sessions and reuse only documented project facts.|
|Verification|Pending|Run responsive and full regression checks against production build.|
|Publication|Skipped|Local implementation and previews requested.|
House studio checkpoint — complete. Production build, lint, 12 unit tests and 18 Chromium checks passed including terminal switching, focus and responsive cards. Next requested change replaces the original room routes with the portrait-to-cat entrance and narrated newspaper, then publishes to Vercel.

## Riverside and newspaper release
- Shipped f572200 from feature/house-v3 via a clean Git archive to 3d-resume on Vercel. Promoted dpl_HBJMswThtc5NLdnJYwcUwe7P7j7t. Public https://3d-resume-zeta.vercel.app/ returned 200. Chromium opened Newspaper, returned to the entrance, scrolled to /house and received AeroDrive from /projects.
- Replaced the old room itinerary with a direct wheel, touch and keyboard entry. Added the riverside portrait throughout the bays and desk and a narrated newspaper. Removed tests specific to the retired route and covered the new flow. Build, lint, 12 unit tests and 10 current browser tests passed. Verified 360px screen width. Mobile and speech controls used browser simulation. Device voices and physical phones remain unverified.
- Artifacts in outputs/review.html. No further deployment pending. Existing unrelated Terminal.tsx work excluded. Main unchanged.
