![AI Chatbot banner](docs/assets/banner.svg)

![AI Chatbot screenshot](docs/assets/screenshot.png)

# AI Chatbot

A conversational AI web application built with React, Vite and Tailwind CSS, with a polished ChatGPT/Claude-style layout, Markdown answers, saved conversations, dark mode and browser-local persistence.

## Features

- Ask questions and receive AI-generated answers with typing indicator
- Markdown rendering, including code blocks with language labels, line numbers and copy buttons
- Saved question and conversation history with active highlighting
- Reopen previous chats from the sidebar; delete individual items or clear all history
- Suggestion cards on the empty state that fill the composer
- Floating auto-growing composer (Enter to send, Shift+Enter for a new line)
- Warm-paper light theme and deep-ink dark mode with saved preference
- Mobile drawer layout and auto-scrolling chat view
- Clear in-chat setup error when no API key is configured

## Tech stack

- React
- Vite
- Tailwind CSS
- React Markdown
- OpenRouter API
- Browser local storage

## Getting started

```bash
git clone https://github.com/Vexora-Tech/AI-Chatbot.git
cd AI-Chatbot
npm install
cp .env.example .env   # then add your own OpenRouter API key
npm run dev
```

## API key setup

The app uses OpenRouter for model responses via `VITE_OPENROUTER_API_KEY` in a local `.env` file (see `.env.example`). `.env` is git-ignored — never commit a real key.

> Security note: a key used from browser code is exposed to site visitors. That is fine for local/personal use, but for a public deployment route requests through a backend proxy that keeps the key server-side.

## Available scripts

```bash
npm run dev      # Start the development server
npm run build    # Build for production
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

## Future improvements

- Secure backend proxy for API requests
- Streaming responses
- Conversation titles and search
- Export chats
- Voice input
- Tests and a live demo

## Author

Built by [Vansh Kumar](https://github.com/Vexora-Tech).
