# Design specification — Aman Portfolio

## 1. Creative direction
An artistic, carefully art-directed engineering portfolio presented through a refined desktop Explorer-inspired interface. It is not a literal Windows clone, code editor, electronics dashboard or generic template.

Desired impression: technically capable, thoughtful, creative, precise and approachable.

The supplied Explorer-style mockup is the primary structural reference. Earlier references contributed isolated ideas only. Do not combine unrelated themes or make the site space-themed.

## 2. Overall frame
Desktop:
- Fixed top toolbar.
- Top tab strip with reload control and up to four open section tabs.
- Search near the tabs; search projects, skills, certifications and relevant portfolio content.
- Fixed-width collapsible left sidebar.
- Independently scrollable central workspace.
- Very small fixed bottom status bar.
- No extra navigation inside the central workspace.
- No browser-like back/forward controls in the custom toolbar.
- No breadcrumbs or right-click context menu.

Mobile:
- Preserve visual identity but simplify the interface.
- Sidebar becomes a drawer opened by a compact menu control.
- Hide desktop tab strip, custom cursor and bottom status bar.
- Keep search available.
- Project grid becomes a vertical list.
- Admin editing is desktop-only; show a clear message on small screens.

## 3. Navigation
Top quick links: Resume (immediate PDF download), Achievements, GitHub, LinkedIn, Instagram, and administrator/profile icon at far right.

Sidebar: Home, Skills, Projects, Experience, About, Contact, Resume.

Sections render in the central workspace. Up to four tabs may be open. Keep selected state visually clear but restrained. Toolbar remains consistent across public sections.

## 4. Colour
Layered charcoal palette inspired by the mockup:
- Main workspace: around `#202020`.
- Deeper shell: around `#171717`–`#1B1B1B`.
- Raised cards/panels: around `#262626`–`#2C2C2C`.
- Subtle borders: around `#383838`–`#414141`.
- Primary text: slightly off-white, around `#EAEAEA`–`#F0F0F0`.
- Secondary text: muted grey, around `#A5A5A5`.
- Identity accent: `#330072`.

Purple is not a dominant fill. Use sparingly for selected indicators, tiny icon details, focus/hover accents or a small border. Do not use purple as the primary CTA fill. Prefer neutral light/dark button treatments. Do not introduce another bright accent without a clear reason.

## 5. Typography
- Large, expressive display treatment for owner's name.
- Legible modern sans-serif for interface/body.
- Restrained monospaced face may appear in small technical labels.
- Serif display face only if it complements the reference without making the whole site editorial.
- Primary and secondary font-family choices may be changed in admin.
- Do not expose arbitrary font-size, spacing, colour or layout controls.

Use the typography character of the supplied reference website as inspiration, not a literal copy.

## 6. Surfaces
- Squared or lightly softened cards, not pill-shaped UI.
- Subtle borders and tonal differences establish hierarchy.
- Intentional whitespace and precise alignment.
- Skills appear as individual name boxes with subtle hover brightness.
- Skill proficiency indicators appear separately below and are independently managed.
- Projects use desktop grid and mobile vertical list.
- Project details: summary, description, technology tags, GitHub link, duration and status.
- Featured projects appear first; no category filters.
- About page is the only place the owner's portrait appears.
- Education uses a roadmap/timeline.
- Achievements are text-only.

## 7. Home page
- Compact composition; ideally fits a typical desktop viewport without much scrolling.
- Owner's name is the strongest element.
- Title: Electronics and Communication Engineer.
- Short introduction.
- Subtle engineering subject matter, not a full electronics theme.
- Low-opacity resistor, diode, capacitor and simple geometric forms.
- These forms appear only on the landing page and float gently.
- Low density and contrast; never compete with name/text.
- No stars, planets, Earth, rockets, space imagery, waveforms, neon circuits or full-screen electronic wallpaper.
- Include featured project preview, brief skills overview and calls to action such as View Projects, About Me and Contact.
- No education, experience or achievement highlights on home.

## 8. Motion and cursor
- No scroll-triggered fade-in or slide-in.
- Subtle card hover; slight background brightness change is acceptable.
- Restrained button hover/pressed states.
- Subtle page transitions without slowing navigation.
- No project-card live previews.
- No parallax or scroll-linked background movement.
- Home technical shapes may float slowly; provide a way to turn this effect off.
- Desktop cursor: central dot with circular outer ring; ring contracts over interactive elements.
- Disable custom cursor on touch devices.
- Respect `prefers-reduced-motion`.

## 9. Status bar
- Very small and fixed on desktop.
- Show current section/selection and contextual hover target.
- Availability indicator is editable in admin.
- Contents update with navigation.
- No item counts, copyright text, extra icons or decorative separators.
- Hide on mobile and touch layouts.

## 10. Admin design
- Separate page/route, consistent with public portfolio.
- Own sidebar.
- Desktop editing only.
- Simple forms with labels, validation and save state.
- Save Draft and Publish Changes.
- Confirm before deletion.
- Drag/drop upload only for About portrait and CV.
- Show recommended image dimensions and allowed file size/type.
- Font choices editable; theme, accent, spacing, card style and layout are not.

## 11. Avoid
Generic AI-template look; excessive animation, gradients, glows, glassmorphism or neon; literal VS Code clone; space theme; photography-heavy layout; overly rounded cards; excessive icons or tiny technical IDs; fake statistics or invented career facts; controls that look interactive but do nothing.
