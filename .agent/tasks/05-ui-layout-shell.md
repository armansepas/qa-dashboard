# Task 05: UI Layout & Shell

## Status: ✅ COMPLETED

## Requirements

- Create root layout with global styles (white bg, black text per constitution)
- Set up font (system or Inter/Geist)
- Configure shadcn/ui theme to match color conventions:
  - Green for success/resolved
  - Red for errors/rejected/danger
  - Yellow/amber for warnings/urgent/high priority
  - Blue for info/in-progress/medium
- Create main app shell / navigation layout:
  - Sidebar or top nav with links: Dashboard, Topics
  - App title/logo area
- Create identity setup:
  - On first visit, prompt for name (stored in localStorage)
  - Show current user name in header/nav
  - Allow changing name
- Create reusable layout components:
  - Page header component
  - Content container component
  - Breadcrumb component

## Completed

- ✅ Configured Tailwind 4 theme in `app/globals.css` with custom colors for success, warning, and info matching constitution requirements.
- ✅ Implemented `IdentityContext` and `IdentityProvider` in `hooks/use-identity.tsx` to handle localStorage-based username.
- ✅ Installed and configured shadcn/ui components: `button`, `input`, `dialog`, `card`, `sidebar`, `breadcrumb`, `separator`, `sheet`, `tooltip`, `skeleton`.
- ✅ Created `IdentityPrompt` component to capture username on first visit.
- ✅ Developed reusable layout components: `PageHeader`, `ContentContainer`, and `SharedBreadcrumb`.
- ✅ Built full application shell using `AppSidebar` and `SidebarInset` in `app/layout.tsx`.
- ✅ Updated `app/page.tsx` with a basic dashboard layout using the new shell and components.

## Files Created

### Code

- `hooks/use-identity.tsx` — Context and hook for user identity
- `components/shared/identity-prompt.tsx` — Onboarding name prompt
- `components/shared/app-sidebar.tsx` — Main navigation sidebar
- `components/shared/page-header.tsx` — Reusable page header
- `components/shared/content-container.tsx` — Standard content wrapper
- `components/shared/breadcrumb.tsx` — Simplified breadcrumb wrapper
- `components/ui/*` — Various shadcn/ui components

## Next Steps

1. Proceed to Task 06 — Markdown Editor Component
