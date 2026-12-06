# News System

## Overview

The news system is a **hybrid** that combines:
1. **Editor-picked articles** - manually curated news (max 30)
2. **Auto-fetched articles** - from RSS feeds (max 30)

**Total limit: 60 articles maximum**

Both types expire based on age. GitHub Actions runs every 6 hours to fetch new articles and enforce limits.

## Article Limits

| Type | Max Articles | Expiration |
|------|--------------|------------|
| Editor (manual) | 30 | 5 days from added |
| Feed (auto RSS) | 30 | 5 days from added |
| **Total** | **60** | — |

When limits are exceeded:
- Oldest articles are removed first
- Expired articles are removed regardless of count
- Editor and feed counts are tracked separately

## Locations

- **Homepage:** News section below featured cards (shows 5 articles)
- **News page:** `/news/index.html` (shows all active articles)
- **Data file:** `/data/news.json`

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
      "thumbnail": "https://...",
      "link": "https://external-news-article.com",
      "type": "editor",
      "addedAt": "2026-11-30T10:00:00Z",
      "expiresAt": "2026-12-05T10:00:00Z"
    }
  ],
  "config": {
    "maxArticles": 60,
    "maxEditorArticles": 30,
    "maxFeedArticles": 30,
    "editorExpireDays": 5,
    "feedExpireDays": 5
  },
  "lastUpdated": "2026-12-01T15:00:00Z"
}
```

### Required Fields

| Field | Description |
|-------|-------------|
| `id` | Unique identifier (number for editor, string for auto) |
| `title` | Headline text |
| `source` | News outlet name |
| `date` | Publication date (YYYY-MM-DD) |
| `category` | For filtering (weather, traffic, local, national, world, events, sports, videos) |
| `link` | External article URL |
| `type` | **"editor"** or **"auto"** |
| `addedAt` | ISO timestamp when added |
| `expiresAt` | ISO timestamp when it expires |

### Optional Fields

| Field | Description |
|-------|-------------|
| `thumbnail` | Image URL (falls back to gradient placeholder) |
| `status` | "new" shows NEW badge |
| `clicks` | Number shows ♥ badge |

## Expiration Logic

Articles expire based on `expiresAt` timestamp:

```
Editor article added → expiresAt = addedAt + 5 days
Feed article added   → expiresAt = addedAt + 5 days
```

The fetch script:
1. Removes all articles past their `expiresAt`
2. Counts remaining editor vs feed articles
3. If over limit, removes oldest first (by `addedAt`)
4. Enforces: max 30 editor, max 30 feed, max 60 total

## Architecture

```
GitHub Actions (every 6 hours)
         │
         ▼
