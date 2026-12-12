# IEC, GMCH-32 Chandigarh: help for investigators

A public help website for investigators who submit research to the Institutional Ethics Committee (IEC) of Government Medical College & Hospital, Sector 32, Chandigarh. It follows the IEC SOP Manual and Forms and Templates, version 2.0, adopted on 12.12.2026 and in force from 15.12.2026. Where the site and an SOP differ, the SOP applies.

The site is plain HTML, CSS and JavaScript. It has no login, no build step, and loads nothing from other websites, so the whole folder can be copied as it is to the GMCH website or to any web server.

## Pages

| File | Content |
|---|---|
| `index.html` | Home page and key facts |
| `route.html` | Review route finder, following Figure 11.1 of SOP 11 |
| `checklist.html` | Checklist builder (printable list of documents, by F-18 item) |
| `forms.html` | Forms and templates for download |
| `submit.html` | How to submit, step by step, and which Thesis Review Committee covers each department |
| `after-approval.html` | Study start, amendments, deviations, SAEs (including SUGAM), progress and final reports |
| `consent.html` | Information sheets, consent, assent, translations, audio-video recording, waiver |
| `calendar.html` | IEC meeting dates and last dates to submit |
| `faq.html` | Frequently asked questions |
| `contact.html` | IEC office and links to ICMR, CDSCO, CTRI, SUGAM and the ethics committee registry |
| `changes.html` | What changed on 15.12.2026, and which old documents are replaced |

Supporting files are in `assets/` (stylesheet, scripts, Figure 11.1) and `downloads/` (the investigator package: 28 Word files and one ZIP).

## Common updates

**Meeting dates.** Open `assets/meetings.js` and add one line per meeting between the square brackets, in the form `{ date: '2027-01-16', note: '' },`. The last date to submit (21 days before) is worked out automatically. Use `note` for anything special, such as a thesis-review meeting.

**Forms.** Replace the file in `downloads/` with the new version under the same file name, and rebuild the ZIP if the package changes. If a file name changes, update the links in `forms.html` and the `FILES` list at the top of `assets/checklist.js`.

**Thesis Review Committees.** The department allocation is the table under "Which Thesis Review Committee reviews my thesis?" in `submit.html`. Update it when the Academic Branch issues a new order. Only departments are shown, not member names.

**Text.** Each page is a complete HTML file and can be edited directly. The header, menu and footer are repeated in every page, so a change to them must be made in every file. Update "Page last updated" in the footer when you change a page.

## Publishing

On GitHub, the site is published with GitHub Pages from the `main` branch, root folder. To move it to the GMCH website, copy every file and folder (including `assets/` and `downloads/`) to one folder on the web server. All links are relative, so no change is needed.
