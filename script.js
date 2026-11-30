/**
 * Denver Sam - Colorado Local Guide
 * Main JavaScript file
 * Handles weather, news feeds, Instagram embeds, and mobile menu
 */

document.addEventListener('DOMContentLoaded', function() {
    initMobileMenu();
    initWeatherWidget();
    initNewsFeed();
    initInstagramEmbeds();
    initSmoothScrolling();
    initEventsWidget();
    initNewsWidget();
});

/**
 * Mobile Menu Handler
 */
function initMobileMenu() {
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileMenuClose = document.querySelector('.mobile-menu-close');
    const mobileMenuLinks = document.querySelectorAll('.mobile-menu nav a');

    if (!mobileMenuToggle || !mobileMenu || !mobileMenuClose) return;

    mobileMenuToggle.addEventListener('click', function() {
        mobileMenu.classList.add('active');
        mobileMenu.setAttribute('aria-hidden', 'false');
        mobileMenuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        mobileMenuClose.focus();
    });

    function closeMobileMenu() {
        mobileMenu.classList.remove('active');
        mobileMenu.setAttribute('aria-hidden', 'true');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        mobileMenuToggle.focus();
    }

    mobileMenuClose.addEventListener('click', closeMobileMenu);

    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    mobileMenu.addEventListener('click', function(e) {
        if (e.target === mobileMenu) {
            closeMobileMenu();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });
}

/**
 * Weather Widget - OpenWeatherMap Integration
 * Note: You'll need to add your API key
 */
const OPENWEATHER_API_KEY = 'f2e448edda185831ee6151bbffec8c5e';

const COLORADO_CITIES = [
    { name: 'Denver', lat: 39.7392, lon: -104.9903 }
];

async function initWeatherWidget() {
    const container = document.getElementById('weather-container');
    if (!container) return;

    // If no API key is set, show placeholder
    if (OPENWEATHER_API_KEY === 'YOUR_API_KEY_HERE') {
        container.innerHTML = generatePlaceholderWeather();
        return;
    }

    try {
        const city = COLORADO_CITIES[0];
        const [currentWeather, forecast] = await Promise.all([
            fetchWeather(city),
            fetchForecast(city)
        ]);

        if (currentWeather) {
            container.innerHTML = generateWeatherWidget(currentWeather, forecast);
        } else {
            container.innerHTML = generatePlaceholderWeather();
        }
    } catch (error) {
        console.error('Weather fetch error:', error);
        container.innerHTML = generatePlaceholderWeather();
    }
}

async function fetchWeather(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lon}&appid=${OPENWEATHER_API_KEY}&units=imperial`
        );

        if (!response.ok) throw new Error('Weather API error');

        const data = await response.json();
        return {
            city: city.name,
            temp: Math.round(data.main.temp),
            feelsLike: Math.round(data.main.feels_like),
            humidity: data.main.humidity,
            wind: Math.round(data.wind.speed),
            description: data.weather[0].description,
            icon: getWeatherEmoji(data.weather[0].main)
        };
    } catch (error) {
        console.error(`Error fetching weather for ${city.name}:`, error);
        return null;
    }
}

async function fetchForecast(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${city.lat}&lon=${city.lon}&appid=${OPENWEATHER_API_KEY}&units=imperial`
        );

        if (!response.ok) throw new Error('Forecast API error');

        const data = await response.json();

        // Get one forecast per day (noon time)
        const dailyForecasts = [];
        const seenDays = new Set();

        for (const item of data.list) {
            const date = new Date(item.dt * 1000);
            const dayKey = date.toDateString();

            if (!seenDays.has(dayKey) && date.getHours() >= 11 && date.getHours() <= 14) {
                seenDays.add(dayKey);
                dailyForecasts.push({
                    day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                    temp: Math.round(item.main.temp),
                    icon: getWeatherEmoji(item.weather[0].main)
                });
            }

            if (dailyForecasts.length >= 5) break;
        }

        return dailyForecasts;
    } catch (error) {
        console.error('Error fetching forecast:', error);
        return null;
    }
}

function getWeatherEmoji(condition) {
    const conditions = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Fog': '🌫️',
        'Haze': '🌫️'
    };
    return conditions[condition] || '🌤️';
}

