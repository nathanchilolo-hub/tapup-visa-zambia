# TapUp Visa Zambia

TapUp is an AI-assisted, founder-led software project exploring how people in Zambia could use local mobile-money services as a convenient way to access online payments through virtual cards.

The project is being developed with a React web application and a Supabase backend. Its intended audience is people in Zambia who use MTN Mobile Money, Airtel Money, or Zamtel Kwacha and want a simpler route to online payments.

> **Project status: Experimental prototype / work in progress.** This repository is not a live banking or card-issuing service. Do not use it for real payments, real identity documents, or sensitive personal information.

## Project goals

The project's current direction is to explore a user journey that would allow someone to:

1. Create an account and sign in.
2. Submit identity information for a verification workflow.
3. Select a supported mobile-money provider (MTN, Airtel, or Zamtel).
4. Initiate and verify a payment through backend functions.
5. View a virtual-card-style dashboard and related account information.

These are project goals and prototype workflows, not a claim that real Visa cards are currently issued or that mobile-money payments are live.

## Current implementation

The repository currently includes:

- A React and TypeScript single-page application built with Vite.
- A responsive landing page, authentication screens, card-creation flow, and dashboard.
- Supabase client integration for authentication, database access, storage, and Edge Function calls.
- Supabase Edge Function folders for payment initiation and verification, card creation, card funding, card transactions, and card-status updates.
- Capacitor Camera support for capturing an identity-document image on supported devices.
- UI components for mobile-money provider selection and virtual-card presentation.

**Important implementation limitations:** The current card-creation page generates card-like number, CVV, and expiry values in application code and stores them in the database. These values are not evidence of a genuine Visa card or a connection to a licensed card issuer. Payment and card-provider integrations must be configured, reviewed, and tested independently before any real-money use. Some dashboard actions may be incomplete or demonstrative.

## Technology stack

- [React](https://react.dev/) 18
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) and Radix UI
- [Supabase](https://supabase.com/) (authentication, database, storage, and Edge Functions)
- [Capacitor](https://capacitorjs.com/) (native device capabilities)

## Getting started

### Prerequisites

- Node.js and npm, or Bun.
- A Supabase project for features that require backend services.

### Install dependencies

```bash
git clone https://github.com/nathanchilolo-hub/tapup-visa-zambia.git
cd tapup-visa-zambia
npm install
```

### Configure environment variables

Create a local `.env` file using the variable names expected by the Supabase client configuration. Do not commit real credentials or secrets. Keep privileged Supabase service-role keys and payment-provider secrets on the server only; never expose them in browser-side variables.

### Run locally

```bash
npm run dev
```

Vite will print the local development URL in your terminal.

### Build and lint

```bash
npm run build
npm run lint
```

## Security and privacy

This project handles workflows that could involve identity documents, account details, and payments. It is not ready for production use.

Before any real-user testing or deployment:

- Remove any committed environment files and rotate any credentials that may have been exposed.
- Ensure identity documents are stored privately and can only be accessed through properly authenticated, authorized access.
- Review Supabase Row Level Security policies and database permissions.
- Never generate or store payment-card credentials yourself as a substitute for a licensed issuer.
- Integrate only with appropriately authorized payment and card-issuing providers.
- Obtain appropriate legal, regulatory, security, and privacy reviews for the markets in which the service would operate.

Do not upload real identity documents, payment details, or other sensitive personal information to this prototype.

## Project leadership and contributions

TapUp Visa Zambia is an independent project created and directed by **nathanchilolo-hub**. Development is AI-assisted, with the project direction, feature decisions, and repository ownership maintained by the project creator.

Contributions, suggestions, and technical feedback are welcome. Please open an issue to discuss a substantial change before submitting a pull request.

## Disclaimer

TapUp Visa Zambia is an independent experimental software project. It is not a bank, financial institution, mobile-money operator, Visa representative, or licensed card issuer. References to MTN, Airtel, Zamtel, and Visa describe intended compatibility or the project's concept; they do not imply endorsement, partnership, or an active integration.

---

**Repository:** https://github.com/nathanchilolo-hub/tapup-visa-zambia
