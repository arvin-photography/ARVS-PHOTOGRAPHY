# Putting the portfolio online (Vercel) + the owner's admin

This guide takes the site from your computer to a live address on Vercel, then switches on:

- **/admin**: where the owner signs in and edits text, projects and photos.
- **The contact form**: enquiries arrive by email.

Each step is done once. Allow about 30 minutes.

**How editing works:** when the owner presses **Publish** in /admin, the change is saved to the GitHub repository. Vercel notices and rebuilds the site automatically, and the update is live in **about 1–2 minutes**. There's no database: the content lives in `client/src/content/*.json` and the photos in `client/public/images/uploads/`.

---

## 1. Push the latest code to GitHub

```powershell
git add -A
git commit -m "Add owner admin and Vercel setup"
git push
```

## 2. Create the Vercel project

1. Go to **https://vercel.com/signup** and choose **Continue with GitHub**.
2. Click **Add New… → Project** and **Import** the `ARVS-PHOTOGRAPHY` repository.
   If it isn't listed, click **Adjust GitHub App Permissions** and allow access to it.
3. Leave these settings as they are, because `vercel.json` already sets them:
   - **Framework Preset:** Other
   - **Root Directory:** `./`
   - Build and install commands: leave the defaults.
4. Click **Deploy** and wait for it to finish (about 1–2 minutes).
5. Copy your address from the project page, e.g. `https://arvs-photography.vercel.app`.
   Steps 3–5 call it **YOUR-SITE**.

At this point the site works. **/admin** and the **contact form** don't work yet; steps 3–5 switch them on.

> **Plan note:** Vercel's free **Hobby** plan is for personal, non-commercial projects. If the portfolio is used to sell commissions, Vercel's terms may require the **Pro** plan.

## 3. Let the owner sign in to /admin (GitHub App)

The editor signs in through a **GitHub App** that is installed on this one repository only, with permission to change its files and nothing else. Sign-ins expire after 8 hours; the editor then asks to sign in again and keeps unpublished changes.

1. Signed in to GitHub as the account that owns the repository, open **https://github.com/settings/apps → New GitHub App**.
2. Fill in:
   - **GitHub App name:** something unique, e.g. `arvs-portfolio-editor`
   - **Homepage URL:** `https://YOUR-SITE`
   - **Callback URL:** `https://YOUR-SITE/api/callback`
   - **Expire user authorization tokens:** leave **ticked**
   - **Request user authorization (OAuth) during installation:** leave unticked
   - **Webhook → Active:** **untick** (not needed)
   - **Repository permissions → Contents:** **Read and write** (Metadata: Read-only is added automatically). Leave everything else as **No access**.
   - **Where can this GitHub App be installed?** **Only on this account**
3. Click **Create GitHub App**. On the app's page:
   - Copy the **Client ID** (not the App ID).
   - Click **Generate a new client secret** and copy it. GitHub shows it only once.
   - You don't need a private key.
4. In the app's left menu, choose **Install App → Install**, pick **Only select repositories → ARVS-PHOTOGRAPHY**, and click **Install**.
5. In **Vercel → your project → Environment Variables**, set (replace the old values if they exist):

   | Name | Value |
   | --- | --- |
   | `OAUTH_GITHUB_CLIENT_ID` | the GitHub App's Client ID |
   | `OAUTH_GITHUB_CLIENT_SECRET` | the GitHub App's client secret |

6. Redeploy (Deployments → **⋯** → **Redeploy**). Environment variables only take effect after a redeploy.

**Who can edit:** an account must be able to push to the repository *and* the app must be installed on it.
- If the owner is you, you're done.
- To let someone else edit, add their GitHub account under **the repository → Settings → Collaborators → Add people**.

## 4. Make the contact form email the owner

Vercel can't save files, so the form sends each enquiry by email through **Resend** (free plan).

