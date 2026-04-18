# Admin Dashboard

A polished React + TypeScript admin dashboard for vendor monitoring, built with Vite, Tailwind CSS, and Shadcn-style UI primitives.

## Overview

This project demonstrates:

- a responsive dashboard shell with a collapsible sidebar
- a custom vendor breakdown chart
- an advanced vendor movements table
- search, sorting, and pagination
- custom cells for badges, progress bars, and actions
- a theme-aware design system with updated dashboard styling

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Shadcn UI patterns with Radix UI primitives
- Lucide React icons
- Custom SVG chart implementation for the vendor breakdown section

## Features

- Responsive sidebar layout
- KPI summary cards
- Vendor Breakdown visualization
- Vendor Movements data table
- Search across vendors, owners, regions, status, and tags
- Column sorting
- Pagination
- Status badges
- Progress indicators
- Action buttons
- Dark mode support

## Project Structure

- `src/App.tsx` - app shell and providers
- `src/components/dashboard/DashboardPage.tsx` - dashboard layout, chart, and table
- `src/components/ui/` - reusable UI primitives
- `src/constants/index.ts` - dashboard sample data
- `src/index.css` - theme tokens and global styles

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the dev server

```bash
npm run dev
```

### 3. Build for production

```bash
npm run build
```

### 4. Run linting

```bash
npm run lint
```

## Notes

- The dashboard currently uses a custom SVG chart for the vendor breakdown area.
- The UI is structured so Recharts can be added later without changing the rest of the page layout.
- Tooltip usage is wrapped in a top-level provider to support the sidebar and other Radix-based interactions.

## Customization Ideas

- Replace the sample vendor data in `src/constants/index.ts` with API-driven data.
- Swap the custom chart for Recharts if you want a richer charting API.
- Add routing for separate pages such as Overview, Vendors, Reports, and Settings.
- Connect the action buttons to real vendor workflows.
