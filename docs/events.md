# Events System

## Overview
The events system displays upcoming Denver events on the homepage and a dedicated events page. Events auto-expire based on date.

## Locations
- **Homepage:** Events section between weather and featured cards
- **Events page:** `/events/index.html`
- **Data file:** `/data/events.json`

## Features
- **Auto-expiring:** JavaScript filters out past events by date
- **Category visuals:** Pure CSS/SVG cards (no external images needed)
- **Responsive:** 4 columns → 2 columns → 1 column

## Category Visual Cards
Events use minimalist CSS/SVG category cards instead of images.

| Category | Label | Background | Icon |
|----------|-------|------------|------|
| concert | Music | #EAE5F5 | Music note |
| festival | Festival | #F8E8DB | Celebration |
| holiday | Holiday | #E3EDF6 | Snowflake |
| sports | Sports | #DDEBE2 | Trophy |
| market | Market | #F5EEDC | Shopping bag |
| food | Dining | #F4E0DA | Utensils |
| theater | Arts | #EEE4F0 | Palette |
| outdoor | Outdoors | #E0EBDF | Mountain |
| family | Family | #F6E6EC | Heart |
| parade | Parade | #F3E8D9 | Flag |
| nightlife | Nightlife | #DFE2F1 | Moon |
| free | Free | #DDEFEA | Sparkles |
| default | Event | #E5EBF0 | Calendar |

## Data Structure

```json
{
  "events": [
    {
      "id": 1,
      "title": "Event Name",
      "description": "Short description",
      "location": "Venue, City",
      "date": "2026-12-15",
      "endDate": "2026-12-20",  // optional
      "category": "concert",
      "link": "https://external-event-page.com"
    }
  ]
}
```

## Responsive Breakpoints

| Breakpoint | Columns |
|------------|---------|
| Desktop (>1024px) | 4 columns |
| Tablet (1024px) | 2 columns |
| Mobile (768px) | 2 columns |
| Small (480px) | 1 column |

## JavaScript Functions

Located in `/script.js`:
- `initEventsWidget()` - Loads and renders events on homepage
- `getCategoryVisual(category)` - Returns CSS/SVG card HTML
- `normalizeCategory(category)` - Handles category aliases

## CSS Classes

- `.events-section` - Container (max-width: 1200px)
- `.events-grid` - Grid layout
- `.event-card` - Individual card
- `.event-card-image` - Image/visual container
- `.event-category-visual` - CSS/SVG category card
- `.event-date-badge` - Date overlay (month + day)
- `.event-card-content` - Title and description

## Adding a New Event

1. Edit `/data/events.json`
2. Add event object with required fields
3. Use valid category from list above
4. External links open in new tab automatically
5. Past events auto-hide (no manual cleanup needed)

## Ongoing Events Display

For multi-day events where the start date is in the past, the date badge shows:
- **"Now"** instead of the past month
- **"thru"** instead of the day number  
- **"[Month] [Day]"** showing the end date

Example: An event from Nov 21 - Dec 31 displays as "Now thru Dec 31" (not "Nov 21-31")

**Rule:** Never show past dates in the UI. If an event has started, show when it ends.

## Notes
- Category visuals support light/dark mode
- Hover effects: card lifts, icon scales
- Events sorted by date (soonest first)
- Homepage shows max 4 events
- Ongoing events show "Now thru [end date]" instead of past start dates
