# Devansh & Mrinalini: wedding website

A static site with no build step and no server. Open `index.html` in a browser.

## Filling in content
| What | Where |
|---|---|
| Names, dates, event times and venues, countdown start (`startsAt`), city, hashtag | `DM.data` at the top of `js/app.js` |
| Invitation wording | the `INVITATION` object at the top of `js/invitation.js` (anything left `null` shows a placeholder) |
| Couple portrait | replace `assets/couple.svg`, or add `assets/couple.png` and point `INVITATION.portrait.src` to it |
| Our Story, Travel, RSVP and FAQ text | the `CONTENT` object at the top of `js/pages.js` |

## Layout
- `js/app.js`: core: router (`#/home`, `#/events/<id>`, and so on), theme switching, scroll reveals and the intro hand-off
- `js/home.js`, `css/home.css`: opening sequence and home page
- `js/events/{mehfil,social,dance}.js` + `css/events/*.css`: the three event worlds
- `js/invitation.js`, `css/invitation.css`: the envelope and invitation card
- `js/pages.js`, `css/pages.css`: Our Story, Travel and RSVP

## Handy URL flags
`?nointro` skips the opening, `?shot` freezes all motion (for screenshots), `?introframe=5` freezes the intro at 5 s, and `?invclosed` / `?invauto` show the envelope closed / open it automatically.

## Before publishing
- RSVPs go to a Google Sheet: follow `rsvp/SETUP.md`, then paste the web app URL into `CONTENT.rsvp.endpoint` in `js/pages.js`. Until then the form is a preview and sends nothing.
- The countdown counts to `startsAt` (8 PM India time on 7 January) and is correct in every time zone.
- There is no sound anywhere, on purpose.
