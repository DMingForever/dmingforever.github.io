# Connecting the RSVP form to a Google Sheet (about 5 minutes)

Every RSVP from the website becomes a row in a Google Sheet you own. If a guest submits again with the same email, their row is updated instead of duplicated.

## 1. Create the sheet
1. Go to <https://sheets.new> while signed in to the Google account that should own the replies.
2. Name it, for example **D&M Wedding RSVPs**.

## 2. Add the script
1. In the sheet, open **Extensions → Apps Script**.
2. Delete everything in `Code.gs` and paste in the whole contents of `rsvp/Code.gs` from this folder.
3. Click **Save** (the disk icon). Name the project, for example **D&M RSVP**.
4. Optional: choose `setup` in the function dropdown and click **Run**. This creates the **RSVPs** tab and headers now; otherwise they appear with the first reply.
   - Google asks for permission. Choose your account. If it says *"Google hasn't verified this app"*, click **Advanced → Go to D&M RSVP**. It's your own script, so this is expected. Then click **Allow**.

## 3. Publish it as a web app
1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and choose **Web app**.
3. Set:
   - **Execute as:** *Me*
   - **Who has access:** *Anyone* (guests aren't signed in to Google, so this is required. They can only add a reply. They can't see the sheet.)
4. Click **Deploy** and authorise again if asked.
5. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.

## 4. Connect the website
Open `js/pages.js` and paste the URL into the `endpoint` line near the top:

```js
rsvp: {
  endpoint: "https://script.google.com/macros/s/AKfy…/exec",
```

Or just send me the URL and I'll do it. While you're there, you can also fill in `respondBy` (the reply-by date) and `contact`.

## 5. Test it
Open the site, send a test RSVP, and check that a row appears in the **RSVPs** tab. Delete the test row afterwards.

## Good to know
- **Changing the script later:** use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. That keeps the same URL. A *New deployment* would create a new URL.
- **Spam:** a hidden trap field quietly drops most bots.
- **Privacy:** replies (names, emails, dietary needs) live only in your Google Sheet. Share the sheet only with people who should see it.
- **Who's coming to what:** there's one column per celebration, so a filter on "D&M Mehfil Night = Yes" plus a sum of **Guests** gives a headcount per event.