function generateWeatherWidget(data, forecast) {
    let forecastHtml = '';
    if (forecast && forecast.length > 0) {
        forecastHtml = `
            <div class="weather-forecast">
                ${forecast.map(day => `
                    <div class="forecast-day">
                        <div class="forecast-day-name">${day.day}</div>
                        <div class="forecast-icon">${day.icon}</div>
                        <div class="forecast-temp">${day.temp}°</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    return `
        <div class="weather-widget">
            <div class="weather-main">
                <div class="weather-icon">${data.icon}</div>
                <div class="weather-temp-block">
                    <div class="weather-city">${data.city}</div>
                    <div class="weather-temp">${data.temp}°F</div>
                    <div class="weather-desc">${data.description}</div>
                </div>
            </div>
            <div class="weather-details">
                <div class="weather-detail-item">
                    <div class="weather-detail-label">Feels Like</div>
                    <div class="weather-detail-value">${data.feelsLike}°F</div>
                </div>
                <div class="weather-detail-item">
                    <div class="weather-detail-label">Humidity</div>
                    <div class="weather-detail-value">${data.humidity}%</div>
                </div>
                <div class="weather-detail-item">
                    <div class="weather-detail-label">Wind</div>
                    <div class="weather-detail-value">${data.wind} mph</div>
                </div>
            </div>
            ${forecastHtml}
        </div>
    `;
}

function generatePlaceholderWeather() {
    const placeholderForecast = [
        { day: 'Mon', temp: 52, icon: '☀️' },
        { day: 'Tue', temp: 48, icon: '🌤️' },
        { day: 'Wed', temp: 55, icon: '☀️' },
        { day: 'Thu', temp: 45, icon: '☁️' },
        { day: 'Fri', temp: 50, icon: '🌤️' }
    ];

    return `
        <div class="weather-widget">
            <div class="weather-main">
                <div class="weather-icon">☀️</div>
                <div class="weather-temp-block">
                    <div class="weather-city">Denver</div>
                    <div class="weather-temp">55°F</div>
                    <div class="weather-desc">Sunny</div>
                </div>
            </div>
            <div class="weather-details">
                <div class="weather-detail-item">
                    <div class="weather-detail-label">Feels Like</div>
                    <div class="weather-detail-value">52°F</div>
                </div>
                <div class="weather-detail-item">
                    <div class="weather-detail-label">Humidity</div>
                    <div class="weather-detail-value">35%</div>
                </div>
                <div class="weather-detail-item">
                    <div class="weather-detail-label">Wind</div>
                    <div class="weather-detail-value">8 mph</div>
                </div>
            </div>
            <div class="weather-forecast">
                ${placeholderForecast.map(day => `
                    <div class="forecast-day">
                        <div class="forecast-day-name">${day.day}</div>
                        <div class="forecast-icon">${day.icon}</div>
                        <div class="forecast-temp">${day.temp}°</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

/**
 * News Feed Aggregator
 * Uses RSS feeds from multiple Colorado sources
 */
const NEWS_SOURCES = [
    {
        name: 'YouTube',
        url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.youtube.com/feeds/videos.xml?channel_id=UC72nbKQLSDyiSARhg0Ywj4w',
        category: 'videos'
    },
    {
        name: 'Denver7',
        url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.denver7.com/news/local-news.rss',
        category: 'news'
    },
    {
        name: 'FOX31',
        url: 'https://api.rss2json.com/v1/api.json?rss_url=https://kdvr.com/news/feed/',
        category: 'news'
    }
];

async function initNewsFeed() {
    const container = document.getElementById('news-container');
    if (!container) return;

    try {
        // Fetch from multiple sources
        const newsPromises = NEWS_SOURCES.map(source => fetchNews(source));
        const results = await Promise.all(newsPromises);

        // Flatten and combine all news items
        let allNews = results
            .filter(result => result !== null)
            .flat()
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 6); // Limit to 6 items

        if (allNews.length === 0) {
            // Show placeholder if no feeds available
            allNews = getPlaceholderNews();
        }

        container.innerHTML = allNews.map(item => generateNewsCard(item)).join('');
    } catch (error) {
        console.error('News fetch error:', error);
        container.innerHTML = getPlaceholderNews().map(item => generateNewsCard(item)).join('');
    }
}

async function fetchNews(source) {
    try {
        const response = await fetch(source.url);
        if (!response.ok) throw new Error('Feed fetch failed');

        const data = await response.json();

        if (data.status !== 'ok' || !data.items) return null;

        // Use feed title for YouTube channels, otherwise use configured source name
        let channelName = source.name;
        if (source.category === 'videos' && data.feed?.title) {
            channelName = data.feed.title;
        }

        return data.items.slice(0, 3).map(item => ({
            title: item.title,
            link: item.link,
            date: item.pubDate,
            source: channelName,
            category: source.category,
            thumbnail: extractThumbnail(item, source.category)
        }));
    } catch (error) {
        console.error(`Error fetching ${source.name}:`, error);
        return null;
    }
}

function extractThumbnail(item, category) {
    // For YouTube videos, extract from video ID
    if (category === 'videos' && item.link) {
        const videoIdMatch = item.link.match(/[?&]v=([^&]+)/) || item.link.match(/youtube\.com\/watch\?v=([^&]+)/);
        if (videoIdMatch) {
            return `https://img.youtube.com/vi/${videoIdMatch[1]}/mqdefault.jpg`;
        }
        // YouTube RSS feed format
        const ytIdMatch = item.link.match(/youtube\.com\/watch\?v=([^&]+)/);
        if (ytIdMatch) {
            return `https://img.youtube.com/vi/${ytIdMatch[1]}/mqdefault.jpg`;
        }
    }

    // Check common thumbnail locations in RSS
    if (item.thumbnail) return item.thumbnail;
    if (item.enclosure?.link) return item.enclosure.link;
    if (item.enclosure?.url) return item.enclosure.url;

    // Try to extract image from content/description
    if (item.content) {
        const imgMatch = item.content.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (imgMatch) return imgMatch[1];
    }
    if (item.description) {
        const imgMatch = item.description.match(/<img[^>]+src=["']([^"']+)["']/i);
        if (imgMatch) return imgMatch[1];
    }

    return null;
}

function generateNewsCard(item) {
    const date = item.date ? new Date(item.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'America/Denver'
    }) : '';

    const placeholderThumb = `<div class="placeholder-thumb"><span>No</span><span>Image</span></div>`;
    const thumbnailHtml = item.thumbnail
        ? `<div class="news-thumbnail"><img src="${item.thumbnail}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="placeholder-thumb" style="display:none"><span>No</span><span>Image</span></div></div>`
        : `<div class="news-thumbnail">${placeholderThumb}</div>`;

    return `
        <article class="news-card has-thumbnail">
            ${thumbnailHtml}
            <div class="news-content">
                <div class="news-source">${item.source}</div>
                <h3 class="news-title">
                    <a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.title}</a>
                </h3>
                ${date ? `<div class="news-date">${date}</div>` : ''}
            </div>
        </article>
    `;
}

