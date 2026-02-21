# CrystalTone - Technical Specification

## Version 1.0 | Node.js Implementation

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Technology Stack](#technology-stack)
3. [System Components](#system-components)
4. [Data Models](#data-models)
5. [API Specifications](#api-specifications)
6. [Frontend Architecture](#frontend-architecture)
7. [Authentication & Authorization](#authentication--authorization)
8. [Payment Integration](#payment-integration)
9. [Performance Optimization](#performance-optimization)
10. [Security Requirements](#security-requirements)
11. [Deployment Strategy](#deployment-strategy)
12. [Testing Strategy](#testing-strategy)
13. [Monitoring & Analytics](#monitoring--analytics)

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CDN (Cloudflare)                      │
│                   Static Assets + Caching                    │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   Load Balancer (AWS ELB)                    │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼────────┐       ┌───────▼────────┐
│  Web Server 1  │       │  Web Server 2  │
│  (Node.js +    │       │  (Node.js +    │
│   Express)     │       │   Express)     │
└───────┬────────┘       └───────┬────────┘
        │                         │
        └────────────┬────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼────────┐       ┌───────▼────────┐
│   PostgreSQL   │       │     Redis      │
│   (Primary +   │       │    (Cache +    │
│   Read Replica)│       │    Sessions)   │
└────────────────┘       └────────────────┘
        │
┌───────▼────────┐
│   S3 Bucket    │
│ (Exports/Assets)│
└────────────────┘
```

### Request Flow

1. **Client Request** → CDN (if cached) → Load Balancer
2. **Authentication** → Redis session check → PostgreSQL user lookup
3. **Frequency Activation** → WebSocket connection → Real-time audio processing (client-side)
4. **Export Request** → Queue job → Background worker → S3 upload → URL returned
5. **Analytics Event** → Async queue → Batch insert to PostgreSQL

---

## Technology Stack

### Backend

| Component | Technology | Version | Justification |
|-----------|------------|---------|---------------|
| Runtime | Node.js | 20.x LTS | Performance, async I/O, large ecosystem |
| Framework | Express.js | 4.18+ | Lightweight, flexible, well-documented |
| Database | PostgreSQL | 15+ | ACID compliance, JSON support, scalability |
| Cache | Redis | 7.0+ | Session store, rate limiting, job queue |
| Queue | Bull | 4.10+ | Reliable job processing, Redis-backed |
| ORM | Prisma | 5.x | Type-safe, excellent DX, migration management |
| Auth | Passport.js | 0.6+ | Flexible strategies, middleware-based |
| Payments | Stripe SDK | 12.x | Industry standard, excellent API |
| Email | SendGrid | 7.7+ | Reliable delivery, templates |
| File Storage | AWS S3 SDK | 3.x | Scalable object storage |
| WebSockets | Socket.io | 4.6+ | Real-time bidirectional communication |

### Frontend

| Component | Technology | Version | Justification |
|-----------|------------|---------|---------------|
| Framework | Next.js | 14.x | SSR, SEO, API routes, optimized builds |
| UI Library | React | 18.x | Component-based, large ecosystem |
| Styling | Tailwind CSS | 3.4+ | Utility-first, rapid development |
| 3D Graphics | Three.js | r128 | Proven WebGL library |
| Audio | Tone.js | 14.8+ | Web Audio API wrapper, synthesis |
| State Management | Zustand | 4.x | Lightweight, minimal boilerplate |
| Forms | React Hook Form | 7.x | Performance, validation |
| HTTP Client | Axios | 1.6+ | Interceptors, request cancellation |

### DevOps

| Component | Technology | Justification |
|-----------|------------|---------------|
| Hosting | AWS (EC2 + RDS) | Scalability, managed services |
| CDN | Cloudflare | DDoS protection, caching, free SSL |
| CI/CD | GitHub Actions | Native to repo, free for open source |
| Monitoring | Sentry | Error tracking, performance monitoring |
| Analytics | Mixpanel | User behavior tracking, funnels |
| Logs | Winston + CloudWatch | Structured logging, centralized |
| Secrets | AWS Secrets Manager | Secure credential storage |

---

## System Components

### 1. Web Server (Express.js)

**File:** `server/index.js`

```javascript
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
const passport = require('passport');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL }
});

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Session management
app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  }
}));

// Passport authentication
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/frequencies', require('./routes/frequencies'));
app.use('/api/patterns', require('./routes/patterns'));
app.use('/api/exports', require('./routes/exports'));
app.use('/api/subscriptions', require('./routes/subscriptions'));
app.use('/api/analytics', require('./routes/analytics'));

// WebSocket handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('frequency:activate', (data) => {
    // Real-time frequency synchronization (for future collaborative features)
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### 2. Database Layer (Prisma)

**File:** `server/prisma/schema.prisma`

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id                String          @id @default(uuid())
  email             String          @unique
  passwordHash      String
  firstName         String?
  lastName          String?
  tier              SubscriptionTier @default(FREE)
  stripeCustomerId  String?         @unique
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt
  lastLoginAt       DateTime?
  
  subscription      Subscription?
  savedPatterns     SavedPattern[]
  exports           Export[]
  analyticsEvents   AnalyticsEvent[]
  
  @@index([email])
  @@index([stripeCustomerId])
}

enum SubscriptionTier {
  FREE
  PRO
  STUDIO
  ENTERPRISE
}

model Subscription {
  id                    String   @id @default(uuid())
  userId                String   @unique
  user                  User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  tier                  SubscriptionTier
  stripeSubscriptionId  String   @unique
  stripePriceId         String
  status                String   // active, canceled, past_due, etc.
  currentPeriodStart    DateTime
  currentPeriodEnd      DateTime
  cancelAtPeriodEnd     Boolean  @default(false)
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  
  @@index([userId])
  @@index([stripeSubscriptionId])
}

model SavedPattern {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name        String
  description String?
  frequencies Json     // Array of frequency objects
  patternType String   // sphere, sacred, helix, torus, merkaba, cymatics
  settings    Json?    // Custom settings
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([userId])
  @@index([createdAt])
}

model Export {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  filename    String
  s3Key       String   @unique
  s3Url       String
  fileType    String   // png, pdf, mp4
  fileSize    Int      // bytes
  frequency   Json     // Frequency data at time of export
  patternType String
  createdAt   DateTime @default(now())
  expiresAt   DateTime? // Optional expiration for free tier
  
  @@index([userId])
  @@index([createdAt])
  @@index([s3Key])
}

model AnalyticsEvent {
  id         String   @id @default(uuid())
  userId     String?
  user       User?    @relation(fields: [userId], references: [id], onDelete: SetNull)
  sessionId  String
  eventType  String   // page_view, frequency_activate, pattern_change, export_download, etc.
  properties Json?    // Event-specific data
  timestamp  DateTime @default(now())
  
  @@index([userId])
  @@index([sessionId])
  @@index([eventType])
  @@index([timestamp])
}

model FrequencyData {
  id          String   @id @default(uuid())
  frequency   Float    @unique
  name        String
  description String
  intention   String
  type        String   // positive, negative
  waveform    String?  // sine, square, sawtooth, triangle
  color       String   // Hex color
  metadata    Json?    // Additional scientific data
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([frequency])
  @@index([type])
}
```

### 3. Authentication Service

**File:** `server/services/authService.js`

```javascript
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const SALT_ROUNDS = 12;

class AuthService {
  async register(email, password, firstName, lastName) {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new Error('User already exists');
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    
    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        tier: 'FREE'
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        tier: true,
        createdAt: true
      }
    });
    
    // Send welcome email
    await this.sendWelcomeEmail(user.email, user.firstName);
    
    return user;
  }
  
  async login(email, password) {
    const user = await prisma.user.findUnique({ 
      where: { email },
      include: { subscription: true }
    });
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new Error('Invalid credentials');
    }
    
    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });
    
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      tier: user.tier,
      subscription: user.subscription
    };
  }
  
  async sendWelcomeEmail(email, firstName) {
    // SendGrid implementation
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    
    const msg = {
      to: email,
      from: 'hello@crystaltone.app',
      templateId: process.env.SENDGRID_WELCOME_TEMPLATE,
      dynamicTemplateData: {
        firstName: firstName || 'there'
      }
    };
    
    await sgMail.send(msg);
  }
}

