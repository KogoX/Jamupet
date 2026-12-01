import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function SEO({ 
  title, 
  description, 
  canonical, 
  noindex = false,
  ogImage = 'https://www.jamupettransit.com/cars.jpg',
  ogType = 'website',
  twitterHandle = '@JamupetTransit'
}) {
  const siteName = "Jamupet Transit";
  
  let htmlTitle = siteName;
  let ogTitle = siteName;
  
  if (title) {
    // og:title allows 60-90 chars
    ogTitle = title.length <= 90 ? title : title.substring(0, 90);
    
    // HTML title is strict 60 max
    if (title.includes(siteName)) {
      htmlTitle = title.substring(0, 60);
    } else if (title.length + siteName.length + 3 <= 60) {
      htmlTitle = `${title} | ${siteName}`;
    } else {
      htmlTitle = title.substring(0, 60);
    }
  }

  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{htmlTitle}</title>
      <meta name="description" content={description} />
      <meta
        name="keywords"
        content="top chauffeur services in Kenya, top chauffeur services in Nairobi, chauffeur service Kenya, chauffeur service Nairobi, private chauffeur Nairobi, private driver Kenya, car hire with driver Nairobi, executive car hire Kenya, luxury chauffeur Kenya, Nairobi airport transfers, JKIA airport transfer, airport pickup Nairobi, hotel transfers Nairobi, corporate transport Kenya, private safari transfers Kenya, intercity transfers Kenya, Jamupet Transit"
      />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      
      {/* Canonical Link */}
      {canonical && <link rel="canonical" href={canonical} />}
      
      {/* OpenGraph tags */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:image" content={ogImage} />
      {canonical && <meta property="og:url" content={canonical} />}
      
      {/* Twitter Card tags */}
      <meta name="twitter:creator" content={twitterHandle} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={ogTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      
      {!noindex && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://www.jamupettransit.com/#organization",
                "name": "Jamupet Transit",
                "url": "https://www.jamupettransit.com",
                "logo": "https://www.jamupettransit.com/jts-logoo.webp",
                "image": [
                  "https://www.jamupettransit.com/assets/executive-sedan-airport-transfer.webp",
                  "https://www.jamupettransit.com/assets/luxury-suv-chauffeur-kenya.webp",
                  "https://www.jamupettransit.com/assets/custom-safari-tour-van-kenya.webp",
                  "https://www.jamupettransit.com/assets/luggage-loaded.webp",
                  "https://www.jamupettransit.com/assets/maasaimara.webp",
                  "https://www.jamupettransit.com/assets/naivasha.webp",
                  "https://www.jamupettransit.com/assets/roadtrips.webp"
                ]
              },
              {
                "@type": "LocalBusiness",
                "@id": "https://www.jamupettransit.com/#localBusiness",
                "name": "Jamupet Transit",
                "image": "https://www.jamupettransit.com/assets/executive-sedan-airport-transfer.webp",
                "url": "https://www.jamupettransit.com",
                "telephone": "+254722413102",
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Nairobi",
                  "addressCountry": "KE"
                }
              }
            ]
          })}
        </script>
      )}
    </Helmet>
  );
}
