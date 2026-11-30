# Featured Article Cards

## Overview
The featured article cards display curated articles on the homepage. These are the main content cards linking to full articles.

## Location
- **Homepage:** Between events section and news section
- **HTML:** `/index.html` (hardcoded, not JSON-driven)

## Current Featured Articles
1. Mile-High Outdoor Adventures (`/denver/outdoor-adventures/`)
2. Blucifer: Denver's Demon Horse (`/denver/blucifer/`)
3. Red Rocks (`/denver/red-rocks/`)
4. What They Don't Tell You About Colorado (`/colorado/fun-facts/`)
5. 8 Hot Springs Worth the Drive (`/hot-springs/near-denver/`)
6. Denver's Best Parks (`/denver/parks/`)

## Image Guidelines

**Cloudinary transformations:**
```
w_800,h_500,c_fill,g_auto,q_auto,f_auto
```

**Example URL:**
```
https://res.cloudinary.com/fvzpsrza/image/upload/w_800,h_500,c_fill,g_auto,q_auto,f_auto/v1795975259/image-name.jpg
```

## HTML Structure

```html
<a href="/denver/article-name/" class="featured-article-card">
    <div class="featured-article-image">
        <img src="https://res.cloudinary.com/..." alt="Description" loading="lazy">
    </div>
    <div class="featured-article-content">
        <h2>Article Title</h2>
        <p>Subtitle or tagline</p>
    </div>
</a>
```

## Responsive Breakpoints

| Breakpoint | Columns | Card Height |
|------------|---------|-------------|
| Desktop (>1024px) | 3 columns | 400px |
| Tablet (1024px) | 2 columns | 360px |
| Mobile (768px) | 2 columns | 280px |
| Small (480px) | 1 column | 220px |

## CSS Classes

- `.featured-article-section` - Container section
- `.featured-articles-grid` - Grid layout (max-width: 1200px)
- `.featured-article-card` - Individual card
- `.featured-article-image` - Image container
- `.featured-article-content` - Title and subtitle overlay

## Styling Notes

- Cards have rounded corners (16px)
- Hover: lifts up (-4px) with enhanced shadow
- Images use `object-fit: cover` for consistent sizing
- Content overlays bottom of card with gradient
- White text on dark gradient background

## Adding a New Featured Card

1. Edit `/index.html`
2. Add card HTML inside `.featured-articles-grid`
3. Upload image to Cloudinary with correct transformation
4. Keep titles short (1-2 lines max)
5. Subtitles should be compelling taglines

## Future Plans (Roadmap)

**Rotating Article Cards:**
- Article bank of 30-40 articles in JSON
- Daily rotation based on date seed
- Same-session replacement when clicked
- Track clicks via GA
- Rank/rotate based on performance data

See CLAUDE.md > Roadmap for details.