function getPlaceholderNews() {
    return [
        {
            title: 'Exploring Colorado with Denver Sam',
            source: 'Denver Sam',
            date: new Date().toISOString(),
            link: 'https://www.youtube.com/@DenverSam',
            category: 'videos'
        },
        {
            title: 'Best Places to Visit in Denver',
            source: 'Denver Sam',
            date: new Date().toISOString(),
            link: 'https://www.youtube.com/@DenverSam',
            category: 'videos'
        },
        {
            title: 'Colorado Travel Guide',
            source: 'Denver Sam',
            date: new Date().toISOString(),
            link: 'https://www.youtube.com/@DenverSam',
            category: 'videos'
        }
    ];
}

/**
 * Instagram Lazy Load Embed System
 * Paste Instagram URLs and they'll be converted to lazy-loaded embeds
 */
function initInstagramEmbeds() {
    // Find all Instagram embed placeholders anywhere on the page
    const embedPlaceholders = document.querySelectorAll('[data-instagram-url]');

    if (embedPlaceholders.length === 0) return;

    // Set up Intersection Observer for lazy loading
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    loadInstagramEmbed(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '100px'
        });

        embedPlaceholders.forEach(placeholder => {
            observer.observe(placeholder);
        });
    } else {
        // Fallback for browsers without IntersectionObserver
        embedPlaceholders.forEach(placeholder => {
            loadInstagramEmbed(placeholder);
        });
    }
}

