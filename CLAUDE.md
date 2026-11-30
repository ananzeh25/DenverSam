# DenverSam - Colorado Local Guide

## Project Overview
DenverSam is a local travel and lifestyle guide for Denver and Colorado. The site features articles about destinations, events, news, and things to do. Target audience: tourists and locals looking for curated recommendations.

**Live site:** https://denversam.com  
**Google Analytics:** G-LLL4VPHMHH (Property ID: 384277476)

---

## Design Conventions

### Cloudinary Image Hosting
Base URL: `https://res.cloudinary.com/fvzpsrza/image/upload/`

| Use Case | Transformation |
|----------|----------------|
| Article hero images | `w_1200,q_auto,f_auto` |
| Featured card thumbnails | `w_800,h_500,c_fill,g_auto,q_auto,f_auto` |
| Event thumbnails | `w_400,h_250,c_fill,g_auto,q_auto,f_auto` |
| News thumbnails | `w_200,h_140,c_fill,g_auto,q_auto,f_auto` |

### Responsive Breakpoints
- Desktop: > 1024px
- Tablet: 768px - 1024px  
- Mobile: < 768px
- Small mobile: < 480px

### Typography
- Font: Inter (Google Fonts)
- Headings: 600-700 weight
- Body: 400 weight, 1.1rem, line-height 1.8

### Colors
- Primary text: #1f2937
- Secondary text: #6b7280
- Links: #2563eb
- Accent (buttons, badges): #0369a1

---

## Current Systems

### Events System (`/data/events.json`)
- **Location:** Homepage events section + `/events/` page
- **Auto-expiring:** JavaScript filters out past events by date
- **Category visuals:** Pure CSS/SVG cards (no images needed)
- **Categories:** concert, festival, holiday, sports, market, food, theater, outdoor, family, parade, nightlife, free, default
- **Color palette:** Soft pastels (Apple-style minimalist)

**To add an event:**
```json
{
  "id": 9,
  "title": "Event Name",
  "description": "Short description",
  "location": "Venue, City",
  "date": "2026-12-15",
  "endDate": "2026-12-20",  // optional
  "category": "concert",
  "link": "https://..."
}
```

### News System (`/data/news.json`)
- **Location:** Homepage news section + `/news/` page
- **Hand-picked:** Articles are manually curated, not automated
- **Thumbnail fallback:** If no `thumbnail` provided, shows gray "NO IMAGE" placeholder
- **Layout:** Source (colored, uppercase) → Title → Date
- **Responsive:** Desktop list view, tablet 2-column cards, mobile 1-column full-width cards
- **Tracking:** GA event `news_click` with title, source, category

**Card layout (mobile):**
```
┌─────────────────────┐
│    THUMBNAIL        │
│    (or NO IMAGE)    │
├─────────────────────┤
│ SOURCE              │
│ Title headline      │
│ Nov 29, 2026        │
└─────────────────────┘
```

**To add a news article:**
```json
{
  "id": 9,
  "title": "Headline here",
  "source": "9NEWS",
  "date": "2026-11-30",
  "category": "weather",
  "thumbnail": "https://...",  // optional - shows NO IMAGE if missing
  "link": "https://..."
}
```

### Instagram Embeds
- One `embed.js` script at bottom of page: `<script async src="//www.instagram.com/embed.js"></script>`
- Blockquote style: `style="width:100%; max-width:100%;"` for full-width
- Container: `.instagram-embed-container { margin: 20px 0; }`

### Quick Picks (Article Navigation)
- Used in articles (hot springs, parks) for quick category jumps
- 4 columns on desktop, 2x2 grid on mobile
- CSS class: `.quick-picks-grid`

---

## Roadmap / Ideas

### Rotating Featured Articles (Planned)
- Article bank of 30-40 articles in JSON
- Daily rotation based on date seed (everyone sees same 6 cards per day)
- Same-session replacement: clicked cards swap to new ones (sessionStorage)
- No persistent user tracking
- Track clicks via GA to identify best performers
- Future: rank/rotate based on actual click data

### News Enhancements
- [ ] Build UI to easily add news articles
- [ ] Auto-fetch thumbnails from Open Graph when adding articles
- [ ] Dashboard to view click counts from GA
- [ ] Auto-expire old news (7 days? configurable)

### Content Ideas
- Union Station photo/article
- More neighborhood guides
- Seasonal content (ski season, summer activities)
- Restaurant/brewery guides

---

## Workflow Preferences

1. **Hand-picked content** - Articles and news are manually curated, not auto-scraped
2. **No AI-generated images** - Use CSS/SVG category cards as fallbacks, real photos when available
3. **Mobile-first** - Always test responsive layouts
4. **Track everything** - GA events on clicks to measure what works
5. **Iterate based on data** - Keep what performs, expire what doesn't

---

## File Structure

```
/home/user/DenverSam/
├── index.html              # Homepage
├── style.css               # Main styles
├── script.js               # Main JS (weather, events, news, menus)
├── data/
│   ├── events.json         # Events data
│   └── news.json           # News data
├── events/
│   └── index.html          # Events listing page
├── news/
│   └── index.html          # News listing page
├── denver/
│   ├── parks/              # Parks article
│   ├── red-rocks/          # Red Rocks article
│   ├── blucifer/           # Blucifer article
│   └── ...
├── hot-springs/
│   └── near-denver/        # Hot springs article
└── media/uploads/          # Local images
```

---

## Common Tasks

### Adding a new article page
1. Create folder: `/denver/article-name/index.html`
2. Use existing article as template
3. Add to featured cards on homepage if prominent
4. Add Google Analytics tags

### Updating events
1. Edit `/data/events.json`
2. Add new events with future dates
3. Old events auto-hide (JS filters by date)

### Updating news
1. Edit `/data/news.json`
2. Add `thumbnail` if you have source image, otherwise category card is used
3. Set `status: "new"` for fresh articles

---

## Notes

- **Don't shrink Instagram embeds** - Keep `max-width: 100%` for full-width display
- **External links** - Open in new tab with `target="_blank" rel="noopener"`
- **Image fallbacks** - Always have onerror fallback for images
- **Commit attribution** - Include Claude session link in commits
