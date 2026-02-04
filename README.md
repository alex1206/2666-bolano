# 2666 - Roberto Bolaño Literary Experience

## Project Overview
This project is an immersive web experience based on Roberto Bolaño's magnum opus, *2666*. It translates the novel's five-part structure into a digital format, using distinct visual languages and interactive elements to represent the themes of each section.

## Structure
The project has been refactored into a modular structure to support future AI integration and better maintainability.

```
2666-bolano/
├── index.html          # Main entry point (SPA architecture)
├── api/
│   └── chat.js         # Vercel Serverless Function (Placeholder for AI features)
├── assets/
│   ├── css/
│   │   └── style.css   # Extracted design system & component styles
│   └── js/
│       ├── main.js     # Core interaction logic & navigation controller
│       └── crimes-data.js # 1000 generated data entries (JSON/Module)
└── README.md           # Project documentation
```

## Features
- **SPA Navigation**: Seamless transitions between the 5 distinct atmospheres.
- **Interactive Physics**: "The Part About Amalfitano" features a clothesline simulation with wind physics.
- **Data Visualization**: "The Part About the Crimes" implements a high-performance virtual scroll for 1000+ generated victim records, creating a sense of overwhelming scale.
- **Responsive Design**: Optimized for both desktop and mobile exploration.

## Development
- **Tech Stack**: Vanilla HTML/JS, Tailwind CSS (via CDN), GSAP (Animation).
- **Setup**:
  1. Clone the repository.
  2. Use a local server (e.g., Live Server) to run `index.html` (required for ES Modules).
  3. Navigate through the sections using the sidebar or arrow keys.

## Roadshow / Concept Note

> "An oasis of horror in a desert of boredom."

We are building not just a website, but a digital mirror to Bolaño's Santa Teresa. 

By exposing the **API and System Prompt** in the future, we aim to bridge the gap between the structured narrative of the novel and the generative chaos of AI. 

- **The Archive**: The `crimes-data.js` is not just data; it is a testament to the forgotten.
- **The AI**: The upcoming `api/chat.js` will serve as the "Oracle" or the "Unknown Author," allowing users to query the void.

This refactoring paves the way for a secure, scalable integration where the frontend remains the canvas, and the backend holds the mystery.
