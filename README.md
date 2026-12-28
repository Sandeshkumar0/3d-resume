# The Architecture of Me

An interactive, house-themed personal portfolio by Sandesh Kumar. Instead of a conventional gallery, the guided tour presents education, projects, work experience, achievements, skills and career goals through room exhibits. A separate recruiter view provides the résumé content without the 3D experience.

Open / for the guided tour or /resume for the standalone recruiter view. Use arrow keys, the floor plan or the room controls. Scroll or select the framed inscription to read details and follow links directly. Escape returns to the room, closes a utility dialog or cancels entry. The rooftop email composer opens the visitor’s mail app.

## Experience and implementation

| Feature | Approach |
| --- | --- |
| Guided house tour | Next.js App Router, React, GSAP and scroll-based room progression |
| Portrait interaction | Three.js fragment shader with a bounded pointer-driven ripple |
| Interior exhibits | Projected WebP room plates, perspective mesh and DOM-accessible hotspots |
| Room navigation | Zustand state, hash history, floor plan, keyboard and touch controls |
| Recruiter view | Static résumé route driven by typed data |
| Fallback | Static imagery and reduced-motion interactions for visitors without WebGL |

This is a guided, image-projection experience rather than a fully modeled free-roaming 3D house.

## Local setup

Use Node 24 and npm. From the directory containing package.json run

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For production run npm run build followed by npm start. The webpack build uses Next App Router. Fonts are local.

## Architecture

```mermaid
flowchart LR
  D[Typed resume and owner profile] --> R[Static recruiter page]
  D --> E[Room exhibits]
  E --> UI[React frames and terminal]
  H[Hash history] --> Z[Zustand room state]
  Z --> UI
  Z --> W[Three GLSL hero]
  Z --> G[R3F entrance and GSAP camera]
  Z --> P[On-demand WebP room views]
  UI --> S[Server contribution route]
  S --> API[GitHub GraphQL]
```

Edit src/data/resume.ts for content and src/data/rooms.ts for image-relative object centers and exhibit groups. Percent coordinates are relative to the full plate. Keep the same crop when swapping art. No fabricated contribution events or live transactions. The cache flow is a local teaching example. The terminal only resolves known keys.

### Liquid Identity

src/three/Water.tsx samples an analytical height field directly in the fragment shader. A rolling buffer stores 16 timestamped pointer positions. Each emits a traveling sine wave with Gaussian envelope and exponential decay. Analytic radial derivatives combine into a surface slope for opposing UV offsets, highlights and a local reveal mask. Aspect compensation matches CSS cover cropping. Rendering stops when the waves settle. The static layer returns after pointer exit. This bounded solution avoids persistent simulation buffers. It approximates water without a fluid solver.

The two approved widescreen edits live in public/portraits/professional.webp and public/portraits/alternative.webp. Only those filenames are allowed through the portrait Git ignore rule. The resting portrait is monochrome. An active pointer holds a localized color reveal while the wave field settles. Pointer exit returns to monochrome. For a different image pair, adjust the eye alignment in Water.tsx.

### Entry and performance

The entrance uses a projection of the facade, a cutout, hinged box mesh, an illuminated GLB plaque and a second image at depth. Rebuild the plaque with blender -b -t 2 -P scripts/nameplate.py. Inside each room, src/three/geometry.ts intersects reference camera rays with approximate walls, floor and ceiling. RoomView projects the rendered plate onto this mesh. Small pointer-driven camera shifts and object focus add parallax. Each accessible DOM button is anchored by projecting the same 3D point through the moving camera. The geometry does not resolve individual furniture pieces. Static plates and native buttons remain available if WebGL or motion is disabled. Lighting control adjusts exposure and saturation. Full PBR interiors, HDRI relighting, free orbit, spatial audio and physical book animations remain future work.

The WebP facade is 367,156 bytes. Room views are 93,886–141,310 bytes each. The living room also supplies the temporary reveal. The plaque is 110,744 bytes uncompressed. Draco was unavailable locally. DPR is capped at 1.5, with the ripple buffer capped at 1600 pixels wide. The room renderer stops drawing when its camera settles. It releases the texture, mesh resources, observers and animation callback on unmount. No device FPS or GPU memory claims. Test real phones, keyboard-only and screen-reader use and profile sustained GPU load before release.

## Repository map

- [src/data/](src/data/) — résumé content, room coordinates and walkthrough sequences.
- [src/app/](src/app/) — tour, recruiter route, journal, terminal and UI.
- [src/three/](src/three/) — entrance, portrait shader and room geometry/renderer.
- [public/](public/) — approved images, fonts and other assets.
- [tests/](tests/) — unit and browser coverage.
- [Asset licenses](ASSET_LICENSES.md) · [Progress](PROGRESS.md).

## Checks