module.exports = new AuthService();
```

### 4. Subscription Service (Stripe)

**File:** `server/services/subscriptionService.js`

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class SubscriptionService {
  async createCheckoutSession(userId, priceId, successUrl, cancelUrl) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    
    // Create or get Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: user.id }
      });
      customerId = customer.id;
      
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId }
      });
    }
    
    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{
        price: priceId,
        quantity: 1
      }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { userId }
    });
    
    return session;
  }
  
  async handleWebhook(event) {
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutComplete(event.data.object);
        break;
      
      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdate(event.data.object);
        break;
      
      case 'customer.subscription.deleted':
        await this.handleSubscriptionCancel(event.data.object);
        break;
      
      case 'invoice.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
    }
  }
  
  async handleCheckoutComplete(session) {
    const userId = session.metadata.userId;
    const subscriptionId = session.subscription;
    
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const priceId = subscription.items.data[0].price.id;
    
    // Determine tier from price ID
    const tier = this.getTierFromPriceId(priceId);
    
    // Update user and create subscription
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { tier }
      }),
      prisma.subscription.create({
        data: {
          userId,
          tier,
          stripeSubscriptionId: subscriptionId,
          stripePriceId: priceId,
          status: subscription.status,
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000)
        }
      })
    ]);
  }
  
  getTierFromPriceId(priceId) {
    const priceMap = {
      [process.env.STRIPE_PRICE_PRO_MONTHLY]: 'PRO',
      [process.env.STRIPE_PRICE_PRO_YEARLY]: 'PRO',
      [process.env.STRIPE_PRICE_STUDIO_MONTHLY]: 'STUDIO',
      [process.env.STRIPE_PRICE_STUDIO_YEARLY]: 'STUDIO',
    };
    
    return priceMap[priceId] || 'FREE';
  }
  
  async cancelSubscription(userId) {
    const subscription = await prisma.subscription.findUnique({
      where: { userId }
    });
    
    if (!subscription) {
      throw new Error('No active subscription');
    }
    
    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true
    });
    
    await prisma.subscription.update({
      where: { userId },
      data: { cancelAtPeriodEnd: true }
    });
  }
}

module.exports = new SubscriptionService();
```

