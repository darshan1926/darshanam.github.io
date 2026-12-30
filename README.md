# Darshanam — AI Engineer portfolio

A responsive research interface built with React, TypeScript, Vite, Framer Motion, and a lightweight canvas particle field. The site presents project artifacts already in the repository without inventing architecture, results, or credentials.

## Local setup

```sh
npm install
npm run dev
```

Use `npm run build` to type check and produce `dist/`. `npm run lint` runs ESLint. Netlify Functions run locally through the Netlify CLI (`npx netlify dev`) when their environment variables are configured.

## Content configuration

- `src/data/profile.ts` holds the name, summary, location, and professional links.
- `src/data/project-details.ts` holds published project descriptions, architecture, technologies, outcomes, and links. It starts empty so you can choose what to show.
- `src/data/blog-posts.json` holds published journal entries. It starts empty.
- `src/data/skills.ts` and `src/data/profile.ts` hold skills and profile details.
- `src/data/experience.ts` and `src/data/education.ts` hold work experience and education separately.
- `src/data/assistant-knowledge.ts` assembles the assistant's verified reference data and performs its frontend scope checks.

Keep employers, education, and outcome metrics tied to verifiable information. In `src/data/skills.ts`, mark foundational study areas as learning focus so they are distinct from applied experience. Put a downloadable resume at `public/resume.pdf` or configure a public `VITE_RESUME_URL`.

### Add and remove projects

Open the deployed portfolio with `?edit=1` (for example, `https://darshanam.github.io/?edit=1`) to reveal the project editor. Add, edit, and delete entries there; changes are saved to that browser's local storage. Use Export JSON to move the library between browsers, or Import JSON to restore an export. This editor has no shared database or login, so browser changes do not immediately update the public site for other visitors.

To publish those changes, export `portfolio-projects.json`, put it in the repository root, then run:

```sh
npm run projects:sync -- portfolio-projects.json
npm run build
```

Review and deploy the generated `src/data/project-details.ts`. Add image files under `public/assets/images/` and use their `/assets/images/...` path in a project entry. The project assistant reads the published source data after deployment.

### Write and publish blog posts

Open `?edit=1` to show the Journal editor. Add or update an article with a title, URL slug, search title and description, excerpt, publish date, tags, optional local cover image, and Markdown body. Drafts are saved in the current browser. Export `portfolio-blog-posts.json`, place it in the repository root, then sync and build:

```sh
npm run blogs:sync -- portfolio-blog-posts.json
npm run build
```

Review and commit `src/data/blog-posts.json`, then deploy the build. Each post becomes a crawlable `/blog/<slug>/` page with a canonical URL, Open Graph and Twitter metadata, semantic article markup, and `BlogPosting` structured data. The build also creates `sitemap.xml` and `feed.xml`; `robots.txt` points crawlers to the sitemap. These technical SEO and GEO signals make published writing easier to discover and interpret, but do not guarantee rankings or citations. Browser drafts are not public until synced and deployed.

## Netlify deployment

Connect the repository to Netlify. `netlify.toml` sets the Vite build command, `dist` publish directory, function directory, and response security headers. Netlify Functions need a Node runtime with outbound access to OpenAI and Resend.

Copy `.env.example` values into the relevant local `.env` or Netlify site environment settings. The file contains placeholders only. Never commit `.env` files or use a `VITE_` prefix for secrets.

### Assistant / OpenAI

The browser posts only the visitor's question to `/.netlify/functions/chat`. The function validates the body with Zod, classifies the request into a fixed set of portfolio intents, rejects common injection and unrelated intent patterns, retrieves only `src/data/assistant-knowledge.ts`, and calls the fixed OpenAI Chat Completions endpoint if `OPENAI_API_KEY` is configured. It sets a 10-second timeout and 220-token maximum, does not enable tools, does not log message content, validates the returned text and blocks unsupported booking, email, credential, and performance claims, and falls back to deterministic verified answers if configuration or the provider is unavailable. Configure `OPENAI_MODEL` optionally.

The in-memory limiter is per warm function instance. For high traffic, add a shared Netlify/edge rate limit or abuse control; do not treat an in-memory map as a distributed limiter. The assistant does not schedule meetings or claim to have sent email. Add known information to the knowledge source before enabling the LLM.

### Contact / Resend

The contact function validates every field, limits message size, uses a honeypot and per-instance rate limit, sends plain text through Resend with a 10-second timeout, and reports success only after Resend accepts the request. Set server-only `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and a verified-domain `RESEND_FROM_EMAIL`. Until then, the UI reports delivery as unavailable. Set up Resend domain verification and provider-side abuse protection before launch.

### Scheduling

Create an appointment schedule in Google Calendar, configure your actual availability, duration, timezone and booking notifications, then copy its public booking-page URL. Set that URL as `VITE_GOOGLE_CALENDAR_BOOKING_URL` for the portfolio button and as `GOOGLE_CALENDAR_BOOKING_URL` in Netlify for the assistant's scheduling status. The `VITE_` value is a public URL, not a secret. Visitors book through Google's live availability page; Google collects their booking details and sends the calendar invitation/confirmation according to the schedule settings. The portfolio does not hardcode availability or claim a meeting is booked. Without the URL, scheduling remains marked as pending.

Contact messages use Resend separately from booking confirmations. Configure the server-only `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and verified-domain `RESEND_FROM_EMAIL` variables to deliver the contact form to your professional inbox. Never put these values in `VITE_` variables.

### Google Analytics 4

Set public `VITE_GA4_MEASUREMENT_ID` to the GA4 measurement ID. The page loads the GA tag only after consent is accepted and does not send chat text, emails, form content, or other personal details. Consent is stored in local storage and can be changed from the footer's Privacy Settings control. The site emits `portfolio_project_view`, `portfolio_chat_open`, `portfolio_chat_message`, `portfolio_contact_submit`, `portfolio_meeting_click`, `portfolio_resume_download`, and `portfolio_github_click` events when configured. No analytics credential or reporting API is embedded in the client.

## Security and privacy notes

- API credentials remain in Netlify function environment variables; no secrets are sent to the browser.
- Chat scope checks run in both browser and server. Visitor content is untrusted, tool use and arbitrary URL fetches are disabled, input and output sizes are bounded, and model failures use known local answers.
- Contact content is sent only to the configured Resend endpoint and recipient. The application does not retain submissions.
- Rate limiting in a serverless process is best-effort and does not replace a shared abuse control.
- Analytics is consent gated. No analytics dashboard or visitor-level identity tracking is included.
- Security console visuals are illustrative only and do not monitor networks or perform security testing.

## Accessibility and performance

The interface supports keyboard-visible focus, semantic headings, responsive layouts, reduced-motion preferences, lazy-loaded project images, and a canvas animation that scales down on small screens. The portrait and project images are local assets; fonts load from Google Fonts.
