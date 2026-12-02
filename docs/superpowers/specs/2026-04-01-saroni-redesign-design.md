# Saroni Wellness — Full Website Redesign Implementation Brief

**Date:** 2026-04-01
**Direction:** Heritage Luxe — Luxury Ayurvedic wellness e-commerce
**Status:** Approved + UX Review Amendments Applied
**For:** the development toolchain Implementation

---

## HOW TO USE THIS DOCUMENT

This is the single source of truth for the Saroni Wellness website redesign. It contains:
1. Visual identity, color palette, typography, and design tokens
2. Page-by-page structure and component specs
3. Animation/motion system
4. UX amendments (marked with `[UX AMENDMENT]` throughout)

Implement pages in this order:
1. Design tokens (Tailwind config, globals.css, fonts)
2. Global components (Header, Footer, Buttons, Cards, Inputs)
3. Homepage
4. Product Listing + Product Detail
5. Cart + Checkout
6. AI Vaidya Suite pages
7. Auth + Account pages
8. Admin Dashboard

---

## 1. Visual Identity & Design Tokens

### Color Palette

```js
// tailwind.config.ts — extend colors
colors: {
  forest: {
    DEFAULT: '#1B3A2D',  // Headers, nav, primary buttons
    light: '#4A7C5E',    // Hover states, secondary elements (Sage)
    muted: '#8BAF9C',    // Borders, subtle tints (Muted Sage)
  },
  gold: {
    DEFAULT: '#A16207',  // CTAs, highlights, premium badges
    light: '#E8D5A3',    // Hover accents, decorative dividers (Pale Gold)
    dark: '#7C4A00',     // [UX AMENDMENT] Accessible text color for small gold text
  },
  ivory: '#FAF7F2',      // Page background (Warm Ivory)
  card: '#FFFFFF',        // Cards, modals, surfaces
  charcoal: '#1C1917',   // Primary body text
  stone: '#6B6358',       // Descriptions, meta text
  muted: '#A39B8F',       // Placeholders
  border: '#D6D3D1',      // Card borders, dividers
  destructive: '#B44040', // Errors
  success: '#3D7A4A',     // Confirmations, stock status
}
```

### Typography

```css
@import url('https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Montserrat:wght@300;400;500;600&display=swap');
```

```js
// tailwind.config.ts — extend fontFamily
fontFamily: {
  serif: ['Cormorant', 'serif'],
  sans: ['Montserrat', 'sans-serif'],
}
```

**Type Scale:** 14 / 16 / 18 / 24 / 32 / 44 / 64px

**Rules:**
- Display/headings: `font-serif` (Cormorant) — weights 400, 500, 600, 700
- Body/UI: `font-sans` (Montserrat) — weights 300, 400, 500, 600
- Editorial/quotes: `font-serif italic` (Cormorant Italic 400)
- `[UX AMENDMENT]` Cormorant minimum size: 20px. Anything below 20px MUST use Montserrat. This includes product card names — use Montserrat 500 at 16px rather than Cormorant at small sizes.

### Icons

- Use Lucide React for ALL icons. No emojis anywhere in the UI.
- Botanical/decorative icons: use Lucide `Leaf`, `Flower`, `Flower2`, `Sprout`, `TreePine` variants or custom SVG.

### Global Style Rules