function loadInstagramEmbed(element) {
    const url = element.dataset.instagramUrl;
    if (!url) return;

    // Extract the post ID from the URL
    const postId = extractInstagramId(url);
    if (!postId) return;

    // Create the embed HTML
    element.innerHTML = `
        <blockquote class="instagram-media"
            data-instgrm-permalink="${url}"
            data-instgrm-version="14"
            style="background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; max-width:540px; min-width:326px; padding:0; width:calc(100% - 2px);">
        </blockquote>
    `;

    // Load Instagram embed script if not already loaded
    loadInstagramScript();
}

function extractInstagramId(url) {
    // Match patterns like instagram.com/p/XXXX or instagram.com/reel/XXXX
    const match = url.match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
    return match ? match[2] : null;
}

let instagramScriptLoaded = false;
function loadInstagramScript() {
    if (instagramScriptLoaded) {
        // If script is already loaded, just process embeds
        if (window.instgrm) {
            window.instgrm.Embeds.process();
        }
        return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.instagram.com/embed.js';
    script.async = true;
    script.onload = function() {
        instagramScriptLoaded = true;
        if (window.instgrm) {
            window.instgrm.Embeds.process();
        }
    };
    document.body.appendChild(script);
}

/**
 * Helper function to add Instagram posts programmatically
 * Call this function with an array of Instagram URLs
 */
function addInstagramPosts(urls) {
    const container = document.getElementById('instagram-container');
    if (!container) return;

    // Clear placeholder
    const placeholder = container.querySelector('.instagram-placeholder');
    if (placeholder) {
        placeholder.remove();
    }

    urls.forEach(url => {
        const wrapper = document.createElement('div');
        wrapper.className = 'instagram-embed loading';
        wrapper.dataset.instagramUrl = url;
        wrapper.innerHTML = '<span>Loading Instagram post...</span>';
        container.appendChild(wrapper);
    });

    // Re-initialize to trigger lazy loading
    initInstagramEmbeds();
}

// Expose function globally for easy use
window.addInstagramPosts = addInstagramPosts;

/**
 * Smooth Scrolling for Anchor Links
 */
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') {
                e.preventDefault();
                return;
            }

            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                e.preventDefault();

                const header = document.querySelector('.site-header');
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                if (history.pushState) {
                    history.pushState(null, null, href);
                }
            }
        });
    });
}

/**
 * Header scroll effect
 */
let lastScroll = 0;
const header = document.querySelector('.site-header');

if (header && window.innerWidth > 768) {
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
            header.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        }

        lastScroll = currentScroll;
    });
}

/**
 * Events Widget - Shows upcoming events, auto-removes expired ones
 * Uses CSS/SVG-based category cards (no external images)
 */

// Category configuration - centralized styling and icons
const EVENT_CATEGORIES = {
    concert: {
        label: 'Music',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
    },
    festival: {
        label: 'Festival',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5.8 11.3L2 22l10.7-3.8M15 3l5 5-7 7-5-5 7-7z"/><path d="M9 12l-4.5 4.5M15.5 6.5l3 3"/></svg>'
    },
    holiday: {
        label: 'Holiday',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 12h2M6.5 6.5l1.4 1.4M12 2v2M17.5 6.5l-1.4 1.4M22 12h-2"/><path d="M12 8a4 4 0 0 0-4 4c0 1.5.8 2.8 2 3.5V17a2 2 0 0 0 4 0v-1.5c1.2-.7 2-2 2-3.5a4 4 0 0 0-4-4z"/><path d="M10 17v2a2 2 0 0 0 4 0v-2"/></svg>'
    },
    sports: {
        label: 'Sports',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
    },
    market: {
        label: 'Market',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>'
    },
    food: {
        label: 'Dining',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/></svg>'
    },
    theater: {
        label: 'Arts',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.555C21.965 6.012 17.461 2 12 2z"/><circle cx="7.5" cy="10" r="1.5"/><circle cx="12" cy="7.5" r="1.5"/><circle cx="16.5" cy="10" r="1.5"/></svg>'
    },
    outdoor: {
        label: 'Outdoors',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>'
    },
    family: {
        label: 'Family',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>'
    },
    parade: {
        label: 'Parade',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>'
    },
    nightlife: {
        label: 'Nightlife',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>'
    },
    free: {
        label: 'Free',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.287 1.288L3 12l5.8 1.9a2 2 0 0 1 1.288 1.287L12 21l1.9-5.8a2 2 0 0 1 1.287-1.288L21 12l-5.8-1.9a2 2 0 0 1-1.288-1.287Z"/></svg>'
    },
    default: {
        label: 'Event',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
    }
};

