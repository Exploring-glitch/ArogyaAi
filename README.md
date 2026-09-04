# 🥗 ArogyaAI

> **Next-Generation AI Food Scanner, Nutrition Analyzer & Personalized Dietary Copilot**

[![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-2.0%20Multimodal-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Repository Structure](#-repository-structure)
- [Health Scoring Engine](#-health-scoring-engine)
- [Getting Started & Local Setup](#-getting-started--local-setup)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#1-backend-setup)
  - [Frontend / Mobile Setup](#2-frontend--mobile-setup)
  - [Connecting Physical Devices](#3-connecting-physical-devices)
- [API Reference](#-api-reference)
- [Offline Resilience & Fallbacks](#-offline-resilience--fallbacks)
- [Medical & Health Disclaimer](#-medical--health-disclaimer)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**ArogyaAI** (*Arogya* = Sanskrit for *freedom from disease / holistic health*) is an intelligent, mobile-first nutrition copilot designed to demystify packaged food labels and guide users toward healthier living. 

Modern food products are laden with hidden sugars, excessive sodium, ultra-processed additives, and deceptive marketing claims. **ArogyaAI** bridges this transparency gap by enabling consumers to scan barcodes or take direct photos of nutrition labels. Using cutting-edge multimodal Large Language Models (**Google Gemini**) and scientific scoring heuristics, ArogyaAI instantly extracts nutrient facts, evaluates health grades (A through E), recommends cleaner alternatives, and designs tailored daily meal routines.

---

## 🚀 Key Features

### 📸 Multimodal Food Label & Barcode Scanner
- **Label OCR & Vision**: Snap a photo of any packaged food back-label to automatically extract energy (kcal), sugar, added sugar, saturated fats, sodium, protein, fibre, and full ingredient lists.
- **Instant Barcode Scanning**: Scan product barcodes to pull global nutritional data seamlessly via the **Open Food Facts API**.
- **Real-Time Camera Feedback**: Built with animated laser viewfinder, torch toggle, and dynamic gallery upload fallbacks.

### ⚡ Deterministic Health Scoring Engine (0–100 & Grades A–E)
- Instant health evaluation powered by transparent nutritional science.
- Penalizes excessive saturated fats, added sugars, high sodium, and energy density.
- Rewards dietary fibre, essential micronutrients, and high protein density.
- Categorizes foods into color-coded grades: **Grade A (80-100)** down to **Grade E (0-20)**.

### 🤖 Interactive AI Diet & Routine Agent
- Conversational wellness agent generating personalized, time-stamped meal routines (Breakfast, Lunch, Snacks, Dinner).
- Supports 1-click dietary tuning chips (*"Make it purely vegetarian"*, *"No gluten ingredients"*, *"Reduce carbs"*, *"High-protein snacks"*).
- Displays target calorie breakdowns, macronutrient splits, hydration targets, and wellness insights.

### ⚖️ Side-by-Side Product Comparison
- Compare two packaged foods simultaneously.
- Highlights head-to-head metrics on sugar delta, sodium levels, caloric load, and ingredient safety.
- Instantly advises which item is better suited for specific lifestyle goals (Weight Management, Diabetic-friendly, Clean Eating, High Protein).

### 🤒 Illness Diet Advisor & Clinical Dietary Guidance
- Condition-specific nutritional guidance for common ailments (fever, acid reflux, sore throat, indigestion, nausea, dehydration, cold & cough).
- Generates clear, actionable **"Safe to Eat" vs. "Unsafe to Eat"** structured tables.
- Includes mandatory medical safety alerts advising when to consult certified healthcare practitioners.

### 🔄 Smart Healthy Alternatives
- Recommends cleaner, minimally processed alternative brands and whole-food options in the same product category when an unhealthy item is scanned.

---

## 🏗 System Architecture

```
                    ┌─────────────────────────────────────────┐
                    │          ArogyaAI Mobile App            │
                    │      (React Native / Expo SDK 54)       │
                    └────────────────────┬────────────────────┘
                                         │
                         HTTP REST / Multipart Form-Data
                                         │
                                         ▼
                    ┌─────────────────────────────────────────┐
                    │          Express Backend Server         │
                    │           (Node.js / Multer)            │
                    └───────┬─────────────────────────┬───────┘
                            │                         │
             Multimodal / Vision                      │ DeepSeek / OpenRouter
             Nutritional Extraction                   │ Illness Advisor
                            │                         │
                            ▼                         ▼
                 ┌────────────────────┐    ┌─────────────────────┐
                 │ Google Gemini 2.0  │    │ DeepSeek Reasoning  │
                 │   GenAI SDK API    │    │ (Illness Guidance)  │
                 └────────────────────┘    └─────────────────────┘
                            ▲
                            │ Fallback & Barcode Data
                            ▼
                 ┌─────────────────────────────────┐
                 │      Open Food Facts API        │
                 │   + Local Resilient Fallbacks   │
                 └─────────────────────────────────┘
```

---

## 💻 Tech Stack

### Client (Mobile Application)
- **Framework**: [React Native](https://reactnative.dev/) (v0.81.5) with [Expo](https://expo.dev/) (SDK 54)
- **Navigation**: [React Navigation 7](https://reactnavigation.org/) (Native Stack + Bottom Tabs)
- **Device Hardware**: `expo-camera` (CameraView), `expo-image-picker`
- **Icons & Styling**: `@expo/vector-icons` (Ionicons), custom design system & theme tokens

### Backend (Server API)
- **Runtime**: [Node.js](https://nodejs.org/) (v18+) with [Express](https://expressjs.com/)
- **AI & LLM Services**: 
  - `@google/genai` (Google Gen AI SDK for Gemini Multimodal Vision)
  - DeepSeek via OpenRouter (Clinical Illness Advisor)
- **File Uploads**: `multer` (In-memory buffer handling for low-latency image processing)
- **Security & Config**: `cors`, `dotenv`

---

## 📂 Repository Structure

```
ArogyaAi/
├── client/                     # Mobile client application (React Native / Expo)
│   ├── assets/                 # App icons, splash screens, and static images
│   ├── components/             # Reusable UI elements (CustomButton, Cards, etc.)
│   ├── navigation/             # Stack & Bottom Tab navigators (AppNavigator.js)
│   ├── screens/                # Core Application Screens
│   │   ├── SplashScreen.js           # Animated launch screen
│   │   ├── HomeScreen.js             # Dashboard, recent scans & dietary goals
│   │   ├── ScannerScreen.js          # Live camera barcode & label scanner
│   │   ├── ProductAnalysisScreen.js  # Nutritional score & ingredient breakdown
│   │   ├── CompareScreen.js          # Side-by-side product comparison
│   │   ├── FoodRoutineAgentScreen.js # Conversational AI Diet Agent
│   │   ├── IllnessGuidanceScreen.js  # Safe/Unsafe illness food advisor
│   │   └── ProfileScreen.js          # Dietary preferences & user settings
│   ├── services/               # Client-side API wrappers & network calls
│   │   ├── openFoodFactsService.js   # Open Food Facts API integration
│   │   ├── recommendationService.js  # Alternative product recommendations
│   │   └── scannerService.js         # Backend label upload & parsing connector
│   ├── utils/                  # Theme constants, config & business logic
│   │   ├── config.js                 # Network IP & backend endpoint configuration
│   │   ├── scoringEngine.js          # Deterministic nutritional scoring algorithm
│   │   └── theme.js                  # Colors, fonts, spacing, shadows
│   ├── App.js                  # Application entry point
│   ├── app.json                # Expo application manifest
│   └── package.json            # Client dependencies and scripts
│
├── server/                     # Backend API server (Node.js / Express)
│   ├── services/
│   │   ├── geminiService.js          # Gemini Vision prompt orchestration & parsing
│   │   └── illnessService.js         # Illness diet advisor & fallback matrices
│   ├── .env.example            # Template for environment secrets
│   ├── package.json            # Server dependencies and scripts
│   └── server.js               # Express application routes and middleware
│
├── package.json                # Root workspace configuration
├── LICENSE                     # MIT License
└── README.md                   # Project documentation
```

---

## 🧪 Health Scoring Engine

ArogyaAI employs a transparent, scientifically grounded scoring formula (0–100 scale) calculated per 100g of product:

$$\text{Health Score} = 50 - \Delta_{\text{Calories}} - \Delta_{\text{Sugar}} - \Delta_{\text{Sodium}} - \Delta_{\text{SatFat}} + \Delta_{\text{Fibre}} + \Delta_{\text{Protein}}$$

### Scoring Deductions & Bonuses:
| Parameter | Benchmark (per 100g) | Deduction / Bonus | Max Impact |
|:---|:---|:---|:---|
| **Calories** | Every 80 kcal | -2 points | -10 pts |
| **Sugars** | Every 3g | -3 points | -30 pts |
| **Sodium** | Every 80mg | -3 points | -30 pts |
| **Saturated Fat** | Every 1.5g | -2.5 points | -20 pts |
| **Dietary Fibre** | Every 1.5g | +3 points | +15 pts |
| **Protein** | Every 2g | +2.5 points | +20 pts |

### Grade Mapping:
- 🟢 **Grade A (80 – 100)**: Excellent nutrient density, low processing, minimal sugar/sodium.
- 🍏 **Grade B (65 – 79)**: Good nutritional balance, safe for frequent consumption.
- 🟡 **Grade C (50 – 64)**: Moderate balance, contains moderate sugars or refined ingredients.
- 🟠 **Grade D (35 – 49)**: Poor nutritional balance; high sugar, fat, or sodium load.
- 🔴 **Grade E (0 – 34)**: Ultra-processed or heavily sweetened; consume sparingly.

---

## 🛠 Getting Started & Local Setup

### Prerequisites
- **Node.js** (v18.0.0 or higher) & **npm**
- **Expo Go App** on your iOS / Android phone (or an active Android Studio / iOS Simulator)
- **Google Gemini API Key** ([Get one from Google AI Studio](https://aistudio.google.com/))
- *(Optional)* **OpenRouter API Key** for DeepSeek illness guidance

---

### 1. Backend Setup

```bash
# Navigate to the server folder
cd server

# Install dependencies
npm install

# Create environment configuration
cp .env.example .env
```

Open `server/.env` and insert your API credentials:
```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key_here
OPENROUTER_API_KEY=your_openrouter_key_here  # Optional
```

Start the backend server:
```bash
# Development mode with hot-reload
npm run dev

# Or standard start
npm start
```
The server will run on `http://localhost:5000` (or your LAN IP).

---

### 2. Frontend / Mobile Setup

```bash
# Navigate to the client folder
cd ../client

# Install dependencies
npm install
```

Configure the backend IP in `client/utils/config.js`:
```javascript
// Replace with your local machine's LAN IP address (e.g., 192.168.1.X or 10.X.X.X)
export const BACKEND_IP = '192.168.1.100'; 
export const API_BASE_URL = `http://${BACKEND_IP}:5000/api`;
```

Start Expo:
```bash
# Start the Expo development bundler
npx expo start
```

---

### 3. Connecting Physical Devices
1. Ensure both your computer and phone are on the **same Wi-Fi network**.
2. Find your computer's local IP address (`ipconfig` on Windows or `ifconfig` on macOS/Linux).
3. Put this IP into `client/utils/config.js`.
4. Scan the QR code displayed in your terminal using the **Expo Go** app (Android) or **Camera app** (iOS).

---

## 📡 API Reference

### Health Check
```http
GET /api/health
```
- **Response**: `{"status": "ok"}`

---

### Retrieve Configured Gemini Key
```http
GET /api/gemini-key
```
- **Response**: `{"apiKey": "AIzaSy..."}`

---

### Analyze Food Label Image
```http
POST /api/analyze-food-label
Content-Type: multipart/form-data
```
- **Form Data**:
  - `image`: Binary image file (JPEG, PNG, WEBP, up to 5MB)
- **Response**:
```json
{
  "productName": "Tomato Ketchup",
  "brand": "Kissan",
  "servingSize": "1 tbsp (15g)",
  "nutritionBasis": "per100g",
  "nutrition": {
    "calories": 120,
    "protein": 1.0,
    "carbohydrates": 28.0,
    "sugar": 25.0,
    "addedSugar": 22.0,
    "fat": 0.1,
    "saturatedFat": 0,
    "transFat": 0,
    "fibre": 1.0,
    "sodium": 950
  },
  "ingredients": "Water, Tomato Paste, Sugar, Salt, Acidity Regulator (INS 260)",
  "allergens": [],
  "vegetarian": true,
  "confidence": 0.95
}
```

---

### Get Healthier Alternatives
```http
POST /api/recommendations
Content-Type: application/json
```
- **Body**:
```json
{
  "productName": "Tomato Ketchup",
  "category": "Condiments"
}
```

---

### Illness Diet Guidance
```http
POST /api/illness-guidance
Content-Type: application/json
```
- **Body**:
```json
{
  "query": "What do I eat during fever?"
}
```
- **Response**:
```json
{
  "symptoms": "Fever is characterized by elevated body temperature and fluid loss...",
  "safeUnsafeTable": "| Safe to Eat | Unsafe to Eat |\n|---|---|\n| Clear vegetable broths | Deep-fried snacks |\n| Warm rice khichdi | Spicy curries |"
}
```

---

## 🛡 Offline Resilience & Fallbacks

ArogyaAI is engineered for maximum uptime:
- **Zero Key Operation**: The backend and client include pre-configured nutritional fallback datasets (e.g., Ketchup, Almond Milk, Dark Chocolate) and illness condition tables. If an API key is absent or a network failure occurs, the app seamlessly provides realistic analysis without crashing.
- **In-Memory Image Buffering**: Uploaded food photos are processed directly in RAM via `multer.memoryStorage()` and immediately released after Gemini inference, preserving device storage and privacy.

---

## ⚠️ Medical & Health Disclaimer

> **IMPORTANT**: ArogyaAI is built for informational, educational, and awareness purposes only. It is not a certified medical device and is **not intended to diagnose, treat, cure, or prevent any illness, disease, or medical condition**. Always seek the advice of a qualified physician, registered dietitian, or certified medical professional before making major dietary adjustments or if you are experiencing severe symptoms.

---

## 🤝 Contributing

Contributions, feature requests, and bug reports are warmly welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more details.

---

<div align="center">
  <sub>Built with ❤️ for a healthier tomorrow by the <b>ArogyaAI Team</b></sub>
</div>
