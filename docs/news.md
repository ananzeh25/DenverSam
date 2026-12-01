# News System

## Overview
The news system is a **hybrid** that combines:
1. **Auto-fetched articles** from RSS feeds (Denver7, FOX31, YouTube) - expire in 7 days
2. **Editor-picked articles** manually added - expire in 30 days

GitHub Actions runs every 6 hours to fetch new articles and merge them with existing ones.

## Locations
- **Homepage:** News section below featured cards
- **News page:** `/news/index.html`
- **Data file:** `/data/news.json`

## Features
- **Hand-picked:** Articles manually curated, not auto-scraped
- **Thumbnail fallback:** Shows "NO IMAGE" gray placeholder if no thumbnail
- **Category tags:** Colored pills showing category (weather=orange, traffic=orange, etc.)
- **Status badges:** Shows "NEW" for new articles or "♥ 42" for popular articles with clicks
- **GA tracking:** Clicks tracked as `news_click` events
- **Responsive:** List → 2-column cards → 1-column cards

## Card Layout

```
┌─────────────────────────────────────────────────┐
│ THUMBNAIL │ SOURCE (blue)          │ WEATHER   │
│ (or NO    │ Title headline here    │ NEW       │
│ IMAGE)    │ Nov 29, 2026           │ or ♥ 42   │
└─────────────────────────────────────────────────┘
```

Desktop: Horizontal list layout
Tablet/Mobile: Vertical card grid

## Data Structure

```json
{
  "news": [
    {
      "id": 1,
      "title": "Headline here",
      "source": "9NEWS",
      "date": "2026-11-30",
      "category": "weather",
      "thumbnail": "https://...",  // optional
      "link": "https://external-news-article.com",
      "status": "new",             // optional: "new" shows NEW badge
      "clicks": 42                 // optional: shows ♥ 42 instead of NEW
    }
  ]
}
```

**Fields:**
- `id` - Unique identifier
- `title` - Headline text
- `source` - News outlet name (displayed uppercase)
- `date` - Publication date (YYYY-MM-DD)
- `category` - For filtering and colored tag (weather, traffic, events, local, sports, crime, business, politics)
- `thumbnail` - Optional image URL (falls back to "NO IMAGE" if missing)
- `link` - External article URL
- `status` - Optional: "new" shows green NEW badge
- `clicks` - Optional: number shows pink heart with count (♥ 42), overrides NEW badge

## Thumbnail Handling

Thumbnails come from the **external article's Open Graph image** (og:image meta tag).

### How to Get a Thumbnail

1. Visit the external article URL
2. View page source or use curl:
   ```bash
   curl -sL -A "Mozilla/5.0" "https://example.com/article" | grep -oP 'og:image[^>]*content="[^"]*"'
   ```
3. Copy the og:image URL to the `thumbnail` field

### Example Sources

| Source | OG Image Available |
|--------|-------------------|
| Visit Denver | ✓ Yes |
| Colorado Parent | ✓ Yes |
| RTD Denver | ✓ Yes |
| Westword | ✓ Yes |
| Denver Drop | ✓ Yes |
| Denverite | ✗ Blocked |
| 9NEWS | ✗ Empty |
| KDVR | ✗ Blocked |

### Rendering

**With thumbnail:**
```json
"thumbnail": "https://external-site.com/og-image.jpg"
```
→ Shows image, with onerror fallback to NO IMAGE

**Without thumbnail:**
```json
// no thumbnail field
```
→ Shows gray "NO IMAGE" placeholder

**Note:** Some sites block automated fetches (403 errors). For these, either:
- Manually copy the og:image URL from browser dev tools
- Leave thumbnail empty (shows "NO IMAGE" fallback)

## Responsive Breakpoints

| Breakpoint | Layout | Thumbnail Size |
|------------|--------|----------------|
| Desktop (>1024px) | List | 180x120px |
| Tablet (1024px) | 2-column cards | 160px height |
| Mobile (768px) | 1-column cards | 180px height |
| Small (480px) | 1-column cards | 160px height |

## CSS Classes

- `.news-section` - Container (max-width: 1200px)
- `.news-list` - List/grid container
- `.news-item` - Individual news item
- `.news-item-thumbnail` - Image container
- `.news-no-image` - Gray "NO IMAGE" fallback
- `.news-item-source` - Source name (blue, uppercase)
- `.news-item-title` - Headline
- `.news-item-date` - Publication date
- `.news-item-actions` - Container for category tag and badge
- `.news-category-tag` - Colored category pill
- `.news-status-badge` - NEW or heart badge

## Category Tag Colors

