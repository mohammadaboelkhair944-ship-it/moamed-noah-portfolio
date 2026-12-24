# Moamed Noah portfolio

## Run it
Open the folder in VS Code and use "Live Server", or run `python -m http.server` and visit http://localhost:8000.
Opening index.html by double-click works, except the projects list (browsers block reading JSON from a file).

## Fill in your details
- Email, WhatsApp number, location, and social links: `js/config.js` (empty social URLs are hidden automatically)
- Projects: `data/projects.json` (status badges style `Completed`, `In Progress`, and `Concept`; `"link"` is optional and must start with `http`)
- Football Match Gallery: `data/matches.json` (supports multiple real photos per match; shows an empty state until matches are added)
- Journey & Football Career: edit the content in `index.html`

### Adding a match to `data/matches.json`
```json
{
  "matches": [
    {
      "title": "vs. Opponent Name",
      "opponent": "Opponent Name",
      "date": "YYYY-MM-DD",
      "venue": "Stadium or Pitch, City",
      "competition": "League / Cup / Friendly",
      "team": "CAPSI – 2009 Age Group",
      "position": "Left Back",
      "result": "",
      "highlight": "Short honest note about your role or moment in the match.",
      "photos": [
        {
          "src": "assets/matches/match-1-action.webp",
          "alt": "Action photo from the match",
          "caption": "Optional caption shown in the lightbox."
        }
      ]
    }
  ]
}
```

## Notes
- The contact form opens WhatsApp with the visitor's message prefilled using the `whatsapp` number in `js/config.js`. It does not send by itself.
- No libraries. Animations are plain CSS and JavaScript.
- Headings use Montserrat (bundled, SIL Open Font License). Body text uses Manrope from Google Fonts.
