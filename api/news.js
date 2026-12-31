// Collects headlines for the News page. Vercel runs this file at /api/news.
// It only ever reads the feeds listed here, and the result is kept for half an hour.

// [topic, source, feed, oldest story to show in days]
const FEEDS = [
  ['security', 'Ars Technica', 'https://arstechnica.com/security/feed/', 14],
  ['security', 'Krebs on Security', 'https://krebsonsecurity.com/feed/', 30],
  ['security', 'BleepingComputer', 'https://www.bleepingcomputer.com/feed/', 7],
  ['security', 'Schneier on Security', 'https://www.schneier.com/feed/atom/', 14],
  ['science', 'Quanta Magazine', 'https://www.quantamagazine.org/feed/', 45],
  ['science', 'BBC Science', 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', 7],
  ['science', 'Nature', 'https://www.nature.com/nature.rss', 14],
  ['science', 'ScienceDaily', 'https://www.sciencedaily.com/rss/top/science.xml', 7],
  ['tech', 'BBC Technology', 'https://feeds.bbci.co.uk/news/technology/rss.xml', 7],
  ['tech', 'Ars Technica', 'https://feeds.arstechnica.com/arstechnica/technology-lab', 7],
  ['tech', 'The Guardian', 'https://www.theguardian.com/technology/rss', 7],
  ['money', 'BBC Business', 'https://feeds.bbci.co.uk/news/business/rss.xml', 7],
  ['money', 'The Guardian', 'https://www.theguardian.com/business/economics/rss', 14],
  ['money', 'The Hindu', 'https://www.thehindu.com/business/feeder/default.rss', 7],
  ['world', 'BBC World', 'https://feeds.bbci.co.uk/news/world/rss.xml', 4],
  ['world', 'The Hindu', 'https://www.thehindu.com/news/national/feeder/default.rss', 4],
  ['world', 'The Guardian', 'https://www.theguardian.com/world/rss', 4],
];

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', ndash: '–', mdash: '—', pound: '£', euro: '€' };

const decode = text => text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, code) => {
  if (code[0] !== '#') return NAMED[code.toLowerCase()] ?? all;
  const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
  return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
});

// Feeds hold HTML inside XML, so this unwraps, drops the tags and tidies the spaces.
const plain = text => decode(decode(text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

const inside = (xml, tag) => xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] || '';

function shorten(text, most = 180) {
  if (text.length <= most) return text;
  const whole = text.slice(0, most).match(/^[\s\S]{60,}[.!?](?=\s)/);
  return whole ? whole[0] : `${text.slice(0, most).replace(/\s+\S*$/, '')}…`;
}

function readFeed(xml, [topic, source, , days], now = Date.now()) {
  const parts = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/g) || [];
  return parts.map(part => {
    const link = plain(inside(part, 'link')) || part.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/)?.[1] || part.match(/<link[^>]*href="([^"]+)"/)?.[1] || '';
    return {
      topic, source,
      title: plain(inside(part, 'title')),
      link: decode(link),
      when: Date.parse(plain(inside(part, 'pubDate') || inside(part, 'dc:date') || inside(part, 'published') || inside(part, 'updated'))) || 0,
      text: shorten(plain(inside(part, 'description') || inside(part, 'summary') || inside(part, 'content'))),
    };
  }).filter(s => s.title && /^https:\/\//.test(s.link) && s.when > now - days * 864e5 && s.when < now + 864e5)
    .sort((a, b) => b.when - a.when).slice(0, 8);
}

async function read(feed) {
  const answer = await fetch(feed[2], { headers: { 'user-agent': 'Mozilla/5.0 (compatible; feed reader)', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(6000) });
  if (!answer.ok) throw new Error(`${feed[1]} answered ${answer.status}`);
  return readFeed(await answer.text(), feed);
}

module.exports = async (request, response) => {
  const results = await Promise.allSettled(FEEDS.map(read));
  const stories = results.flatMap(r => r.value || []);
  results.forEach((r, i) => { if (r.reason) console.error(FEEDS[i][2], r.reason.message); });
  response.setHeader('Cache-Control', stories.length ? 'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400' : 'no-store');
  response.status(stories.length ? 200 : 502).json({ at: Date.now(), stories });
};
module.exports.readFeed = readFeed;
