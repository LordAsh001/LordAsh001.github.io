# Shagbaor Hycent Amool — personal website

The words on this website live in `content.json`. You change them in a
simple form-based editor at **/admin**. You never need to touch the code.

## One-time setup (about 15 minutes)

1. **Create a GitHub account** at github.com (for example, username `shagbaor`).
2. **Create a repository** named exactly `YOUR-USERNAME.github.io`
   (for example `shagbaor.github.io`). Set it to **Public**.
3. **Add your username to the editor settings.** Open `admin/config.yml` in
   any text editor and replace `YOUR-GITHUB-USERNAME` with your username.
   It appears 3 times. This is the only file edit you ever need to make.
4. **Upload the files.** In the new repository, click **Add file → Upload files**.
   Drag in everything inside this folder (`index.html`, `content.json`,
   `README.md` and the `admin` and `images` folders). Click **Commit changes**.
5. **Turn on GitHub Pages.** Go to **Settings → Pages**. Under *Build and
   deployment*, choose **Deploy from a branch**, then **main** and **/(root)**, and click **Save**.
   After a minute or two, your site is live at `https://YOUR-USERNAME.github.io`.

## Editing the site from now on

1. Go to `https://YOUR-USERNAME.github.io/admin/`.
2. Click **Sign In Using Access Token**. The dialog links to a GitHub page
   where you create the token. Create it, copy it, paste it into the dialog and sign in.
   Your browser remembers it, so you only do this once per device.
3. Open **Website → Website content** and make your changes:
   - **Edit** any text directly.
   - **Add** items (a new job, award, talk or link) with the *Add* buttons.
   - **Remove** an item or section with its ✕ button.
   - **Reorder** items or sections by dragging the handle.
   - **Hide** an item or section with its toggle. It stays saved but doesn't appear on the site.
   - **Add a new section** with *Sections → Add Sections*. Pick a layout:
     research feature, timeline, project cards, columns, table, links or plain text.
   - **Add a photo** under *Top of page → Portrait photo*.
   - **Add or replace your CV** under *Top of page → CV (PDF)*. Upload a PDF and, optionally, fill in
     *CV last updated*. A **Download CV** button then appears under your name and in Contact.
     Clear the field to hide it again.
4. Click **Save**. The site updates within a minute or two.

Text formatting in the editor: `**bold**`, `*italic*`, `[link text](https://…)`.
Leave a blank line between paragraphs.

## Good to know

- **Hidden isn't private.** Hidden items don't show on the page, but they
  are still in the public `content.json` file. Keep anything confidential off
  the site until it's ready to share.
- **Section links.** "Reading as" buttons highlight sections by their *Link ID*
  (for example `research`). If you rename a Link ID, update it there too.
- **Custom domain.** Buy a domain (e.g. `shagbaor.com`), then add it under
  **Settings → Pages → Custom domain** and follow GitHub's DNS instructions.
- **Previewing on your computer.** Double-clicking `index.html` shows a
  "needs a web server" note. That's expected: the site loads `content.json`,
  which browsers only allow over the web. Check changes on the live site instead.

## New in October 2026

- **Latest news & numbers** (*Latest news & numbers* in the editor): add a news item whenever something happens. Items with an exact date get a "New" tag for three weeks.
- **Open resources**: your tools, with audience filters, key numbers, a "In class" tip and SDG badges. Add new tools here, not under Work.
- **Publications**: each item can have a plain-language summary, a one-line takeaway and a "Copy citation" button.
- **Research**: research questions, plus Ongoing / Completed / Planned status on each card.
- **SDG badges**: add goal numbers (1–17) to research cards, projects and resources.
- **French abstract**: fill *Abstract in French* to show an EN/FR switch.
- **Welcome video**: paste a YouTube link under *Top of page → Welcome video*.
- **Talks**: each talk can have a date, a link and an event photo.
- **Kind words**: a testimonials section, switched off until you add real quotes (ask colleagues, students or event hosts for permission first).
- **Speaker & press kit** (under Contact): short, medium and long bios with copy buttons, and a headshot download.
- **Light/dark switch** in the top bar.

## Licence and reuse

- **Code:** MIT License, see [`LICENSE`](LICENSE).
- **Teaching content and compiled data of the free tools:** CC BY 4.0, see [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).
- **Not covered:** LARA, the Nigeria Market Atlas, third-party data and images, personal material and other people's submissions.

To adapt a tool, download this repository (green **Code** button → **Download ZIP**), then serve the
folder from its root, for example `python3 -m http.server 8000`, and open `http://localhost:8000/[tool path]`.
The tools use root-relative paths such as `/assets/…`, so they must be served from the repository root.
Remove the GoatCounter analytics line from a page if you host your own copy.
A step-by-step guide, with how to credit each tool, is at https://shagbaor.com/reuse.html

