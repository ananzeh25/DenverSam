#!/usr/bin/env node
/**
 * News Feed Fetcher
 * Fetches RSS feeds, merges with existing news, applies expiration rules
 * Run manually: node scripts/fetch-news.js
 * Or via GitHub Actions on schedule
 */

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    maxArticles: 50,
    maxNoThumbnail: 5,  // Limit articles without thumbnails
    autoExpireDays: 5,
    editorExpireDays: 5,
    clickedExpireDays: 5,
    newsJsonPath: path.join(__dirname, '..', 'data', 'news.json')
};

// RSS Sources (using rss2json.com API)
const RSS_SOURCES = [
    {
        name: 'Denver7',
        url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.denver7.com/news/local-news.rss',
        category: 'local'
    },
    {
        name: 'FOX31',
        url: 'https://api.rss2json.com/v1/api.json?rss_url=https://kdvr.com/news/feed/',
        category: 'local'
    },
    {
        name: 'YouTube',
        url: 'https://api.rss2json.com/v1/api.json?rss_url=https://www.youtube.com/feeds/videos.xml?channel_id=UC72nbKQLSDyiSARhg0Ywj4w',
        category: 'videos'
    }
];

async function fetchRSS(source) {
    try {
        const response = await fetch(source.url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        if (data.status !== 'ok' || !data.items) return [];

        const channelName = (source.category === 'videos' && data.feed?.title)
            ? data.feed.title
            : source.name;

        const now = new Date();
        const expiresAt = new Date(now.getTime() + CONFIG.autoExpireDays * 24 * 60 * 60 * 1000);

        return data.items.slice(0, 5).map(item => ({
            id: `auto-${source.name.toLowerCase()}-${hashString(item.link)}`,
            title: cleanTitle(item.title),
            source: channelName,
            date: item.pubDate ? item.pubDate.split(' ')[0] : now.toISOString().split('T')[0],
            category: source.category,
            thumbnail: extractThumbnail(item, source.category),
            link: item.link,
            type: 'auto',
            addedAt: now.toISOString(),
            expiresAt: expiresAt.toISOString()
        }));
    } catch (error) {
        console.error(`Error fetching ${source.name}:`, error.message);
        return [];
    }
}

function extractThumbnail(item, category) {
    // YouTube thumbnails
    if (category === 'videos' && item.link) {
        const match = item.link.match(/[?&]v=([^&]+)/);
        if (match) return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
    }

    // Check common thumbnail locations (must be non-empty string)
    if (item.thumbnail && item.thumbnail.trim()) return item.thumbnail;
    if (item.enclosure?.link) return item.enclosure.link;
    if (item.enclosure?.url) return item.enclosure.url;

    // Extract from content/description - try multiple patterns
    const content = item.content || item.description || '';

    // Pattern 1: Standard img src
    const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
    if (imgMatch) return imgMatch[1];

    // Pattern 2: Figure > img
    const figureMatch = content.match(/<figure[^>]*>.*?<img[^>]+src=["']([^"']+)["']/is);
    if (figureMatch) return figureMatch[1];

    // Pattern 3: data-src (lazy loading)
    const dataSrcMatch = content.match(/data-src=["']([^"']+)["']/i);
    if (dataSrcMatch) return dataSrcMatch[1];

    return null;
}

function cleanTitle(title) {
    return title
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .trim();
}

function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(36).substring(0, 8);
}