### 5. Export Service

**File:** `server/services/exportService.js`

```javascript
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { PrismaClient } = require('@prisma/client');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const prisma = new PrismaClient();

class ExportService {
  async processExport(userId, imageDataUrl, frequency, patternType) {
    // Convert base64 to buffer
    const base64Data = imageDataUrl.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Get user tier for watermark decision
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { tier: true }
    });
    
    // Add watermark for free tier
    let processedBuffer = buffer;
    if (user.tier === 'FREE') {
      processedBuffer = await this.addWatermark(buffer);
    }
    
    // Optimize image
    const optimizedBuffer = await sharp(processedBuffer)
      .png({ quality: 90, compressionLevel: 9 })
      .toBuffer();
    
    // Generate filename
    const filename = `${frequency.name.replace(/ /g, '_')}_${patternType}_${Date.now()}.png`;
    const s3Key = `exports/${userId}/${uuidv4()}/${filename}`;
    
    // Upload to S3
    await s3Client.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: s3Key,
      Body: optimizedBuffer,
      ContentType: 'image/png',
      ACL: 'public-read'
    }));
    
    const s3Url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;
    
    // Save export record
    const exportRecord = await prisma.export.create({
      data: {
        userId,
        filename,
        s3Key,
        s3Url,
        fileType: 'png',
        fileSize: optimizedBuffer.length,
        frequency: frequency,
        patternType,
        expiresAt: user.tier === 'FREE' ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : null // 7 days for free
      }
    });
    
    return exportRecord;
  }
  
  async addWatermark(buffer) {
    const watermarkSvg = `
      <svg width="200" height="30">
        <text x="10" y="20" font-family="Arial" font-size="16" fill="rgba(255,255,255,0.5)">
          CrystalTone.app
        </text>
      </svg>
    `;
    
    const watermarkBuffer = Buffer.from(watermarkSvg);
    
    return sharp(buffer)
      .composite([{
        input: watermarkBuffer,
        gravity: 'southeast'
      }])
      .toBuffer();
  }
}

module.exports = new ExportService();
```

---

## API Specifications

### Authentication Endpoints

#### POST /api/auth/register
**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "tier": "FREE",
    "createdAt": "2026-02-20T10:00:00Z"
  },
  "token": "jwt-token-here"
}
```

#### POST /api/auth/login
**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "tier": "PRO",
    "subscription": {
      "status": "active",
      "currentPeriodEnd": "2026-03-20T10:00:00Z"
    }
  },
  "token": "jwt-token-here"
}
```

### Pattern Management

