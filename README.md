# North Pole Lists (family edition, 2026)

Live at https://bakedfries.github.io/christmas-list-app-v0/

A shared family gift list. Everyone makes a profile with a name and a 4-digit secret code, writes their list on taped paper notes, and claims gifts on other people's lists. You never see what's been claimed on your own list, and surprises others add for you stay hidden.

## What's in this version

- New look: dark green with gold ornaments, Berky headers, taped notes in random Christmas colors, snowfall in the background.
- Profiles: name + 4-digit code, "Remember me on this device," no Google or email. Duplicate names are blocked.
- Lists: add, edit and delete your own items with the pencil button. On someone else's list you can claim items ("Santa's got it" hides who) and add surprises ("Santa's surprise"). Edit mode there only touches the surprises you added.
- The add box stays above the phone keyboard and grows as you type.
- Fixed last year's bug that kept the app in demo mode (nothing synced).
- Removed the AI scanner, its exposed Gemini key, links, Tailwind CDN and Google Fonts. Fonts are bundled.

## Steps to launch

### 1. Check Firebase is alive
1. Go to https://console.firebase.google.com and sign in with the Google account you used last year.
2. Open **christmas-list-fa446**. Not listed? Try your other Google account. Scheduled for deletion? Stop and ask before continuing.
3. Left menu: **Build > Firestore Database**. You should see a Data tab.
4. Bottom-left gear > **Usage and billing**: the plan should be **Spark (no-cost)**.

### 2. Wipe last year's data
In **Firestore Database > Data**, for both `users` and `gifts`: hover the collection, click the three-dot menu, **Delete collection**, confirm. (If they're not there, skip this.)

### 3. Publish the new security rules
1. **Firestore Database > Rules** tab.
2. Delete everything and paste in the contents of `firestore.rules` from this folder.
3. Click **Publish**.

Old "test mode" rules expire after 30 days, which makes the app show empty lists. This step fixes that.

### 4. Lock the API key to your site (recommended, 5 minutes)
1. https://console.cloud.google.com, select project **christmas-list-fa446**.
2. **APIs & Services > Credentials**, open **Browser key (auto created by Firebase)**.
3. **Application restrictions > Websites**: add `https://bakedfries.github.io/*` and `http://localhost:3000/*`. Save.

### 5. Put this code in your repo
1. In your local clone of `christmas-list-app-v0`, delete everything except the `.git` folder.
2. Copy in everything from this zip.
3. Commit and push to `main`:
   ```bash
   git add -A
   git commit -m "2026 refresh: new design, profiles, edit mode"
   git push
   ```

### 6. Test it on your computer first
```bash
npm install
npm start
```
It opens http://localhost:3000. Make a profile, add an item, then open the same address in a second browser (or a private window), make a second profile, and check you can claim the first person's item. Then delete the test profiles in the Firebase console (Firestore > Data > `users` and `gifts`).

Want to click around without touching the real database? `REACT_APP_DEMO=1 REACT_APP_DEMO_SEED=1 npm start` runs with sample data in memory.

### 7. Deploy
```bash
npm run deploy
```
This builds the site and pushes it to the `gh-pages` branch. In GitHub: repo **Settings > Pages**, make sure the source is the `gh-pages` branch. Wait a minute or two, then open the live link on your phone and do the two-device test again.

### 8. Send the family the link
Tell everyone: open the link, tap **+ Create a profile**, pick a name and a 4-number code, keep "Remember me" checked.

## If someone forgets their code
Firebase console > Firestore > Data > `users` > their profile > edit the `pin` field (or just read it to them). The console isn't limited by the rules. The name in the "Ask ___" message lives in `src/settings.ts`.

## Good to know
- The codes keep people out of each other's profiles in normal use, but they aren't real security: anyone who opens browser dev tools can read every code and every surprise. Don't reuse a code that matters anywhere else.
- Header font: Berky by Banana Jim, free for personal use (dafont.com). Fine for a family app; get the author's permission before any commercial use.
- Snow turns off automatically for anyone with "reduce motion" turned on in their phone settings.