┌─────────────────────────────────────────┐
│       scripts/fetch-news.js             │
│  1. Fetch RSS from sources              │
│  2. Load existing news.json             │
│  3. Remove expired articles             │
│  4. Merge new articles                  │
│  5. Enforce limits (30/30/60)           │
│  6. Save updated news.json              │
└─────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│          /data/news.json                │
│  ┌─────────────┬─────────────────────┐  │
│  │   EDITOR    │        FEED         │  │
│  │   max 30    │       max 30        │  │
│  │  (5 days)   │      (5 days)       │  │
│  └─────────────┴─────────────────────┘  │
│              TOTAL: max 60              │
└─────────────────────────────────────────┘
```

## RSS Sources (Feed)

| Source | Feed URL | Category |
|--------|----------|----------|
| Denver7 | denver7.com/news/local-news.rss | local |
| FOX31 | kdvr.com/news/feed/ | local |
| 9NEWS YouTube | Channel UC72nbKQLSDyiSARhg0Ywj4w | videos |

## Categories

| Category | Tag Color | Use For |
|----------|-----------|---------|
| weather | Amber | Weather forecasts, alerts |
| traffic | Orange | Road conditions, accidents |
| local | Blue | Denver metro news |
| events | Indigo | Concerts, festivals |
| sports | Green | Broncos, Nuggets, Rockies |
| videos | Red | YouTube clips |

## Adding an Editor Article

1. Find news article on external site
2. Get the og:image URL (view source or browser dev tools)
3. Edit `/data/news.json`
4. Add article with `type: "editor"`:

```json
{
  "id": 12,
  "title": "Article headline here",
  "source": "9NEWS",
  "date": "2026-12-02",
  "category": "local",
  "thumbnail": "https://og-image-url...",
  "link": "https://article-url...",
  "type": "editor",
  "addedAt": "2026-12-02T10:00:00Z",
  "expiresAt": "2026-12-07T10:00:00Z"
}
```

**Tip:** Calculate `expiresAt` as 5 days after `addedAt`.

## Thumbnail Handling

Thumbnails come from the article's Open Graph image (`og:image` meta tag).

### How to Get a Thumbnail

```bash
curl -sL -A "Mozilla/5.0" "https://example.com/article" | grep -oP 'og:image[^>]*content="\K[^"]*'
```

### Sources with OG Images

| Source | OG Image |
|--------|----------|
| Visit Denver | ✓ Yes |
| Colorado Parent | ✓ Yes |
| Westword | ✓ Yes |
| RTD Denver | ✓ Yes |
| Denver7 | ✓ Sometimes |
| 9NEWS | ✗ Empty |
| Denverite | ✗ Blocked |

**No thumbnail?** Omit the field - shows a gradient placeholder.

## Card Display

### Badges

| Badge | Condition | Color |
|-------|-----------|-------|
| PICK | `type: "editor"` | Blue |
| NEW | `status: "new"` | Green |
| ♥ 42 | `clicks: 42` | Pink |

### Layout

| Viewport | Layout |
|----------|--------|
| Mobile (<768px) | Full-width cards, edge-to-edge |
| Tablet (768-1024px) | 2-column grid, centered |
| Desktop (>1024px) | 3-column grid, centered |

## News Page Features

1. **Weather Widget** - Current Denver conditions
2. **Filter Tabs** - All, Local, Weather, Traffic, Events, Sports, Videos
3. **Empty Tab Hiding** - Tabs with no articles are hidden
4. **Share Button** - Native share or copy to clipboard
5. **Swipe Navigation** - Swipe to return to homepage (mobile)

## Google Analytics Tracking

Clicks tracked as:
```javascript
gtag('event', 'news_click', {
  'event_category': 'News',
  'event_label': title,
  'news_source': source,
  'news_category': category
});
```

## Running the Fetch Script

**Automatic:** GitHub Actions every 6 hours

**Manual:**
```bash
node scripts/fetch-news.js
```

## Config Reference

In `news.json`:

```json
"config": {
  "maxArticles": 60,
  "maxEditorArticles": 30,
  "maxFeedArticles": 30,
  "editorExpireDays": 5,
  "feedExpireDays": 5
}
```

| Setting | Default | Description |
|---------|---------|-------------|
| maxArticles | 60 | Total article limit |
| maxEditorArticles | 30 | Editor picks limit |
| maxFeedArticles | 30 | RSS feed limit |
| editorExpireDays | 5 | Days until editor article expires |
| feedExpireDays | 5 | Days until feed article expires |

## Display Order (Interleaved)

Articles are displayed in an **alternating pattern**: editor, feed, editor, feed...

```
1. Editor (newest)
2. Feed (newest)
3. Editor (2nd newest)
4. Feed (2nd newest)
5. Editor (3rd newest)
6. Feed (3rd newest)
...continues until one type runs out, then continues with remaining type
```

**Example with 5 editor and 8 feed articles:**
```
E1, F1, E2, F2, E3, F3, E4, F4, E5, F5, F6, F7, F8
```

Each type is sorted by `addedAt` (newest first) before interleaving.

## Notes

- Homepage shows max 5 active articles (interleaved)
- News page shows all active articles up to 60 (interleaved)
- Expired articles filtered out client-side via `filterActiveNews()`
- Interleaving done client-side via `interleaveNews()`
- Articles open in new tab (`target="_blank"`)
