# KALIX City: portfolio redesign

## Why
The portfolio should feel like a small game, in the style of a light, grayscale isometric city with colored icon pins (reference supplied by Kyle: "Kaiyu's corner of the internet"). The main audience is recruiters taking a quick look.

## Goals
- A recruiter learns who Kyle is and what he does from the first screen, without clicking.
- Work, experience, certifications and contact are each one click away.
- The city feels alive and fun to explore.
- It works on a phone.

## Non-goals
- No walking character, scoring, unlocking, sound or other game mechanics.
- No real 3D.
- No backend, framework or build step.
- No change to hosting.

## Anti-goals
- A recruiter has to "play" or hunt to find something.
- A slow first load.
- Copying Kaiyu's artwork, logo or text. The reference sets the mood only.
- Losing content that is on the current page.

## Approaches
| Approach | Trade-off |
|---|---|
| **A. City drawn in code (SVG). Chosen by Kyle.** | Fast, editable, phone friendly. Less detailed than the reference. |
| B. Real 3D (Three.js) | Most game-like, but heavier and can lag. |
| C. Generated illustration with clickable spots | Closest look, but hard to edit and spots are aligned by hand. |

## First screen
```
┌──────────────────────────────────────────────┐
│ KALIX    Work · Experience · Certs · Contact │
│                                              │
│      [Studio]📍       [Tower]📍              │
│          [K]  Kyle Peralta                   │
│          Full-Stack Developer × AI Builder   │
│      [Cinema]📍       [Trophy Hall]📍        │
└──────────────────────────────────────────────┘
```
- Light theme: off-white ground, gray line art, black "K" tile (an original mark), color only on pins and highlights.
- Center card: name, "Full-Stack Developer × AI Builder", "I design it. I build it. I ship it.", "Power Platform Developer @ 365 Easy Ltd.", and a GitHub, LinkedIn and email link.
- The top menu is always visible.

## Places
| Place | Menu entry | Panel content |
|---|---|---|
| Design Studio | Work | Photo editing, logos, 3D clips, T-shirt designs |
| Cinema | Work | The 7 video edits |
| Office Tower | Experience | The 4 roles, in the current order |
| Trophy Hall | Certs | The 7 certificates with their titles and descriptions |
| Town Hall (the center) | About | About text and the skill groups |
| Server Building | Code | The GitHub profile section |
| Post Office | Contact | Email, GitHub, LinkedIn |

- The menu reads: About, Work, Experience, Certs, Code, Contact. "Work" opens one panel with tabs for Photo, Logos, 3D, T-Shirts and Video; the Studio opens it on Photo and the Cinema on Video.
- Each place has a pin with an icon and a text label. Hover or keyboard focus lifts and highlights the building.
- Clicking opens a panel that slides over the city (full screen on a phone). It closes with a button, Escape, or a click outside.
- Each panel has its own address (for example `#experience`), so a recruiter can be sent straight to it and the Back button closes it.
- Images and videos in a panel open larger in a preview, as they do now.

## City life
Drifting clouds, a few moving cars, a turning windmill and a floating balloon. Decoration is not clickable and stops when the visitor's system asks for reduced motion.

## Phones
On a 375 px wide screen the center card sits above a compact city. Scrolling down is fine; sideways panning is not. All places stay tappable, and decoration may be cropped or hidden.

## Photo, location and other text (builder's call, open to change)
- "Yati, Liloan, Cebu, PH" is on the center card, because recruiters screen by location.
- The profile photo is in the About panel, so it loads only when that opens.
- The skills tagline (Power Apps, Power Automate, SharePoint, Azure & AI Solutions) is on the center card. Section headings and intros go into their matching panels.

## Constraints
- Static site: `index.html` plus plain CSS and JavaScript files if splitting helps. It must still work when `index.html` is opened directly, so no `fetch` of local files.
- All current text and media paths are kept. Media stays in its existing folders.
- No images or video load until their panel or tab opens. Videos use `preload="none"` or `metadata` and never download all at once. `videoedit1.mp4` is 153 MB and `videoedit2.mp4` is 93 MB.
- Videos are stored with Git LFS. Some hosts, GitHub Pages among them, do not serve LFS files. Hosting is unchanged by this work, so videos behave as they do today.
- `videoedit6.mov` may not play in every browser; show a download link if it fails.
- Buildings and menu are usable by keyboard and have readable names.

## Left to the builder
Drawing style details, layout of the streets, pin icons, animation timing, panel styling, file organisation, and whether to keep Tailwind from its CDN or write plain CSS.

## Done when
- All seven places open the right content from both the city and the menu (Work and Cinema share a panel).
- Every media item on the current page is reachable and previews correctly.
- It is checked at desktop width and 375 px, with no console errors.
