# Google Search Console and search indexing

This app is a client-rendered React site. Public page titles and descriptions are set by the shared SEO component, and `public/sitemap.xml` lists the canonical pages and their important images. Search engines may need to render the JavaScript before they see route-specific metadata.

## Recommended search phrases by page

These are high-intent, service-matched phrase candidates based on the transport services and locations the site actually offers, plus language used on current Kenya transfer pages. They are not verified search-volume rankings. Google does not use a `meta keywords` tag; use phrases naturally in page titles, visible headings, useful copy, image alt text, and internal links.

| Page | Primary phrase | Related phrases to use naturally |
| --- | --- | --- |
| `/` | Kenya airport transfers | JKIA airport pickup; private driver in Nairobi; chauffeur-driven car hire in Kenya; executive car rental Nairobi |
| `/services` | Nairobi airport transfers | JKIA transfer; Nairobi hotel pickup; Nairobi chauffeur service; executive car hire with a driver; corporate travel |
| `/destinations` | Private transfers across Kenya | Nairobi to Maasai Mara transfer; Nairobi to Amboseli transfer; private safari transfer; airport transfer to Diani or Mombasa |
| `/about` | Private chauffeur services in Kenya | Professional driver in Nairobi; local chauffeur; airport and hotel transfers |
| `/booking` | Book a Nairobi airport transfer | Book a JKIA pickup; chauffeur-driven car hire; private intercity ride; hotel transfer |

Start with the three clearest booking intents: **Nairobi/JKIA airport transfer**, **car hire with a driver in Nairobi or Kenya**, and **private Nairobi-to-safari-destination transfer**. Phrase variants such as US-English “car rental” and UK-English “car hire” are worth comparing, but do not imply self-drive availability if the service includes a driver. Broader research phrases such as “Kenya travel guide”, “best time to visit Kenya”, and “Kenya safari packages” have different intent and should only be targeted on dedicated, genuinely helpful travel-guide or tour pages.

Keep each page focused on one intent. Use a concise, distinct title and a clear main heading, then answer practical questions visitors have, such as pickup airport, destinations served, vehicle/service options, and how to request a quote. Avoid repeating exact phrases unnaturally or making claims the service does not substantiate.

## Validate demand before expanding the list

The phrase list above is a relevance shortlist, not a claim about search volume. To compare estimated demand, open [Google Ads Keyword Planner](https://ads.google.com/aw/keywordplanner/home), choose **Discover new keywords**, enter the seed phrases above, set English and the countries you actually want to attract travelers from, then compare average monthly searches and related ideas. Compare British-English “car hire” with US-English “car rental” and “car hire with driver” with “private driver”; keep only phrases that describe the service. Keyword Planner figures are estimates and may be grouped; do not treat them as guaranteed visits.

After the site has Search Console data, use **Performance → Search results → Queries** to prioritize real impressions, clicks, and pages. Look for queries with relevant impressions but low clicks, and for queries landing on the wrong page. Update the best-matching page rather than adding every phrase to every route.

## What is eligible for indexing

- The sitemap includes the canonical public pages above and selected public images that appear on those pages. Keep sitemap URLs absolute, canonical, publicly accessible, and on `jamupettransit.com`.
- Add an image to a page's sitemap entry only when it is relevant and actually used there. Give page images descriptive alt text in the UI and ensure the files load without authentication.
- Account, authentication, booking-history, and admin routes are marked `noindex`; do not add them to the sitemap. The booking flow remains indexable as a public service entry point.
- `robots.txt` allows crawling so Google can read page-level `noindex` directives. Robots rules are not access control; protect private data with authentication and server-side authorization.
- Google does not provide a field to register keywords. Use Search Console's Performance report to review the actual queries bringing impressions and clicks, then improve relevant page content.

## Search Console setup and ongoing checks

1. Verify the `jamupettransit.com` Domain property in Google Search Console using the DNS verification record.
2. Submit `https://jamupettransit.com/sitemap.xml` in **Indexing → Sitemaps**. Check the report for fetch errors and discovered URLs.
3. Use **URL Inspection** on each canonical public page. Run a live test to confirm Google can load the page, see its content and metadata, and access its images; request indexing after meaningful changes.
4. Review the **Pages** indexing report for excluded or errored URLs and the **Performance** report for real search queries. Investigate canonical mismatches, blocked assets, and soft 404s rather than repeatedly resubmitting unchanged pages.
5. After changing public routes or primary images, update this keyword map and sitemap together. Recheck that sitemap URLs match each page's canonical URL.

## References

- [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google Search technical requirements](https://developers.google.com/search/docs/essentials/technical)
- [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google title link best practices](https://developers.google.com/search/docs/appearance/title-link)
- [Google Ads Keyword Planner](https://support.google.com/google-ads/answer/7337243)
- [Google Search Console Performance report](https://support.google.com/webmasters/answer/7576553)
- [Google-supported meta tags](https://developers.google.com/search/docs/crawling-indexing/special-tags)
- [Kenya airport-transfer search-result example](https://kenya-assist.com/blog/airport-transfers-in-kenya) (phrase relevance only; not search-volume evidence)
- [Nairobi airport-transfer search-result example](https://kenya-assist.com/blog/nairobi-airport-transfer) (phrase relevance only; not search-volume evidence)
