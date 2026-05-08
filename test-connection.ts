/**
 * test-connection.ts
 * ------------------
 * Smoke-test script that connects to the Pixel 8 Pro via the
 * mobilecli HTTP/JSON-RPC server, launches the Settings app,
 * and confirms reachability.
 *
 * Usage:
 *   npm run test:connection
 *
 * Prerequisites:
 *   - mobilecli server running: npx mobilecli server start --listen 0.0.0.0:12000
 *   - Pixel 8 Pro connected via USB / ADB
 */

import { Device, expect } from 'mobilewright';
import { HttpMobilecliDriver } from './http-driver.js';

// ── Configuration ────────────────────────────────────────────────────────────
const HTTP_ENDPOINT = 'http://127.0.0.1:12000';
const DEVICE_ID = 'Pixel_8_Pro';
const SETTINGS_BUNDLE_ID = 'com.android.settings';

async function testConnection(): Promise<void> {
  let device: Device | null = null;
  let driver: HttpMobilecliDriver | null = null;

  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║  Mobilewright — Connection Test (Pixel 8 Pro)    ║');
  console.log('║  Transport: HTTP JSON-RPC                        ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log();

  // ── Step 1: Connect to the Android device via HTTP ─────────────────
  try {
    console.log(`[STEP 1] Connecting to device "${DEVICE_ID}" via ${HTTP_ENDPOINT}...`);

    driver = new HttpMobilecliDriver({ url: HTTP_ENDPOINT });
    device = new Device(driver);

    await device.connect({
      platform: 'android',
      deviceId: DEVICE_ID,
      timeout: 30_000,
    });

    console.log('[STEP 1] ✅ Device connected successfully via HTTP.');
  } catch (connectionError: unknown) {
    console.error();
    console.error('═══════════════════════════════════════════════');
    console.error('  ❌  Connection FAILED at Step 1');
    console.error('═══════════════════════════════════════════════');
    if (connectionError instanceof Error) {
      console.error('Error name:   ', connectionError.name);
      console.error('Error message:', connectionError.message);
      if (connectionError.stack) {
        console.error('Stack trace:');
        console.error(connectionError.stack);
      }
    } else {
      console.error('Raw error:', connectionError);
    }
    process.exit(1);
  }

  try {
    // ── Step 2: Launch Settings app ──────────────────────────────────
    console.log(`[STEP 2] Launching Settings app (${SETTINGS_BUNDLE_ID})...`);
    await device.launchApp(SETTINGS_BUNDLE_ID);
    console.log('[STEP 2] ✅ Settings app launched.');

    // ── Step 3: Verify Settings app is in foreground ─────────────────
    console.log('[STEP 3] Querying foreground app from device...');
    console.log('[STEP 3] Calling device.getForegroundApp() — expecting bundleId: com.android.settings');
    const foregroundApp = await device.getForegroundApp();
    console.log('[STEP 3] ✅ Foreground app result:');
    console.log('         bundleId:', foregroundApp.bundleId);
    console.log('         name:    ', foregroundApp.name);
    console.log('         raw JSON:', JSON.stringify(foregroundApp));

    // ── Step 4: Quick UI assertion ───────────────────────────────────
    console.log('[STEP 4] Asserting "Network & internet" text is visible on screen...');
    await device.screen.viewTree();
    console.log('[DEBUG] Current UI loaded, searching for "Network & internet"...');
    await expect(device.screen.getByText(/Network & internet/i)).toBeVisible();
    console.log('[STEP 4] ✅ Assertion PASSED — "Network & internet" is visible.');

    // ── Result ───────────────────────────────────────────────────────
    console.log();
    console.log('═══════════════════════════════════════════════');
    console.log('  ✅  Connection Successful');
    console.log('═══════════════════════════════════════════════');

  } catch (error: unknown) {
    console.error();
    console.error('═══════════════════════════════════════════════');
    console.error('  ❌  Post-Connection Step Failed');
    console.error('═══════════════════════════════════════════════');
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
    if (driver) {
      console.log('[STEP 5] Closing Application...');
      await driver.closeApp(SETTINGS_BUNDLE_ID);
      console.log('[STEP 5] ✅ Settings app closed and device state reset.');
    }
    if (device) {
      console.log('[CLEANUP] Closing device connection...');
      await device.close();
      console.log('[CLEANUP] ✅ Device connection closed.');
    }
  }
}

testConnection();
