# DenverSam - Colorado Local Guide

## Project Overview
DenverSam is a local travel and lifestyle guide for Denver and Colorado. The site features articles about destinations, events, news, and things to do. Target audience: tourists and locals looking for curated recommendations.

**Live site:** https://denversam.com  
**Google Analytics:** G-LLL4VPHMHH (Property ID: 384277476)

---

## Documentation

Detailed documentation for each system:

| System | Documentation | Data File |
|--------|---------------|-----------|
| Events | [docs/events.md](docs/events.md) | `/data/events.json` |
| Featured Cards | [docs/featured-cards.md](docs/featured-cards.md) | Hardcoded in `index.html` |
| News | [docs/news.md](docs/news.md) | `/data/news.json` |

**Always read the relevant doc before making changes to these sections.**

---

## Quick Reference

### Events (CSS/SVG category cards)
```json
{ "id": 1, "title": "Event", "description": "...", "location": "...", 
  "date": "2026-12-15", "category": "concert", "link": "https://..." }
```
Categories: concert, festival, holiday, sports, market, food, theater, outdoor, family, parade, nightlife, free

### News (NO IMAGE fallback)
```json
{ "id": 1, "title": "Headline", "source": "9NEWS", "date": "2026-11-30",
  "category": "weather", "thumbnail": "https://...", "link": "https://..." }
```
Layout: Source (blue) → Title → Date. Thumbnail optional.

### Featured Cards
Hardcoded in `index.html`. Use Cloudinary: `w_800,h_500,c_fill,g_auto,q_auto,f_auto`

---

## Design Conventions

### Cloudinary Image Hosting
Base URL: `https://res.cloudinary.com/fvzpsrza/image/upload/`

| Use Case | Transformation |
|----------|----------------|
| Article hero | `w_1200,q_auto,f_auto` |
| Featured cards | `w_800,h_500,c_fill,g_auto,q_auto,f_auto` |
| News thumbnails | `w_200,h_140,c_fill,g_auto,q_auto,f_auto` |

### Responsive Breakpoints (Consistent Across All Sections)

| Breakpoint | Events | Featured | News |
|------------|--------|----------|------|
| Desktop (>1024px) | 4 columns | 3 columns | List |
| Tablet (1024px) | 2 columns | 2 columns | 2 columns |
| Mobile (768px) | 2 columns | 2 columns | 1 column |
| Small (480px) | 1 column | 1 column | 1 column |

**Max-width:** All sections use `max-width: 1200px`

### Typography & Colors
- Font: Inter (Google Fonts)
- Primary text: #1f2937
- Secondary text: #6b7280
- Links/Accent: #0369a1

---

## Roadmap / Ideas

### Rotating Featured Articles (Planned)
- Article bank of 30-40 articles in JSON
- Daily rotation based on date seed
- Same-session replacement when clicked (sessionStorage)
- Track clicks via GA to identify best performers

### News Enhancements
- [ ] Build UI to easily add news articles
- [ ] Auto-fetch thumbnails from Open Graph
- [ ] Dashboard to view click counts from GA
- [ ] Auto-expire old news

---

## Workflow Preferences

1. **Hand-picked content** - Articles and news are manually curated
2. **No AI-generated images** - Use CSS/SVG cards or real photos
3. **Mobile-first** - Always test responsive layouts
4. **Track everything** - GA events on clicks
5. **Iterate based on data** - Keep what performs, expire what doesn't

---

## File Structure

```
/home/user/DenverSam/
├── CLAUDE.md               # This file (project overview)
├── docs/
│   ├── events.md           # Events system documentation
│   ├── featured-cards.md   # Featured cards documentation
│   └── news.md             # News system documentation
├── index.html              # Homepage
├── style.css               # Main styles
├── script.js               # Main JS
├── data/
│   ├── events.json         # Events data
│   └── news.json           # News data
├── events/index.html       # Events page
├── news/index.html         # News page
├── denver/                 # Denver articles
├── hot-springs/            # Hot springs articles
└── media/uploads/          # Local images
```

---

## Notes

- **Instagram embeds:** Keep `max-width: 100%` for full-width
- **External links:** Use `target="_blank" rel="noopener"`
- **Commit attribution:** Include Claude session link