#### POST /api/patterns/save
**Auth Required:** Yes

**Request:**
```json
{
  "name": "My Healing Session",
  "description": "528 Hz + 432 Hz combo",
  "frequencies": [
    { "freq": 528, "name": "528 Hz", "type": "positive" },
    { "freq": 432, "name": "432 Hz", "type": "positive" }
  ],
  "patternType": "sacred",
  "settings": {
    "autoRotate": true,
    "particleDensity": "high"
  }
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "name": "My Healing Session",
  "createdAt": "2026-02-20T10:00:00Z"
}
```

#### GET /api/patterns
**Auth Required:** Yes

**Response (200):**
```json
{
  "patterns": [
    {
      "id": "uuid",
      "name": "My Healing Session",
      "description": "528 Hz + 432 Hz combo",
      "frequencies": [...],
      "patternType": "sacred",
      "createdAt": "2026-02-20T10:00:00Z"
    }
  ],
  "total": 15
}
```

### Export Management

#### POST /api/exports/create
**Auth Required:** Yes  
**Rate Limit:** FREE: 3/day, PRO: 50/day, STUDIO: unlimited

**Request:**
```json
{
  "imageDataUrl": "data:image/png;base64,...",
  "frequency": {
    "freq": 528,
    "name": "528 Hz",
    "type": "positive"
  },
  "patternType": "sphere"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "filename": "528_Hz_sphere_1708430400000.png",
  "url": "https://s3.amazonaws.com/...",
  "fileSize": 245678,
  "createdAt": "2026-02-20T10:00:00Z",
  "expiresAt": "2026-02-27T10:00:00Z"
}
```

### Subscription Management

#### POST /api/subscriptions/create-checkout
**Auth Required:** Yes

**Request:**
```json
{
  "priceId": "price_1234567890",
  "successUrl": "https://crystaltone.app/success",
  "cancelUrl": "https://crystaltone.app/pricing"
}
```

**Response (200):**
```json
{
  "sessionId": "cs_test_1234567890",
  "url": "https://checkout.stripe.com/..."
}
```

#### POST /api/subscriptions/cancel
**Auth Required:** Yes

**Response (200):**
```json
{
  "message": "Subscription will cancel at period end",
  "cancelAt": "2026-03-20T10:00:00Z"
}
```

### Analytics Endpoints

#### POST /api/analytics/track
**Auth Optional:** Yes (anonymous tracking allowed)

**Request:**
```json
{
  "eventType": "frequency_activate",
  "properties": {
    "frequency": 528,
    "patternType": "sphere",
    "tier": "FREE"
  }
}
```

**Response (201):**
```json
{
  "tracked": true
}
```

---

## Frontend Architecture

### Next.js App Structure

```
client/
├── app/
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   ├── app/                      # Main application
│   │   ├── layout.tsx
│   │   ├── page.tsx              # App home
│   │   └── loading.tsx
│   ├── auth/
│   │   ├── login/
│   │   └── register/
│   ├── pricing/
│   ├── api/                      # API routes (proxy to backend)
│   │   └── [...proxy].ts
│   └── success/                  # Post-checkout
├── components/
│   ├── ui/                       # Reusable UI components
│   ├── layout/                   # Layout components
│   ├── visualizer/               # 3D visualization components
│   │   ├── ThreeScene.tsx
│   │   ├── FrequencyControls.tsx
│   │   ├── PatternSelector.tsx
│   │   ├── OscilloscopePanel.tsx
│   │   └── AnalysisPanel.tsx
│   ├── auth/
│   └── subscription/
├── lib/
│   ├── api.ts                    # API client
│   ├── audio.ts                  # Tone.js wrapper
│   ├── three-helpers.ts          # Three.js utilities
│   └── analytics.ts              # Mixpanel wrapper
├── stores/
│   ├── authStore.ts              # Zustand auth state
│   ├── frequencyStore.ts         # Active frequencies
│   └── uiStore.ts                # UI preferences
├── hooks/
│   ├── useAuth.ts
│   ├── useFrequencies.ts
│   ├── useThreeScene.ts
│   └── useSubscription.ts
├── types/
│   ├── frequency.ts
│   ├── user.ts
│   └── subscription.ts
└── public/
    ├── audio/                    # Sample files (if needed)
    └── images/
```

### Key React Components

#### ThreeScene.tsx (3D Visualization)

