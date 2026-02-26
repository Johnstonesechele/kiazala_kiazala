# Kiazala Community Marketplace MVP

A frontend prototype covering your requested community marketplace interaction procedures plus Gemini SDK role integration points.

## What is implemented

- Role selection: Buyer/Consumer, Seller/Producer, Admin
- Account creation:
  - Buyer: name, email, password
  - Seller: includes business name, location, short bio, verification document URL
  - Seller approval queue for admin
- Producer actions:
  - Product listing form with category, quantity unit, price, and image URL
  - Product list management view (basic)
- Buyer actions:
  - Browse products
  - Natural-language-like keyword search
  - Category + max-price filtering
  - Cart and checkout simulation
- Admin panel:
  - Approve/decline-style seller approvals (approve implemented)
  - Activity monitoring feed
- Feedback loop:
  - Seller reviews
  - Platform feedback form

## Gemini SDK roles represented

- NLP for user queries: `geminiService.ask(question)`
- Chatbot support: AI Assistant panel in UI
- Personalized recommendations/search ranking: `geminiService.rankProducts(query, products)`
- Analytics hooks: activity logging (`logActivity`)
- Multilingual support: English + Swahili response handling in chatbot stub

## Next integration step (real Gemini)

Replace the `geminiService` stub in `app.js` with official Gemini SDK calls and move keys/server logic to a backend API route.

## Run

Open `index.html` in a browser.
