# Mobilewright POC — Project Rules & Context

## Overview
This project is a **Proof of Concept** for mobile device automation using the **mobilewright** library.  
Target device: **Pixel 8 Pro** (Android).

---

## Technology Stack
- **Runtime:** Node.js (v18+)
- **Language:** TypeScript (strict mode, ESM)
- **Automation Library:** `mobilewright` (v0.0.32+)
- **Test Runner (optional):** `@mobilewright/test` (Playwright-style test fixtures)
- **Script Executor:** `ts-node` with ESM loader

---

## Coding Standards

### 1. Locator Strategy — Accessibility-First
Always prefer semantic, accessibility-based locators over fragile XPaths or resource IDs.

**Priority order:**
1. `screen.getByRole('button', { name: /Submit/i })` — **preferred**
2. `screen.getByLabel('Username')` — **preferred**
3. `screen.getByText('Sign In')` — acceptable
4. `screen.getByPlaceholder('Search...')` — acceptable
5. `screen.getByTestId('submit-btn')` — last resort (test IDs)
6. **XPaths / resource-name IDs** — ❌ **NEVER use** unless absolutely unavoidable

### 2. Async/Await — Mandatory
All device interactions are asynchronous. **Always** use `await` for:
- Launching / connecting to a device
- Tapping, filling, swiping
- Assertions (`expect(...).toBeVisible()`)
- Device lifecycle (`device.close()`)

```typescript
// ✅ Correct
await screen.getByRole('button', { name: 'Search' }).tap();

// ❌ Wrong — will silently skip the action
screen.getByRole('button', { name: 'Search' }).tap();
```

### 3. Error Handling
Wrap automation flows in `try / catch / finally`. Always call `device.close()` in `finally`.

### 4. Logging
Use `console.log` with clear step markers (e.g., `[STEP 1]`, `[STEP 2]`) for traceability.

---

## Server Configuration
| Parameter       | Value                      |
|-----------------|----------------------------|
| Protocol        | WebSocket                  |
| Server URL      | `ws://localhost:12000`     |
| Server Command  | `npx mobilecli server start --listen localhost:12000` |

The mobilecli server must be running **before** executing any automation scripts.

---

## Key API Surface (mobilewright)

### Standalone Script Imports
```typescript
import { android, expect, Device, Screen, Locator, connectDevice } from 'mobilewright';
```

### Launching a Device
```typescript
const device = await android.launch({
  bundleId: 'com.android.settings',
  url: 'ws://localhost:12000',
});
const { screen } = device;
```

### Core Locator Methods
| Method                  | Description                          |
|-------------------------|--------------------------------------|
| `screen.getByRole()`    | Find by semantic role (button, etc.) |
| `screen.getByLabel()`   | Find by accessibility label          |
| `screen.getByText()`    | Find by visible text content         |
| `screen.getByTestId()`  | Find by test ID / resource ID        |
| `screen.getByType()`    | Find by native element type          |

### Core Actions
| Action                  | Description                          |
|-------------------------|--------------------------------------|
| `.tap()`                | Single tap                           |
| `.doubleTap()`          | Double tap                           |
| `.longPress()`          | Long press                           |
| `.fill('text')`         | Type text into a field               |

### Assertions
```typescript
await expect(screen.getByText('Battery')).toBeVisible();
await expect(screen.getByRole('button')).toBeEnabled();
await expect(screen.getByTestId('greeting')).toHaveText('Hello');
```

---

## File Structure
```
Mobilewright-POC/
├── .antigravity/
│   └── context.md          ← This file (project rules)
├── test-connection.ts      ← Connection smoke test
├── demo.ts                 ← Full POC automation script
├── package.json
├── tsconfig.json
└── node_modules/
```