```typescript
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrequencyStore } from '@/stores/frequencyStore';

export default function ThreeScene({ frequency, pattern }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Initialize Three.js scene
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      preserveDrawingBuffer: true // For exports
    });
    
    renderer.setSize(600, 600);
    containerRef.current.appendChild(renderer.domElement);
    
    // Build geometry based on pattern type
    buildGeometry(scene, frequency, pattern);
    
    // Animation loop
    function animate() {
      requestAnimationFrame(animate);
      // Rotation, scaling based on audio analysis
      renderer.render(scene, camera);
    }
    animate();
    
    sceneRef.current = scene;
    rendererRef.current = renderer;
    
    return () => {
      renderer.dispose();
    };
  }, [frequency, pattern]);
  
  return <div ref={containerRef} className="w-full h-full" />;
}
```

### State Management (Zustand)

#### frequencyStore.ts

```typescript
import { create } from 'zustand';
import * as Tone from 'tone';

interface FrequencyState {
  activeFrequencies: Map<number, Tone.Oscillator>;
  activateFrequency: (freq: FrequencyData) => void;
  deactivateFrequency: (index: number) => void;
  currentPattern: string;
  setPattern: (pattern: string) => void;
}

export const useFrequencyStore = create<FrequencyState>((set, get) => ({
  activeFrequencies: new Map(),
  currentPattern: 'sphere',
  
  activateFrequency: async (freq) => {
    await Tone.start();
    
    const osc = new Tone.Oscillator(freq.freq, freq.waveform || 'sine')
      .toDestination();
    osc.volume.value = -12;
    osc.start();
    
    set((state) => {
      const newMap = new Map(state.activeFrequencies);
      newMap.set(freq.index, osc);
      return { activeFrequencies: newMap };
    });
  },
  
  deactivateFrequency: (index) => {
    const osc = get().activeFrequencies.get(index);
    if (osc) {
      osc.stop();
      osc.dispose();
      
      set((state) => {
        const newMap = new Map(state.activeFrequencies);
        newMap.delete(index);
        return { activeFrequencies: newMap };
      });
    }
  },
  
  setPattern: (pattern) => set({ currentPattern: pattern })
}));
```

---

## Performance Optimization

### Client-Side Optimizations

1. **Three.js Performance:**
   - Use BufferGeometry instead of Geometry
   - Implement object pooling for particles
   - Frustum culling for off-screen objects
   - LOD (Level of Detail) for distant objects
   - Limit geometry complexity based on device capability

2. **Audio Processing:**
   - Throttle analyser updates to 30fps instead of 60fps
   - Use Web Workers for heavy calculations (FFT processing)
   - Implement audio buffering to prevent dropouts

3. **React Optimizations:**
   - Use React.memo for expensive components
   - Implement virtualization for long lists
   - Code splitting with Next.js dynamic imports
   - Optimize re-renders with useMemo and useCallback

### Server-Side Optimizations

1. **Database:**
   - Index frequently queried columns
   - Use read replicas for analytics queries
   - Implement connection pooling (max 20 connections)
   - Batch insert analytics events (every 5 seconds)

2. **Caching Strategy:**
   - Redis cache for:
     - User sessions (30 days TTL)
     - Frequency data (1 hour TTL)
     - Export URLs (7 days TTL)
   - CDN caching for static assets (1 year)
   - API response caching (5 minutes for public endpoints)

3. **API Optimization:**
   - Implement response compression (gzip)
   - Use ETags for conditional requests
   - Paginate list endpoints (default 20 items)
   - Field filtering (return only requested fields)

### Performance Monitoring

```javascript
// server/middleware/performanceMonitor.js
const { performance } = require('perf_hooks');

function performanceMonitor(req, res, next) {
  const start = performance.now();
  
  res.on('finish', () => {
    const duration = performance.now() - start;
    
    if (duration > 1000) { // Log slow requests
      console.warn('Slow request:', {
        method: req.method,
        url: req.url,
        duration: `${duration.toFixed(2)}ms`
      });
    }
    
    // Send to monitoring service
    monitoring.track('api.request', {
      endpoint: req.path,
      method: req.method,
      duration,
      statusCode: res.statusCode
    });
  });
  
  next();
}
```

---

## Security Requirements

### Authentication Security

1. **Password Requirements:**
   - Minimum 8 characters
   - At least one uppercase, lowercase, number, special character
   - Check against common password lists (using `zxcvbn`)
   - Bcrypt hashing with 12 rounds

