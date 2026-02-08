# Application Layout & Shell

This document describes the main UI structure and layout components.

## Overview

The application uses a desktop-first sidebar-based layout using shadcn/ui.

## Components

- [app/layout.tsx](app/layout.tsx) - Root layout with providers and main shell structure.
- [components/shared/app-sidebar.tsx](components/shared/app-sidebar.tsx) - Navigation sidebar.
- [components/shared/page-header.tsx](components/shared/page-header.tsx) - Standard page header with title and description.
- [components/shared/content-container.tsx](components/shared/content-container.tsx) - Global max-width container for content.
- [components/shared/breadcrumb.tsx](components/shared/breadcrumb.tsx) - Reusable breadcrumb wrapper.

## Related

- [/.agent/core/identity.md](/.agent/core/identity.md)
- [app/globals.css](app/globals.css)
