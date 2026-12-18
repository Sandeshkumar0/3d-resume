# The Architecture of Me · local delivery

All phases below share one remote blocker. The empty workspace had no checkout. The sandbox rejected GitHub networking. Outside it, gh authenticated as Sandeshkumar0, the repository lookup returned 404, and private creation returned "Resource not accessible by integration". No pushes or deployments. Local commits use the existing workspace Git author configuration.

| Phase | Work and files                                                        | Evidence and remaining work                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | 99e3cc8 plan and asset register, fbd031c public/documents             | One-page PDF parsed and publication approved. Remote access pending.                                                                                                                                                                                                                                                                                                                          |
| 1     | 61f137e and 02a58fb src/data, 0f79f1e fonts and app                   | Owner additions and five public repository links checked. Dates and evidence gaps in ASSETS_REQUIRED.md.                                                                                                                                                                                                                                                                                      |
| 2     | 703767c src/three/Water, 716e069 identity                             | Pixel comparison, damping and touch passed on architecture placeholders. Portraits pending.                                                                                                                                                                                                                                                                                                   |
| 3–4   | cb70ee4 images, d213e71 Door, 801f908 Blender plaque, 26bf270 framing | Inspected entrance frames, fixed room shift, tested skip, keyboard and arrival. Full spatial scene outstanding.                                                                                                                                                                                                                                                                               |
| 5–9   | 86b49b1 room records and c3e3a0c tour and Panels                      | Visited all eight rooms and first exhibit in each. Lab flows, journey and cache tested. No exhaustive individual object or external service checks.                                                                                                                                                                                                                                           |
| 10    | ea6d273 Terminal, ef3ef05 Wall and API, 85774ee map and Request       | Tested terminal projects, map and unavailable calendar. Live token path pending. Exposure filter only.                                                                                                                                                                                                                                                                                        |
| 11    | 0f79f1e standalone resume, a3fcda6 navigation, 927bc45 fonts and icon | Recruiter and PDF checks passed. Manual assistive technology review pending.                                                                                                                                                                                                                                                                                                                  |
| 12–13 | 333ea6a mobile panning and fallback, d59a1ae and 882ba80 tests        | Reviewed desktop and mobile screenshots. First sandbox build worker failed parsing TypeScript configuration. Two unrestricted production builds passed. Final lint, formatting, typecheck, 2 Vitest and 5 production Chromium cases passed. No captured console errors. Three Clock deprecation warning observed in development. Physical device profiling and GPU memory inspection pending. |
| 14    | 116353a workflow, README, asset and progress registers                | Local verification only. GitHub Actions and Vercel unverified.                                                                                                                                                                                                                                                                                                                                |

## Spatial camera revision

- Added reference-camera plane intersections for all eight rooms in 5eb7bae. Each exhibit's coordinates round-trip through the projection in the unit suite.
- RoomView uses a subdivided mesh and bounded camera movement. Projection updates the existing keyboard-accessible targets. Reduced motion and missing WebGL retain the static tour. The 1120-pixel render width limit is specific to room views.
- Reviewed living room, lab and gallery screenshots. The first WebGL room traversal passed. The earlier real-time ripple test missed the active wave on a slower run, so the regression now samples a fixed interval after input.
- Remaining assets and private GitHub creation permissions are unchanged.
- Final production checks for 67d673a passed with 3 unit tests, 6 Chromium tests, lint, type checking, formatting and build. No GitHub push.

## Scroll walkthrough

- cd1e65f defines the route. 5fcd9b5 adds the four-door reference. 9c62cbb models the staircase. 70496f4 connects native scroll, exhibits and telescope.
- The first browser run passed five checks. A footer intercepted the telescope control and the earlier reduced-motion test expected a dialog instead of the new lens. Both cases passed on rerun after correcting the footer and assertion.
- Production build, lint, TypeScript and four unit checks passed. Inspected desktop and mobile staircase and telescope screenshots. The refreshed private preview responded on port 3000 for the home page, both new art assets and recruiter route. GitHub publication remains pending.

## Portrait and room picker

- 422fa16 adds the approved AI-assisted portrait edits and furnished overhead illustration. 2686b42 removes the logo and footer controls. 3496822 connects all eight room footprints. b523a53 covers the new interactions. 2fc2f31 aligns the mobile crop.
- Production build, formatting, type checks, lint and four unit tests passed. Chromium verified reduced motion, static mobile fallback, localized reveal and all eight plan links. Repeated the three portrait and map cases after the crop correction. Inspected mobile, desktop and plan captures.
- The private preview serves both portraits and the furnished plan. Followed Quick Resume to the download and compared the PDF byte for byte against the approved file. GitHub push remains pending.

## Room frames and school timeline

Added the owner-confirmed 2020 and 2022 entries, five stair stops and eight motivational inscriptions. Replaced object markers and detail dialogs with inline frames. Verified a production build, five unit tests and eight Chromium tests. Inspected desktop, 915 × 800 and phone screenshots. Private preview refreshed on port 3000. GitHub repository creation remains blocked by access.

## Public repository and CI

Published all 45 original commits to Sandeshkumar0/3d-resume. Generate Next.js types before standalone type checking so clean runners recognize fetch revalidation options.

## Entrance, terminal and room review

Reviewed all eight room views in Chromium at 950 × 818. The first wheel movement shows the full exterior. The header downloads the original LaTeX PDF. Added slash commands and history, mounted quotes and linked plaques. Checked the portrait again after removing the overlap at the face. Local build, lint, type checking, five unit tests, the eight existing browser tests and the new tablet regression passed.

## Fitted room artwork and personal album

Reduced the pointer and face reveals, moved the introduction toward mid-page and added the portfolio tagline. Removed secondary room headings. Attached room inscriptions to their image surfaces and linked the living room album to the introduction and internships. Added page turns for education and personal history. Reviewed eight room screenshots. A telescope CSS class initially interfered with room width and clicks. Isolated the room projection, added a regression check and passed the ten-test Chromium suite.

## Illustrated journal

Added an illustrated opening page to each room, with the approved portrait for the introduction. Created original paper grain and compass artwork and a curved page-turn effect. Checked eight chapters at 913 × 862 and the introduction at 390 × 844 and 1366 × 768. Fixed year wrapping after screenshot review and verified the new responsive regression in Chromium.