2. **Session Security:**
   - HTTP-only cookies
   - Secure flag in production
   - SameSite=Strict
   - 30-day expiration
   - Rotate session ID on privilege escalation

3. **Rate Limiting:**
   - Login attempts: 5 per 15 minutes per IP
   - Registration: 3 per hour per IP
   - API calls: 100 per 15 minutes per user
   - Export creation: Tier-based limits

### Data Security

1. **Encryption:**
   - TLS 1.3 for all connections
   - Encrypt sensitive fields at rest (e.g., payment tokens)
   - Use AWS KMS for key management

2. **Input Validation:**
   - Sanitize all user inputs
   - Use Joi for schema validation
   - Parameterized queries (Prisma prevents SQL injection)
   - Content Security Policy headers

3. **API Security:**
   - CORS with specific origins
   - JWT tokens with 1-hour expiration
   - Refresh tokens with 30-day expiration
   - Token rotation on refresh

### GDPR Compliance

```javascript
// GDPR data export endpoint
router.get('/api/user/data-export', authenticateUser, async (req, res) => {
  const userId = req.user.id;
  
  const userData = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      savedPatterns: true,
      exports: true,
      analyticsEvents: true
    }
  });
  
  // Remove sensitive data
  delete userData.passwordHash;
  delete userData.stripeCustomerId;
  
  res.json(userData);
});

// GDPR data deletion endpoint
router.delete('/api/user/delete-account', authenticateUser, async (req, res) => {
  const userId = req.user.id;
  
  // Cancel subscription first
  const subscription = await prisma.subscription.findUnique({ where: { userId } });
  if (subscription) {
    await stripe.subscriptions.del(subscription.stripeSubscriptionId);
  }
  
  // Delete user (cascade will handle related records)
  await prisma.user.delete({ where: { id: userId } });
  
  // Anonymize analytics events
  await prisma.analyticsEvent.updateMany({
    where: { userId },
    data: { userId: null }
  });
  
  res.json({ message: 'Account deleted successfully' });
});
```

---

## Deployment Strategy

### Environment Setup

**Development:**
```bash
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://localhost:5432/crystaltone_dev
REDIS_URL=redis://localhost:6379
CLIENT_URL=http://localhost:3000
```

**Staging:**
```bash
NODE_ENV=staging
PORT=3001
DATABASE_URL=postgresql://staging-db.aws.com:5432/crystaltone
REDIS_URL=redis://staging-cache.aws.com:6379
CLIENT_URL=https://staging.crystaltone.app
```

**Production:**
```bash
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://prod-db.aws.com:5432/crystaltone
REDIS_URL=redis://prod-cache.aws.com:6379
CLIENT_URL=https://crystaltone.app
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
      - run: npm run lint

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to AWS
        run: |
          # Build Docker image
          docker build -t crystaltone:${{ github.sha }} .
          
          # Push to ECR
          aws ecr get-login-password | docker login --username AWS --password-stdin $ECR_REGISTRY
          docker tag crystaltone:${{ github.sha }} $ECR_REGISTRY/crystaltone:latest
          docker push $ECR_REGISTRY/crystaltone:latest
          
          # Update ECS service
          aws ecs update-service --cluster production --service crystaltone --force-new-deployment
```

### Database Migrations

```bash
# Run migrations
npx prisma migrate deploy

# Seed initial data (frequencies)
npx prisma db seed
```

**Seed Script:** `server/prisma/seed.js`

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const frequencies = [
  { frequency: 174, name: '174 Hz', description: 'Pain Reduction', type: 'positive', color: '#8B4513', intention: 'grounding' },
  { frequency: 528, name: '528 Hz', description: 'DNA Repair / Miracles', type: 'positive', color: '#00FF00', intention: 'love' },
  { frequency: 666, name: '666 Hz', description: 'Fear / Anxiety', type: 'negative', color: '#4A0000', intention: 'chaos', waveform: 'sawtooth' },
  // ... rest of frequencies
];