// Normalize category names
function normalizeCategory(category) {
    if (!category) return 'default';
    const normalized = category.toLowerCase().trim();
    const aliases = {
        'concerts': 'concert', 'music': 'concert', 'live music': 'concert',
        'festivals': 'festival', 'fair': 'festival', 'fairs': 'festival',
        'holidays': 'holiday', 'seasonal': 'holiday',
        'sports': 'sports', 'games': 'sports', 'game': 'sports',
        'markets': 'market', 'farmers market': 'market',
        'food': 'food', 'drink': 'food', 'dining': 'food', 'restaurant': 'food',
        'theater': 'theater', 'theatre': 'theater', 'arts': 'theater', 'culture': 'theater',
        'outdoor': 'outdoor', 'outdoors': 'outdoor', 'recreation': 'outdoor', 'hiking': 'outdoor',
        'family': 'family', 'kids': 'family', 'children': 'family',
        'parade': 'parade', 'parades': 'parade', 'celebration': 'parade',
        'nightlife': 'nightlife', 'entertainment': 'nightlife', 'club': 'nightlife',
        'free': 'free'
    };
    return aliases[normalized] || (EVENT_CATEGORIES[normalized] ? normalized : 'default');
}

// Generate category visual HTML
function getCategoryVisual(category) {
    const cat = normalizeCategory(category);
    const config = EVENT_CATEGORIES[cat] || EVENT_CATEGORIES.default;
    return `<div class="event-category-visual" data-category="${cat}">${config.icon}<span class="category-label">${config.label}</span></div>`;
}

function initEventsWidget() {
    const eventsContainer = document.getElementById('events-container');
    if (!eventsContainer) return;

    fetch('/data/events.json')
        .then(response => {
            if (!response.ok) throw new Error('Failed to load events');
            return response.json();
        })
        .then(data => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const upcomingEvents = data.events
                .filter(event => new Date(event.date) >= today)
                .sort((a, b) => new Date(a.date) - new Date(b.date))
                .slice(0, 4);

            if (upcomingEvents.length === 0) {
                eventsContainer.innerHTML = '<p style="color: #6b7280;">No upcoming events</p>';
                return;
            }

            eventsContainer.innerHTML = upcomingEvents.map(event => {
                const eventDate = new Date(event.date);
                const month = eventDate.toLocaleDateString('en-US', { month: 'short' });
                const day = eventDate.getDate();
                const isExternal = event.link.startsWith('http');

                return `
                    <a href="${event.link}" class="event-card" ${isExternal ? 'target="_blank" rel="noopener"' : ''}>
                        <div class="event-card-image">
                            ${getCategoryVisual(event.category)}
                            <div class="event-date-badge">
                                <span class="month">${month}</span>
                                <span class="day">${day}</span>
                            </div>
                        </div>
                        <div class="event-card-content">
                            <h3>${event.title}</h3>
                            <p>${event.description} • ${event.location}</p>
                        </div>
                    </a>
                `;
            }).join('');
        })
        .catch(error => {
            console.error('Error loading events:', error);
            eventsContainer.innerHTML = '<p style="color: #6b7280;">Events coming soon</p>';
        });
}

/**
 * News Widget - Shows curated news headlines
 * Uses CSS/SVG category cards as fallback thumbnails
 */