- SVG icons only — no emojis
- Scroll-triggered fade-in reveals (300-400ms, ease-out) using Motion library
- Subtle parallax on hero botanical imagery (0.3 speed)
- Gold shimmer effect on CTA hover
- `prefers-reduced-motion: reduce` respected on ALL animations (see Motion section)
- Minimum touch targets: 44x44px
- Text contrast: 4.5:1 minimum for all text
- `[UX AMENDMENT]` Gold (#A16207) is 3:1 contrast on white — use ONLY for large text (24px+), icons, borders, button fills. For small text links/labels, use `gold.dark` (#7C4A00) or `forest.DEFAULT` (#1B3A2D).
- Responsive breakpoints: 375px, 768px, 1024px, 1440px

### Anti-Patterns (DO NOT USE)

- No floating orbs, neural networks, or DNA animations
- No glassmorphism
- No gradient text
- No bouncing/playful animations
- No emoji icons in categories
- No Inter, Roboto, or system fonts
- No purple gradients
- Remove existing components: `FloatingOrbs.tsx`, `NeuralNetwork.tsx`, `DNALoader.tsx`, `PillLoader.tsx`

---

## 2. Global Components

Build these first. Every page depends on them.

### Button (Primary)

```
- Background: gold.DEFAULT (#A16207), text: white/cream
- Border-radius: 8px
- Padding: 12px 24px (minimum)
- Min height: 44px (touch target)
- Hover: darken background 10%, gold shimmer sweep pseudo-element (translateX -100%->100%, 600ms)
- Active/press: scale(0.97), shadow reduces, 100ms
- Focus: 2px forest.DEFAULT ring with 2px offset
- After cart add: checkmark SVG stroke-dashoffset draw-on (400ms)
```

### Button (Secondary/Outlined)

```
- Border: 1.5px forest.DEFAULT, text: forest.DEFAULT
- Background: transparent
- Hover: fills forest.DEFAULT, text turns white
- Same radius, padding, touch target
```

### Button (Ghost)

```
- Text only, color: stone or forest
- Underline grows from center on hover (scaleX 0->1, 200ms)
```

### Product Card

```
- White background, 1px border (#D6D3D1), 12px border-radius
- Image: square aspect, 8px rounded top corners, overflow hidden
- Hover (desktop): translateY(-6px), shadow expands to 0 12px 32px rgba(27,58,45,0.12), image zoom scale(1.04) inside overflow:hidden (400ms)
- "Quick View" overlay fades in on hover (desktop only)
- Product name: Montserrat 500, 16px [UX AMENDMENT — was Cormorant 20px, too thin at small sizes on Android]
- Category: Montserrat small caps, 12px, stone color
- Rating: gold filled SVG stars
- Price: Montserrat 600, charcoal. Strikethrough compare price in muted
- "Add to Bag": outlined gold button below price
  - Desktop: can fade in on hover (translateY 8px->0, 200ms)
  - [UX AMENDMENT] Mobile: ALWAYS VISIBLE. Do not hide behind hover state. Show persistent "Add to Bag" button below price on all breakpoints < 1024px.
- Wishlist heart icon: top right corner, outlined, fills gold on click with scale spring (1->1.3->1)
```

### Card (Generic)

```
- White background, 1px border (#D6D3D1), 12px border-radius
- Soft shadow on hover: 0 4px 16px rgba(27,58,45,0.08)
```

### Input Fields

```
- 1px border (#D6D3D1), 8px radius, 16px padding
- Label above (Montserrat 500, 14px)
- Focus: 2px forest.DEFAULT ring
- Error: border turns destructive (#B44040), error message below in destructive color, 14px
- Required fields: red asterisk after label
```

### Badges / Pills

```
- Small pill shape, category-colored background at 15% opacity
- Montserrat 500, 12px
- Examples: "Ayurvedic" (forest green bg), "Bestseller" (gold bg), "New" (sage bg)
```

### Toast Notifications

```
- Position: bottom-right
- White card, forest.DEFAULT left accent bar (4px), auto-dismiss 4s
- Slide in from right (translateX 100%->0, 300ms)
```

### Modal

```
- Centered white card, 16px border-radius
- Warm semi-transparent overlay backdrop (rgba(28,25,23,0.5))
- Entrance: slide-up from translateY(20px) + fade, 300ms
```

### Skeleton Loaders

```
- Warm ivory to pale gold gradient shimmer
- background-size: 200%, animation: 1.5s infinite ease-in-out
```

### Dividers

```
- Standard: 1px #D6D3D1
- Decorative/editorial: gold (#A16207) 1px with optional ornament
```

---

## 3. Header (Global)

```
- Sticky, white background, subtle bottom border (#D6D3D1)
- Hides on scroll down, reveals on scroll up
- Height: ~64px desktop, ~56px mobile

LEFT: Saroni logo + wordmark in Cormorant (forest.DEFAULT color)

CENTER (desktop >= 1024px):
  - Links: Shop, Concerns, The Vaidya, Our Story
  - Montserrat 500, 14px
  - Active state: gold underline on current section
  - Hover: gold underline grows from center (scaleX 0->1, 200ms)
  - [UX AMENDMENT] At launch (< 40 SKUs): use SIMPLE DROPDOWNS, not mega menus.
    - "Shop" dropdown: list of categories
    - "Concerns" dropdown: concern list (Skin, Hair, Digestion, etc.)
    - "The Vaidya" dropdown: 4 AI features
  - [UX AMENDMENT] When catalog grows to 40+ SKUs, upgrade "Shop" to mega menu with category columns + featured product card. Document both states.

RIGHT:
  - Search icon (opens full-width overlay), Wishlist heart, Bag (with gold count badge), Account icon
  - Bag badge: gold circle, white text, scale-up spring animation on count change

MOBILE (< 1024px):
  - Left: Logo
  - Right: Bag icon + hamburger
  - Hamburger opens slide-in drawer from right
  - Drawer: full navigation, account links, search bar at top

SEARCH OVERLAY:
  - Full-width overlay below header
  - Large input field (Montserrat, 18px)
  - [UX AMENDMENT] Search autocomplete with product thumbnails (image + name + price)
  - Recent searches (if any), Popular products
  - [UX AMENDMENT] Zero-results state: show "No results for [query]" + "Browse by concern" links with concern icons. Never show an empty dead-end.
```

---

## 4. Footer (Global)

```
- Background: forest.DEFAULT (#1B3A2D), text: cream/ivory
- 4 columns (desktop), stacked (mobile):
  1. Brand: Saroni logo + 2-line brand description
  2. Quick Links: Shop All, New Arrivals, Bestsellers, Offers
  3. Wellness: AI Consultant, Skin Diagnosis, Face Reading, Journal
  4. Support: Contact, FAQs, Shipping, Returns, Track Order

- Newsletter: inline input (ivory border, transparent bg) + gold "Subscribe" button
- Bottom bar: (c) 2026 Saroni by EBNL VedaCeuticals | Privacy | Terms — gold dot separators
- Social icons: outlined, gold fill on hover
```

---

## 5. Homepage

**[UX AMENDMENT] Reduced from 9 sections to 6 for tighter conversion funnel.**

### Section 1: Hero — "The Brand Story"

```
- Full-width warm ivory background with subtle botanical texture overlay (low opacity CSS pattern or SVG)
- Left side (text):
  - Heading: "Ancient Wisdom, Living Wellness" — Cormorant 700, 44px mobile / 64px desktop
  - Subtext: Saroni brand tagline — Montserrat 400, 18px, stone color
  - Two CTAs:
    - "Explore Collection" — gold fill primary button
    - "Meet Your Vaidya" — outlined secondary button (links to /ai-consultant)
- Right side: curated product photography or hero lifestyle image
- Background: slow botanical pattern drift (translateX over 30s infinite, stop on reduced-motion)
- Entrance animation:
  - Content fades up from 30px below, staggered 80ms per element, 600ms spring (stiffness: 100, damping: 15)
  - Hero image: scale 0.95->1.0, rotation -2deg->0deg, 800ms ease-out
```

### Section 2: Heritage Trust Strip

```
- Narrow warm-toned bar (ivory or very light sage)
- 4 inline trust markers with SVG icons + text:
  "100% Ayurvedic" | "Quality Assured" | "Free Shipping 500+" | "Ancient Formulations"
- Cormorant italic text, gold icon accents
- Entrance: gold line draws from center (scaleX 0->1), items fade in staggered 50ms
```

### Section 3: Shop by Concern + Featured Products (MERGED)

**[UX AMENDMENT] Merged "Shop by Concern" and "Featured Products" into one section. Concern filters sit above a product grid so users reach products faster.**

```
- Heading: "What Does Your Body Need?" — Cormorant 600, 32px
- Concern tabs/chips (horizontal scroll on mobile, row on desktop):
  - Chips: Skin, Hair, Digestion, Immunity, Joint Care, Stress, Energy, All
  - Each chip: botanical SVG icon + label
  - Style: forest.DEFAULT background, cream text. Active: gold border. Inactive: outlined
  - Clicking a chip filters the product grid below
- Product grid below chips:
  - Desktop: 4 columns
  - Mobile: 2 columns, horizontal scroll option
  - Show 8 products (filtered by selected concern, default "All")
  - Use standard Product Card component
- "View All Products" link at bottom — gold text + arrow icon
- Scroll reveal: cards fade up + scale 0.97->1.0, staggered 40ms, triggered at 20% viewport
```

### Section 4: AI Wellness Advisor — "Your Personal Vaidya"

```
- Background: forest.DEFAULT (#1B3A2D), cream/gold text
- Subtle leaf/botanical pattern overlay (low opacity, no neural network imagery)
- Heading: "Your Personal Vaidya" — Cormorant 700, 44px, cream
- Subtext: "Ancient diagnostic wisdom, modern intelligence" — Montserrat 300, 18px, muted sage
- 4 AI feature cards in a row (2x2 mobile):
  1. Health Consultation — Stethoscope or Heart icon
  2. Skin Analysis — Scan or Eye icon
  3. Face Reading — User/Face icon
  4. Medical Reports — FileText icon
  - Each card: SVG icon (gold), title (Cormorant 600, cream), one-line description (Montserrat 300), "Try Now ->" link (gold)
  - Card style: semi-transparent white (rgba(255,255,255,0.08)), 1px border rgba(255,255,255,0.15), 12px radius
  - Hover: border brightens, subtle lift
- Scroll reveal: cards fan out from center, 60ms stagger, slight rotation settling to grid
```

### Section 5: Testimonials

```
- Background: ivory
- Heading: "Trusted by Thousands" — Cormorant 600, 32px
- 3 testimonial cards (carousel on mobile with dots, 3-col on desktop):
  - Avatar photo (circle, 56px), name (Montserrat 600), location (Montserrat 400, stone)
  - Gold star rating (5 stars SVG)
  - Quote in Cormorant italic, 18px
  - Card: white, warm border, gold decorative quote mark at top-left
- Scroll reveal: cards slide up with rotation (-3deg->0deg), 500ms spring, sequential
```

### Section 6: Footer

(Use global footer component)

---

## 6. Product Listing Page (`/products`)

```
LAYOUT:
- Background: ivory
- Desktop: sidebar filters (240px) + product grid
- Mobile: top horizontal filter bar (scrollable chips) + filter drawer button

FILTER SIDEBAR / BAR:
- White card, warm border
- Filter groups: Concern, Category, Price Range (slider), Rating (stars), Key Ingredients
- Active filters: gold accent chip with x to remove
- "Clear All" ghost button

SORT:
- Dropdown: Popularity, Price Low-High, Price High-Low, Rating, Newest

PRODUCT GRID:
- Desktop: 3 columns
- Mobile: 2 columns
- Standard Product Card component
- Infinite scroll or "Load More" button (gold outlined)

EMPTY STATE:
- Botanical SVG illustration (leaf or mortar & pestle)
- "No products found" — Cormorant 500, 24px
- "Try adjusting your filters or browse by concern" — Montserrat, 16px
- CTA: "Browse All" gold button

PAGINATION (if not using infinite scroll):
- Simple prev/next with page numbers
- Gold fill on active page number
```

---

## 7. Product Detail Page (`/products/[slug]`)

**Two-column layout: 55/45 desktop, stacked mobile.**

### Left Column — Image Gallery

```
- Main image: large, white background, zoom on hover (CSS scale 1.1 in overflow:hidden)
- Thumbnail strip below (horizontal): gold border on active thumbnail
- [UX AMENDMENT] Mobile: horizontal swipeable image gallery with dot indicators
```

### Right Column — Product Info

```
TOP:
- Breadcrumb: Home > Category > Product (Montserrat, 13px, stone, gold separator dots)
- Product name: Cormorant 600, 32px
- Rating: gold SVG stars + "(X reviews)" link that scrolls to reviews tab
- [UX AMENDMENT] Micro social proof near name: "stars 2,400+ happy customers" — Montserrat 500, 14px, forest.light

PRICE:
- Current price: Montserrat 600, 28px, charcoal
- Compare/MRP: Montserrat 400, 18px, strikethrough, stone color
- Discount badge: "20% OFF" gold pill
- [UX AMENDMENT] EMI callout: "Or X/month with Pay Later" — Montserrat 400, 14px, stone. Show if price > 500.

DESCRIPTION:
- Short description: 2-3 lines, Montserrat 400, 16px

KEY INGREDIENTS:
- Horizontal pills: ivory background, botanical SVG icon + ingredient name
- Montserrat 500, 13px

ACTIONS:
- Quantity selector: minimal +/- buttons, forest.DEFAULT color, 44px touch targets
- "Add to Bag": FULL WIDTH, gold fill, cream text, 48px height, Montserrat 600
  - On click: checkmark draw-on animation, then "Added" state for 2s
  - [UX AMENDMENT] Mobile: this button becomes a STICKY BAR at bottom of viewport when the original button scrolls out of view. Sticky bar shows: product name (truncated) + price + "Add to Bag" button.
- "Add to Wishlist": ghost button, heart icon + "Save" text

[UX AMENDMENT] PINCODE DELIVERY CHECK:
- Below Add to Bag button
- Input: "Enter pincode" (6 digits) + "Check" button
- Results: "Delivered by [date]" in success green, or "Not available" in destructive
- Auto-fill city/state name from pincode

TRUST STRIP:
- 3 inline items with small SVG icons:
  "Ayurvedic Certified" | "Free Returns" | "Secure Payment"
- Montserrat 400, 13px, forest.light
```

### Below Fold — Tabs

```
TABS: Description | Ingredients | How to Use | Reviews
- Gold underline indicator on active tab, smooth slide (200ms)
- Tab content area below

DESCRIPTION TAB:
- Detailed product description, benefits list
- Use Montserrat 400, 16px, line-height 1.7

INGREDIENTS TAB:
- Full ingredients list with Ayurvedic names + common names
- Expandable accordion for each ingredient's benefits

HOW TO USE TAB:
- Step-by-step numbered instructions
- Montserrat, clean layout

REVIEWS TAB:
- Rating breakdown: 5 horizontal bars showing distribution, gold fill
- Sort: Most Recent, Highest Rated, Most Helpful
- Individual review cards:
  - Name, date, verified badge
  - Star rating
  - Review text (Montserrat 400)
  - Helpful/Not helpful buttons
- "Write a Review" gold outlined button
```

### [UX AMENDMENT] Frequently Bought Together Section

```
- Below tabs
- Heading: "Complete Your Routine" — Cormorant 500, 24px
- 3 products in a row with + signs between them
- Total bundle price with "Add All to Bag" gold button
- Each product: small thumbnail + name + individual price
- This section drives AOV for routine-based Ayurvedic products (cleanser + toner + serum, etc.)
```

### Related Products

```
- Heading: "You May Also Like" — Cormorant 500, 24px
- Horizontal scroll of 4 Product Cards
- Scroll reveal: slide in from below, 60ms stagger, spring
```

---

## 8. Cart Page (`/cart`)

```
LAYOUT:
- Desktop: item list (65%) + order summary sidebar (35%)
- Mobile: stacked, summary at bottom

CART ITEMS:
- White card per item:
  - Thumbnail (80x80), product name (Montserrat 500), variant/size
  - Quantity +/- selector
  - Line price (Montserrat 600)
  - Remove button (x icon, destructive on hover)
- Remove animation: height collapse 300ms + fade, remaining items slide up

ORDER SUMMARY SIDEBAR:
- White card, sticky on desktop
- Subtotal, shipping estimate, discount code input
- [UX AMENDMENT] "Apply Coupon" expandable section with input + "Apply" button
- Total: Montserrat 600, 24px
- "Proceed to Checkout": gold fill, full width, 48px height
- Trust icons below: secure payment, free returns, Ayurvedic certified

EMPTY CART:
- Botanical SVG illustration
- "Your bag is empty" — Cormorant 500, 28px
- "Discover our Ayurvedic collection" — Montserrat, 16px
- "Shop Now" gold button
```

---

## 9. Checkout (`/checkout`)

```
LAYOUT:
- Multi-step: Address -> Payment -> Confirmation
- Step indicator: numbered circles (1, 2, 3) connected by lines
  - Completed: gold fill + white checkmark
  - Active: gold border + gold pulse ring animation (scale 1->1.4, opacity 1->0, 2s infinite)
  - Upcoming: border #D6D3D1, muted text
- Desktop: form (60%) + persistent order summary sidebar (40%)
- Mobile: form full width, collapsible order summary at top

STEP 1 — ADDRESS:
- Clean form fields with labels above
- [UX AMENDMENT] Pincode field FIRST — auto-fills city and state on valid 6-digit entry
- Fields: Name, Phone, Email, Pincode, Address Line 1, Address Line 2, City (auto), State (auto)
- Saved addresses: radio card selection for returning users
- "Continue to Payment" gold button

STEP 2 — PAYMENT:
- Payment options as radio cards (large, with icons):
  - UPI (PhonePe, GPay, Paytm icons)
  - Credit/Debit Card (card icon)
  - [UX AMENDMENT] Wallets: Paytm Wallet, Amazon Pay, PhonePe Wallet
  - [UX AMENDMENT] COD (Cash on Delivery) — with note: "X COD handling fee applies" + OTP verification step to reduce RTO
  - Net Banking (bank icon)
- Card form: number, expiry, CVV with proper input masks
- "Place Order" gold button, large, prominent

STEP 3 — CONFIRMATION:
- Large checkmark SVG draw-on animation (800ms)
- "Order Confirmed!" — Cormorant 600, 36px
- Order number, estimated delivery date
- Order summary card
- Subtle gold particles drift (15-20 particles, 3s then stop)
- CTAs: "Continue Shopping" + "Track Order"
```

---

## 10. AI Vaidya Suite — Shared Design Language

```
ALL AI PAGES SHARE:
- Forest green header banner with Cormorant heading + botanical pattern overlay
- Warm ivory body background
- AI interactions in white cards with warm borders
- AI responses: Cormorant italic for wisdom/quotes, Montserrat for data
- Product recommendations rendered as mini Product Cards (same component as catalog)
- Loading state: subtle gold pulse animation (3 concentric gold circles, different rotation speeds)
- [UX AMENDMENT] Disclaimer: "This is not medical advice. Consult a qualified practitioner." — visible on EVERY AI response card as a footer line, Montserrat 400, 12px, muted color. Not just once on the page.
- [UX AMENDMENT] Error state: white card with warm border, botanical SVG, "Something went wrong" heading (Cormorant), "Please try again or describe your concern differently" (Montserrat), retry button (gold outlined)
- [UX AMENDMENT] Timeout state (> 8s): show "Taking longer than usual..." message with subtle gold spinner, auto-retry once
- [UX AMENDMENT] Empty/no-results state: "I need a bit more information to help you. Could you describe your concern in more detail?" in Cormorant italic
```

### AI Health Consultant (`/ai-consultant`)

```
ENTRY SCREEN:
- Heading: "What brings you here today?" — Cormorant 600, 36px
- 6 concern cards (3x2 desktop, 2x3 mobile):
  Skin, Hair, Digestion, Immunity, Stress, General Wellness
  - Each: botanical SVG icon, concern name (Montserrat 500), forest.DEFAULT bg, cream text
  - Hover: gold border, slight lift
  - Clicking selects concern and opens chat with pre-filled context
- Below cards: free-text input "Or describe what you're experiencing..." with gold send button

CHAT INTERFACE:
- Clean, minimal — NOT a tech chatbot aesthetic. Think wellness journal.
- User messages: right-aligned, soft sage green bubble (forest.muted at ~20% opacity), Montserrat 400
- Vaidya responses: left-aligned, white card with warm border, Montserrat 400 for info, Cormorant italic for Ayurvedic wisdom quotes
- Inline product recommendation cards within chat responses (mini Product Card)
- Typing indicator: three gold dots with gentle sequential scale animation (1->1.3, 150ms offset each)
- Input: full-width warm-bordered text field + gold send button (44px touch target)
- [UX AMENDMENT] "Save Consultation" button at top-right of chat — saves summary to account or offers email option
- [UX AMENDMENT] Conversation history persisted in user account if logged in
```

### Skin Diagnosis (`/skin-diagnosis`)

```
- Heading: "Skin Wisdom" — Cormorant 600, 36px
- Upload area: dashed warm border (2px dashed #D6D3D1), botanical icon center
  - "Upload a photo of the affected area" — Montserrat 400
  - Accepted formats + max size noted below
  - Drag-and-drop desktop, tap-to-upload mobile
  - [UX AMENDMENT] Progress bar during upload (gold fill, smooth animation)
- Results card:
  - Condition heading (Cormorant 600)
  - Ayurvedic interpretation (Cormorant italic, in a subtle sage-tinted callout box)
  - Recommended routine: numbered steps (Montserrat 400)
  - Product recommendations: mini Product Cards
  - [UX AMENDMENT] Radial clipPath circle() reveal from center of uploaded image (600ms) as results appear
  - Disclaimer footer on results card
```

### Face Reading (`/face-reading`)

```
- Heading: "Facial Wellness Reading" — Cormorant 600, 36px
- Same upload pattern as Skin Diagnosis
- Results: editorial wellness magazine layout
  - Facial map diagram (SVG) with annotated zones (forehead, cheeks, chin, etc.)
  - Each zone: clickable/tappable, gold glow pulse when its section is in viewport
  - Zone detail cards: finding + Ayurvedic interpretation (italic) + product recommendations
  - Disclaimer footer
```

### Medical Reports (`/medical-reports`)

```
- Heading: "Report Insights" — Cormorant 600, 36px
- Upload area for PDF/images (same upload component, accepts PDF + JPG + PNG)
- Results:
  - Structured breakdown cards per finding category
  - Key findings with forest.DEFAULT left accent bar (4px)
  - Ayurvedic perspective in italic callout boxes (sage tint background)
  - Product recommendations where relevant
  - Disclaimer footer
```

---

## 11. Auth Pages (`/auth/*`)

```
LAYOUT:
- Desktop: split — left 50% botanical lifestyle image, right 50% form
- Mobile: form only, botanical image as subtle background texture

LOGIN (/auth/login):
- Heading: "Welcome Back" — Cormorant 600, 36px
- Social login buttons: outlined, clean icons (Google, Facebook)
- Divider: "or continue with email" — gold line with text centered
- Email + Password inputs
- "Forgot password?" link (gold text)
- "Sign In" gold button, full width
- "New to Saroni? Create Account" link below

REGISTER (/auth/register):
- Heading: "Begin Your Journey" — Cormorant 600, 36px
- Name, Email, Phone, Password inputs
- Terms checkbox
- "Create Account" gold button
- "Already have an account? Sign In" link

FORGOT PASSWORD (/auth/forgot-password):
- Simple email input + "Reset Password" button
- Success state: checkmark + "Check your email" message
```

---

## 12. Account Pages (`/account/*`)

```
LAYOUT:
- Desktop: sidebar (240px) + content area
- Mobile: horizontal tab bar at top or hamburger for account nav

SIDEBAR:
- White card, warm border
- Links: Profile, Addresses, Orders, Wishlist, Returns, Support
- Gold left accent bar on active link
- User avatar + name at top

PROFILE (/account/profile):
- Edit form: name, email, phone, date of birth
- Password change section (expandable)
- "Save Changes" gold button

ADDRESSES (/account/addresses):
- Address cards (white, warm border) with edit/delete actions
- "Add New Address" gold outlined button
- [UX AMENDMENT] Pincode auto-fill on address forms

ORDERS (/account/orders):
- Card or table view per order
- Status badges:
  - Delivered: forest.DEFAULT bg, cream text
  - Processing/Shipped: gold bg, charcoal text
  - Cancelled: muted bg, stone text
- Click to expand order details

ORDER DETAIL (/account/orders/[id]):
- Timeline: vertical with gold dots on completed steps, forest.DEFAULT line
  - Steps: Ordered -> Confirmed -> Shipped -> Out for Delivery -> Delivered
- Items list, shipping address, payment method
- "Need Help?" link to support

WISHLIST (/account/wishlist):
- Product Card grid (3-col desktop, 2-col mobile)
- "Move to Bag" button per card
- Empty state: heart SVG + "Your wishlist is empty" + "Browse Products" CTA

RETURNS (/account/returns):
- Return request list with status badges
- "Request Return" flow: select order -> select items -> reason -> submit
- Step-by-step with progress indicator

SUPPORT (/account/support):
- Ticket list with status badges
- "New Ticket" form: subject, category dropdown, description, file upload
```

---

## 13. Admin Dashboard (`/admin`)

### Design Approach

Same Saroni color palette, optimized for data-dense workflows. No decorative animations. Speed and clarity.

### Layout

```
SIDEBAR (desktop):
- Forest.DEFAULT background, cream text
- Width: 240px, collapses to 64px (icons only) at < 1024px, hamburger at < 768px
- Sections:
  Dashboard, Products, Orders, Customers, Inventory, Categories, Returns, Support, Chat (AI logs), Analytics, Settings
- Each: Lucide icon + label
- Gold left accent bar on active
- Saroni logo at top, user avatar + role at bottom

TOP BAR:
- White background, subtle bottom border
- Left: breadcrumb (Montserrat, 14px)
- Right: search input, notification bell (gold badge), profile dropdown

CONTENT AREA:
- Background: ivory
- All content in white cards with warm borders
```

### Dashboard Home (`/admin`)

```
- 4 stat cards in a row (2x2 mobile):
  Revenue, Orders, Customers, Avg Order Value
  - White card, large number (Montserrat 600, 32px), muted label
  - Trend arrow + percentage (green for up, destructive for down)
- Revenue chart: line chart, forest.DEFAULT line, gold comparison line, warm grid
- Recent orders table: 5-10 rows, status badges, "View" links
- Low stock alerts: amber-bordered alert card, list of products below threshold
- [UX AMENDMENT] AI Vaidya engagement card: total consultations, most popular feature, conversion rate from AI to purchase
```

### Product Management (`/admin/products`)

```
LIST:
- Table: thumbnail (40px), name, category, price, stock, status (badge), actions (edit/delete)
- Sortable columns, search, category filter
- Bulk action checkboxes + "Delete Selected" (destructive, requires confirmation modal)

NEW/EDIT (/admin/products/new, /admin/products/[id]/edit):
- Two-column form:
  - Left: name, slug, description (rich text editor), short description, price, compare price, category, concern tags, ingredients
  - Right: multi-image uploader with drag reorder, thumbnail auto-set, status toggle (draft/published), featured toggle
- Variant management: expandable rows for size/quantity variants
- "Save" gold button, "Save as Draft" outlined button
```

### Order Management (`/admin/orders`)

```
LIST:
- Sortable table: order #, customer, date, items count, total, payment method, status, actions
- Filters: status, date range, payment method
- Bulk actions: update status

DETAIL (/admin/orders/[id]):
- Left: timeline (same as customer-facing but editable — dropdown to update status)
- Right: customer card + items list + shipping details
- Actions: "Print Invoice", "Print Shipping Label", "Issue Refund" (destructive, confirmation required)
```

### Customer Management (`/admin/customers`)

```
LIST:
- Table: name, email, phone, total orders, total spent, joined date
- Search, sort by any column

DETAIL (/admin/customers/[id]):
- Profile card: name, email, phone, joined date, total spent
- Tabs: Orders | Support Tickets | AI Consultation History
```

### Analytics (`/admin/analytics`)

```
DATE RANGE: preset buttons: 7d, 30d, 90d, custom date picker
Chart palette: forest.DEFAULT, gold.DEFAULT, forest.light, forest.muted

CHARTS:
- Revenue over time: line chart
- Sales by category: bar chart
- Payment methods: donut chart
- [UX AMENDMENT] Customer LTV vs. Acquisition Cost: bar chart comparison
- [UX AMENDMENT] Repeat purchase rate: line chart with cohort breakdown (month 1, month 2, month 3 retention)
- [UX AMENDMENT] AI Vaidya funnel: consultation started -> products recommended -> products added to cart -> purchased (funnel visualization)
- [UX AMENDMENT] Top concern-to-product paths: which health concerns drive the most purchases

All charts: tooltips on hover, legends, "Export CSV" button per chart
```

### Admin Global Rules

```
- All tables: sortable, paginated (25 per page), bulk action checkboxes
- All forms: blur validation, error below field, required asterisk
- All destructive actions: confirmation modal with rose/destructive accent
- Toasts: same as storefront (bottom-right, forest green accent bar)
- Loading: warm shimmer skeletons
- Responsive: sidebar collapses to icons at 1024px, hamburger at 768px
```

---

## 14. Animation & Motion System

Use **Motion** library (`motion/react`) for React animations. CSS for micro-interactions.

### Page Load — "The Unveiling"

```
- Hero content: fade up from 30px below, staggered 80ms per element
  spring config: { stiffness: 100, damping: 15 }
- Hero image: scale 0.95->1.0, rotation -2deg->0deg, 800ms ease-out
- Background botanical: slow translateX drift over 30s, infinite
- Trust bar: gold line scaleX 0->1 from center, items fade in 50ms stagger
```

### Scroll Reveals — "Unfolding the Story"

```
- Section headings: clipPath mask reveal, text slides up through mask, 500ms ease-out
- Product cards: fade up + scale 0.97->1.0, staggered 40ms, trigger at 20% viewport intersection
- Brand/story sections: image from left (translateX -60px->0), text from right, 700ms spring
- Testimonials: cards slide from below with rotation (-3deg->0deg), 500ms spring, sequential
- AI Vaidya cards: fan out from center, 60ms stagger, rotation settles to grid
```

### Hover & Interaction — "Tactile Luxury"

```
- Product cards: translateY(-6px), shadow expands (250ms), image zoom scale(1.04) in overflow:hidden (400ms), "Add to Bag" fades in from bottom (200ms, desktop only)
- Gold CTAs: shimmer sweep pseudo-element translateX(-100%->100%, 600ms), bg darkens 8%
- Button press: scale(0.97), shadow reduces, 100ms
- Nav links: gold underline scaleX(0->1) from center, 200ms
- Dropdowns: fade in + translateY(-8px->0), 200ms, items stagger 30ms
- Wishlist heart: scale 1->1.3->1 spring on toggle, fills gold
```

### Cart & Commerce — "Satisfying Feedback"

```
- Add to bag: product thumbnail flies to bag icon (500ms spring), bag icon pulses 1->1.15->1 (300ms)
- Bag badge: scale up from 0.5 with spring bounce (stiffness: 300, damping: 15)
- Quantity change: number vertical slide transition (200ms)
- Remove item: height collapse (300ms) + fade, items slide up
- Checkout steps: active step gold pulse ring (2s infinite), completed step checkmark draw-on
- Order success: large checkmark draw-on (800ms), content fades below, gold particles (15-20, 3s then stop)
```

### AI Vaidya Animations

```
- User messages: slide from right 20px (200ms)
- Vaidya responses: fade from left, scale 0.98->1, 300ms, paragraph stagger 50ms
- Typing indicator: 3 gold dots sequential scale 1->1.3, 150ms offset
- Product recs in chat: slide from below, 60ms stagger, spring
- Skin analysis results: radial clipPath circle() reveal from image center (600ms)
- Face reading zones: gold glow pulse on zone when its finding enters viewport
```

### Page Transitions

```
- Route change: current fades out (150ms), new fades in from below translateY(20px->0, 300ms)
- Product listing->detail: shared element image via Motion layoutId (400ms spring)
- Back navigation: content slides right (preserves spatial logic)
```

### Loading States

```
- Skeleton: ivory->pale gold shimmer sweep, background-size 200%, 1.5s infinite
- Page spinner (rare): 3 concentric gold circles, rotation speeds 4s/3s/2s
- Image loading: blur-up — placeholder blur(20px) -> sharp on load (400ms)
```

### Reduced Motion (`prefers-reduced-motion: reduce`)

```
ALL OF THE FOLLOWING APPLY when reduced motion is active:
- Scroll reveals: simple opacity fades only (no transforms), 200ms
- Hover: opacity/color changes only, no transforms
- Page transitions: instant cross-fades, no slides
- Cart fly animation: replaced with simple badge count increment
- Background drifts: stopped entirely
- Typing indicator: static "..." text
- No particle effects
```

---

## 15. Performance Targets

```
- LCP < 2.5s
- CLS < 0.1
- FID < 100ms
- All images: WebP/AVIF with srcset, lazy loading below fold
- Critical CSS inlined
- Fonts: display=swap, preload Cormorant 600 + Montserrat 400 only
- Motion library: tree-shake unused features
- Product images: responsive srcset (400w, 800w, 1200w)
```

---

## 16. Summary of All UX Amendments

These are changes from the original spec, all marked `[UX AMENDMENT]` inline above:

| # | Amendment | Location | Rationale |
|---|-----------|----------|-----------|
| 1 | Homepage reduced from 9 to 6 sections | S5 Homepage | Tighter conversion funnel, less scroll to first product |
| 2 | Merged "Shop by Concern" + "Featured Products" into tabbed section | S5 Section 3 | Users reach products faster |
| 3 | Brand Story moved to /about, removed from homepage | S5 | Homepage should prioritize purchase intent |
| 4 | Blog/Journal section removed from homepage | S5 | No conversion value at launch, add back with content/SEO traction |
| 5 | "Add to Bag" always visible on mobile (no hover-hide) | S2 Product Card, S7 PDP | Hover doesn't exist on mobile; ~70% of Indian D2C traffic is mobile |
| 6 | Sticky "Add to Bag" bar on mobile PDP | S7 PDP Actions | Standard in Indian e-commerce (Nykaa, Mamaearth pattern) |
| 7 | Pincode delivery check on PDP | S7 PDP | Indian users expect delivery ETA before purchase commitment |
| 8 | EMI/Pay Later callout on PDP | S7 PDP Price | Increases conversion for orders > 500 |
| 9 | Micro social proof near product name | S7 PDP | Rating + count near name builds trust above fold |
| 10 | "Frequently Bought Together" / "Complete Your Routine" section | S7 PDP | AOV driver for routine-based Ayurvedic products |
| 11 | Gold text accessibility — added gold.dark (#7C4A00) | S1 Colors | #A16207 fails WCAG AA (4.5:1) for small text on white |
| 12 | Cormorant minimum 20px, Montserrat for smaller text | S1 Typography | Cormorant thin serifs unreadable below 20px on low-res Android |
| 13 | Product card names use Montserrat 500 instead of Cormorant | S2 Product Card | Better legibility at 16px in grid layouts |
| 14 | Simple dropdowns at launch, mega menu when > 40 SKUs | S3 Header | Mega menu feels empty with < 40 products |
| 15 | Search autocomplete with thumbnails + zero-results state | S3 Header Search | Dead-end searches kill conversion |
| 16 | AI disclaimer on every response card (not just page-level) | S10 AI Shared | Wellness health claims need per-response disclaimers |
| 17 | AI error, timeout, empty states designed | S10 AI Shared | Previously unspecified — causes poor UX on failures |
| 18 | AI consultation save/email feature | S10 AI Consultant | Retention — users want to revisit health advice |
| 19 | Indian payment options: wallets, COD with OTP verification | S9 Checkout | Missing major Indian payment methods; COD OTP reduces RTO |
| 20 | Pincode-first checkout with city/state auto-fill | S9 Checkout Address | Reduces friction for messy Indian addresses |
| 21 | Admin analytics: LTV, cohorts, AI funnel, concern-to-product paths | S13 Analytics | Business-critical metrics for D2C Ayurvedic brand |
| 22 | Admin AI engagement card on dashboard | S13 Dashboard Home | Track ROI of AI Vaidya features |
