# Safety Round rules

One small file, `rules.json`, holds every rule and schedule in Safety Round. Every copy of the app looks here about once a day and picks up a newer list by itself. No server, no database, no monthly cost. No user data ever comes here.

**Nothing in this folder is secret.** The editor is not here, and neither is your password or key. Rules have to be signed on your private App Updates page. The apps refuse any list that isn't, even if someone gets into this GitHub account.

## Set it up once
1. Done: your login exists, and your public key is in `public-key.txt` and in the apps.
2. Done: `rules.json` here is the list you signed on December 27, 2026.
3. On github.com, turn on two-factor sign-in for your account. Then make a new **public** repository called `safety-rules`. Public is what makes the hosting free.
4. Choose **Add file, Upload files** and drop in everything from this folder, including the `.github` folder.
5. Open **Settings, Pages** and set Source to **GitHub Actions**. Then open **Actions**, pick the workflow and choose **Run workflow**.
6. Your rules now live at `https://chronocut.github.io/safety-rules/rules.json`. The phone app already has this address built in.

Do all of this before the first store release. The address and the key are built into the app, so keep both for good.

## Send out a change
1. Open your App Updates page in Claude, log in and choose **Safety Round**.
2. Change the rule, say what changed, type your password and save the signed file.
3. Upload it here in place of the old `rules.json`.

The check runs by itself. If the file is unsigned, altered or broken, GitHub shows a red cross and the old list stays up. To undo a change, make the opposite change in the editor and send that.

A law that starts later can be sent early. Give the new rule a start date and the old one the same end date, and the app switches on that day.

## If something goes wrong
- **Forgot your password:** use your recovery code in the editor.
- **Lost the editor:** your recovery file plus your code or password brings the key back.
- **Lost the password, the code and the file:** nobody can recover the key. The apps keep working with the rules they have, and new rules go out with an app update that carries a new key.
- **Think someone has your password and your recovery file:** release an app update with a new key.
