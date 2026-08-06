# White Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the service navigator as a clean white workbench without changing its Firebase-backed behavior.

**Architecture:** Keep the existing Vue data flow in `App.vue`. Update its presentation hierarchy and move service-card visual behavior into the existing isolated `SiteCard.vue` component. Establish shared bright-theme tokens and responsive layout rules in `src/styles.css`.

**Tech Stack:** Vue 3, Vite, Element Plus, CSS.

---

### Task 1: Establish the white workbench page shell

**Files:**
- Modify: `src/App.vue`
- Modify: `src/styles.css`

- [ ] **Step 1: Define the expected visual contract**

The rendered app must use a white background, contain a light header, a two-column introduction section, and avoid CSS gradients. On a narrow screen, the introduction must use one column.

- [ ] **Step 2: Implement the shell**

Replace the hero template in `src/App.vue` with a `workspace-hero` containing `hero-copy` and `hero-overview`; add a service section heading before the existing grid. Replace dark Element Plus tokens and global black backgrounds in `src/styles.css` with white, gray and blue tokens. Add a `@media (max-width: 720px)` rule that makes `.workspace-hero` one column.

- [ ] **Step 3: Verify the production build**

Run: `npm run build`

Expected: Vite completes successfully and writes the production bundle to `dist`.

### Task 2: Redesign service cards

**Files:**
- Modify: `src/components/SiteCard.vue`

- [ ] **Step 1: Define the expected card contract**

Each service card must expose its name, port, URL, visual initials icon and a labelled open action, while preserving click and keyboard activation.

- [ ] **Step 2: Implement the card markup and styles**

Add an initials element derived from `item.name`, an address label and an arrow-like open affordance to `SiteCard.vue`. Use a white card, light border, blue hover border, subtle shadow and transform-only hover motion; do not add gradient declarations.

- [ ] **Step 3: Verify the production build**

Run: `npm run build`

Expected: Vite completes successfully without a Vue template or CSS compilation error.

### Task 3: Unify states and management chrome

**Files:**
- Modify: `src/App.vue`
- Modify: `src/styles.css`

- [ ] **Step 1: Define the expected state contract**

Loading, error, unconfigured and empty views must remain actionable and readable on the white surface. Dialogs, buttons, tables and form elements must match the bright visual language.

- [ ] **Step 2: Implement state and dialog styling**

Wrap content states in the existing content container, replace mojibake user-facing Chinese strings with UTF-8 Chinese, and add bright dialog, table, form, button and empty-state rules in `src/styles.css`.

- [ ] **Step 3: Perform static verification**

Run: `rg "linear-gradient|radial-gradient" src`

Expected: no matches.

- [ ] **Step 4: Verify the production build**

Run: `npm run build`

Expected: Vite completes successfully and emits no build errors.
