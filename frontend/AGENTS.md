# AGENTS.md — PolicyFlow Frontend

The customer-facing UI of PolicyFlow, an insurance quote → payment → policy-issuance platform. This folder is almost entirely the stock **TailAdmin Pro** template source. The only custom-written page is the **insurance purchase flow** under `src/app/[locale]/(admin)/(main)/insurance-products/`.

## Custom code vs template code

PolicyFlow's own code is limited to:

- `src/app/[locale]/(admin)/(main)/insurance-products/**`: every route of the purchase flow
- `src/components/insurance/`: `CustomerInformationForm`, `VehicleInformationForm`, `ProductOfferCard`, used only by those routes
- `src/app/[locale]/(admin)/(main)/analytics/issue-analytics/` + `src/components/analytics/issue-analytics/`: the Issue Analytics page. Shared period / product-type filters drive two tabs: *Policies* (paginated list from `/issue`) and *Summary* (KPI tiles plus company and product breakdowns from `/issue/summary`). Data loading goes through the widget's `use-analytics-request.ts` hook (abort on change, derived loading state, retry). It follows the conventions below and is the reference for new PolicyFlow pages.
- `src/lib/api-client.ts`: the shared gateway client
- `src/messages/en.json`: the `policyFlow.*` namespace and the `sidebar.items.insuranceProducts` / `issueAnalytics` labels
- `src/layout/app-layout/sidebar/data.tsx`: the `insuranceProducts` entry and the `analytics` → `issueAnalytics` menu

Everything else (dashboards, calendar, profile, forms, tables, charts, ui-elements, auth pages, `components/ui`, `components/main`, `components/others`, layouts, icons, theme) is unmodified template code:

- Treat template code as a library. Reuse its primitives and copy its patterns, but don't refactor, "fix" or restyle template files unless the user asks. Template demo pages are not PolicyFlow features, so don't wire them to the backend or describe them as product functionality.
- New PolicyFlow features go under `insurance-products/` (or a new route of their own) with components in `src/components/insurance/`, and their text goes under `policyFlow.*`.
- When a convention below is unclear, the template code is the reference implementation. The custom insurance code is not (see "Known deviations").

Next.js 16 (App Router) · React 19 · strict TypeScript · Tailwind CSS v4 · next-intl v4 · Base UI · react-hook-form + zod · TanStack Table · ApexCharts · FullCalendar · flatpickr

- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run lint` (`eslint .`). Format with Prettier (`prettier-plugin-tailwindcss` sorts classes). Node >= 20.9. There are no tests; `npm run build` is the type-check.
- In Docker (`compose.yaml` at the repo root) the app runs as `npm run dev -- --webpack` and is served on **http://localhost:3001**. Use webpack-compatible config: SVGs are loaded with `@svgr/webpack` (rules exist for both webpack and turbopack in `next.config.ts`).
- Path alias `@/*` → `src/*`. Use it for cross-folder imports; relative imports within a feature folder.
- Don't install new packages without asking the user. Check `package.json` first. Most needs are already covered.

## Backend connection

- All requests go to the **API Gateway** through `NEXT_PUBLIC_API_URL`. From the browser the gateway is **http://localhost:3006** (host port). Existing code falls back to `http://localhost:3000`, which is wrong outside Docker. Set the env var instead of relying on the fallback.
- The gateway's CORS only allows the origin `http://localhost:3001`. Running the frontend on another port fails with CORS errors.
- Every service responds with one envelope. Check both `response.ok` and `success`, and surface `error.message`:

  ```ts
  { success: true, data: T }
  { success: false, error: { code: string, message: string } }
  ```

- Endpoints used by the frontend (all via the gateway):

  | Method & path | Service | Used by |
  |---|---|---|
  | `POST /api/customers` | customer | `CustomerInformationForm` → returns `data.id` |
  | `POST /api/proposals/vehicle` | proposal | offers page: `{ customerId, productSubType, vehicleInformation }` → `data.products` |
  | `POST /api/policies/issue` | policy | payment return page: `{ customerId, productId, payment }` |

  | `GET /api/analytics/issue?period=1d\|7d\|30d&productType=VEHICLE\|HOME\|HEALTH&limit=&offset=` | analytics | Issue Analytics page → `data` (records) + `meta` (`total`, `totalPages`, `currentPage`…) |

  Also available: `GET /api/customers/:id`, `GET /api/products`, `GET /api/products/:id`, `POST /api/proposals/home|health`, `GET /api/policies/:id`, `GET /api/analytics/issue/summary` (same `period` / `productType`; `data.totals` plus `byInsuranceCompany` / `byProduct`, sorted by premium; used by the Summary tab).
- `period` is required on the analytics endpoints; `productType` is optional (omit it for all types); `limit` must be 1–100 (default 20). **analytics-service reports errors as `{ success: false, message }`, not `error: { code, message }`.**
- For new API calls use `apiGet` / `ApiError` from `@/lib/api-client`. It builds the URL from `NEXT_PUBLIC_API_URL`, returns the whole body (`data` + `meta`) and understands both error shapes.
- Policy issuance responds with `402 PAYMENT_FAILED` when `payment.threeDSecureStatus` is `FAILED`, and with `503 DEPENDENCY_SERVICE_UNAVAILABLE` when a downstream service is down.

## Repo map

Route groups `(name)/` don't affect URLs. Component folders roughly mirror the route groups.

```
src/
├── app/[locale]/                    # every page lives under [locale]
│   ├── (admin)/                     # sidebar + header shell (layout.tsx is a client component)
│   │   ├── (main)/                  # insurance-products (PolicyFlow), calendar, profile, form-elements,
│   │   │                            #   (tables)/basic-tables, (pages)/blank; page.tsx = ecommerce dashboard
│   │   └── (others-pages)/          # (chart)/bar|line-chart, (ui-elements)/alerts|avatars|badge|buttons|images|videos
│   ├── (full-width-pages)/          # no shell: (auth)/signin|signup, (error-pages)/error-404
│   ├── not-found.tsx
│   └── layout.tsx                   # root: NextIntlClientProvider → ThemeProvider → DirectionProvider → TooltipProvider
├── components/
│   ├── insurance/                   # PolicyFlow flow components (see below)
│   ├── ui/                          # primitives (Base UI + cva): button, dialog, sheet, field, input, select, combobox, table, tabs, sidebar…
│   ├── common/                      # component-card, page-breadcrumb, grid-shape, vector-map, theme-toggler
│   ├── main/<area>/                 # template widgets: dashboard/ecommerce, calendar, forms, profile, tables, pages
│   └── others/                      # auth (sign-in, sign-up), charts, ui-elements
├── layout/
│   ├── app-layout/{header,sidebar}/ # main shell; nav menu is sidebar/data.tsx
│   └── header/                      # notification-dropdown, theme-toggler, user-dropdown
├── context/theme-context.tsx        # ThemeProvider / useTheme (light | dark | auto)
├── hooks/                           # use-mobile (useIsMobile, < xl), use-vector-map-theme
├── icons/                           # icon components + index.tsx barrel
├── i18n/                            # routing.ts, request.ts, navigation.ts, languages.ts
├── messages/en.json                 # the only message file
├── utils/                           # cn, getInitials (barrel: "@/utils")
└── proxy.ts                         # next-intl middleware (Next 16 name for middleware.ts)
```

- New admin page: add the route under the right group, then add its menu entry in `src/layout/app-layout/sidebar/data.tsx`. Menu labels are translation keys under `sidebar` in `en.json`. Renamed routes get a permanent redirect in `next.config.ts` `redirects()`. The existing redirects there point at template pages that were removed (ai-chat, dialogs…) and are harmless leftovers.

## Insurance purchase flow

Only **vehicle insurance** is live: `TRAFFIC` (traffic) and `INSURANCE` (comprehensive/kasko). Home and health show as "coming soon" on `/insurance-products`. The offers page also has a `travel` config, but its `health-insurance/travel` route doesn't exist yet.

```
/insurance-products                                   product picker (server component)
/insurance-products/vehicle-insurance                 traffic vs comprehensive
  /traffic | /comprehensive                           CustomerInformationForm → POST /api/customers
    /vehicle-information                              VehicleInformationForm (no API call)
/insurance-products/offers                            POST /api/proposals/vehicle → ProductOfferCard list
/insurance-products/payment                           card form (mock, client-side validation only)
/insurance-products/payment/3d-secure                 simulated bank screen: approve / decline
/insurance-products/payment/return?status=…           POST /api/policies/issue
/insurance-products/payment/thank-you | /error        result pages
```

**State between steps lives in `sessionStorage`, all keys prefixed `policyflow.`.** There is no global store or URL state. Every page reads what it needs on mount and shows a "missing information" state or redirects if a key is absent.

| Key | Written by | Read by |
|---|---|---|
| `customerId` | customer form | offers, 3d-secure, return |
| `insuranceType` (`traffic` \| `comprehensive`) | customer form, vehicle form | offers |
| `vehicleInformation` (JSON) | vehicle form | offers |
| `selectedProductId`, `selectedOffer` (JSON) | offers | payment, 3d-secure, return |
| `paymentInformation` (JSON: `cardHolderName, cardBrand, last4, mockTransactionId`) | payment | 3d-secure, return |
| `threeDSecureStatus` (`SUCCESS` \| `FAILED`) | 3d-secure | return, error |
| `issueStatus` (`processing` \| `completed` \| `failed`), `issueError`, `issuedPolicy` | return | thank-you, error |

Rules for this flow:

- **Payment is a simulation.** Never store or send the full card number or CVV. Only `last4`, the brand (detected from the first digit: 4 → VISA, 5 → MASTERCARD) and a `MOCK-<timestamp>` transaction id are kept.
- **The return page is the only place that issues a policy**, and it guards against double submission: a `useRef` against React strict-mode double effects, plus `issueStatus` (`processing` blocks a resend, `completed` jumps to thank-you). Keep both guards if you touch it. The backend has no idempotency key.
- Sensitive keys (`paymentInformation`, `threeDSecureStatus`) are removed after the issue attempt. Thank-you clears the remaining `policyflow.*` keys. Keep that cleanup when adding new keys.
- Prices are formatted with `Intl.NumberFormat("tr-TR", { style: "currency", currency: offer.currency || "TRY" })`. The product domain is Turkish (T.C. kimlik no: 11 digits, KVKK consent, plate / ruhsat serial fields).
- When you add or change a step, update the key table above and the cleanup in `thank-you/page.tsx` and `return/page.tsx`.

### Known deviations in the existing insurance code

The insurance pages were written before these conventions were applied and **do not follow several rules below**. Don't copy these patterns into new code. When substantially editing one of these files, bring the part you touch in line with the rules:

- Files are PascalCase (`components/insurance/CustomerInformationForm.tsx`) instead of kebab-case, and are flat files instead of one folder per widget.
- `Link` / `useRouter` are imported from `next/link` / `next/navigation` instead of `@/i18n/navigation`. This works today only because there is a single locale and `localePrefix: "never"`.
- Icons are inline `<svg>` instead of `@/icons` components.
- Forms use raw `<input>` + `FormData` with HTML validation instead of react-hook-form + zod + `ui/field`.
- `API_BASE_URL` (with a wrong `localhost:3000` fallback) and the response types (`PaymentInformation`, `{ success, data, error }`) are duplicated in every file instead of using `@/lib/api-client`.
- Classes such as `bg-error-50` / `text-error-600` are used, but **no `error-*`, `success-*` or `warning-*` palette exists** in `@theme`, so those classes generate no CSS. Use Tailwind's default `red-*` / `green-*` / `amber-*`, or add the palette to `globals.css` first.
- No `PageBreadcrumb` or `export const metadata` on the insurance pages (most are client components; put metadata in a server `page.tsx` or a `layout.tsx` if needed).

## Components

- **Files and folders are kebab-case** (`card-header.tsx`, `use-mobile.ts`). Components use `export default function`.
- **One widget, one folder**: `index.tsx` composes the parts; split sections into sibling files (`card-header.tsx`, `order-row.tsx`) and keep static data/types/helpers in `data.ts`, `types.ts`, `utils.ts`. No monolithic files.
- Define a typed props interface per sub-component. Keep state in the container (`index.tsx`) and keep the parts presentational.
- Build from `@/components/ui/*` primitives before raw HTML or new libraries. They wrap `@base-ui/react` and use `cva` variants. Add a variant there instead of overriding styles at call sites. Merge classes with `cn` from `@/utils`.
- Pages: `PageBreadcrumb` (`@/components/common/page-breadcrumb`) at the top, sections wrapped in `ComponentCard` (`@/components/common/component-card`). Static `export const metadata` per server page (template pages still carry "TailAdmin" titles).
- Modals/drawers: `@/components/ui/dialog` / `sheet`. Tooltips: `@/components/ui/tooltip` (the provider is already in the root layout).
- Add `"use client"` for hooks, event handlers or browser APIs (anything touching `sessionStorage` must be client-side and run inside `useEffect` or an event handler). The root layout calls `setRequestLocale(locale)`.
- Global state: `useTheme` (`@/context/theme-context`) and `useSidebar` (`@/components/ui/sidebar`). Don't add new providers without need.
- **Forms**: `react-hook-form` + `zodResolver` with a zod schema next to the form (`schema.ts`), rendered with `ui/field` + `ui/input`. Reference: `components/others/auth/sign-in/` (`form.tsx`, `schema.ts`).
- **Tables**: `@tanstack/react-table` rendered through `@/components/ui/table` (see `main/tables/basic-tables/`).
- **Charts**: always `const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false })`, never a static import (see `others/charts/`, `main/dashboard/ecommerce/`).
- **FullCalendar / flatpickr**: imported inside a `"use client"` component (see `main/calendar/`, `main/forms/form-elements/default-inputs/date-picker-input.tsx`). Swiper CSS is imported in the root layout, but no carousel component exists yet.
- **Icons**: each icon is `src/icons/<kebab-name>.tsx` exporting `function NameIcon(props: IconProps)` (`IconProps = SVGProps<SVGSVGElement>`), re-exported from `src/icons/index.tsx`. Import from `@/icons`. Never inline SVG in components. Multi-color assets like the flags are `.svg` files re-exported via SVGR.

## i18n (next-intl)

- `Link`, `useRouter`, `usePathname`, `redirect` come from `@/i18n/navigation`, never `next/link` / `next/navigation`. (`notFound` and `useParams` from `next/navigation` are fine.)
- **Only `en` is enabled** (`src/i18n/routing.ts`, `localePrefix: "never"`, so URLs carry no locale), and `src/messages/en.json` is the only message file. `languages.ts` keeps commented-out `ar` / `es` / `de` entries. Enabling a locale means adding it to `routing.ts`, uncommenting it in `languages.ts`, and creating its `messages/<locale>.json` with every key.
- Client: `useTranslations("ns")`. Server: `getTranslations("ns")` from `next-intl/server`. Nest keys by feature.
- PolicyFlow text lives under **`policyFlow.*`**, one sub-namespace per step or page: `insuranceProducts`, `vehicleInsurance`, `customerInformation`, `vehicleInformation`, `offers`, `payment`, `threeDSecure`, `paymentReturn`, `paymentThankYou`, `paymentError`, `issueAnalytics`. Other namespaces: `common`, `sidebar`, `header`, `userDropdown`, `notFound`, plus template dashboards (`ecommerce`, `analytics`, `crm`…). Many template demo pages are still hardcoded English.
- New user-facing text uses translations. Never leave a hardcoded string in an already-translated area (all of `insurance-products/` is translated). Messages coming back from the API (`error.message`) are shown as-is.
- RTL support is wired (`isRtl(locale)` in `src/i18n/languages.ts`, `dir` on `<html>`, `DirectionProvider`) even though no RTL locale is enabled. Keep following the RTL styling rules below so `ar` can be turned on later.

## Styling (Tailwind v4)

- The theme lives in `src/app/globals.css` under `@theme`. There is no `tailwind.config`, so don't create one. Plugins: `@tailwindcss/forms`, `tw-animate-css`.
- Use tokens only, with no hex or pixel values in `className`:
  - Colors: `brand-50…950` (the only custom palette), `white`, `black` (`#101828`), `current`, `transparent`, plus Tailwind's default palettes (`gray-*`, `red-*`, `green-*`…). There is **no** `error-*` / `success-*` / `warning-*` palette (see the known deviations above). A few template files (`ui/switch.tsx`, the dropzone, ecommerce `metric-card`) also use these missing classes. That is upstream template code, so leave it alone unless asked.
  - Type: `font-outfit`, `text-heading-one…six`, `text-title-sm` / `text-title-lg`, plus standard sizes.
  - Shadows: `shadow-theme-xs…xl`, `shadow-focus-ring`, `shadow-tooltip`, `shadow-datepicker`, `shadow-slider-navigation`, `drop-shadow-4xl`.
  - Breakpoints: `2xsm` (375), `xsm` (425), `3xl` (2000) plus defaults. Z-index: `z-1`, `z-9`, `z-99` … `z-999999`.
  - Exception: chart option objects (`ApexOptions.colors`) take hex values copied from `@theme` (e.g. `#465fff` = brand-500).
- **Dark mode is class-based** (`.dark`, via `@custom-variant dark`). Every styled element needs its `dark:` variant. The common surface pattern is `border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]`.
- **Logical properties only** (RTL). Use `ms/me`, `ps/pe`, `start/end`, `border-s/e`, `rounded-s/e/ss/se/es/ee`, `text-start/end`, never `ml/mr`, `pl/pr`, `left/right`, `border-l/r`, `rounded-l/r`, `text-left/right`.
  - Flip directional glyphs (arrows, chevrons, prev/next) with `rtl:rotate-180` or `rtl:-scale-x-100`.
  - Mirror sliding elements: `-translate-x-full rtl:translate-x-full`. Use `ltr:` / `rtl:` for any other directional override.
- Reuse existing `@utility` classes in `globals.css` (`menu-item-*`, `menu-dropdown-*`, `nav-icon-item-*`, `docs-menu-item-*`, `docs-border-item-*`, `custom-scrollbar`, `no-scrollbar`) before adding new ones.
- Third-party overrides (ApexCharts, flatpickr, Swiper, simplebar, FullCalendar) go in the "third-party libraries CSS" section at the bottom of `globals.css`, in the existing `@apply` style. Their base CSS is imported in the root `layout.tsx`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
