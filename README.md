# Log Book — installable calorie tracker

A dark, no-frills food log. Log meals by typing what you ate or taking a
photo — Claude estimates calories and macros. Everything is stored locally
on your device (no account, no login).

## Cost to run
- Hosting: **free** (Vercel free tier)
- AI estimate: a few cents per 1,000 estimates on Claude's API pricing — for
  personal use this is realistically **cents per month**, but you need your
  own Anthropic API key and billing set up.

## Deploy (10 minutes, free)

1. **Get an Anthropic API key**
   Go to [console.anthropic.com](https://console.anthropic.com), create an
   API key, and add a small amount of credit ($5 will last a long time for
   personal use).

2. **Push this folder to GitHub**
   Create a new repo and push these files (`index.html`, `manifest.json`,
   `service-worker.js`, `api/estimate.js`, `icons/`).

3. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com), sign in with GitHub, click
     "Add New Project," and import the repo.
   - No build settings needed — it's a static site plus one serverless
     function, Vercel detects this automatically.
   - Before deploying, go to **Settings → Environment Variables** and add:
     - Key: `ANTHROPIC_API_KEY`
     - Value: your key from step 1
   - Click Deploy.

4. **Install it on your phone**
   - Open the Vercel URL on your phone (Safari on iOS, Chrome on Android).
   - iOS: tap Share → "Add to Home Screen."
   - Android: Chrome will prompt "Install app," or use the menu → "Install
     app."
   - It now behaves like a native app icon, opens full-screen, no browser
     chrome.

## Notes
- Data is stored in the browser's local storage on each device — it does
  **not** sync between your phone and laptop. If you want cross-device
  sync later, that needs a real database (e.g. Supabase free tier) instead
  of local storage — happy to build that next if you want it.
- Photo estimates are AI approximations, not lab-accurate — treat them as
  a fast estimate, not a precise measurement.
- If you ever want a custom domain instead of the vercel.app one, that's
  free to attach in Vercel, you'd just need to own the domain (~$15/year).