1. Sign up at **https://resend.com** with **the email address that should receive enquiries**.
2. Go to **API Keys → Create API Key** (permission: *Sending access*) and copy the key.
3. In **Vercel → Settings → Environment Variables**, add:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | the key (starts with `re_`) |
   | `CONTACT_TO_EMAIL` | the email you signed up to Resend with |

4. **Redeploy** again, as in step 3.6.

### Spam check (Cloudflare Turnstile, free)

The form has an invisible "are you human?" check: real visitors normally see nothing, bots are rejected.

1. Sign up at **https://dash.cloudflare.com/sign-up** (free) and open **Turnstile → Add widget**.
2. **Widget name:** `Portfolio contact form` · **Hostnames:** add `YOUR-SITE` (e.g. `arvs-photography.vercel.app`) · **Widget mode:** **Managed**. Click **Create**. (The site shows it only when needed: most visitors see nothing; if Cloudflare is unsure, a small “Verify you are human” checkbox appears in the form. “Invisible” mode has no way to ask, so unsure visitors would simply be blocked.)
3. Copy the **Site Key** and the **Secret Key**.
4. In **Vercel → Environment Variables**, add:

   | Name | Value |
   | --- | --- |
   | `VITE_TURNSTILE_SITE_KEY` | the Site Key (public; it's built into the page) |
   | `TURNSTILE_SECRET_KEY` | the Secret Key (type **Secret**) |

5. Redeploy. Until both are set the form works without the check.

Until you add your own domain in Resend, it only delivers to the email you signed up with, which is all this form needs. Enquiries arrive from `onboarding@resend.dev`, and pressing **Reply** answers the visitor directly.

If you've verified your own domain in Resend, you can also set `CONTACT_FROM_EMAIL`, e.g. `Portfolio <hello@yourdomain.com>`.

## 5. Try it

1. Open `https://YOUR-SITE/admin`, click **Sign in with GitHub** and approve.
2. Click any text on the page, change something small, then click **Publish** at the top right.
3. Watch **Vercel → Deployments**: a new build starts by itself. After about 1–2 minutes, refresh the site and the change is there.
4. Send yourself a test message through the contact form.

---

## Using the editor (for the owner)

`/admin` shows each part of the website as it looks to visitors. Pick a part in the left menu (on a phone, the row of tabs at the top), then edit it right there:

| To… | Do this |
| --- | --- |
| Change text | Click it and type. A purple label shows what you're editing. Press Enter (or click elsewhere) to finish, or Esc to cancel. |
| Change a photo | Hover it and click **Replace**, or drag a photo from your computer onto it. |
| Add photos | Click a dashed **Add** tile and pick one or more, or drop photos onto it. |
| Move or delete something | Use the small buttons that appear on it (← → / ↑ ↓ and the bin). In photo grids you can also drag photos to reorder them. |
| Fix a mistake | **Undo** / **Redo** at the top (or Ctrl+Z / Ctrl+Shift+Z). **Discard** throws away everything you haven't published. |
| Make it live | **Publish** (top right). The site updates in about a minute. |

| Section | What it changes on the site |
| --- | --- |
| **Design** | The whole look of the site. Four designs for the same content: **Original** (3D camera, the default), **Gallery** (simple and fast, no 3D), **Cinema** (film-style scenes and credits) and **Light Table** (draggable prints on a desk). **Preview** opens a design on the live site; **Use this design** + Publish switches the site. Your words and photos carry over. |
| **Opening** | Studio name (big title, menu, browser tab) and tagline |
| **Portrait** | Your portrait, its caption, the greeting ("Hi, I'm"), your name and intro |
| **About** | Statement, the big numbers, the About photo, "In the bag" |
| **Selected work** | The heading (the red italic words too) and the film-strip projects: cover, title, details, story, and the series photos shown when a project is opened. **Use as cover** picks the cover from the series. |
| **Films** | Videos shown as player-style cards. Best: upload to **YouTube as Unlisted**, then paste its **Share** link: the video plays right on the site, and its YouTube thumbnail is the poster unless you upload one. Vimeo links also play on the site (add a poster). OneDrive share links open in a new tab. Videos without a link show "Coming soon"; delete all videos to hide the section. |
| **Contact sheet** | The heading and the archive grid. Rows of six look best (6, 12, 18, 24…). |
| **Services** | The scrolling words, and each service with its hover photo |
| **Contact & footer** | Availability, email, social links, and your name (drawn as the signature) |

- **Keeping track:** a dot next to a section in the menu means it has unpublished changes, and the top bar says how many. Leaving the page with unpublished changes asks you first.
- **Photos:** upload straight from the camera or phone (JPG, PNG or WebP). The editor shrinks big photos (max 3000px) before uploading, and each build makes web-sized copies and thumbnails.
- **Portrait:** a 3:2 landscape photo works best. The blurred and negative versions used in the intro are made automatically.
- **Changes aren't instant:** a change is live after Vercel finishes rebuilding, which you can see under **Vercel → Deployments**.
- **If Publish says the site was changed somewhere else:** another device or tab published in the meantime. Choose **Load the latest version** (drops your unpublished edits) or **Publish mine anyway**.
- **Mistakes:** every Publish is a commit, so earlier versions can be restored from the repository's history on GitHub.
- **Storage:** the **Storage** card at the bottom of the left menu shows how much space the site uses out of GitHub's comfortable 1 GB. Every photo ever published stays in the history, even after it's replaced or deleted, so the number grows over time. Click the card for details.
- **Clean up old photos** (in the Storage window): removes replaced and deleted photos from the history to free up space. The website stays exactly as it is, but the list of past versions is cleared, so older versions can't be restored afterwards. GitHub frees the space during its regular maintenance, so the number can take a few days to go down. It's only worth doing when the window says **Recommended**.

## Optional: your own domain

1. In **Vercel → Settings → Domains**, add the domain and follow the DNS instructions.
2. Then update the **GitHub App** from step 3 (Homepage URL and Callback URL) and the **Turnstile widget's Hostnames** to the new domain.
   Otherwise /admin login only works on the old `.vercel.app` address.

## Editing on your own computer (no GitHub login)

```powershell
npm run install:all   # once
npm run dev           # site + API
```

Open **http://localhost:5173/admin/**. It works the same as online, but **Save** writes straight to the files on your computer and doesn't need a GitHub login. Commit and push them yourself when you're happy.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| /admin login says "GitHub login is not set up yet" | Step 3.4: the env vars are missing, or you didn't redeploy. |
| GitHub says "redirect_uri is not associated with this application" | The GitHub App's Callback URL must be exactly `https://YOUR-SITE/api/callback`, using the address you're actually opening. |
| Editor says the account "can't edit this website" | The app isn't installed on the repository (step 3.4), or the account can't push to it. |
| Contact form says "couldn't confirm you're not a robot" | The Turnstile widget's Hostnames don't include the site's address, or the two keys don't belong to the same widget. |
| Editor says the GitHub account "can't edit this website" | The signed-in account doesn't have write access to the repository (step 3, "Who can edit"). Click your picture at the top right to sign out, then sign in with the owner's account. |
| "Your browser blocked the sign-in window" | Allow pop-ups for the site (icon at the right of the address bar), then click Sign in again. |
| Contact form says "The form is not connected yet" | Step 4: `RESEND_API_KEY` / `CONTACT_TO_EMAIL` are missing, or you didn't redeploy. |
| After the owner used **Clean up old photos**, `git pull` says "refusing to merge unrelated histories" or `git push` is rejected | The history on GitHub was replaced with one fresh version. Copy any code changes you haven't pushed somewhere safe, then run `git fetch origin` and `git reset --hard origin/main` (this makes your copy match GitHub exactly). Never `git push --force` your old copy: it would put all the old photos back. |
| A new photo doesn't show | Wait for the Vercel deployment to finish. If the build failed, open it in Vercel → Deployments to see why (e.g. an unreadable file). |
