# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Start development server:**
```bash
bun run start
# Then press 'i' for iOS simulator, 'a' for Android emulator
```

**Platform-specific runs:**
```bash
bun run ios      # Run on iOS simulator
bun run android  # Run on Android emulator
bun run web      # Run in web browser
```

**Database operations:**
```bash
npx prisma migrate dev          # Create and apply new migration
npx prisma db push              # Push schema changes to database
npx prisma generate             # Regenerate Prisma client
npx prisma studio               # Open database browser
```

**Testing:**
```bash
bun run test                    # Run all tests
bun run test -- --watch         # Run tests in watch mode
bun run test -- index-screen    # Run specific test file
```

**IP update (development):**
```bash
bun run update-ip               # Update IP configuration for network development
```

## Project Architecture

### Technology Stack
- **React Native + Expo Router**: File-based routing with typed routes enabled
- **tRPC**: End-to-end typesafe API layer with React Query integration
- **Prisma**: Database ORM with SQLite for local development
- **NativeWind**: Tailwind CSS for React Native styling
- **TypeScript**: Full type safety throughout the application

### Core Application Structure

**Routing (Expo Router file-based):**
- `src/app/` - Root application routes
- `src/app/(tabs)/` - Tab-based navigation with 5 main screens:
  - `index.tsx` - Today screen (Orthodox calendar)
  - `calendar.tsx` - Calendar view
  - `prayer.tsx` - Prayer tracking
  - `community.tsx` - Community features
  - `profile.tsx` - User profile
- `src/app/(modals)/` - Modal screens
- `src/app/day-detail.tsx` - Modal for detailed day view
- `src/app/saint-of-day.tsx` - Modal for saint information

**Data Layer:**
- `src/trpc-server/routers/_app.ts` - Main tRPC router with Orthodox calendar API integration
- `prisma/schema.prisma` - Database schema with models: SaintDay, SaintImage, PrayerGoal, PrayerRecord
- `src/providers.tsx` - tRPC and React Query provider setup
- External API: `https://orthocal.info/api/` for Orthodox calendar data

**Component Architecture:**
- `src/components/ui/` - Reusable UI components following design system patterns
- `src/components/prayer/` - Prayer tracking specific components
- `src/components/` - Feature-specific components (SaintCard, DayDetailView, etc.)

### Key Features

**Orthodox Calendar Integration:**
- Real-time calendar data from orthocal.info API
- Supports both Gregorian and Julian calendars
- Saint images scraped and stored locally via `saintImageService`
- Fasting information and liturgical data

**Prayer Tracking System:**
- Goal-based prayer tracking with streaks
- Timer functionality for prayer sessions
- Daily/weekly goal completion tracking
- Historical prayer records with time tracking

**Theme System:**
- Custom Tailwind configuration with Orthodox-themed colors
- Terracotta color scheme (replaced byzantine-gold)
- CSS variables for theming: `--primary`, `--terracotta`, `--feast-day`, etc.
- Dark/light mode support with automatic system preference detection

### Database Models

**SaintDay & SaintImage:**
- Stores scraped saint data by calendar date
- Image URLs and metadata for Orthodox saints
- Supports multiple saints per day with image galleries

**PrayerGoal & PrayerRecord:**
- User-defined prayer goals (Daily, Weekly, etc.)
- Streak tracking with automatic reset logic
- Daily prayer time recording and completion status
- Historical data for analytics and progress tracking

### Important Patterns

**tRPC Integration:**
- All API calls go through tRPC for type safety
- Client created in `providers.tsx` with superjson transformer
- Server procedures in `_app.ts` handle Orthodox calendar API calls and database operations

**Path Aliases:**
- `@/*` maps to `./src/*`
- `~/*` maps to `./*` (root directory)

**State Management:**
- React Query (via tRPC) for server state
- Local component state for UI interactions
- No global state management library needed

**Testing Setup:**
- Jest + Testing Library configured for Expo Router
- Test files in `src/__tests__/`
- Mock implementations for tRPC queries

### Development Workflow

1. **Database Changes:** Always create migrations with `npx prisma migrate dev --name description`
2. **API Changes:** Update tRPC routers and regenerate types
3. **Component Development:** Follow existing UI component patterns in `src/components/ui/`
4. **Testing:** Write tests for new screens and critical business logic
5. **Styling:** Use NativeWind classes following the established design system

### External Dependencies

**Critical APIs:**
- Orthodox Calendar API: `https://orthocal.info/api/`
- Saint image scraping via Cheerio and Axios

**Key Libraries:**
- `@rn-primitives/*` - Native component primitives
- `date-fns` - Date manipulation and formatting
- `react-native-reanimated` - Animations
- `@shopify/flash-list` - Performance optimized lists