async function main() {
  for (const freq of frequencies) {
    await prisma.frequencyData.upsert({
      where: { frequency: freq.frequency },
      update: {},
      create: freq
    });
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
```

---

## Testing Strategy

### Unit Tests (Jest)

```javascript
// server/services/__tests__/authService.test.js
const authService = require('../authService');

describe('AuthService', () => {
  describe('register', () => {
    it('should create a new user', async () => {
      const user = await authService.register(
        'test@example.com',
        'Password123!',
        'Test',
        'User'
      );
      
      expect(user.email).toBe('test@example.com');
      expect(user.tier).toBe('FREE');
      expect(user.passwordHash).toBeUndefined(); // Should not return hash
    });
    
    it('should reject duplicate email', async () => {
      await authService.register('dupe@example.com', 'Pass123!', 'A', 'B');
      
      await expect(
        authService.register('dupe@example.com', 'Pass123!', 'C', 'D')
      ).rejects.toThrow('User already exists');
    });
  });
});
```

### Integration Tests (Supertest)

```javascript
// server/__tests__/api/auth.test.js
const request = require('supertest');
const app = require('../../app');

describe('Auth API', () => {
  it('POST /api/auth/register - should create user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@example.com',
        password: 'Secure123!',
        firstName: 'New',
        lastName: 'User'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('newuser@example.com');
    expect(res.body.token).toBeDefined();
  });
});
```

### E2E Tests (Playwright)

```typescript
// client/e2e/frequency-activation.spec.ts
import { test, expect } from '@playwright/test';

test('activate frequency and see visualization', async ({ page }) => {
  await page.goto('/app');
  
  // Click 528 Hz frequency button
  await page.click('button:has-text("528 Hz")');
  
  // Verify visualization appears
  await expect(page.locator('.three-canvas')).toBeVisible();
  
  // Verify analysis metrics update
  await expect(page.locator('#symmetry-0')).toContainText('%');
  
  // Verify oscilloscope shows waveform
  await expect(page.locator('#waveform-0')).toBeVisible();
});
```

### Test Coverage Goals

- Unit tests: 80%+ coverage
- Integration tests: Key API endpoints
- E2E tests: Critical user flows (registration, subscription, frequency activation, export)

---

## Monitoring & Analytics

### Application Monitoring (Sentry)

```javascript
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### User Analytics (Mixpanel)

```typescript
// client/lib/analytics.ts
import mixpanel from 'mixpanel-browser';

mixpanel.init(process.env.NEXT_PUBLIC_MIXPANEL_TOKEN);

export const analytics = {
  track: (event: string, properties?: Record<string, any>) => {
    mixpanel.track(event, properties);
  },
  
  identify: (userId: string) => {
    mixpanel.identify(userId);
  },
  
  setUserProperties: (properties: Record<string, any>) => {
    mixpanel.people.set(properties);
  }
};

// Usage in components
analytics.track('frequency_activated', {
  frequency: 528,
  pattern: 'sphere',
  tier: 'FREE'
});
```

### Logging Strategy

```javascript
// server/lib/logger.js
const winston = require('winston');
const CloudWatchTransport = require('winston-cloudwatch');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new CloudWatchTransport({
      logGroupName: '/crystaltone/api',
      logStreamName: process.env.NODE_ENV,
      awsRegion: process.env.AWS_REGION
    })
  ]
});

module.exports = logger;
```

---

## Appendix

### Environment Variables Checklist

```bash
# Server
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
SESSION_SECRET=random-secret-here

# AWS
AWS_REGION=us-east-1
AWS_S3_BUCKET=crystaltone-exports
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_PRO_MONTHLY=price_...
STRIPE_PRICE_PRO_YEARLY=price_...
STRIPE_PRICE_STUDIO_MONTHLY=price_...
STRIPE_PRICE_STUDIO_YEARLY=price_...

# SendGrid
SENDGRID_API_KEY=SG....
SENDGRID_WELCOME_TEMPLATE=d-...

# Monitoring
SENTRY_DSN=https://...
MIXPANEL_TOKEN=...

# Client
NEXT_PUBLIC_API_URL=https://api.crystaltone.app
NEXT_PUBLIC_MIXPANEL_TOKEN=...
```

### Package.json Scripts

```json
{
  "scripts": {
    "dev": "nodemon server/index.js",
    "build": "next build",
    "start": "node server/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:e2e": "playwright test",
    "lint": "eslint . --ext .js,.jsx,.ts,.tsx",
    "prisma:migrate": "prisma migrate deploy",
    "prisma:seed": "node server/prisma/seed.js",
    "prisma:studio": "prisma studio"
  }
}
```

---

**Document Version:** 1.0  
**Last Updated:** February 2026  
**Next Review:** March 2026
