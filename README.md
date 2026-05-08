# Mobilewright-POC: Agentic Android 16 Automation Bridge

Welcome to **Mobilewright-POC**, a proof-of-concept testing framework engineered specifically for the AI era. This framework demonstrates high-performance, robust mobile automation on the Android platform, designed from the ground up to empower Large Language Models (LLMs) with direct, uninhibited access to the Android operating system. 

## AI-Native Infrastructure

Mobilewright-POC abandons fragile legacy automation concepts in favor of systems explicitly designed for AI agents:
- **Semantic Mapping**: Raw, complex UIAutomator XML is intercepted and aggregated in real-time. Messy attributes like `content-desc`, `resource-id`, and `text` are flattened into a clean, LLM-readable `label` namespace. This gives the AI model perfect semantic clarity without overwhelming its context window.
- **Universal Action Space**: AI models should not need to calculate pixel coordinates or screen density constraints. Mobilewright-POC utilizes strict proportional physics (e.g., 90% to 10% edge flicks) and calibrated 200ms duration timings, providing the AI with universal gesture commands that execute flawlessly regardless of the target device's hardware resolution.

## Architecture: The 'Direct-to-ADB' Bridge

Legacy automation tools like Appium suffer from the "Middleware Tax"—multiple layers of heavy REST servers and WebDriver proxies that introduce massive latency. For an autonomous AI Agent executing hundreds of exploratory loops, this latency is non-negotiable.

Mobilewright-POC employs a **'Direct-to-ADB' bridge**:
- **Zero-Latency Execution**: The framework bypasses heavy RPC abstractions and injects maneuvers directly into the local ADB binary.
- **High-Performance Lifecycles**: UI hierarchy dumps, cold-start `am start -S` app launches, and forceful teardowns execute in milliseconds, allowing the AI to iterate at machine speed.
- **Dynamic Identity Mapping**: The bridge automatically maps logical device targets (e.g., `Pixel_8_Pro`) directly to underlying physical hardware serials (e.g., `emulator-5554`), protecting the AI's execution pipeline from hardware tracking errors.

## Roadmap: MCP Integration

The ultimate goal of Mobilewright is seamless integration with the **Model Context Protocol (MCP)**.
- **Tool Provider**: Mobilewright will operate as a secure MCP Tool Provider, securely exposing device controls and UI state directly to frontier models (like Claude 3.5 Sonnet or Gemini 1.5 Pro).
- **Autonomous Exploration**: Empowered by Mobilewright's semantic clarity and zero-latency bridge, AI Agents will be able to autonomously explore APKs, navigate native trees, and dynamically self-heal broken test scripts in real-time without human intervention.

## POC Execution Flow

The current script demonstrates the core engine capabilities by automating the `ApiDemos` application:
1. **Install APK**: Seamlessly streams and installs `./ApiDemos-debug.apk` directly to the target emulator via ADB.
2. **Launch Component**: Triggers `io.appium.android.apis` via a cold-start `am start -S` command, completely resetting the app state.
3. **Native Navigation**: Walks the native tree using dynamic regex locators, executing `tap` events to navigate `App` -> `Menu`.
4. **UI Assertion**: Scans the deeply nested hierarchy and successfully asserts that the `Inflate from XML` option is fully rendered and visible.

## Usage Instructions

Before running the POC, ensure you have Node.js and ADB installed, and that an Android Emulator is running.

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Prepare APK**:
   Ensure `ApiDemos-debug.apk` is located in the root of the project directory.

3. **Start the MobileCLI Server**:
   In a separate terminal window, launch the registry server:
   ```bash
   npx mobilecli server start --listen 0.0.0.0:12000
   ```

4. **Execute**:
   Run the POC flow:
   ```bash
   npm run test:demo
   ```
