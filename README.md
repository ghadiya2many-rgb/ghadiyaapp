# Bloom Journal

A curated digital scrapbook and daily journal with a botanical aesthetic, now available as a native Android and iOS app.

## Features

### 📖 Mindful Journaling
- **Daily Thoughts:** Capture your everyday reflections and feelings.
- **Creative Ideas:** A dedicated space for your inspirations and brainwaves.
- **Rich Entries:** Each entry supports a title, content, and category.
- **Detailed View:** Read your past reflections in a beautiful, focused layout.

### 🎯 Growth Challenges
- **Flexible Timeframes:** Support for **Daily**, **Weekly**, and **Monthly** challenges.
- **Progress Tracking:** Interactive calendar and progress bars to keep you motivated.
- **Daily Notes:** Add specific notes and toggle completion for each day of your challenge.
- **Visual Feedback:** Green checkmarks and progress indicators celebrate your consistency.

### 🎨 Botanical Aesthetic
- **Scrapbook Design:** A unique "hand-crafted" look with washi tape, dashed borders, and paper textures.
- **Smooth Animations:** Powered by Framer Motion for a fluid, tactile feel.
- **Responsive Layout:** Optimized for both mobile and desktop experiences.

### 🔐 Secure & Real-time
- **Google Authentication:** Secure login to keep your personal thoughts private.
- **Cloud Sync:** Powered by Firebase Firestore for real-time updates across all your devices.

## Mobile Platform Support

This project uses **Capacitor** to bridge the web application to native mobile platforms.

### Prerequisites

- **Node.js**: Installed on your local machine.
- **Android Studio**: Required for building and running the Android app.
- **Xcode**: Required for building and running the iOS app (macOS only).

### Available Scripts

- `npm run build`: Builds the web app and syncs it with both Android and iOS projects.
- `npm run cap:sync`: Manually syncs web assets to the native projects.
- `npm run cap:open:android`: Opens the Android project in Android Studio.
- `npm run cap:build:android`: Triggers a native Android build.
- `npm run cap:open:ios`: Opens the iOS project in Xcode.
- `npm run cap:build:ios`: Triggers a native iOS build.

### How to Build and Run

#### Android
1. Download the project source as a ZIP.
2. Open the `android/` directory in Android Studio.
3. Build the APK or run it on a physical device or emulator.

#### iOS
1. Download the project source as a ZIP.
2. On a Mac, open the `ios/App/App.xcworkspace` file in Xcode.
3. Build the IPA or run it on an iPhone or simulator.

---
Documentation generated for Bloom Journal mobile support.
