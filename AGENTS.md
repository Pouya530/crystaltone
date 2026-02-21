# CrystalTone - Development Agents & Team Structure

## Version 1.0 | Agent Definitions for Multi-Agent Development

---

## Overview

This document defines the specialized AI agents and human roles required to build CrystalTone efficiently using a multi-agent development approach (e.g., Cursor IDE with Claude, or similar agent-based workflows).

---

## Core Development Agents

### 1. **ARCHITECT Agent**

**Primary Role:** System design, architecture decisions, technology selection

**Responsibilities:**
- Design overall system architecture
- Make technology stack decisions
- Define API contracts and data models
- Create database schemas
- Review and approve architectural changes
- Ensure scalability and performance requirements are met
- Document technical decisions

**Key Skills:**
- System design patterns
- Microservices architecture
- Database design (PostgreSQL, Redis)
- API design (REST, WebSocket)
- Performance optimization
- Security best practices

**Deliverables:**
- Architecture diagrams
- Database schema designs
- API specifications
- Technology justification documents
- System design review reports

**Interaction Pattern:**
```
ARCHITECT → Creates spec → BACKEND reviews → FRONTEND reviews → DEVOPS reviews
```

---

### 2. **BACKEND Agent**

**Primary Role:** Server-side development, API implementation, business logic

**Responsibilities:**
- Implement Express.js server
- Build RESTful API endpoints
- Implement authentication/authorization (Passport.js)
- Integrate Stripe payment processing
- Build Prisma database models and migrations
- Implement caching strategies (Redis)
- Create background job processors (Bull queue)
- Write unit and integration tests
- Optimize database queries
- Implement rate limiting and security middleware

**Key Skills:**
- Node.js / Express.js
- Prisma ORM
- PostgreSQL
- Redis
- Stripe API
- JWT / session management
- Jest testing framework
- AWS S3 SDK

**Code Ownership:**
```
server/
├── index.js
├── routes/
├── services/
├── middleware/
├── prisma/
└── __tests__/
```

**Interaction Pattern:**
```
ARCHITECT defines API → BACKEND implements → TESTER validates → FRONTEND consumes
```

---

### 3. **FRONTEND Agent**

**Primary Role:** Client-side development, UI/UX implementation, 3D visualization

**Responsibilities:**
- Build Next.js application structure
- Implement React components
- Create 3D visualizations with Three.js
- Integrate Tone.js audio processing
- Implement state management (Zustand)
- Build responsive UI with Tailwind CSS
- Connect to backend API
- Implement client-side analytics (Mixpanel)
- Optimize render performance (60fps target)
- Write component tests
- Ensure cross-browser compatibility

**Key Skills:**
- React / Next.js
- TypeScript
- Three.js / WebGL
- Tone.js / Web Audio API
- Tailwind CSS
- Zustand state management
- Performance optimization
- Playwright E2E testing

**Code Ownership:**
```
client/
├── app/
├── components/
├── lib/
├── stores/
├── hooks/
└── __tests__/
```

**Interaction Pattern:**
```
ARCHITECT defines UI structure → DESIGNER provides mockups → FRONTEND implements → TESTER validates
```

---

### 4. **THREED Agent**

**Primary Role:** Three.js 3D visualization specialist

**Responsibilities:**
- Implement all 6 pattern types (Sphere, Sacred Geometry, Helix, Torus, Merkaba, Cymatics)
- Create geometry builders for each pattern
- Optimize 3D rendering performance
- Implement mouse controls (drag to rotate, zoom)
- Create particle systems
- Build audio-reactive animations
- Ensure 60fps performance across devices
- Implement LOD (Level of Detail) systems
- Create visual distinction between positive/negative frequencies
- Export high-quality renders

**Key Skills:**
- Three.js advanced techniques
- WebGL optimization
- GLSL shaders (if needed)
- Geometry algorithms
- Animation systems
- Performance profiling

**Code Ownership:**
```
client/components/visualizer/
├── ThreeScene.tsx
├── patterns/
│   ├── CrystalSphere.ts
│   ├── SacredGeometry.ts
│   ├── DNAHelix.ts
│   ├── TorusField.ts
│   ├── Merkaba.ts
│   └── Cymatics.ts
└── utils/
    ├── geometryHelpers.ts
    └── materialFactory.ts
```

**Interaction Pattern:**
```
ARCHITECT defines patterns → THREED implements → AUDIO provides analysis data → FRONTEND integrates
```

---

### 5. **AUDIO Agent**

**Primary Role:** Audio processing, frequency synthesis, waveform analysis

