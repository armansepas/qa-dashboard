# Identity Management

This document describes how user identity is handled without authentication.

## Overview

Identity is purely client-side, stored as a plain string in `localStorage`. There are no user accounts or passwords.

## Implementation

- [hooks/use-identity.tsx](hooks/use-identity.tsx) - Context provider and hook for managing the `userName` state.
- [components/shared/identity-prompt.tsx](components/shared/identity-prompt.tsx) - A blocking dialog shown on first visit to capture the user's name.

## Persistence

- Key: `qa_dashboard_name` in `localStorage`.

## Related

- [/.agent/ui/layout.md](/.agent/ui/layout.md)