```sh
npx playwright install chromium
npx prettier --check src tests
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

Playwright starts production on port 3100. Set CHROMIUM_PATH for an existing Chromium executable. Screenshots go to test-results. The GitHub Actions workflow repeats these checks on pushes and pull requests. See PROGRESS.md for results.

## Deployment

[Open the Vercel deployment](https://3d-resume-sandeshkr07-gmailcoms-projects.vercel.app/) (Vercel sign-in required).

The Vercel project uses Next.js. Set `GITHUB_CONTRIBUTIONS_TOKEN` as a server-side secret if the contribution calendar needs authenticated GitHub access.

## Scroll walkthrough

Click the portrait, scroll down, or swipe up to enter the house. Use the top-right map icon to open the furnished room picker. Scroll down or swipe up to walk in, pause at any position, and reverse to retrace the route. The four door signs are direct shortcuts. The ground floor covers About, Education, Projects and Achievements. After the trophy room, the chronological staircase leads to the upper level. The rooftop telescope opens the career goals view. Direct room links, left/right keys, the floor plan and the direct PDF download remain available. For a shorter route, Skip goes straight to the living room. Reduced motion keeps the content available without the continuous zoom.

The document scroll range is normalized in src/data/walk.ts. Each room has an approach, reading interval and retreat. The longer trophy and staircase intervals show the verified records in order. Walk.tsx combines a perspective hallway render, paired hinged CSS door leaves and the WebGL room renderer. Stairs.tsx projects a stair reference onto a mesh with individual riser boundaries. The telescope uses a magnified skyline from the terrace render. The guided sequence uses separate views with shared controls.

Each room uses a framed inscription from src/data/frames.ts. The inscriptions share the camera transform with the room image. All eight rooms use a shared album layout. Multi-entry chapters use a curved paper turn built from 32 independently shaded strips in CSS perspective, with a single page on small displays and instant navigation when reduced motion is enabled. Select the frame for a readable close-up. The simulated terminal accepts slash commands such as `/experience` and `/help`, with arrow keys for history. In the Memory Gallery, select a year to jump to the corresponding step or keep scrolling to pull back and climb. The stair labels and camera share the projection calculations in src/data/steps.ts. The tour uses projected imagery with guided movement, so visitors cannot walk freely behind the frames.

## Ginger's house and guestbook

Choose **Cat tour** from the portfolio or open `/house`. Knock and choose a stop. Each exhibit can be read in place or opened in the original portfolio. The cat follows an unobstructed central aisle with short jumps onto the sofa and desk. Keep the aisle clear when editing furniture. The guide uses scripted waypoints and does not follow visitors into the separate projected tour. The original room renderer and direct résumé remain available.

Open `/house?book` for the desk or `/guestbook` for the keyboard and text view. Reduced motion and missing WebGL redirect the guided experience to this view. Up to six approved notes appear on the physical wall. Eight entries fit on each public API page. The notebook never publishes submitted content until a moderator approves it.

### Set up storage and moderation

1. Use Node 24. For local development SQLite creates `private/book.sqlite` on first request. Set `BOOK_PATH` to move it to a writable persistent volume. Keep the SQLite file, WAL and backups outside public assets.
2. On Vercel connect a dedicated Neon database to this project. The guestbook reads the integration’s pooled `DATABASE_URL` for Neon hosts and requires certificate verification. An explicit server-only `BOOK_DATABASE_URL` takes precedence. Use a pooled endpoint for serverless deployments. Initial setup creates the guestbook and limits tables and the publication index. The database account needs permission to create them. Use separate databases for previews and production. Local data does not migrate automatically.
3. Generate a random administrator key with `openssl rand -hex 32`. Keep it in a password manager and set `BOOK_ADMIN` in the server environment. Do not use a public environment variable. Missing or short keys disable admin access. Restart or redeploy after changing settings.
4. Access `/admin/guestbook` over HTTPS. Enter the key and choose **Load entries**. Approve, reject, feature, delete or export approved signatures. Lock the dashboard after use. Rotate the server key if disclosed.
5. Enable `BOOK_TRUST_PROXY=1` only behind a proxy that overwrites X-Real-IP and prevents direct access to the origin. This allows five submissions per ten minutes per hashed address. The fallback shares 30 requests per ten minutes across all visitors. Add edge request limits before public launch. The local spam rules and language flags are basic moderation aids.

### Verification and asset budget

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e`. Install Chromium through Playwright or provide CHROMIUM_PATH. Unit tests use isolated in-memory SQLite. The browser preview test mocks the signing response to avoid publishing test data.

The original Blender rig is approximately 667 KiB. Rebuild from the repository root with `blender -b -P scripts/ginger.py`. Runtime bone poses blend using damping and distance-based leg motion. The model is stylized and has no baked motion clips. The guided canvas caps DPR at 1.35 and reuses three 256-square maps for wood, fur and the contact shadow. Hardware frame rates and physical mobile devices remain unmeasured.

### Discoveries and frame inspection

At the porch, select the yarn, cardboard box or bowl. All three discoveries unlock Ginger’s friend. The welcome flag and object names stay in this browser’s local storage and remain separate from guestbook records. Blocking storage still allows play within the current visit.

Choose Achievements to face the three framed résumé milestones. Select a physical frame or its matching keyboard control, use Next frame to move between milestones, and use Escape or All frames to return. The emblems are original typographic designs. They do not represent scans of award certificates.

The guestbook wall presents up to six approved cards with optional mascot illustrations. Read the visitor wall provides an equivalent list of controls. A confirmed signature animates in ink, with an optional pen sound in the 3D tour. Reduced motion keeps the written signature visible immediately.

Vercel serves the portfolio independently of signing. Vercel requests never bootstrap the PostgreSQL schema. After provisioning the tables separately, set BOOK_ENABLED=1 and configure BOOK_ADMIN to enable signing.