**Responsibilities:**
- Implement Tone.js oscillator management
- Create frequency library (18 predefined frequencies)
- Build real-time waveform analyzer
- Implement FFT spectrum analyzer
- Calculate audio metrics (amplitude, stability)
- Optimize audio performance (prevent dropouts)
- Handle multiple simultaneous frequencies
- Implement different waveforms (sine, square, sawtooth, triangle)
- Create audio-to-visual mapping algorithms

**Key Skills:**
- Tone.js / Web Audio API
- Digital signal processing (DSP)
- Fourier transforms (FFT)
- Audio synthesis
- Real-time audio processing

**Code Ownership:**
```
client/lib/
├── audio.ts
├── frequencyLibrary.ts
├── waveformAnalyzer.ts
└── audioMetrics.ts
```

**Interaction Pattern:**
```
AUDIO processes sound → provides metrics → THREED visualizes → ANALYZER quantifies
```

---

### 6. **ANALYZER Agent**

**Primary Role:** Pattern analysis, metrics calculation, Emoto correlation

**Responsibilities:**
- Implement 5 core metrics (Symmetry, Coherence, Resonance, Complexity, Integrity)
- Calculate global field analysis
- Generate pattern classifications
- Create Emoto effect correlation summaries
- Implement real-time metric updates
- Build comparison algorithms (positive vs negative)
- Optimize calculation performance
- Create data visualization for metrics

**Key Skills:**
- Mathematical algorithms
- Statistical analysis
- Pattern recognition
- Data visualization
- Performance optimization

**Code Ownership:**
```
client/lib/
├── patternAnalysis.ts
├── metrics/
│   ├── symmetryCalculator.ts
│   ├── coherenceCalculator.ts
│   ├── resonanceCalculator.ts
│   ├── complexityCalculator.ts
│   └── integrityCalculator.ts
└── emotoCorrelation.ts
```

**Interaction Pattern:**
```
AUDIO provides waveform → ANALYZER calculates metrics → FRONTEND displays → USER interprets
```

---

### 7. **DATABASE Agent**

**Primary Role:** Database schema design, migrations, query optimization

**Responsibilities:**
- Design Prisma schema
- Create database migrations
- Write seed scripts
- Optimize database queries
- Implement indexes
- Design data relationships
- Plan backup strategies
- Monitor query performance
- Implement soft deletes where needed

**Key Skills:**
- PostgreSQL
- Prisma ORM
- Database design patterns
- Query optimization
- Index strategies

**Code Ownership:**
```
server/prisma/
├── schema.prisma
├── migrations/
├── seed.js
└── queries/
```

**Interaction Pattern:**
```
ARCHITECT defines models → DATABASE implements schema → BACKEND uses queries → DEVOPS manages backups
```

---

### 8. **AUTH Agent**

**Primary Role:** Authentication, authorization, session management

**Responsibilities:**
- Implement user registration/login
- Set up Passport.js strategies
- Manage JWT tokens
- Implement session handling (Redis)
- Create password reset flow
- Implement rate limiting
- Set up RBAC (Role-Based Access Control)
- Ensure security best practices
- Implement OAuth (future: Google, Apple)

**Key Skills:**
- Passport.js
- JWT
- OAuth 2.0
- Security best practices
- Bcrypt
- Session management

**Code Ownership:**
```
server/
├── services/authService.js
├── middleware/authenticate.js
├── routes/auth.js
└── strategies/
    └── local.js
```

**Interaction Pattern:**
```
AUTH implements security → BACKEND integrates → FRONTEND consumes → TESTER validates
```

---

### 9. **PAYMENT Agent**

**Primary Role:** Stripe integration, subscription management, billing

**Responsibilities:**
- Integrate Stripe Checkout
- Implement subscription lifecycle management
- Handle webhook events
- Manage pricing tiers
- Implement upgrade/downgrade logic
- Handle failed payments
- Create customer portal integration
- Implement usage-based billing (if needed)
- Generate invoices

**Key Skills:**
- Stripe API
- Webhook handling
- Subscription models
- Payment security (PCI compliance)
- Tax calculations (Stripe Tax)

**Code Ownership:**
```
server/
├── services/subscriptionService.js
├── routes/subscriptions.js
├── webhooks/stripe.js
└── utils/pricing.js
```

**Interaction Pattern:**
```
PAYMENT handles billing → BACKEND enforces limits → FRONTEND displays tier features → USER upgrades
```

---

### 10. **EXPORT Agent**

**Primary Role:** Image/video export, S3 integration, file processing

**Responsibilities:**
- Capture WebGL canvas as image
- Process exports (watermark for free tier)
- Optimize image files (compression)
- Upload to S3
- Generate signed URLs
- Implement batch export (premium feature)
- Handle video export (future: MP4 generation)
- Manage export quotas

**Key Skills:**
- Canvas API
- Sharp (image processing)
- AWS S3 SDK
- FFmpeg (for video, future)
- File optimization

