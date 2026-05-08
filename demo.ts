/**
 * demo.ts
 * -------
 * Full Proof-of-Concept automation script for the Pixel 8 Pro.
 *
 * Flow:
 *   1. Connect to the Android device via HTTP JSON-RPC (http://127.0.0.1:12000)
 *   2. From the home screen, tap the "Google search" bar (verified via UI dump)
 *   3. Type "Battery" into the search field
 *   4. Assert that a "Battery" result is visible on screen
 *
 * UI Dump reference (labels from `npx mobilecli dump ui --device Pixel_8_Pro`):
 *   - "Google search"  → FrameLayout (search_container_hotseat)
 *   - "Voice search"   → ImageView  (mic_icon)
 *   - "Google Lens"    → ImageButton (lens_icon)
 *   - "Google app"     → ImageView  (g_icon)
 *
 * Usage:
 *   npm run test:demo
 *
 * Prerequisites:
 *   - mobilecli server running: npx mobilecli server start --listen 0.0.0.0:12000
 *   - Pixel 8 Pro connected via USB / ADB
 */

import { Device, expect, type Screen } from 'mobilewright';
import { HttpMobilecliDriver } from './http-driver.js';

// ── Configuration ────────────────────────────────────────────────────────────
const HTTP_ENDPOINT = 'http://127.0.0.1:12000';
const DEVICE_ID = 'Pixel_8_Pro';
const APP_PACKAGE = 'io.appium.android.apis';

// ── Helpers ──────────────────────────────────────────────────────────────────
function logStep(step: number, message: string): void {
  console.log(`[STEP ${step}] ${message}`);
}

function logSuccess(step: number, message: string): void {
  console.log(`[STEP ${step}] ✅ ${message}`);
}

function logDivider(): void {
  console.log('─'.repeat(55));
}

// ── Main Automation Flow ─────────────────────────────────────────────────────
async function runDemo(): Promise<void> {
  let device: Device | null = null;
  let driver: HttpMobilecliDriver | null = null;

  console.log();
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   Mobilewright POC Demo — API Demos                ║');
  console.log('║   Device: Pixel 8 Pro (Android)                    ║');
  console.log('║   Transport: HTTP JSON-RPC                         ║');
  console.log('║   Endpoint: http://127.0.0.1:12000                 ║');
  console.log('╚═══════════════════════════════════════════════════╝');
  console.log();

  try {
    // ── Step 1: Connect to Pixel 8 Pro via HTTP ───────────────────────
    logStep(1, `Connecting to device "${DEVICE_ID}" at ${HTTP_ENDPOINT}...`);

    driver = new HttpMobilecliDriver({ url: HTTP_ENDPOINT });
    device = new Device(driver);

    await device.connect({
      platform: 'android',
      deviceId: DEVICE_ID,
      timeout: 30_000,
    });

    logSuccess(1, 'Connected to Pixel 8 Pro via HTTP JSON-RPC.');
    logDivider();

    // ── Step 1.5: Install APK ────────────────────────────────────────────
    logStep(1, 'Installing ApiDemos APK...');
    await driver.installApp('./ApiDemos-debug.apk');
    logSuccess(1, 'ApiDemos APK installed successfully.');
    logDivider();

    const screen: Screen = device.screen;

    // ── Step 2: Ensure we are on the home screen ──────────────────────
    logStep(2, 'Pressing HOME button to ensure home screen is visible...');
    await screen.pressButton('HOME');
    logSuccess(2, 'HOME button pressed — home screen should be active.');
    logDivider();

    // ── Step 3: Open App Drawer ──────────────────────────────────────────
    logStep(3, 'Swiping up to open App Drawer...');
    await screen.swipe('up');
    logSuccess(3, 'App Drawer opened.');
    logDivider();

    // ── Step 4: Open ApiDemos ────────────────────────────────────────────
    logStep(4, `Launching ${APP_PACKAGE}...`);
    await driver.launchApp(APP_PACKAGE);
    
    logStep(4, 'Waiting 3 seconds for App to initialize...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    logDivider();

    // ── Step 5: Navigate to App Menu ─────────────────────────────────────
    logStep(5, 'Tapping "App" in the main list...');
    // @ts-ignore
    await screen.getByText(/App/i).tap();
    logSuccess(5, 'Navigated to "App" menu.');
    logDivider();
    
    // ── Step 6: Navigate to Menu Sub-list ────────────────────────────────
    logStep(6, 'Tapping "Menu" in the sub-list...');
    // @ts-ignore
    await screen.getByText(/Menu/i).tap();
    logSuccess(6, 'Navigated to "Menu" sub-list.');
    logDivider();

    // ── Step 7: Assert "Inflate from XML" is visible ─────────────────────
    logStep(7, 'Asserting that "Inflate from XML" is visible on screen...');
    await expect(screen.getByText('Inflate from XML')).toBeVisible();
    logSuccess(7, 'Assertion PASSED — "Inflate from XML" is visible on screen.');
    logDivider();

    // ── Final Result ──────────────────────────────────────────────────
    console.log();
    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║   ✅  POC Demo PASSED — All steps completed!      ║');
    console.log('╚═══════════════════════════════════════════════════╝');
    console.log();

  } catch (error: unknown) {
    console.error();
    console.error('╔═══════════════════════════════════════════════════╗');
    console.error('║   ❌  POC Demo FAILED                              ║');
    console.error('╚═══════════════════════════════════════════════════╝');

    if (error instanceof Error) {
      console.error('Error name:   ', error.name);
      console.error('Error message:', error.message);
      if (error.stack) {
        console.error('Stack trace:');
        console.error(error.stack);
      }
    } else {
      console.error('Raw error:', error);
    }

    process.exit(1);

  } finally {
    // ── Cleanup ───────────────────────────────────────────────────────
    if (driver) {
      console.log('[CLEANUP] Closing application to reset state...');
      await driver.closeApp(APP_PACKAGE);
      console.log(`[CLEANUP] ✅ ${APP_PACKAGE} closed successfully.`);
    }
    
    if (device) {
      await device.close();
      console.log('[CLEANUP] ✅ Device connection closed gracefully.');
    }
  }
}

// ── Entry Point ──────────────────────────────────────────────────────────────
runDemo();
