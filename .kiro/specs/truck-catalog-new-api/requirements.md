# Requirements Document

## Introduction

This feature replaces all static mock data sourced from `lib/spareParts.js` with real data from the external AutoParts API. The homepage truck selector will continue to display the three known truck categories (Long Haul Tractor, Regional Delivery Truck, Construction Tipper) using correct truck photographs. The external AutoParts API endpoint `/api/v1/articles/by-vehicle/type-id/{typeId}/lang-id/1` becomes the single source of truth for spare parts. Each truck category is mapped to a specific `typeId` that the external API uses to filter articles. The truck detail page will display only articles returned by the external API for the selected truck's typeId. The `AnalogPartsViewer` component is retained throughout without modification.

## Glossary

- **App**: The Next.js 15 application using the App Router at `d:\zzzzzzz\PP\NodeRSTrading`.
- **Article**: A spare-part record returned by the external AutoParts API, with fields `articleId`, `articleNumber`, `brandName`, `description`, `imageUrl`, and `oemNumbers`.
- **Truck**: One of the three defined commercial vehicle categories — `long-haul-tractor`, `regional-delivery-truck`, or `construction-tipper` — each with a stable slug, display name, type label, description, representative photograph, and associated `typeId`.
- **Truck Image**: A Pexels photograph that depicts an actual commercial truck or tractor unit, not a spare part component.
- **Part Image**: A Pexels photograph that depicts a spare part (brake drum, filter, wheel hub, etc.). Part images MUST NOT appear in the Truck Selector section.
- **TypeId**: An integer identifier used by the external AutoParts API to filter articles by vehicle type. Each Truck maps to exactly one typeId: long-haul-tractor → 12, regional-delivery-truck → 13, construction-tipper → 14.
- **External AutoParts API**: The third-party HTTP API hosted at an external base URL that provides vehicle parts data via the endpoint `/api/v1/articles/by-vehicle/type-id/{typeId}/lang-id/1`.
- **Trucks API**: A new `/api/trucks` Next.js route that returns the list of truck records.
- **Truck Articles API**: A new `/api/trucks/[slug]/articles` Next.js route that proxies requests to the external AutoParts API using the truck's typeId, and returns Articles associated with the given truck slug.
- **AnalogPartsViewer**: The existing React client component (`components/AnalogPartsViewer.jsx`) that has its own data source and renders parts in card or table view.
- **Truck Selector**: The grid section on the homepage (`app/page.jsx`) that displays Truck cards and links to their detail pages.
- **Truck Detail Page**: The dynamic Next.js page at `app/trucks/[slug]/page.jsx` that renders a single truck's parts catalog.
- **MockData**: The static JavaScript arrays exported from `lib/spareParts.js` (`trucks`, `spareParts`, `categories`). After this feature, no page or API route renders UI from the `spareParts` array.
- **TypeId Map**: A static configuration object in `lib/truckTypeIds.js` that maps truck slugs to their corresponding typeId integers used by the external API.

---

## Requirements

### Requirement 1: Truck Data Source

**User Story:** As a developer, I want the truck catalog to be defined in a single, maintainable data layer, so that truck metadata (slug, name, type, description, image, typeId) is consistent across the homepage and truck detail pages without relying on the mock `spareParts.js` arrays.

#### Acceptance Criteria

1. THE App SHALL retain the three existing Truck definitions (slugs: `long-haul-tractor`, `regional-delivery-truck`, `construction-tipper`) in `lib/spareParts.js` as the authoritative truck list, with each truck extended to include a `typeId` field.
2. THE Trucks API SHALL expose a `GET /api/trucks` route that returns the truck list as JSON; each truck object SHALL contain exactly the fields: `id`, `slug`, `name`, `type`, `description`, `image`, and `typeId`, and SHALL NOT include `partsCount` or any other field from the trucks array.
3. WHEN the `GET /api/trucks` route is called, THE Trucks API SHALL return a JSON response with `success: true` and an `items` array containing exactly three Truck objects, each with the seven fields listed in criterion 2.
4. IF an unhandled exception occurs during construction of the `GET /api/trucks` response, THEN THE Trucks API SHALL return a JSON response with `success: false` and a non-empty `error` string field.
5. THE App SHALL NOT add any new external image host for truck photographs; all Truck Image URLs SHALL remain Pexels URLs already present in `lib/spareParts.js`.
6. THE App SHALL include a `lib/truckTypeIds.js` module that exports a `TRUCK_TYPE_IDS` constant mapping each truck slug to its typeId integer: `long-haul-tractor` → 12, `regional-delivery-truck` → 13, `construction-tipper` → 14.

---

### Requirement 2: Truck Articles API Route (External API Proxy)

**User Story:** As a front-end developer, I want a dedicated API endpoint that returns articles for a specific truck by proxying to the external AutoParts API, so that the truck detail page can fetch only the relevant spare parts.

#### Acceptance Criteria