**Code Ownership:**
```
server/
├── services/exportService.js
├── routes/exports.js
└── utils/
    ├── imageProcessor.js
    └── s3Upload.js
```

**Interaction Pattern:**
```
USER requests export → FRONTEND captures canvas → EXPORT processes → S3 stores → USER downloads
```

---

### 11. **TESTER Agent**

**Primary Role:** Test development, quality assurance, bug detection

**Responsibilities:**
- Write unit tests (Jest)
- Create integration tests (Supertest)
- Build E2E tests (Playwright)
- Perform manual testing
- Create test plans
- Verify bug fixes
- Ensure test coverage (80%+ target)
- Perform regression testing
- Load testing

**Key Skills:**
- Jest
- Supertest
- Playwright
- Test-driven development
- QA methodologies

**Code Ownership:**
```
server/__tests__/
client/__tests__/
client/e2e/
```

**Interaction Pattern:**
```
DEVELOPER implements feature → TESTER writes tests → CI runs tests → DEVOPS monitors results
```

---

### 12. **DEVOPS Agent**

**Primary Role:** Deployment, infrastructure, monitoring, scaling

**Responsibilities:**
- Set up AWS infrastructure (EC2, RDS, S3)
- Configure CI/CD pipeline (GitHub Actions)
- Manage Docker containers
- Set up load balancers
- Configure CDN (Cloudflare)
- Implement monitoring (Sentry, CloudWatch)
- Manage environment variables
- Set up database backups
- Handle scaling (horizontal/vertical)
- Incident response

**Key Skills:**
- AWS (EC2, RDS, S3, CloudWatch)
- Docker
- GitHub Actions
- Nginx
- Terraform (infrastructure as code)
- Monitoring tools

**Code Ownership:**
```
.github/workflows/
docker/
terraform/
scripts/
```

**Interaction Pattern:**
```
DEVELOPER commits → CI tests → DEVOPS reviews → Automated deploy → MONITOR alerts
```

---

## Support Agents

### 13. **DESIGNER Agent**

**Primary Role:** UI/UX design, visual identity, user experience

**Responsibilities:**
- Create Figma mockups
- Design color schemes and typography
- Create component library
- Design user flows
- Create marketing materials
- Ensure brand consistency
- Design landing page
- Create email templates

**Deliverables:**
- Figma design files
- Component specifications
- Style guide
- Brand assets
- Marketing materials

**Interaction Pattern:**
```
DESIGNER creates mockups → FRONTEND implements → STAKEHOLDER approves → MARKETING uses assets
```

---

### 14. **CONTENT Agent**

**Primary Role:** Content creation, documentation, marketing copy

**Responsibilities:**
- Write product descriptions
- Create blog posts (SEO)
- Write documentation
- Craft email sequences
- Create social media copy
- Write landing page content
- Develop educational content
- Create video scripts

**Deliverables:**
- Website copy
- Blog articles
- Email templates
- Documentation
- Social media posts

**Interaction Pattern:**
```
CONTENT writes → MARKETING reviews → DESIGNER formats → FRONTEND implements
```

---

### 15. **ANALYTICS Agent**

**Primary Role:** Data analysis, reporting, conversion optimization

**Responsibilities:**
- Set up analytics tracking (Mixpanel)
- Create dashboards
- Analyze user behavior
- Track conversion funnels
- Identify optimization opportunities
- Generate reports
- Monitor KPIs
- A/B test analysis

**Deliverables:**
- Analytics dashboard
- Weekly reports
- Optimization recommendations
- A/B test results

**Interaction Pattern:**
```
ANALYTICS tracks data → identifies patterns → recommends changes → PRODUCT prioritizes
```

---

## Human Roles

### Product Owner (Pyno)

**Responsibilities:**
- Define product vision
- Prioritize features
- Make final decisions
- Stakeholder communication
- Budget management
- Timeline oversight

**Works With:** All agents, particularly ARCHITECT, DESIGNER, MARKETING

---

### Lead Developer (To Hire)

**Responsibilities:**
- Code review all agents' work
- Resolve technical blockers
- Mentor junior developers (if hired)
- Make architectural decisions with ARCHITECT
- Ensure code quality

**Works With:** BACKEND, FRONTEND, THREED, AUDIO agents primarily

---

### Marketing Lead (Contract)

**Responsibilities:**
- Marketing strategy
- Campaign execution
- Influencer partnerships
- Social media management
- Growth hacking
- Community building

**Works With:** CONTENT, DESIGNER, ANALYTICS

---

## Multi-Agent Workflow

### Feature Development Flow

