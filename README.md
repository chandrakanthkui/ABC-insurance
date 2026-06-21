# ABC Insurance Claims Management System

High-performance web application for managing insurance claims, document workflows, and user authorization.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── api/                # API client and query hooks
│   ├── client.ts
│   └── queries.ts
├── features/           # Domain feature modules
│   ├── auth/
│   │   ├── authSlice.ts
│   │   ├── LoginPage.tsx
│   │   └── NotAuthorizedPage.tsx
│   ├── claims/
│   │   ├── ClaimsGridPage.tsx
│   │   └── claimsSlice.ts
│   ├── documents/
│   │   ├── documentService.ts
│   │   ├── documentSlice.ts
│   │   └── DocumentWorkspacePage.tsx
│   └── layout/
│       ├── MainLayout.tsx
│       └── Sidebar.tsx
├── hooks/              # Custom hooks and store helpers
├── mocks/              # Mock data used for local development
│   └── mockUsers.ts
├── services/           # Shared business logic utilities
│   └── cacheService.ts
├── store/              # Redux store configuration
│   └── store.ts
├── types/              # Shared TypeScript types
│   └── index.ts
├── utils/              # Helper utilities
│   ├── common.ts
│   ├── dummyPdf.ts
│   └── gridUtils.ts
├── workers/            # Web worker entry points
│   ├── pdfRenderer.ts
│   └── pdfWorker.ts
├── App.tsx
└── main.tsx
```

## Key Features

- **Claims Management**
  - Virtualized claims list using `react-window`
  - Paging, filtering, and sort controls
  - Protected routes with role-based permissions

- **Document Workspace**
  - PDF rendering offloaded to a Web Worker
  - Per-page previews and thumbnail generation
  - Document metadata and annotation support

- **Authentication & Authorization**
  - Redux-backed auth state with localStorage hydration
  - Permission checks via custom hooks
  - Unauthorized route handling

- **Modern UI Stack**
  - Material UI for layout and form controls
  - Tailwind CSS and custom theme styling
  - Responsive sidebar and dashboard layout

- **Performance & Resilience**
  - TanStack Query for data caching and fetching
  - Worker-based PDF rendering for large documents
  - Debounced search input and optimized render paths

## Tech Stack

- React 18 + TypeScript
- Redux Toolkit
- @tanstack/react-query
- React Router DOM v6
- Material-UI (MUI)
- Tailwind CSS
- Vite
- Axios
- react-window
- pdf.js via `pdfjs-dist`

## Development

### Environment Variables

Create `.env.local` with values like:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000
VITE_ENABLE_MOCK_API=true
```

### Mock API

Local development can use mock data from `src/mocks/mockUsers.ts` and the application’s built-in mock handling.

### Scripts

- `npm run dev` — start the development server
- `npm run build` — compile the app for production
- `npm run preview` — preview the production build
- `npm run lint` — lint source files
- `npm run type-check` — run TypeScript checks
- `npm run test` — run test suites
- `npm run test:ui` — open Vitest interactive UI

## Notes

- The application relies on the `src/features` structure for domain logic and routing.
- Document rendering is handled through `src/workers/pdfWorker.ts` and `src/workers/pdfRenderer.ts`.
- Authentication state is injected on app startup from `localStorage` and managed in `src/features/auth/authSlice.ts`.

## License

Proprietary - ABC Insurance