1. THE App SHALL include a `GET /api/trucks/[slug]/articles` route that accepts `slug` as a URL path parameter.
2. WHEN `GET /api/trucks/[slug]/articles` is called, THE Truck Articles API SHALL look up the slug in the TypeId Map to retrieve the corresponding typeId.
3. IF the slug is not found in the TypeId Map, THEN THE Truck Articles API SHALL return a JSON response with `success: false` and an `error` field stating "Invalid truck slug", with HTTP status 400.
4. THE Truck Articles API SHALL support `page` and `limit` query parameters with defaults of `1` and `50` respectively; `limit` SHALL be clamped to a maximum of `100`; IF `page` or `limit` is non-integer or less than 1, THEN THE route SHALL return a JSON response with `success: false` and a descriptive `error` field with HTTP status 400.
5. WHEN `GET /api/trucks/[slug]/articles` is called with a valid slug, THE Truck Articles API SHALL make an HTTP GET request to the external AutoParts API endpoint `/api/v1/articles/by-vehicle/type-id/{typeId}/lang-id/1` with query parameters `page` and `limit`.
6. WHEN the external API responds successfully, THE Truck Articles API SHALL return JSON containing `success: true`, `data` (array of article objects with fields `articleId`, `articleNumber`, `brandName`, `description`, `oemNumbers`, `imageUrl`), `total` (integer count from external API response), `slug`, `page`, and `limit`.
7. IF the external API request fails with a network error, timeout, or non-2xx HTTP status, THEN THE Truck Articles API SHALL return a JSON response with `success: false`, an `error` field describing the failure, and HTTP status 502.
8. IF the external API request encounters an unhandled runtime error, THEN THE Truck Articles API SHALL return a JSON response with `success: false` and an `error` field, with HTTP status 500.
9. WHEN the external API returns zero articles for a given typeId, THE Truck Articles API SHALL return `success: true` with an empty `data` array and `total: 0`.

---

### Requirement 3: Homepage Truck Selector Uses Only Truck Images

**User Story:** As a site visitor, I want the homepage truck selector grid to show photographs of actual trucks (not spare part images), so that I can clearly identify which vehicle category to browse.

#### Acceptance Criteria

1. THE Truck Selector section on the homepage (`app/page.jsx`) SHALL render Truck cards using only Truck Image URLs sourced from the trucks array in `lib/spareParts.js`.
2. THE homepage SHALL NOT render any image URL from the `spareParts` array (part images) inside the Truck Selector section.
3. THE Truck Selector grid SHALL display all three Truck cards with each card containing the Truck's `name`, `type`, `description`, and its Truck Image.
4. WHEN a Truck card is clicked, THE App SHALL navigate the user to `/trucks/[slug]` using a Next.js `Link` component.
5. THE homepage parts marquee (`parts-marquee`) section SHALL continue to display the existing curated part images independently of the Truck Selector; part images MAY remain in the marquee.
6. THE homepage SHALL NOT import or reference the `spareParts` array for rendering any visible UI (the `trucks` array from `lib/spareParts.js` MAY still be imported for the Truck Selector).

---

### Requirement 4: Truck Detail Page Shows Articles from External API

**User Story:** As a site visitor, I want the truck detail page to display spare parts sourced from the external AutoParts API, so that I see current catalog data instead of hardcoded mock parts.

#### Acceptance Criteria

1. THE Truck Detail Page (`app/trucks/[slug]/page.jsx`) SHALL fetch parts by calling `GET /api/trucks/[slug]/articles` (client-side) or directly calling the external AutoParts API with the truck's typeId (server-side) instead of filtering the `spareParts` mock array.
2. THE Truck Detail Page SHALL NOT import the `spareParts` array from `lib/spareParts.js`.
3. WHEN the Truck Detail Page renders, THE App SHALL display the fetched articles in the existing `directory-grid` layout, with each article card showing `articleNumber`, `brandName`, `description`, and an article image.
4. WHEN the external API returns zero articles for a truck's typeId, THE Truck Detail Page SHALL render an informational message (e.g., "No parts found for this truck in the catalog") instead of an empty grid.
5. THE article cards on the Truck Detail Page SHALL use the same truck-part curated Pexels images already defined in `AnalogPartsViewer` (cycling by index) as fallback when `imageUrl` is a dummy CDN URL (contains `autopartsapi.com`) or is empty.
6. THE Truck Detail Page SHALL continue to render the `AnalogPartsViewer` component in the bottom section.
7. IF the `GET /api/trucks/[slug]/articles` fetch fails on the client, THEN THE Truck Detail Page SHALL display an error message and a retry button.

---

### Requirement 5: Remove spareParts Array from All UI-Rendering Code

**User Story:** As a developer, I want the `spareParts` mock array to be fully removed from all UI-rendering paths, so that the codebase has a single source of truth for spare part data.

#### Acceptance Criteria

1. THE `app/api/parts/route.js` file SHALL be updated to return articles from the external AutoParts API (if this route is retained) or removed entirely if no longer needed.
2. THE `app/parts/[slug]/page.jsx` page SHALL be updated to fetch part data from the external AutoParts API using the `articleNumber` as identifier instead of filtering the `spareParts` array by slug, OR this route SHALL be removed if individual part detail pages are not part of this feature.
3. WHEN a part detail URL is visited with an `articleNumber`-based slug that matches no article in the external API, THE App SHALL render the Next.js `notFound()` response.
4. THE `lib/spareParts.js` file SHALL retain the `trucks` array and its export; the `spareParts` and `categories` arrays MAY remain in the file but SHALL NOT be imported by any page or API route that renders visible UI after this feature is complete.
5. IF a `spareParts` import is present in `app/page.jsx`, THEN THE homepage SHALL remove that import as part of this feature.

---

### Requirement 6: Backward Compatibility of AnalogPartsViewer

**User Story:** As a developer, I want the AnalogPartsViewer component to continue working without modification, so that the existing cross-reference functionality is not disrupted by this feature.

#### Acceptance Criteria

1. THE `AnalogPartsViewer` component SHALL NOT require any changes to its props interface or internal fetch logic as part of this feature.
2. THE existing data source used by `AnalogPartsViewer` SHALL continue to function as before.
3. WHEN `AnalogPartsViewer` is rendered on the Truck Detail Page with `title` and `subtitle` props, THE component SHALL display correctly with the truck-specific title and subtitle.
4. THE `AnalogPartsViewer` component on the homepage SHALL continue to function without any truck filter applied (showing its standard data view).
