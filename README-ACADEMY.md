# Kinetra Academy: add the quiz to your website

## What's in this ZIP
- `academy/index.html`: Academy page that lists the challenges
- `academy/academy.css`: quiz styling (used only by Academy pages)
- `academy/mechanics-of-materials-i/index.html`: Mechanics of Materials I, Challenge 01 (15 questions)
- `academy/engineering-mechanics-ii/` and `academy/mechanics-of-materials/`: forward older links to the quiz
- `index.html`: your homepage with ONE change, an "Academy" link in the menu and footer

Your `styles.css`, `script.js`, `logo.svg`, `thank-you.html` and quotation form are not changed.

## Upload to GitHub
1. Open https://github.com/MartinAshaba/kinetra-engineering-solutions
2. Click "Add file" → "Upload files".
3. Drag in the whole `academy` folder and `index.html` from this ZIP. Keep the folder structure.
4. Commit. Cloudflare redeploys automatically in a minute or two.

## Links to share
- Quiz (put this in the YouTube description): https://kinetra-engineering-solutions.pages.dev/academy/mechanics-of-materials-i/
- All challenges: https://kinetra-engineering-solutions.pages.dev/academy/

## Adding the next quiz
1. Copy the folder `academy/mechanics-of-materials-i` and rename it (e.g. `academy/engineering-mathematics`).
2. In its `index.html`, change the title, hero text, `QUIZ_URL` and the `questions` list.
   Each question is: {q:"question", o:["option A","option B",...], a:[index of correct option, starting at 0], e:"explanation"}
   For "select two" questions, put both indexes in a, e.g. a:[0,1].
3. In `academy/index.html`, copy the "AVAILABLE" card and point it to the new folder.
4. Upload all your changes in one commit, so it counts as one build.

## Note
Scores stay on each participant's device; you do not receive names or scores. Recording scores or adding a leaderboard needs a small database later.