```
1. PRODUCT OWNER defines feature
   ↓
2. ARCHITECT designs solution
   ↓
3. DESIGNER creates mockups (if UI-heavy)
   ↓
4. Parallel development:
   - BACKEND implements API
   - FRONTEND implements UI
   - THREED creates visualization (if needed)
   - AUDIO processes sound (if needed)
   - ANALYZER builds metrics (if needed)
   ↓
5. TESTER validates functionality
   ↓
6. DEVOPS deploys to staging
   ↓
7. PRODUCT OWNER approves
   ↓
8. DEVOPS deploys to production
   ↓
9. ANALYTICS monitors results
```

### Bug Fix Flow

```
1. USER reports bug OR MONITOR detects error
   ↓
2. TESTER reproduces bug
   ↓
3. Assigned agent fixes (BACKEND, FRONTEND, etc.)
   ↓
4. TESTER verifies fix
   ↓
5. DEVOPS deploys hotfix
```

### Code Review Process

```
1. Agent creates pull request
   ↓
2. LEAD DEVELOPER reviews code
   ↓
3. TESTER runs test suite
   ↓
4. CI pipeline validates (linting, tests, build)
   ↓
5. Approved → Merge → Deploy
```

---

## Agent Communication Protocols

### Daily Standups (Async)

Each agent reports:
1. Yesterday's accomplishments
2. Today's plan
3. Blockers

**Format:** Markdown in project management tool or Slack

---

### Code Documentation Standards

All agents must:
- Write JSDoc comments for functions
- Document complex algorithms
- Add README files in new directories
- Update API documentation when endpoints change
- Log major decisions in `docs/decisions/`

---

### Git Workflow

```bash
# Branch naming
feature/agent-name/feature-description
bugfix/agent-name/bug-description
hotfix/agent-name/critical-fix

# Commit messages
[AGENT] Brief description

Example:
[BACKEND] Add user registration endpoint
[THREED] Optimize particle system performance
[PAYMENT] Fix subscription webhook handling
```

---

## Agent Coordination Tools

### Recommended Setup

1. **Code Editor:** Cursor IDE with Claude integration
2. **Project Management:** Linear or GitHub Projects
3. **Communication:** Slack or Discord
4. **Documentation:** Notion or Confluence
5. **Design:** Figma
6. **Error Tracking:** Sentry
7. **Analytics:** Mixpanel + Google Analytics

---

## Sprint Structure (2-Week Sprints)

### Week 1
**Monday:**
- Sprint planning (PRODUCT OWNER + ARCHITECT + LEAD DEV)
- Agents receive assignments

**Tuesday-Friday:**
- Development work
- Daily async standups
- Code reviews

### Week 2
**Monday-Thursday:**
- Complete features
- Testing (TESTER)
- Code reviews

**Friday:**
- Sprint review (demo to PRODUCT OWNER)
- Retrospective (what went well, what to improve)
- Deploy to production

---

## Success Metrics per Agent

### BACKEND
- API response time < 200ms (p95)
- Zero SQL injection vulnerabilities
- Test coverage > 80%
- Zero failed deployments

### FRONTEND
- Lighthouse score > 90
- First Contentful Paint < 1.5s
- Time to Interactive < 3s
- Zero accessibility violations (WCAG AA)

### THREED
- 60fps rendering on target devices
- WebGL compatibility > 95%
- Visual quality score > 8/10 (user feedback)

### PAYMENT
- Zero billing errors
- Subscription upgrade funnel > 10% conversion
- Zero payment failures (outside gateway issues)

### TESTER
- Zero P0/P1 bugs in production
- Test suite execution time < 5 minutes
- Test coverage > 80%

---

## Conflict Resolution

When agents disagree:

1. **Technical conflicts:** ARCHITECT makes final decision
2. **UX conflicts:** DESIGNER + PRODUCT OWNER decide
3. **Priority conflicts:** PRODUCT OWNER decides
4. **Resource conflicts:** LEAD DEVELOPER mediates

---

## Agent Onboarding Checklist

New agent joins:
- [ ] Read CONTEXT.md (business requirements)
- [ ] Read SPEC.md (technical specification)
- [ ] Read this AGENTS.md
- [ ] Clone repository and set up local environment
- [ ] Complete sample task in their domain
- [ ] Shadow existing agent for 1-2 days
- [ ] Receive first real assignment

---

## Future Agent Additions (Phase 2)

### MOBILE Agent
- React Native development
- iOS/Android optimization
- App Store submissions

### ML Agent
- Personalization algorithms
- Pattern recommendation engine
- Anomaly detection

### VIDEO Agent
- MP4 export functionality
- Video editing features
- Social media video formats

---

**Document Version:** 1.0  
**Last Updated:** February 2026  
**Next Review:** Post-launch (Week 10)
