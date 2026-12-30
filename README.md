<picture><source media="(prefers-color-scheme: dark) and (max-width: 640px), (prefers-color-scheme: dark) and (min-width: 768px) and (max-width: 940px)" srcset="docs/banner-narrow-dark.svg"><source media="(max-width: 640px), (min-width: 768px) and (max-width: 940px)" srcset="docs/banner-narrow-light.svg"><source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg"><img src="docs/banner-light.svg" alt="ReStyle. Upload a photo of old clothing and get five ideas for reusing it. HackRPI 2025, 1st place in Sustainability." width="100%"></picture>

**What can you do with a piece of clothing you no longer wear?**
Four of us built ReStyle at HackRPI 2025 to answer that. You upload a photo of the item, and Google Gemini returns five ideas for reusing it. The project won 1st place in the Sustainability category.

[Back to my profile](https://github.com/hargrh)

## What it does

| Page | What you do there |
|---|---|
| ReStyle | Upload a photo of a clothing item or fabric. Get five one-sentence ideas for reusing it. You can then post the item as a listing. |
| Swipe | Go through listings one card at a time. Drag a card right to save it or left to skip it. Tap a card to flip it and see its reuse ideas. |
| Explore | See every listing in one place, with a row for the ones you saved. |

## How it is built

1. **Photo in.** The browser turns the uploaded photo into base64 text and sends it to the Gemini API with a fixed prompt (`web/src/services/gemini.ts`).
2. **Ideas out.** The reply is split into lines and the first five are shown. The prompt tells the model to follow only its own instructions and to ignore any text inside the photo.
3. **Swipe.** The card follows the pointer while you drag. Past a set distance it counts as a save or a skip. The flip is a 3D CSS animation.
4. **Accounts and saved data.** Sign-up and login use Firebase Authentication (email and password, or Google) and a user record in Firestore. Listings and saved items are kept in the browser's local storage.

| Part | Tools |
|---|---|
| Front end | React 19, TypeScript, Vite, React Router, CSS |
| AI | Google Gemini API (`gemini-2.0-flash` by default) |
| Accounts | Firebase Authentication, Firestore |

## Limits

- **A weekend build.** Every commit is from November 15 and 16, 2025. There are no tests.
- **The Gemini key sits in the browser.** The page calls Gemini directly, so anyone using the site could read the key. A real product would make that call from a server.
- **Listings are not shared between users.** They live in each browser's local storage. The app starts with 8 sample items from `web/src/data/clothing.json` (the team README below says ten).
- **No cloud functions.** The `functions/` folder is the Firebase starter file with nothing added.
- **No measure of idea quality.** Nobody scored how useful the five ideas are.

## What is in this repo

| Path | What it is |
|---|---|
| `web/` | The site: React, TypeScript and Vite |
| `web/src/pages/` | One file per page: Landing, GetStarted, Login, Home, Restyle, Swipe, Explore |
| `web/src/services/gemini.ts` | The Gemini request, the prompt and the reply parsing |
| `web/src/hooks/`, `web/src/context/` | Shared state for accounts, listings and saved items |
| `web/src/data/` | Sample listings and sample users |
| `web/src/firebase.ts` | Firebase setup, read from environment variables |
| `functions/` | Firebase Cloud Functions starter, unused |
| `firebase.json`, `.firebaserc` | Firebase project settings |

## Run it

You need Node.js.

```
cd web
npm install
npm run dev
```

Before `npm run dev`, create `web/.env` with these names and your own values:

- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`
- `VITE_GEMINI_API_KEY`. Without it the ReStyle page shows five placeholder ideas.
- `VITE_GEMINI_MODEL` (optional)

## Team

Priscilla Wong, Caitlin Yau, David Zhao and Harry Hargreaves. A team project built at HackRPI 2025, November 15 and 16, 2025. This repo is a clean copy of the team's repo, [polibear21/ReStyle](https://github.com/polibear21/ReStyle): the same code, with sample emails and passwords replaced by examples.

---

## Original team README

# ReStyle
#### HackRPI 2025 Submission
Authors: Priscilla Wong, Caitlin Yau, David Zhao, Harry Hargreaves

## Inspiration
### Every thread creates a new story.
We wanted to create a platform that promotes sustainable fashion by inspiring creativity with old clothes/fabrics and provide a convenient way for community exchange.

## Website Features
- ReStyle: Users upload a photo of an old clothing item or fabric and instantly receive five creative ideas for how they can repurpose it.
- Swipe: Users browse through a set of ten recommended items and quickly swipe left or right to save the pieces they like.
- Explore: Users can view all items available on the platform in one place, making it easy to discover, compare, and revisit pieces.

## Setup Instructions
1. Make sure Node.js is installed
2. Clone the repository
3. Front end: cd web to go into the web folder
4. Create a .env with the firebase variables of your console or using this projects'
5. Run commands npm install, then npm run dev, and you should see the website in your localhost


## Tech Stack
- Frontend: Vite, React + TypeScript, CSS
- Backend: TypeScript, Node.js
- Gemini API
- Firebase Storage, Authenticaion, and Hosting
