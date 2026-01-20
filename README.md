# Institutional Custody – Transfer

A cryptocurrency transfer interface built with React, TanStack Form, TanStack Query, and Tailwind CSS.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Code Style](#code-style)
- [Design Decisions](#design-decisions)
  - [Guiding Principle](#guiding-principle)
  - [PDF vs. Figma Discrepancies](#pdf-vs-figma-discrepancies)
  - [Amount Field – USD Input Mode](#amount-field--usd-input-mode)
  - [Implementation Decisions (No Guidance)](#implementation-decisions-no-guidance)
- [Architectural Decisions](#architectural-decisions)
  - [State-Based Screen Switching vs. Routing](#state-based-screen-switching-vs-routing)
  - [Custom Accordion-Select Components](#custom-accordion-select-components)
  - [Icon Library (Lucide React)](#icon-library-lucide-react)

## Tech Stack

- **React 19** – UI framework
- **Shadcn** – UI component primitives
- **Tailwind CSS** – Styling
- **TanStack Form** – Form state management
- **TanStack Query** – Server state management and data fetching
- **Viem** – BigInt formatting/parsing for cryptocurrency amounts
- **Zod** – Schema validation

## Getting Started

```sh
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

## Project Structure

```
src/
  api/              # Mock API functions for data fetching
  components/
    transfer/       # Transfer feature components
    ui/             # Shadcn UI primitives (Button, Typography)
  utils/            # Shared utilities
```

## Code Style

This project uses [Biome](https://biomejs.dev/) for linting and formatting. Key conventions:

| Convention | Choice | Rationale |
|------------|--------|-----------|
| Semicolons | `asNeeded` (omitted) | Configured in `biome.json`; cleaner visual style |
| Type definitions | `type` over `interface` | More flexible for unions/intersections; consistent across codebase |
| Function style | `const` arrow functions | Consistent with modern React patterns; lexical `this` binding |
| Return style | Implicit return where possible | Concise; signals pure render components |
| Quotes | Single quotes | Configured in `biome.json` |

Run `pnpm lint` to check and auto-fix style issues.

## Design Decisions

### Guiding Principle

This implementation prioritizes the **PDF instructions** as the authoritative specification, while incorporating **Figma design details** for styling and visual fidelity where they don't conflict with the stated requirements.

### PDF vs. Figma Discrepancies

The provided PDF instructions and Figma designs contain notable discrepancies. Below we document these differences and our resolution approach:

| Area | PDF Specification | Figma Design | Our Approach |
|------|-------------------|--------------|--------------|
| **Field order** | Asset → From → To → Amount/Fee → Memo | From → Asset → Amount → To → Memo | Follow PDF order |
| **From field filters** | Vault tabs with account counts | Simple vault list (no tabs) | Follow PDF (vault tabs) |
| **From field options** | Account name, vault, balance, USD value | Vault names only | Follow PDF (show balances) |
| **Asset list balances** | Asset is selected first (no source yet) | Shows balance for each asset | No balances (PDF order means source not yet selected) |
| **Filter tab info icon** | No info icon shown | Info icon in filter tab container | Omit info icon (follow PDF) |
| **From collapsed display** | Account name + Vault name | Vault name only | Follow PDF format |
| **To collapsed display** | Name + Network (no icon) | Icon + Name + Network | Omit icon (follow PDF) |
| **Fee info icon** | No info icon shown | Info icon after "Fee" label | Omit info icon (follow PDF) |
| **Max transaction helper** | Not shown | "You can send up to $X..." message | Omit helper text (follow PDF) |

**Rationale:** The PDF represents explicit, written requirements for the assessment. When specifications conflict, documented instructions take precedence over visual mockups.

### Amount Field – USD Input Mode

The Amount field supports bidirectional input: users can enter values in either token or USD mode. The following decisions were made where the Figma designs were unclear or incorrect:

| Area | Figma | Our Approach | Rationale |
|------|-------|--------------|-----------|
| **USD mode label** | Shows "USDT" | Use "USD" | USDT is a stablecoin, not actual USD; using "USD" is semantically correct |
| **Currency symbol spacing** | `$ 100.00` (with space) | `$100.00` (no space) | Standard US currency formatting has no space after the dollar sign |
| **Number formatting** | Inconsistent (some European format) | US format consistently | Period for decimal, comma for thousands (e.g., `1,234.56`) |
| **Fee display in USD mode** | Not specified | Always show in native token | Fees are paid in the native token, not USD |
| **Helper text visibility** | Inconsistent across mockups | Show when Amount field is focused | Provides contextual guidance during input |
| **Toggle when no price data** | Not specified | Disable toggle, stay in token mode | Cannot convert without price data |
| **Input digit limits** | Not specified | 12 whole digits, 2 decimals (USD) or asset decimals (token) | Prevents unreasonably large values while supporting realistic amounts |

### Implementation Decisions (No Guidance)

The following decisions were made where neither the PDF nor Figma provided specific guidance:

| Area | Behavior | Implementation | Rationale |
|------|----------|----------------|-----------|
| **Memo Field** | Error display | Show error message + character counter when exceeded | Clean UI when valid; clear feedback when invalid |
| **Memo Field** | Character counter format | `270/256` (shown only on error) | Shows exactly how many characters need to be removed |
| **Memo Field** | Max length | 256 characters | Matches server-side validation in `submitTransfer` API |
| **Error Handling** | Field validation errors | Inline below the field | Errors appear next to the relevant input |
| **Error Handling** | API/submission errors | Error banner above action buttons | Clearly visible; dismissible; doesn't clutter individual fields |
| **Disabled Fields** | Visual style | `opacity-50` on entire field | Matches PDF's grayed-out appearance; simple and consistent |
| **Disabled Fields** | Cursor | `cursor-not-allowed` | Standard disabled interaction pattern |
| **Selected List Item** | Selected indicator | Distinct border (`border-blue-highlight-dark-1`) | Clear visual distinction from hover state |
| **Selected List Item** | Background | Same as inert state (`bg-white/40`) | Avoids confusion with hover state (solid white) |
| **Empty Search Results** | Message text | "No [items] found" | Clear, contextual feedback |
| **Empty Search Results** | Positioning | Centered relative to search input | Maintains visual alignment with triggering input |
| **Empty Search Results** | Styling | `text-[14px] text-gray-1` | Subdued; doesn't compete with primary content |
| **Filter Tab Hover** | Unselected hover | `bg-blue-highlight-5` background | Similar but subtler color compared to selected tab |
| **List Item Loading** | Balance loading in From field | `text-[14px] text-blue-5` + spinner icon | Consistent color with other loading states; sized to match nearby text |
| **Collapsed Accordion** | Tab focus on hidden content | `inert` attribute when collapsed | Prevents keyboard users from tabbing into hidden list items |
| **Focus Ring Styling** | Ring clipping in overflow containers | `ring-inset` on list items and filter tabs | Draws ring inside element boundary to avoid clipping |
| **Accordion Blur Handling** | Focus shadow persistence | `onBlurCapture` at container level | Properly detects focus leaving from any child element |
| **Amount Validation** | Over balance | Display "Insufficient balance" | Inform user if entered amount is above balance |
| **Fee Display** | Token denomination | Always displays in native gas token (AVAX/ETH/BTC) | Fees are paid in native token, not transfer token |

## Architectural Decisions

### State-Based Screen Switching vs. Routing

This application uses simple React state to switch between the Transfer form and Success screen, rather than a routing library like React Router.

**Rationale:**

- The application scope is limited to 2–3 tightly coupled screens with shared form state
- Form data flows naturally through React state without needing persistence or URL serialization
- Adding routing would introduce complexity without meaningful benefit for this use case
- Time is better spent on core requirements: form handling, validation, and UI fidelity

**When routing would be appropriate:**

- Multiple independent pages (Dashboard, Settings, History)
- Deep-linking or shareable URLs
- Browser back/forward navigation requirements

### Custom Accordion-Select Components

The form fields use custom accordion-select components built with Radix primitives rather than Shadcn's standard `Accordion` or `Select` components.

**Rationale:**

- The design requires a hybrid behavior: accordion-style expansion with select-style option picking
- Shadcn's `Accordion` doesn't support the dropdown/popover-style panel positioning
- Shadcn's `Select` doesn't support the accordion trigger row layout with labels
- Custom components allow precise control over focus management, keyboard navigation, and styling

### Icon Library (Lucide React)

All icons use [lucide-react](https://lucide.dev/) rather than inline SVGs or multiple icon libraries.

**Rationale:**

- Consistent icon style and sizing across the application
- Tree-shakeable imports (only bundles icons actually used)
- Well-maintained library with React-first API
- Matches the aesthetic of Shadcn/Radix ecosystem
