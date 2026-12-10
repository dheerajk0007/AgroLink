# AgroLink - Smart Agriculture Platform
## Complete Project Documentation for Presentation & Exhibition

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Solution Overview](#solution-overview)
4. [Tech Stack](#tech-stack)
5. [Architecture](#architecture)
6. [Key Features](#key-features)
7. [Database Design](#database-design)
8. [API Documentation](#api-documentation)
9. [Security Implementation](#security-implementation)
10. [Deployment Architecture](#deployment-architecture)
11. [User Roles & Workflows](#user-roles--workflows)
12. [3D Visualization Features](#3d-visualization-features)
13. [Internationalization (i18n)](#internationalization-i18n)
14. [Testing Strategy](#testing-strategy)
15. [Performance Optimizations](#performance-optimizations)
16. [FAQ](#faq)
16. [Future Roadmap](#future-roadmap)

---

## Project Overview

**AgroLink** is a comprehensive MERN-stack agricultural marketplace platform that connects farmers, farm workers, and equipment owners in a unified digital ecosystem. The platform streamlines the entire agricultural value chain - from equipment rental and worker hiring to seed/fertilizer procurement, financial services (EMI/loans), and real-time communication.

**Project Status**: Production-ready with 77 passing tests, successful build, and comprehensive seed data for demo purposes.

**Live Demo**: Available at `http://localhost:5173` (frontend) and `http://localhost:5000` (backend API)

---

## Problem Statement

### Challenges in Indian Agriculture Today:

1. **Fragmented Marketplace**: Farmers struggle to find reliable equipment, skilled workers, and quality inputs (seeds/fertilizers) in their vicinity
2. **Trust Deficit**: No verification mechanism for equipment owners, workers, or input suppliers
3. **Financial Exclusion**: Small farmers lack access to formal credit for equipment purchase or working capital
4. **Information Asymmetry**: No real-time weather, market prices, or advisory services
5. **Payment Insecurity**: Cash-based transactions with no audit trail or dispute resolution
6. **Communication Gaps**: No direct communication channel between stakeholders
6. **Administrative Burden**: Manual record-keeping for bookings, payments, and compliance

---

## Solution Overview

AgroLink provides a **unified digital platform** with role-based dashboards for:

| Role | Primary Functions |
|------|-------------------|
| **Farmer** | Browse/rent equipment, hire workers, buy seeds/fertilizers, apply for EMI loans, track bookings, weather forecasts |
| **Worker** | List skills/availability, apply for jobs, track earnings, withdraw earnings, communicate with farmers |
| **Equipment Owner** | List equipment, manage rental requests, track earnings, auto-accept bookings, analytics |
| **Admin** | Platform oversight, user management, loan approvals, analytics, announcements, system settings |

---

## Tech Stack

### Frontend (React 18 + Vite)

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.3.1 | Core UI library with concurrent features |
| **Vite** | 5.4.19 | Lightning-fast build tool & dev server |
| **TypeScript** | 5.8.3 | Type safety & developer experience |
| **Tailwind CSS** | 3.4.17 | Utility-first responsive styling |
| **Radix UI** | Latest | Accessible, unstyled component primitives |
| **Framer Motion** | 11.0.0 | Smooth animations & transitions |
| **React Three Fiber** | 8.15.19 | React renderer for Three.js (3D) |
| **@react-three/drei** | 9.99.0 | Useful helpers for R3F |
| **Three.js** | 0.160.0 | 3D graphics engine |
| **React Router** | 6.30.1 | Client-side routing |
| **TanStack Query** | 5.83.0 | Server state management & caching |
| **React Hook Form** | 7.61.1 | Form validation & handling |
| **Zod** | 3.25.76 | Schema validation |
| **Axios** | 1.6.2 | HTTP client with interceptors |
| **Socket.io Client** | 4.8.3 | Real-time communication |
| **Recharts** | 2.15.4 | Data visualization |
| **Lucide React** | 0.462.0 | Icon system |
| **Date-fns** | 3.6.0 | Date formatting/manipulation |
| **Sonner** | 1.7.4 | Toast notifications |
| **Next Themes** | 0.3.0 | Dark/light mode support |

**Why React 18 + Vite?**
- **Concurrent Features**: Automatic batching, transitions, Suspense for better UX
- **Vite**: Near-instant HMR, optimized production builds, ES modules native
- **TypeScript**: Catches bugs at compile time, improves maintainability

### Backend (Node.js + Express + MongoDB)

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime |
| **Express** | 4.19.2 | Web framework |
| **MongoDB** | 8.24.12 (Mongoose) | Document database |
| **JWT** | 9.0.2 | Stateless authentication |
| **bcryptjs** | 2.4.3 | Password hashing |
| **Razorpay** | 2.9.8 | Payment gateway |
| **Socket.io** | 4.7.2 | Real-time WebSocket communication |
| **Speakeasy** | 2.0.0 | TOTP-based 2FA |
| **QRCode** | 1.5.3 | QR code generation for 2FA |
| **PDFKit** | 0.13.0 | PDF invoice generation |
| **Helmet** | 8.3.0 | Security headers |
| **Express Rate Limit** | 8.7.5 | API rate limiting |
| **Express Validator** | 7.2.1 | Input validation |
| **PDFKit** | 0.13.0 | Invoice generation |

**Why MongoDB + Mongoose?**
- **Flexible Schema**: Agricultural data varies widely (equipment specs, worker skills, crop types)
- **GeoJSON Support**: Native 2dsphere indexes for location-based search
- **Aggregation Pipeline**: Complex analytics (revenue, bookings, user metrics)
- **Horizontal Scaling**: Sharding for future growth

### Real-time Communication
- **Socket.io**: Bidirectional WebSocket for chat, notifications, WebRTC signaling
- **Fallback**: HTTP long-polling when WebSocket unavailable
- **Rooms**: Per-conversation rooms for efficient message routing

### 3D Visualization Stack
- **React Three Fiber (R3F)**: React renderer for Three.js - declarative 3D
- **@react-three/drei**: Helpers (OrbitControls, Environment, ContactShadows, Html)
- **Three.js**: Core 3D engine
- **Procedural Models**: No external .glb files - all models generated at runtime
- **Canvas Optimization**: DPR capping, shadow map sizing, frustum culling

### DevOps & Tooling
- **ESLint + TypeScript ESLint**: Code quality
- **Vitest + React Testing Library**: Unit/integration testing
- **Jest + Supertest**: Backend API testing
- **MongoDB Memory Server**: Isolated test databases
- **Cross-env**: Cross-platform env vars

---

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React + Vite)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │  Pages   │ │Components│ │  Hooks   │ │ Contexts │          │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│         │           │           │           │                   │
│         └───────────┼───────────┼───────────┘                   │
│                     ▼                                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              TanStack Query (Server State)              │   │
│  └─────────────────────────────────────────────────────────┘   │
│                     │                                           │
└─────────────────────│──────────────────────────────────────────┘
                      │ HTTPS + WebSocket
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SERVER (Express)                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │  Routes  │ │Controllers│ │ Services │ │ Middleware│         │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘          │
│         │           │           │           │                   │
│         └───────────┼───────────┼───────────┘                   │
│                     ▼                                           │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              MongoDB (Mongoose ODM)                     │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow Patterns

1. **RESTful API**: CRUD operations via REST endpoints
2. **Server State**: TanStack Query manages caching, deduplication, background refetch
3. **Real-time**: Socket.io for chat, notifications, WebRTC signaling
4. **Optimistic Updates**: Immediate UI feedback with server reconciliation
5. **File Upload**: Base64 avatar uploads, future S3 integration ready

---

## Key Features

### 1. Marketplace & Discovery
- **Multi-category Search**: Equipment, Workers, Seeds, Fertilizers
- **Filters**: Category, location, price range, availability, skills, season
- **Geo-search**: 2dsphere index, radius search, nearest-first sorting
- **Sorting**: Price, distance, rating, newest
- **URL-synced Filters**: Shareable, bookmarkable search URLs

### 2. Equipment Rental System
- **Listing Management**: CRUD with images, specs, pricing (hour/day), availability calendar
- **Booking Workflow**: Request → Owner Approve/Reject → Payment → Active → Complete
- **Auto-accept**: Owner preference for instant approval
- **Double-booking Prevention**: Database-level date conflict prevention
- **Damage/Late Fines**: Configurable per listing

### 3. Worker Hiring
- **Skill-based Profiles**: Skills array, experience, rating, location
- **Availability Toggle**: Workers control visibility
- **Application Workflow**: Farmer requests → Worker accepts → Job tracking
- **Reviews & Ratings**: Post-completion feedback system

### 4. Seeds & Fertilizers Marketplace
- **Structured Listings**: Crop/season, NPK ratio, germination rate, stock
- **Stock Management**: Atomic reservation during booking
- **Categories**: Cereals, Vegetables, Pulses, Oilseeds, Millets
- **Fertilizer Types**: Organic, Chemical, Bio, Compost

### 5. Financial Services

#### EMI/Loan System
- **Loan Application**: Farmer applies with purpose, amount, term, collateral
- **Admin Approval**: Admin reviews, approves/rejects with notes
- **EMI Calculation**: Standard formula `EMI = P × r × (1+r)^n / ((1+r)^n - 1)`
- **Payment Tracking**: Razorpay integration + offline payment recording
- **Auto-completion**: Loan status updates on final payment
- **Admin Analytics**: Portfolio overview, overdue tracking, collection rates

#### Payment System (Razorpay)
- **Order Creation**: Server-side amount validation (client never sends price)
- **HMAC Verification**: Signature validation + gateway cross-check
- **Webhook Handling**: `payment.captured`, `payment.failed`, `refund.processed`
- **Test Mode**: Simulated payments when keys not configured
- **Invoice Generation**: PDFKit-based downloadable invoices

#### Worker Withdrawals
- **Methods**: Bank Transfer, UPI, AgroLink Wallet
- **Approval Workflow**: Admin reviews, approves/rejects
- **Earnings Tracking**: Net/gross, platform fee, monthly charts

### 5. Communication Suite
- **Real-time Chat**: Socket.io with REST fallback
- **WebRTC Voice Calls**: Peer-to-peer with STUN/TURN
- **Typing Indicators**: Real-time presence
- **Unread Counts**: Badge notifications
- **Contact Discovery**: Search farmers/workers/owners

### 6. Notifications System
- **Types**: Booking updates, payments, messages, weather, system
- **Preferences**: Per-type toggle, critical always-on
- **Real-time Delivery**: Socket.io + database persistence
- **Mark All Read**: Bulk operations

### 7. Weather & Advisory
- **Open-Meteo Integration**: Free, no API key, CORS-enabled
- **7-day Forecast**: Temp, humidity, wind, precipitation, weather codes
- **Farm Advisories**: Context-aware alerts (frost, heat, rain, wind, storm)
- **Role-specific Advice**: Machinery advisory for owners, field work for farmers

### 8. Group Tasks (NEW)
- **Farmer Creates**: Category, location, dates, workers needed, payment type
- **Worker Discovery**: Browse by category, location, skills, payment
- **Application Flow**: Apply → Farmer Approve/Reject → Join → Complete
- **Payment Types**: Per day, per acre, per task, hourly
- **Auto-approve**: Optional instant approval
- **Progress Tracking**: Workers joined, completion submission, payment calculation

### 9. Subscription System
- **Plans**: Basic (Free), Premium (₹299/mo), Enterprise (₹999/mo)
- **Features**: Weather alerts, EMI calculator, marketplace, priority support, analytics, API access
- **Billing Cycles**: Monthly, Quarterly, Yearly (discounts)
- **Auto-renewal**: Optional with payment method

### 10. Two-Factor Authentication (2FA)
- **Methods**: Authenticator App (TOTP), Email, SMS
- **Setup**: QR code + backup codes
- **Verification**: TOTP validation with 2-window tolerance
- **Backup Codes**: 10 single-use codes
- **Rate Limiting**: 5 attempts → 15 min lockout

### 11. GPS & Location
- **Opt-in Geolocation**: One-shot browser Geolocation API
- **Manual Fallback**: City picker + address input
- **Privacy**: Only approximate distance shown to others
- **GeoJSON + 2dsphere**: Efficient radius/nearest queries

### 12. Internationalization (i18n)
- **6 Languages**: English, Hindi, Kannada, Tamil, Malayalam, Telugu
- **Runtime Switching**: Persisted in user profile
- **Validation**: `npm run check:i18n` enforces key parity
- **RTL Ready**: Architecture supports RTL languages

### 13. 3D Visualization
- **Hero Background**: Procedural agricultural field with animated crops
- **Particle System**: Dust, pollen, light rays with GPU shaders
- **Equipment Carousel**: Interactive 3D models (6 types)
- **Feature Cards**: Lazy-loaded 3D models per feature
- **How It Works**: Scroll-animated 3D step illustrations
- **Mouse Parallax**: Camera follows cursor
- **Reduced Motion**: Respects `prefers-reduced-motion`

---

## Database Design

### Core Collections

```javascript
// User (Base for all roles)
User {
  _id, name, email, password, role, planCode,
  location, geo (GeoJSON), phone, avatar,
  settings: { notifications, listingPreferences, aiHistoryOptIn },
  subscriptionStatus, subscriptionEndsAt,
  tokenVersion, isActive, preferredLanguage, theme
}

// Equipment
Equipment {
  _id, ownerId, name, category, price, pricing,
  description, specs, location, geo,
  availability, fine, images, rating
}

// Worker
Worker {
  _id, userId, skills[], location, geo,
  availability, pricing, rating, notes
}

// Seed
Seed {
  _id, seller, name, category, crop, variety,
  season, price, pricing, stock, germinationRate,
  maturityDays, description, location, geo
}

// Fertilizer
Fertilizer {
  _id, seller, name, type, category, price,
  pricing, stock, npkRatio, composition,
  description, location, geo
}

// Order/Booking
Order {
  farmerId, providerId, itemId, itemModel,
  type, itemName, status, pricing, totalPrice,
  startDate, endDate, duration, paymentStatus,
  paymentAmount, paymentMethod, paymentId
}

// GroupTask
GroupTask {
  farmerId, title, description, category,
  location, geo, startDate, endDate,
  workersNeeded, workersJoined,
  paymentType, paymentAmount,
  requiredSkills, status, participants[]
}

// Loan/EMI
Loan {
  farmerId, loanAmount, interestRate, loanTerm,
  monthlyEMI, totalPayable, purpose, loanStatus,
  nextEMIDueDate, paidAmount, remainingAmount,
  collateral, documents[]
}

// EMIPayment
EMIPayment { loanId, farmerId, amount, paymentMethod,
  transactionId, paymentDate, status }

// Withdrawal
Withdrawal { workerId, amount, method, bankDetails,
  upiId, status, transactionRef, processedAt }

// Subscription
Subscription { userId, planType, features[], price,
  billingCycle, validFrom, validUntil, autoRenewal,
  paymentStatus, paymentMethod }

// TwoFactor
TwoFactor { userId, isEnabled, method, secret,
  backupCodes[], verificationAttempts, blockedUntil }

// Notification
Notification { userId, type, title, message,
  severity, isRead, link, metadata }

// Transaction
Transaction { userId, type, purpose, amount,
  status, paymentMethod, mode, relatedId,
  razorpayOrderId, razorpayPaymentId, receiptNo }

// Offer
Offer { code, title, discountType, discountValue,
  applicableTypes, applicableRoles, isActive }

// Settings (System)
SystemSetting { key, value, group, updatedBy }
```

### Key Indexes
- **Geo**: 2dsphere on `geo` fields for radius search
- **Compound**: `farmerId + createdAt`, `providerId + status`
- **Text**: Skills, location, notes for full-text search
- **Compound**: `status + createdAt` for dashboard queries

---

## API Documentation

### Base URL
```
Development: http://localhost:5000/api
Production:  https://api.agrolink.com/api
```

### Authentication
```
Header: Authorization: Bearer <JWT>
Cookie: agrolink_token=<JWT> (HttpOnly, Secure, SameSite=Strict)
```

### Key Endpoints

#### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/logout` | Logout (revokes token) |
| GET | `/auth/me` | Get current user |
| PUT | `/auth/profile` | Update profile |
| PUT | `/auth/change-password` | Change password |
| PUT | `/auth/location` | Update GPS location |

#### 2FA
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/2fa/status` | Get 2FA status |
| POST | `/2fa/setup` | Initiate 2FA setup |
| POST | `/2fa/verify` | Verify 2FA code |
| POST | `/2fa/disable` | Disable 2FA |
| POST | `/2fa/regenerate-codes` | Regenerate backup codes |

#### Marketplace
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/equipment` | List equipment (with filters) |
| POST | `/equipment` | Create listing (owner) |
| GET | `/equipment/:id` | Get equipment details |
| PUT | `/equipment/:id` | Update listing |
| DELETE | `/equipment/:id` | Delete listing |
| GET | `/workers` | List workers |
| POST | `/workers` | Create worker profile |
| GET | `/seeds` | List seeds |
| POST | `/seeds` | Create seed listing |
| GET | `/fertilizers` | List fertilizers |
| POST | `/fertilizers` | Create fertilizer listing |
| GET | `/search` | Global search across all types |

#### Bookings/Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bookings` | Create booking (farmer) |
| GET | `/bookings` | List my bookings (farmer) |
| GET | `/orders` | List orders (provider) |
| PUT | `/bookings/:id/approve` | Approve booking (provider) |
| PUT | `/bookings/:id/reject` | Reject booking |
| PUT | `/bookings/:id/complete` | Mark complete |
| PUT | `/bookings/:id/cancel` | Cancel booking |

#### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/payments/config` | Get Razorpay config |
| POST | `/payments/orders/:id/create` | Create order payment |
| POST | `/payments/emi/:loanId/create` | Create EMI payment |
| POST | `/payments/verify` | Verify payment |
| POST | `/payments/:id/test-confirm` | Test mode confirm |
| GET | `/payments/my` | My payment history |
| GET | `/payments/received` | Provider earnings |
| GET | `/payments/:id/invoice` | Download PDF invoice |

#### EMI/Loans
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/emi/calculate` | Calculate EMI |
| GET | `/emi/config` | Get eligibility config |
| POST | `/emi/apply` | Apply for loan |
| GET | `/emi/my-loans` | My loans |
| GET | `/emi/:loanId` | Loan details |
| GET | `/emi/:loanId/payments` | Payment history |
| POST | `/emi/pay` | Record offline EMI (admin) |
| GET | `/emi/admin/all` | All loans (admin) |
| PUT | `/emi/:loanId/approve` | Approve loan (admin) |
| PUT | `/emi/:loanId/reject` | Reject loan (admin) |

#### Group Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/group-tasks` | Create task (farmer) |
| GET | `/group-tasks/my` | My tasks (farmer) |
| PUT | `/group-tasks/my/:id/publish` | Publish task |
| PUT | `/group-tasks/my/:id/approve` | Approve worker |
| PUT | `/group-tasks/my/:id/start` | Start task |
| PUT | `/group-tasks/my/:id/complete` | Complete task |
| GET | `/group-tasks/browse` | Browse tasks (worker) |
| GET | `/group-tasks/worker` | My tasks (worker) |
| POST | `/group-tasks/:id/apply` | Apply to task |
| PUT | `/group-tasks/:id/join` | Join task |
| PUT | `/group-tasks/:id/submit-completion` | Submit completion |

#### Subscriptions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/subscription/plans` | Available plans |
| GET | `/subscription/my` | My subscription |
| POST | `/subscription/subscribe` | Subscribe |
| PUT | `/subscription/cancel` | Cancel subscription |
| GET | `/subscription/history` | History |

#### Withdrawals
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/withdrawals` | Create withdrawal (worker) |
| GET | `/withdrawals/my` | My withdrawals |
| GET | `/withdrawals/admin/all` | All withdrawals (admin) |
| PUT | `/withdrawals/admin/:id` | Update status (admin) |

#### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/users` | All users |
| PUT | `/admin/users/:id/activate` | Activate user |
| PUT | `/admin/users/:id/deactivate` | Deactivate user |
| GET | `/admin/analytics` | Platform analytics |
| GET | `/admin/bookings` | All bookings |
| GET | `/admin/payments` | All payments |
| GET | `/admin/emi` | EMI dashboard |
| GET | `/admin/emi/stats` | EMI statistics |
| POST | `/admin/announcements` | Send announcement |
| GET | `/admin/settings` | System settings |
| PUT | `/admin/settings` | Update settings |

#### Weather
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/weather` | Current + 7-day forecast |
| GET | `/weather/alerts` | Active weather alerts |

#### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/chat/conversations` | List conversations |
| GET | `/chat/:id/messages` | Get messages |
| POST | `/chat/:id/messages` | Send message |
| POST | `/chat/:id/call` | Initiate WebRTC call |

---

## Security Implementation

### Authentication & Authorization
- **JWT**: RS256 or HS256, short expiry (1d/7d), token version for revocation
- **Password**: bcryptjs (12 rounds), min 8 chars with letter+number
- **Role-based Access**: `protect` + `authorize()` middleware
- **Route Guards**: Frontend `PrivateRoute` + backend `authorize()`

### Data Protection
- **Helmet**: CSP, HSTS, X-Frame-Options, Referrer-Policy
- **CORS**: Whitelisted origins, credentials enabled
- **Rate Limiting**: Global + sensitive endpoint specific
- **Input Sanitization**: XSS prevention, regex escaping
- **ObjectId Validation**: Prevents injection

### Payment Security
- **Server-side Amount**: Client never sends price
- **HMAC Verification**: SHA256 signature validation
- **Gateway Cross-check**: Amount/order ID verified with Razorpay
- **Idempotency Keys**: Prevents duplicate payments
- **Webhook Signature**: Raw body verification

### 2FA Security
- **TOTP**: RFC 6238 compliant, 30s window, 2-step tolerance
- **Backup Codes**: Cryptographically random, single-use
- **Rate Limiting**: 5 failures → 15 min lockout
- **Session Invalidation**: Password change revokes all tokens

### Data Privacy
- **Geo Privacy**: Exact coordinates never exposed, only ~distance
- **Phone Masking**: Revealed only after booking approval
- **PII Minimization**: Only required fields collected
- **Audit Logs**: Admin actions logged with IP

---

## Deployment Architecture

### Development
```bash
# Backend
cd backend
cp .env.example .env
# Set MONGO_URI, JWT_SECRET (32+ chars), CLIENT_URL
npm install && npm run dev  # http://localhost:5000

# Frontend
cp .env.example .env
# Set VITE_API_URL, VITE_SERVER_URL
npm install && npm run dev  # http://localhost:5173
```

### Production (Docker)
```dockerfile
# Frontend
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80

# Backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
```

### Production Checklist
- [ ] MongoDB Atlas with VPC peering
- [ ] JWT_SECRET: 32+ random chars
- [ ] Razorpay keys configured
- [ ] SMTP credentials for emails
- [ ] SSL/TLS certificates
- [ ] CDN for static assets
- [ ] Health checks configured
- [ ] Log aggregation (ELK/Datadog)
- [ ] Backup strategy (daily snapshots)
- [ ] Rate limiting tuned for traffic

---

## User Roles & Workflows

### Farmer Workflow
```
1. Register/Login → Dashboard
2. Set Location → Weather + Nearby Listings
3. Browse Marketplace → Filter/Search
4. Book Equipment/Hire Worker/Buy Seeds/Fertilizers
5. Payment (Razorpay) → Booking Confirmed
6. Track in Dashboard → Complete/Review
7. Apply for EMI Loan if needed
8. Check Weather → Plan Activities
```

### Worker Workflow
```
1. Register as Worker → Complete Profile (Skills, Rate, Location)
2. Set Availability → Appear in Search
3. Receive Job Requests → Accept/Reject
4. Join Group Tasks → Work → Submit Completion
5. Track Earnings → Request Withdrawal
6. Chat with Farmers → WebRTC Calls
```

### Equipment Owner Workflow
```
1. Register as Owner → List Equipment (Specs, Pricing, Calendar)
2. Set Auto-accept Preference
3. Receive Rental Requests → Auto/Manual Approve
4. Track Active Rentals → Collect Payments
5. Manage Earnings → View Analytics
```

### Admin Workflow
```
1. Login → Admin Dashboard (Platform Overview)
2. Manage Users → Activate/Deactivate/Delete
3. Review Loan Applications → Approve/Reject
4. Monitor Payments → Refund if needed
5. View Analytics → Revenue, Users, Bookings
6. System Settings → Fees, EMI Rates, Maintenance Mode
6. Send Announcements → All/Role-specific
```

---

## 3D Visualization Features

### Technical Implementation

```typescript
// Canvas Wrapper with Optimization
<Canvas3D
  camera={{ position: [0, 3, 15], fov: 45 }}
  shadows={true}
  dpr={[1, 1.5]}           // Cap device pixel ratio
  gl={{ alpha: true, antialias: true }}
/>

// Hero Background Components
<Hero3DBackground>
  <AgriField width={60} depth={60} rows={24} cropsPerRow={18} />
  <ParticleField count={1500} />
  <LightRays count={8} />
  <FloatingShapes count={6} />
  <HeroCameraController />  // Mouse parallax
</Hero3DBackground>

// Equipment Carousel (Desktop)
<HeroEquipmentCarousel>
  <EquipmentCarousel categories={['tractor','harvester','rotavator','sprayer']} />
</HeroEquipmentCarousel>

// Feature Cards (Lazy-loaded)
<Feature3DCard type="equipment" />
<Feature3DCard type="weather" />
<Feature3DCard type="ai" />

// How It Works Steps
<Step3DIllustration step={1} scrollProgress={progress} />
```

### Performance Optimizations
- **Instanced Meshes**: 1000+ crops rendered as single draw call
- **Shader Materials**: Custom vertex/fragment shaders for particles
- **LOD**: Reduced geometry on mobile
- **Suspense Boundaries**: Lazy-load 3D content
- **DPR Capping**: `[1, 1.5]` prevents GPU overload
- **Reduced Motion**: Respects `prefers-reduced-motion`
- **Lazy Loading**: IntersectionObserver for feature cards

### Procedural Models (No External Assets)
- **Tractor/Harvester/Rotavator/Sprayer/Seed Drill/Irrigation**: Primitive geometries
- **Crops**: Instanced crossed planes with wind animation
- **Particles**: GPU vertex shader animation
- **Light Rays**: Cone geometry with additive blending

---

## Internationalization (i18n)

### Supported Languages
| Code | Language | Native Name |
|------|----------|-------------|
| `en` | English | English |
| `hi` | Hindi | हिन्दी |
| `kn` | Kannada | ಕನ್ನಡ |
| `ta` | Tamil | தமிழ் |
| `te` | Telugu | తెలుగు |
| `ml` | Malayalam | മലയാളം |

### Implementation
```typescript
// Context Provider
<LanguageProvider>
  <App />
</LanguageProvider>

// Usage in Components
const { t } = useLanguage();
<h1>{t('hero.title')}</h1>

// Nested Keys
t('app.landing.f1.title') // "Equipment rental"
t('app.dash.welcome', { name: 'John' }) // "Welcome, John"
```

### Validation
```bash
npm run check:i18n  # Ensures all locales have same keys as English
```

### Adding New Language
1. Copy `src/locales/en.json` → `src/locales/{code}.json`
2. Translate all values
3. Add to `LANGUAGES` array in `LanguageContext.tsx`
4. Run `npm run check:i18n`

---

## Testing Strategy

### Frontend (Vitest + React Testing Library)
```bash
npm test           # Run all tests
npm run test:watch # Watch mode
```

**Coverage Areas**:
- Component rendering & interactions
- Hook behavior (useGeolocation, useDebounced)
- Form validation (Zod schemas)
- API integration (MSW mocking)
- 3D component rendering (R3F test utils)

### Backend (Jest + Supertest)
```bash
cd backend && MONGO_TEST_URI=mongodb://127.0.0.1:27017 npm test
```

**Coverage Areas**:
- Auth flow (register, login, JWT, refresh)
- Role-based access control
- Booking workflow (create, approve, complete)
- Payment flow (create, verify, webhook)
- EMI loan lifecycle
- Search (filters, pagination, geo)
- Settings persistence
- Isolation (user data never leaks)

### E2E Scenarios (Manual)
- Farmer → Book equipment → Pay → Complete
- Worker → Apply to task → Join → Complete → Withdraw
- Owner → List equipment → Approve rental → Track earnings
- Admin → Approve loan → View analytics

---

## Performance Optimizations

### Frontend
- **Code Splitting**: Dynamic imports for heavy pages (3D, Charts)
- **TanStack Query**: Stale-while-revalidate, deduping, prefetching
- **Memoization**: `React.memo`, `useMemo`, `useCallback`
- **Virtual Scrolling**: Large lists (orders, workers)
- **Image Optimization**: WebP, lazy loading, responsive sizes
- **Bundle Analysis**: `npm run build` shows chunk sizes

### Backend
- **Database Indexes**: Strategic compound indexes
- **Aggregation Pipelines**: Server-side analytics
- **Lean Queries**: `.lean()` for read-only
- **Connection Pooling**: Mongoose default pool
- **Query Projection**: Select only needed fields

### 3D Rendering
- **Instanced Meshes**: 1000+ crops in 1 draw call
- **Shader-based Animation**: GPU particle animation
- **Frustum Culling**: Three.js automatic
- **Shadow Map Optimization**: 1024px, directional only
- **Mobile Detection**: Reduced particles, no shadows

---

## FAQ

### General Questions

**Q: What is AgroLink?**
A: AgroLink is a comprehensive agricultural marketplace platform connecting farmers, farm workers, and equipment owners. It provides equipment rental, worker hiring, seed/fertilizer marketplace, EMI loans, weather forecasts, and real-time communication.

**Q: Who can use AgroLink?**
A: Four user roles: Farmers (rent equipment, hire workers, buy inputs), Workers (list skills, find jobs), Equipment Owners (list machinery, manage rentals), Admins (platform oversight).

**Q: Is AgroLink free to use?**
A: Basic farmer access is free. Premium subscriptions (₹299/mo) unlock advanced analytics, priority support, bulk listings. Equipment owners pay platform fee on completed rentals. Workers pay platform fee on earnings.

**Q: What languages are supported?**
A: English, Hindi, Hindi, Kannada, Tamil, Telugu, Malayalam (6 languages). Switch anytime in settings.

**Q: Does it work offline?**
A: PWA support with service worker caching. Core features (dashboard, cached listings) work offline. Real-time features require connectivity.

---

### For Farmers

**Q: How do I book equipment?**
A: Browse Equipment page → Filter by category/location/price → Click "Rent" → Select dates → Review pricing → Pay via Razorpay → Owner approves → Booking confirmed.

**Q: Can I cancel a booking?**
A: Yes, if status is "pending" or "approved" (before start date). Go to My Bookings → Cancel. Refund per owner policy.

**Q: How does EMI work?**
A: Apply for loan (purpose, amount, term) → Admin approves → Disbursed to you → Pay EMIs via Razorpay → Track in EMI page.

**Q: What is the minimum EMI amount?**
A: ₹5,000 (configurable by admin).

**Q: How do I apply for a loan?**
A: Dashboard → EMI/Loans → Apply → Fill amount, term, purpose, collateral → Submit → Admin reviews.

**Q: Can I hire workers for specific skills?**
A: Yes, filter by skills (harvesting, tractor driving, spraying, etc.), location, rating, daily rate.

**Q: How do I track my bookings?**
A: Dashboard → My Bookings/Orders → Filter by status (pending/approved/active/completed).

**Q: Does weather work without location?**
A: No. Save location in Settings (GPS or manual city) to enable weather forecasts and advisories.

---

### For Workers

**Q: How do I get hired?**
A: Complete worker profile (skills, daily rate, location, availability) → Appear in farmer searches → Receive requests → Accept/Reject.

**Q: What skills can I list?**
A: Harvesting, Tractor Driving, Sowing, Weeding, Irrigation, Pesticide Spraying, Sorting/Packing, etc.

**Q: How do Group Tasks work?**
A: Browse Tasks → Filter by category/location/payment → Apply → Farmer approves → Join task → Work → Submit completion → Get paid.

**Q: What payment types are supported for Group Tasks?**
A: Per Day, Per Acre, Per Task, Hourly. Set by farmer when creating task.

**Q: How do I withdraw earnings?**
A: Dashboard → Withdraw Earnings → Enter amount → Select method (Bank/UPI/Wallet) → Submit → Admin processes.

**Q: What's the minimum withdrawal?**
A: ₹100.

**Q: How long does withdrawal take?**
A: Bank Transfer: 1-2 business days. UPI: Instant. Wallet: Instant.

**Q: Can I do voice calls with farmers?**
A: Yes, WebRTC voice calls in chat. Click phone icon in conversation.

---

### For Equipment Owners

**Q: How do I list equipment?**
A: Dashboard → My Listings → Add Equipment → Fill specs (category, power, fuel, capacity, year), pricing (hour/day), location, photos → Save.

**Q: What is Auto-accept?**
A: Settings → Listing Preferences → Auto-accept → Requests approved instantly when dates available.

**Q: How do I set late/damage fines?**
A: When creating/editing listing, set "Late/Damage Fine (₹)" field.

**Q: How do I track earnings?**
A: Dashboard → Earnings → View net/gross, monthly chart, pending payments, download CSV.

**Q: Can I unlist equipment temporarily?**
A: Yes, toggle "Available for booking" off in listing edit.

**Q: How do I handle damage disputes?**
A: Fine amount set in listing. Admin can mediate via bookings page.

---

### Payments & Security

**Q: Is my payment info secure?**
A: Yes. Razorpay handles all card/UPI data. AgroLink never sees card details. HMAC verification + gateway cross-check on every payment.

**Q: What if payment fails?**
A: Status shows "failed". You can retry. No double-charge due to idempotency keys.

**Q: What is Test Mode?**
A: When Razorpay keys not set, payments are simulated. Choose Success/Failure/Cancel. Marked as "Test Payment" everywhere.

**Q: Can I get an invoice?**
A: Yes, every completed payment has "Download Invoice" (PDF) in Payments page.

**Q: Is 2FA mandatory?**
A: Optional but recommended. Enable in Settings → Security → Two-Factor Authentication.

**Q: What if I lose my 2FA device?**
A: Use backup codes (shown during setup, save them!). Or contact support.

---

### Technical

**Q: What tech stack does AgroLink use?**
A: Frontend: React 18, Vite, TypeScript, Tailwind, R3F/Three.js, TanStack Query. Backend: Node.js, Express, MongoDB, Socket.io, Razorpay.

**Q: Is the code open source?**
A: Currently private. Contact for licensing.

**Q: Can I self-host?**
A: Yes, Docker images available. Requires MongoDB, Node.js, Redis (optional for scaling).

**Q: What are the system requirements?**
A: Node 18+, MongoDB 6+, 2GB RAM minimum. Production: 4GB+ RAM, 2 vCPU.

**Q: How do I report a bug?**
A: GitHub Issues or in-app feedback (Settings → Help).

**Q: Is there an API for integration?**
A: Enterprise plan includes API access with JWT auth. Contact sales.

**Q: How is data backed up?**
A: MongoDB Atlas automated daily snapshots. Point-in-time recovery available.

---

### Account & Profile

**Q: Can I change my role?**
A: No, role is set at registration. Contact admin for changes.

**Q: How do I delete my account?**
A: Settings → Security → Delete Account (admin approval needed if active bookings/payments).

**Q: Can I use same email for multiple roles?**
A: No, one account per email. Role is fixed per account.

**Q: How do I change language?**
A: Settings → Appearance & Language → Select language → Saved automatically.

**Q: Is dark mode available?**
A: Yes, Settings → Appearance → Dark Mode. Syncs with system preference.

---

## Future Roadmap

### Phase 1 (Q1 2025)
- [ ] Mobile App (React Native)
- [ ] Advanced Analytics Dashboard
- [ ] Crop Advisory AI Integration
- [ ] Multi-language Voice Support

### Phase 2 (Q2 2025)
- [ ] Supply Chain Integration (mandis, cold storage)
- [ ] IoT Sensor Integration (soil moisture, weather stations)
- [ ] Blockchain-based Land Records
- [ ] Cooperative/FPO Management Module

### Phase 3 (Q3 2025)
- [ ] Carbon Credit Marketplace
- [ ] Drone Service Booking
- [ ] Insurance Products (crop, equipment)
- [ ] Government Scheme Integration (PM-KISAN, PMFBY)

### Phase 4 (Q4 2025)
- [ ] Marketplace API for 3rd Party
- [ ] White-label Solution for Cooperatives
- [ ] Regional Language Voice Commands
- [ ] Offline-first Mobile App

---

## Appendix: Key Commands

```bash
# Development
cd backend && npm run dev      # Start backend (port 5000)
cd frontend && npm run dev     # Start frontend (port 5173)

# Testing
npm test                       # Frontend tests
cd backend && npm test         # Backend tests
npm run check:i18n             # Validate locales

# Building
npm run build                  # Production build
npm run preview                # Preview production build

# Database
cd backend && npm run seed     # Seed marketplace
cd backend && npm run seed:all # Seed everything
cd backend && npm run seed:admin # Create admin user

# Docker
docker-compose up -d           # Start all services
docker-compose logs -f         # View logs
```

---

## Support & Contact

- **Documentation**: This file + inline code comments
- **Issues**: GitHub Issues
- **Email**: support@agrolink.com
- **License**: Proprietary - Contact for commercial use

---

*Document Version: 1.0 | Last Updated: December 2026 | AgroLink Platform*