// News category configuration - warmer tones to differentiate from events
const NEWS_CATEGORIES = {
    weather: {
        label: 'Weather',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
    },
    traffic: {
        label: 'Traffic',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2-4H8L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>'
    },
    events: {
        label: 'Events',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
    },
    local: {
        label: 'Local',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
    },
    sports: {
        label: 'Sports',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
    },
    crime: {
        label: 'Crime',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
    },
    business: {
        label: 'Business',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9h1"/><path d="M9 13h1"/><path d="M9 17h1"/></svg>'
    },
    politics: {
        label: 'Politics',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 21h18"/><path d="M5 21V11l7-7 7 7v10"/><path d="M9 21v-6h6v6"/></svg>'
    },
    default: {
        label: 'News',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>'
    }
};

// Normalize news category names
function normalizeNewsCategory(category) {
    if (!category) return 'default';
    const normalized = category.toLowerCase().trim();
    const aliases = {
        'weather': 'weather', 'forecast': 'weather', 'storm': 'weather',
        'traffic': 'traffic', 'road': 'traffic', 'transit': 'traffic', 'commute': 'traffic',
        'events': 'events', 'event': 'events', 'festival': 'events', 'concert': 'events',
        'local': 'local', 'community': 'local', 'neighborhood': 'local',
        'sports': 'sports', 'sport': 'sports', 'broncos': 'sports', 'nuggets': 'sports', 'avalanche': 'sports', 'rockies': 'sports',
        'crime': 'crime', 'accident': 'crime', 'crash': 'crime', 'police': 'crime', 'fire': 'crime',
        'business': 'business', 'economy': 'business', 'jobs': 'business',
        'politics': 'politics', 'government': 'politics', 'election': 'politics'
    };
    return aliases[normalized] || (NEWS_CATEGORIES[normalized] ? normalized : 'default');
}

// Generate news category visual HTML
function getNewsCategoryVisual(category) {
    const cat = normalizeNewsCategory(category);
    const config = NEWS_CATEGORIES[cat] || NEWS_CATEGORIES.default;
    return `<div class="news-category-visual" data-category="${cat}">${config.icon}<span class="category-label">${config.label}</span></div>`;
}

// Get thumbnail HTML - either image or category fallback
function getNewsThumbnail(item) {
    if (item.thumbnail) {
        return `<img src="${item.thumbnail}" alt="${item.title}" loading="lazy" onerror="this.parentElement.innerHTML=getNewsCategoryVisual('${item.category}')">`;
    }
    return getNewsCategoryVisual(item.category);
}

// Track news click with Google Analytics
function trackNewsClick(title, source, category) {
    if (typeof gtag === 'function') {
        gtag('event', 'news_click', {
            'event_category': 'News',
            'event_label': title,
            'news_source': source,
            'news_category': category
        });
    }
}

function initNewsWidget() {
    const newsContainer = document.getElementById('news-container');
    if (!newsContainer) return;

    fetch('/data/news.json')
        .then(response => {
            if (!response.ok) throw new Error('Failed to load news');
            return response.json();
        })
        .then(data => {
            const newsItems = data.news.slice(0, 5); // Show 5 on homepage

            if (newsItems.length === 0) {
                newsContainer.innerHTML = '<p style="color: #6b7280; padding: 20px;">No news available</p>';
                return;
            }

            newsContainer.innerHTML = newsItems.map(item => {
                const date = new Date(item.date);
                const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                const status = item.status || 'new';
                const statusLabel = status === 'new' ? 'NEW' : (item.clicks ? `♥ ${item.clicks}` : 'NEW');

                return `
                    <a href="${item.link}" class="news-item" target="_blank" rel="noopener"
                       onclick="trackNewsClick('${item.title.replace(/'/g, "\\'")}', '${item.source}', '${item.category}')">
                        <div class="news-item-thumbnail">
                            ${getNewsThumbnail(item)}
                        </div>
                        <div class="news-item-content">
                            <h3 class="news-item-title">${item.title}</h3>
                            <p class="news-item-meta">${item.source} • ${formattedDate}</p>
                        </div>
                        <div class="news-item-actions">
                            <span class="news-category-tag" data-category="${item.category}">${item.category}</span>
                            <span class="news-status-badge" data-status="${status}">${statusLabel}</span>
                        </div>
                    </a>
                `;
            }).join('');
        })
        .catch(error => {
            console.error('Error loading news:', error);
            newsContainer.innerHTML = '<p style="color: #6b7280; padding: 20px;">News coming soon</p>';
        });
}

console.log('Denver Sam Colorado Guide loaded successfully!');
