# Drone Bot Club official website

Responsive site: Home, Members, Sponsors, Support (donation.html), Partnership, Member login.

## Design
- Flowing, non-boxy layout: round achievement badges, floating pills, open list rows, curved section bands, soft-edged panels.
- Animated logo: spinning-coin intro, orbit rings with orbiting dots, radar sweep, breathing glow, light sweep, floating motion and pointer parallax. A short splash intro plays once per browser session on the Home page. The header logo has a spinning ring and turns on hover.
- Motion respects prefers-reduced-motion; pointer tilt is disabled on touch devices. On phones the three page buttons become a bottom tab bar.
- Fonts (Chakra Petch, Manrope) load from Google Fonts; system fonts are used as fallback.

## Donation levels
Bronze (<₹2K), Silver (>₹3K), Gold (>₹5K), Platinum (>₹10K), Diamond (>₹15K), each with its benefits, are in donation.html (search for `class="tiers"`). The "Choose" buttons fill the Support level in the form. If you change level names, update the `supportLevel` dropdown in donation.html AND the allowed list in apps-script/Code.gs, then redeploy the Apps Script.

## Faculty advisors (Home page)
Edit `advisors.js` to add or change faculty advisors (name, role, phone, optional photo, info, email). The page is still the file `donation.html`; only its visible name is now "Support".

## Gallery and Notices (Home page, under the hero)
- **Photos and posters:** upload the image into `assets/gallery/`, then add one line to `gallery.js`, for example `{ file: "my-photo.jpg", caption: "Workshop day" },`. The order in the file is the order on the site. If the list is empty the gallery hides itself. The 3 `sample-*.jpg` files and their lines are placeholders; delete them when real photos are added.
- **Notice bar:** edit `notices.js`. Each notice can have text, date, tag, link and an optional `until` date after which it disappears by itself. One notice shows as a fixed line, two or more scroll across the bar. If there are no notices the bar hides itself.
- Neither file needs any design change. `home.js` draws both sections from those two files.

## Members page and Member login
- members.html shows the active club members. Edit the MEMBERS list at the top of members.js to add people (name, role, photo, info, skills, links). Put photos in assets/members/.
- member-login.html is a login page design only. It is not connected to anything, so no password is checked, stored or sent. A real login needs a backend (for example Google Apps Script with a members sheet).

## Logos
Sponsor posters are no longer used. Sponsors are shown as logos (assets/eionic-logo.svg, assets/logixair-logo.png). The NIDAR logo (assets/nidar-logo.png) appears on the NIDAR achievements.

## Payment options (Donation page)
1. Scan QR: a clean, cropped copy of the club QR (assets/drone-bot-club-upi-qr-clean.png, scan-tested). The full original is still linked.
2. UPI app: a button that opens the donor's UPI app with the payee filled in (works on phones). If the donor types an amount in the form, it is added to the request.
3. UPI ID: shows the UPI ID with a Copy button.
The UPI ID and payee name were read from the supplied QR itself. To change them, edit the UPI link and the UPI ID in donation.html.

## Form storage under your admin account

The forms save to three separate tabs in one private Google spreadsheet:
- Donations
- Sponsors
- Partnerships

The Google account that creates the spreadsheet and deploys the Apps Script owns the records and the private Drive folder for donation proofs. Use your admin account for these steps; there is no need to put your email or password in the website code.

1. Sign in to the Google account you want to use as admin and create a private Google Sheet.
2. In that Sheet, choose Extensions → Apps Script.
3. Open apps-script/Code.gs in this project, copy its contents into the Apps Script editor, and save.
4. Choose Deploy → New deployment → Web app. Set Execute as to your account and Who has access to Anyone, then deploy and approve the Google Sheets and Drive permissions.
5. Copy the Web App URL. In script.js, replace the empty value in FORM_ENDPOINT with that URL.
6. Publish index.html, donation.html, sponsors.html, partnership.html, styles.css, script.js, and the complete assets folder at the root of a GitHub Pages repository. Keep apps-script/Code.gs for setup; it does not need to be part of the public site.
7. After connecting the endpoint, submit one small entry to each form and confirm that each entry appears in its matching tab. If you upload donation proof, confirm it appears in the private Drive folder named Drone Bot Club Payment Proofs.

Keep the spreadsheet and Drive folder private. The public website submits only form entries; it does not give visitors access to your records. The QR is static, so donors enter the amount themselves in their UPI app. The club must verify payments manually.

The UPI QR visibly shows the recipient name Hrushikesh Vijay Jadhav. Confirm that this is the intended account for club donations before publishing publicly.

The achievements shown on Home are taken from the official brochure; no year was printed there. Sponsor/contact details are based on the sponsor brochure and the details provided by the club admin.



## Dark / light theme
The round sun/moon button in the header switches theme. The choice is remembered per browser (`localStorage`, key `dbc-theme`). Dark is the default. Light colours live in the last block of `styles.css` under `:root[data-theme="light"]`.

## Menu, Projects and Collaboration
- Menu order: Home, Team (members.html), Projects, Support us (Sponsor / Partnership / Donation), Collaboration.
- `projects.js` holds the list of projects shown on projects.html. Add a project by copying one block.
- collaboration.html has Social, Media, Event and Project collaboration. Its buttons open WhatsApp using WHATSAPP_NUMBER in script.js.
- The college logo is assets/geca-logo.png. The footer map on the Home page is a Google Maps embed (see FOOT_HOME in the build script, or search for "footer-map" in index.html).
