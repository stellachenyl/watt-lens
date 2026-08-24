# WattLens — Energy Consumption Tracker

A real-time industrial energy monitoring dashboard for manufacturing plants. Track electricity, gas, compressed air, and water consumption across sub-meters, detect anomalies, calculate costs, and report carbon emissions.

## Features

- **Real-time Dashboard**: Live telemetry with animated number displays, KPI cards, time-series charts, and top consumers table
- **Sub-Meter Hierarchy**: Tree navigation from plant → area → line → machine with keyboard accessible controls
- **Anomaly Detection**: Automatic detection of consumption spikes (>150% of trailing 7-day average) with severity levels and acknowledgment workflow
- **Cost Analysis**: Billing-grade cost estimates with peak/off-peak tariff differentiation and budget comparison
- **Carbon Reporting**: Scope 1 & 2 emissions calculation using grid emission factors for Peninsular Malaysia
- **Benchmarking**: Period-over-period comparison, area breakdown, industry benchmark reference, and improvement opportunity calculator
- **Alert Configuration**: Rule-based alerting with threshold conditions, severity levels, notification channels, and escalation policies
- **Settings**: Configurable tariff rates, carbon factors, meter management, notification preferences, and data retention

## Tech Stack

- **Framework**: Next.js 14 (App Router, SSR/SSG)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Testing**: Vitest + React Testing Library
- **State Management**: React Context + Hooks
- **Persistence**: IndexedDB for historical data caching

## Energy Calculation Formulas

```
Cost = Consumption × Tariff Rate

Where:
- Electricity uses peak/off-peak tariff based on time of day
- Gas, Water, Compressed Air use fixed utility rates

Carbon Emissions = Consumption × Emission Factor

Where:
- Electricity: 0.57 kg CO₂e/kWh (Peninsular Malaysia grid factor)
- Gas: 1.90 kg CO₂e/m³ (direct combustion)
- Compressed Air: 0.13 kg CO₂e/m³ (indirect emissions from electricity)
- Water: 0.34 kg CO₂e/m³ (treatment and distribution)
```

## Anomaly Detection Algorithm

The anomaly engine uses a simple statistical rule:

```
If (current_reading > trailing_average × 1.5) then trigger anomaly

Where:
- trailing_average = average of last 168 hourly readings (7 days)
- threshold = 1.5 (150% of baseline)
- severity: critical if ratio > 2.0, else above_target
```

Anomaly causes are estimated based on energy type:
- **Electricity**: Motor overload or idle equipment
- **Gas**: Burner inefficiency or unmodulated firing
- **Compressed Air**: Downstream leak or pressure regulator failure
- **Water**: Cooling tower bleed valve stuck or pipeline leak

## Sub-Meter Hierarchy Data Model

```
Plant
  └── Area (Stamping Hall, Assembly Hall, Compressor Room, Utilities)
       └── Line (Press Line S1, Assembly Line A1, etc.)
            └── Meter (M-EL-001, M-GA-002, etc.)
```

Each meter has:
- Unique ID (M-{TYPE}-{NNN})
- Name and location
- Energy type (electricity, gas, compressed_air, water)
- Rated capacity (kW or m³/h)
- Baseline rate (typical consumption)
- Online/offline status

## Setup Instructions

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser
http://localhost:3000
```

## Environment Variables

Create a `.env.local` file based on `.env.example`:

```bash
cp .env.example .env.local
```

## Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

For Vercel deployment, connect your repository and deploy. The app is configured for static export compatibility.

## Development

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run linter
npm run lint

# Type check
npm run typecheck

# Format code
npm run format
```

## Architecture

- `src/app/` — Next.js App Router pages
- `src/components/` — React components organized by feature
- `src/hooks/` — Custom React hooks for state management
- `src/lib/` — Pure utility functions and mock data generators
- `src/test/` — Test fixtures and helpers

## Accessibility

- Skip-to-content link for keyboard navigation
- ARIA live regions for real-time data announcements (throttled to 10s intervals)
- Keyboard navigation for sub-meter tree (arrow keys, Enter/Space)
- `prefers-reduced-motion` support for all animations
- Color + icon indicators for severity (not color alone)
- Semantic HTML with proper landmarks and labels

## Performance

- Batch DOM updates (max once per second)
- Virtual scrolling for large lists (alert history)
- Lazy loading of secondary pages and heavy components
- Memoized calculations (cost, carbon, anomaly detection)
- IndexedDB caching for historical data
- Efficient SVG chart rendering

## License

MIT