| Category | Background | Text |
|----------|------------|------|
| weather | #fef3c7 (amber) | #92400e |
| traffic | #ffedd5 (orange) | #c2410c |
| local | #dbeafe (blue) | #1e40af |
| events | #e0e7ff (indigo) | #4338ca |
| sports | #dcfce7 (green) | #166534 |
| business | #f3e8ff (purple) | #7c3aed |
| crime | #fee2e2 (red) | #991b1b |
| politics | #e2e8f0 (slate) | #475569 |

## JavaScript Functions

Located in `/script.js`:
- `initNewsWidget()` - Loads and renders news on homepage
- `getNewsThumbnail(item)` - Returns image or NO IMAGE fallback
- `getNewsStatusBadge(item)` - Returns NEW badge or heart with clicks
- `trackNewsClick(title, source, category)` - GA tracking

## Google Analytics Tracking

Every click fires:
```javascript
gtag('event', 'news_click', {
    'event_category': 'News',
    'event_label': title,
    'news_source': source,
    'news_category': category
});
```

## News Page Filters

The `/news/` page has filter buttons:
- All News
- Weather
- Traffic
- Events
- Local

Filtering is done client-side based on `category` field.

## Adding a News Article

1. Find news article on external site (9NEWS, Denverite, Westword, etc.)
2. Copy the article URL
3. Get the og:image URL from the article (view source or curl)
4. Edit `/data/news.json`
5. Add article object:
   ```json
   {
     "id": 9,
     "title": "Article headline here",
     "source": "9NEWS",
     "date": "2026-12-01",
     "category": "weather",
     "thumbnail": "https://og-image-url...",
     "link": "https://article-url...",
     "status": "new"
   }
   ```
6. If no og:image available, omit `thumbnail` field (shows "NO IMAGE")
7. Set appropriate `category` for filtering
8. External links open in new tab automatically

## Hybrid System Architecture

```
GitHub Actions (every 6 hours)
         │
         ▼
┌─────────────────────────────────┐
│   scripts/fetch-news.js        │
│   - Fetch RSS from 3 sources   │
│   - Merge with existing        │
│   - Apply expiration rules     │
│   - Limit to 30 articles       │
└─────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│      /data/news.json           │
│  ┌───────────┬───────────────┐ │
│  │  EDITOR   │     AUTO      │ │
│  │  (30 day) │   (7 day)     │ │
│  │  PICK     │   expires     │ │
│  └───────────┴───────────────┘ │
└─────────────────────────────────┘
```

### RSS Sources (Auto)

| Source | Feed URL | Category |
|--------|----------|----------|
| Denver7 | denver7.com/news/local-news.rss | local |
| FOX31 | kdvr.com/news/feed/ | local |
| YouTube | Channel UC72nbKQLSDyiSARhg0Ywj4w | videos |

### Expiration Rules

| Type | Lifespan | Badge |
|------|----------|-------|
| Editor (manual) | 5 days | Blue "PICK" |
| Auto (RSS) | 5 days | - |
| Clicked articles | 5 days | Pink "♥" |

### Article Ordering

1. **Interleaved**: Editor/clicked articles alternate with auto articles
2. **Source spread**: Same source doesn't stack (Denver7 → FOX31 → 9NEWS → Denver7...)
3. **Max 50 articles** on news page

### Running the Fetch Script

**Automatic:** GitHub Actions runs every 6 hours

**Manual:**
```bash
node scripts/fetch-news.js
```

### Data Structure (Hybrid)

```json
{
  "id": "auto-denver7-abc123",    // auto-generated for RSS
  "title": "Headline",
  "source": "Denver7",
  "date": "2026-11-30",
  "category": "local",
  "thumbnail": "https://...",
  "link": "https://...",
  "type": "auto",                  // "auto" or "editor"
  "addedAt": "2026-11-30T10:00:00Z",
  "expiresAt": "2026-12-07T10:00:00Z"
}
```

## News Page Design (Mobile-First)

The `/news/` page is optimized for mobile with a Google News-style layout:

1. **Header**: Back arrow + logo (mobile only)
2. **Today's Weather**: Compact widget with temp, condition, sunrise/sunset
3. **Filter Pills**: Horizontal scroll (All, Local, Weather, Traffic, Events, Sports, Videos)
4. **News Cards**: Full-width images, edge-to-edge on mobile

### No-Image Fallback

Instead of intrusive "NO IMAGE" text, uses a subtle gradient with a small image icon:
- Light gray gradient background
- Small SVG image placeholder icon
- Minimal visual impact

## Notes
- Homepage shows max 5 active articles
- News page shows up to 50 articles
- Expired articles are automatically filtered out
- Editor articles show blue "PICK" badge
- Clicked articles show pink "♥" badge
- Thumbnails are optional - falls back to subtle placeholder
- Sources spread out (no stacking same source)
- Editor/clicked alternate with auto articles