function loadExistingNews() {
    try {
        const data = fs.readFileSync(CONFIG.newsJsonPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.log('No existing news.json, starting fresh');
        return { news: [], config: CONFIG };
    }
}

function saveNews(newsData) {
    fs.writeFileSync(CONFIG.newsJsonPath, JSON.stringify(newsData, null, 2));
    console.log(`Saved ${newsData.news.length} articles to news.json`);
}

function migrateExistingArticles(articles) {
    const now = new Date();
    return articles.map(article => {
        const expireDays = article.type === 'editor' ? CONFIG.editorExpireDays : CONFIG.autoExpireDays;
        const addedAt = article.addedAt ? new Date(article.addedAt) : now;
        const expiresAt = new Date(addedAt.getTime() + expireDays * 24 * 60 * 60 * 1000);

        return {
            ...article,
            type: article.type || 'editor',
            addedAt: article.addedAt || now.toISOString(),
            expiresAt: expiresAt.toISOString()  // Always recalculate based on config
        };
    });
}

function mergeNews(existing, fetched) {
    const now = new Date();

    // Migrate existing articles to new format
    const migratedExisting = migrateExistingArticles(existing);

    // Filter out expired articles
    const activeExisting = migratedExisting.filter(article => {
        if (!article.expiresAt) return true;
        return new Date(article.expiresAt) > now;
    });

    // Create a map of existing article links to avoid duplicates
    const existingLinks = new Set(activeExisting.map(a => a.link));

    // Add only new fetched articles
    const newArticles = fetched.filter(article => !existingLinks.has(article.link));

    // Combine all articles
    const combined = [...activeExisting, ...newArticles];

    // Separate editor/clicked vs auto articles
    const editorArticles = combined.filter(a => a.type === 'editor' || a.clicks > 0);
    const autoArticles = combined.filter(a => a.type === 'auto' && !a.clicks);

    // Sort each group by date
    editorArticles.sort((a, b) => new Date(b.date) - new Date(a.date));
    autoArticles.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Spread out auto articles by source (don't stack same source)
    const spreadAutoArticles = spreadBySource(autoArticles);

    // Interleave: editor, auto, editor, auto...
    const interleaved = interleaveArticles(editorArticles, spreadAutoArticles);

    // Limit articles without thumbnails for better UX
    const limited = limitNoThumbnail(interleaved);

    // Limit to max articles
    return limited.slice(0, CONFIG.maxArticles);
}

// Limit articles without thumbnails
function limitNoThumbnail(articles) {
    let noThumbCount = 0;
    return articles.filter(article => {
        if (article.thumbnail) return true;
        if (noThumbCount < CONFIG.maxNoThumbnail) {
            noThumbCount++;
            return true;
        }
        return false;
    });
}

// Spread articles so same source doesn't appear consecutively
function spreadBySource(articles) {
    if (articles.length <= 1) return articles;

    const result = [];
    const bySource = {};

    // Group by source
    articles.forEach(a => {
        if (!bySource[a.source]) bySource[a.source] = [];
        bySource[a.source].push(a);
    });

    // Round-robin through sources
    let hasMore = true;
    while (hasMore) {
        hasMore = false;
        for (const source of Object.keys(bySource)) {
            if (bySource[source].length > 0) {
                result.push(bySource[source].shift());
                hasMore = true;
            }
        }
    }

    return result;
}

// Interleave two arrays: editor, auto, editor, auto...
function interleaveArticles(editors, autos) {
    const result = [];
    const maxLen = Math.max(editors.length, autos.length);

    for (let i = 0; i < maxLen; i++) {
        if (i < editors.length) result.push(editors[i]);
        if (i < autos.length) result.push(autos[i]);
    }

    return result;
}

async function main() {
    console.log('=== News Feed Fetcher ===');
    console.log(`Fetching from ${RSS_SOURCES.length} sources...`);

    // Fetch from all RSS sources
    const fetchPromises = RSS_SOURCES.map(source => fetchRSS(source));
    const results = await Promise.all(fetchPromises);
    const fetchedArticles = results.flat();

    console.log(`Fetched ${fetchedArticles.length} articles from RSS feeds`);

    // Load existing news
    const existingData = loadExistingNews();
    const existingArticles = existingData.news || [];
    console.log(`Existing articles: ${existingArticles.length}`);

    // Merge and apply rules
    const mergedNews = mergeNews(existingArticles, fetchedArticles);

    const editorCount = mergedNews.filter(a => a.type === 'editor').length;
    const autoCount = mergedNews.filter(a => a.type === 'auto').length;
    console.log(`Final: ${mergedNews.length} articles (${editorCount} editor, ${autoCount} auto)`);

    // Save
    saveNews({
        news: mergedNews,
        config: CONFIG,
        lastUpdated: new Date().toISOString()
    });

    console.log('=== Done ===');
}

main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
