# News System

## Overview
The news system displays hand-picked Denver news headlines. Articles are manually curated and link to external news sources.

## Locations
- **Homepage:** News section below featured cards
- **News page:** `/news/index.html`
- **Data file:** `/data/news.json`

## Features
- **Hand-picked:** Articles manually curated, not auto-scraped
- **Thumbnail fallback:** Shows "NO IMAGE" gray placeholder if no thumbnail
- **GA tracking:** Clicks tracked as `news_click` events
- **Responsive:** List → 2-column cards → 1-column cards

## Card Layout

```
┌─────────────────────┐
│    THUMBNAIL        │
│    (or NO IMAGE)    │
├─────────────────────┤
│ SOURCE (blue)       │
│ Title headline here │
│ Nov 29, 2026        │
└─────────────────────┘
```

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
      "link": "https://external-news-article.com"
    }
  ]
}
```

**Fields:**
- `id` - Unique identifier
- `title` - Headline text
- `source` - News outlet name (displayed uppercase)
- `date` - Publication date (YYYY-MM-DD)
- `category` - For filtering (weather, traffic, events, local, sports, crime, business, politics)
- `thumbnail` - Optional image URL (falls back to "NO IMAGE" if missing)
- `link` - External article URL

## Thumbnail Handling

**With thumbnail:**
```json
"thumbnail": "https://res.cloudinary.com/..."
```
→ Shows image, with onerror fallback to NO IMAGE

**Without thumbnail:**
```json
// no thumbnail field
```
→ Shows gray "NO IMAGE" placeholder

**Cloudinary transformation for thumbnails:**
```
w_200,h_140,c_fill,g_auto,q_auto,f_auto
```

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

## JavaScript Functions

Located in `/script.js`:
- `initNewsWidget()` - Loads and renders news on homepage
- `getNewsThumbnail(item)` - Returns image or NO IMAGE fallback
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

1. Edit `/data/news.json`
2. Add article object with required fields
3. Include `thumbnail` if you have image URL
4. Use valid category for filtering
5. External links open in new tab

## Notes
- Source displayed in blue, uppercase
- Homepage shows max 5 articles
- News page shows all articles
- Oldest articles should be manually removed when stale
