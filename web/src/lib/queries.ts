// Every GROQ query lives here, wrapped in defineQuery so TypeGen can type its result.
// Each query needs a unique name. Run `npm run typegen` after changing a query or the schema.
import { defineQuery } from 'groq'

// The path of an internal link, after /{language}/. Events are served under /events/.
const LINK_PATH = `select(
  internal->_type == "event" => "events/" + internal->slug.current,
  internal->slug.current
)`

export const HEADER_NAVIGATION_QUERY = defineQuery(`
  *[_type == "header" && language == $language][0].navigation[]{
    label,
    linkType,
    url,
    "slug": ${LINK_PATH}
  }
`)

// The main links are the header's links, so they are only edited in one place.
export const FOOTER_QUERY = defineQuery(`
  *[_type == "footer" && language == $language][0]{
    address,
    "legalLinks": legalLinks[]{label, linkType, url, "slug": ${LINK_PATH}},
    "navigation": *[_type == "header" && language == $language][0].navigation[]{
      label, linkType, url, "slug": ${LINK_PATH}
    }
  }
`)

export const COLLECTION_ITEM_SLUGS_QUERY = defineQuery(`
  *[_type == "collectionItem" && language == $language && defined(slug.current)].slug.current
`)

// coalesce on the asset URLs so the generated types are plain strings, not string | null.
export const COLLECTION_ITEM_QUERY = defineQuery(`
  *[_type == "collectionItem" && language == $language && slug.current == $slug][0]{
    title,
    date,
    author,
    longDescription,
    "relatedItems": relatedItems[]->{title, "slug": slug.current, shortDescription},
    "images": images[]{alt, "url": coalesce(asset->url, "")},
    "audioFiles": audioFiles[]{title, "url": coalesce(asset->url, "")}
  }
`)

// The page text for the collection index. The items themselves come from COLLECTION_ITEMS_QUERY.
export const COLLECTION_INDEX_QUERY = defineQuery(`
  *[_type == "collectionIndex" && language == $language][0]{title, intro}
`)

// First image only: the listing shows one thumbnail per item.
export const COLLECTION_ITEMS_QUERY = defineQuery(`
  *[_type == "collectionItem" && language == $language && defined(slug.current)] | order(title asc){
    title,
    "slug": slug.current,
    shortDescription,
    date,
    author,
    "tags": tags[]->{title, "slug": slug.current},
    "image": images[0]{alt, "url": coalesce(asset->url, "")}
  }
`)

// The home page is the page document with this slug. It is served at /{language}/, not /{language}/home.
export const HOME_SLUG = 'home'

// Every page document that has a slug, in the site's languages. The collection index has its own
// slug but its own route, so a page called "collection" would clash with it and is left out.
export const PAGE_PATHS_QUERY = defineQuery(`
  *[_type == "page" && language in $languages && defined(slug.current) && !(slug.current in ["collection", "home"])]{
    language,
    "slug": slug.current
  }
`)

// The languages that have a home page.
export const HOME_LANGUAGES_QUERY = defineQuery(`
  *[_type == "page" && language in $languages && slug.current == "home"].language
`)

// Events. "Upcoming" is worked out when the site is built, so the site needs a rebuild to drop past events.
export const EVENT_SLUGS_QUERY = defineQuery(`
  *[_type == "event" && language == $language && defined(slug.current)].slug.current
`)

export const EVENT_QUERY = defineQuery(`
  *[_type == "event" && language == $language && slug.current == $slug][0]{
    title,
    sector,
    start,
    end,
    location,
    description,
    bookingUrl,
    "image": image{alt, "url": coalesce(asset->url, "")}
  }
`)

// The blocks are projected by type. GROQ slices must be constants, so the event list takes up to 12 (the
// schema maximum) of each and the page applies the block's own limit.
export const PAGE_QUERY = defineQuery(`
  *[_type == "page" && language == $language && slug.current == $slug][0]{
    title,
    sector,
    "hero": hero{alt, "url": coalesce(asset->url, "")},
    content[]{
      _key,
      _type,
      _type == "richText" => {showInOnThisPage, sectionLabel, body},
      _type == "homeHero" => {
        items[]{_key, heading, text, linkType, url, "slug": ${LINK_PATH}, "image": image{alt, "url": coalesce(asset->url, "")}}
      },
      _type == "pageHero" => {
        heading,
        position,
        "image": image{alt, "url": coalesce(asset->url, "")},
        "link": link[0]{label, linkType, url, "slug": ${LINK_PATH}}
      },
      _type == "imageBlock" => {showInOnThisPage, sectionLabel, caption, "image": image{alt, "url": coalesce(asset->url, "")}},
      _type == "fullWidthImageBlock" => {showInOnThisPage, sectionLabel, caption, captionPosition, "image": image{alt, "url": coalesce(asset->url, "")}},
      _type == "textMedia" => {showInOnThisPage, sectionLabel, body, imagePosition, columnWidth, "image": image{alt, "url": coalesce(asset->url, "")}},
      _type == "callout" => {showInOnThisPage, sectionLabel, heading, text, "image": image{alt, "url": coalesce(asset->url, "")}},
      _type == "ctaButton" => {label, linkType, url, "slug": ${LINK_PATH}},
      _type == "eventList" => {
        showInOnThisPage, sectionLabel,
        heading,
        limit,
        "upcomingEvents": *[
          _type == "event" && language == $language && defined(slug.current) && end >= now()
          && (!defined(^.sector) || sector == ^.sector)
        ] | order(start asc)[0...12]{title, "slug": slug.current, sector, start, end, location},
        "pastEvents": *[
          _type == "event" && language == $language && defined(slug.current) && end < now()
          && (!defined(^.sector) || sector == ^.sector)
        ] | order(start desc)[0...12]{title, "slug": slug.current, sector, start, end, location}
      },
      _type == "collectionHighlight" => {
        showInOnThisPage, sectionLabel,
        heading,
        "items": items[]->{title, "slug": slug.current, "image": images[0]{alt, "url": coalesce(asset->url, "")}}
      }
    }
  }
`)

// Legal pages are served at /{language}/{slug}, next to the page documents. Their slugs must not clash.
export const LEGAL_PAGE_PATHS_QUERY = defineQuery(`
  *[_type == "legalPage" && language in $languages && defined(slug.current)]{
    language,
    "slug": slug.current
  }
`)

export const LEGAL_PAGE_QUERY = defineQuery(`
  *[_type == "legalPage" && language == $language && slug.current == $slug][0]{
    title,
    body,
    "pdfUrl": pdf.asset->url
  }
`)
