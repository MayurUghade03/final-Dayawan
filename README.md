# Dayawan Village Connect

Dayawan Village Connect is a web portal that helps villagers find village services, submit applications, upload documents, track applications, and let administrators manage users and status updates.

## Technology stack

| Area | Technology |
|---|---|
| User interface | React 18 |
| Frontend language | JavaScript (JSX) |
| Styling | Bootstrap 5 |
| Icons | Bootstrap Icons |
| Routing | React Router |
| Build tool | Vite |
| Backend and database | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| File storage | Supabase Storage |
| Forms and validation | React Hook Form and Zod |
| Testing | Vitest |
| Package manager | npm |
| Hosting | Netlify |

## How the project works

```text
Browser
  -> React pages and components
  -> Context providers (authentication, services, applications, theme)
  -> Supabase client
  -> Supabase Auth / PostgreSQL / Storage
```

The frontend never needs a separate Node.js backend server. React calls Supabase directly. Supabase handles login, data storage, file storage, and access rules.

## Main application flow

1. A visitor opens the home page.
2. The visitor registers or logs in.
3. Supabase authenticates the user and creates or loads a user profile.
4. The user opens the services page and chooses a service.
5. The application form is generated from the service's database form schema.
6. The user submits details, required documents, and payment information.
7. Supabase creates an application and generates a tracking code such as `DYW-1201`.
8. The user checks progress on the tracking or dashboard page.
9. An administrator reviews applications, documents, users, and payments.
10. The administrator updates the application status.
11. The citizen can see the updated status.

## Important folders

| Path | Purpose |
|---|---|
| `src/main.jsx` | Starts React and loads Bootstrap, Bootstrap Icons, and global styles |
| `src/App.jsx` | Defines providers and application routes |
| `src/pages/` | Full pages shown for each route |
| `src/components/` | Shared Header, Footer, logo, status, and UI components |
| `src/components/sections/` | Home-page sections such as Hero, Services, and Contact |
| `src/contexts/` | Shared state for auth, applications, services, language, and themes |
| `src/i18n/` | English, Marathi, and Hindi translations |
| `src/lib/` | Supabase client and common utility functions |
| `src/theme/` | Theme tokens and theme definitions |
| `src/test/` | Automated test setup and tests |
| `supabase/schema.sql` | Database tables, permissions, storage rules, and initial data |
| `public/` | Images and static public files |
| `README.md` | Project setup and architecture documentation |

## Main files and responsibilities

### Application setup

- `src/main.jsx` mounts the React application in the HTML root.
- `src/App.jsx` connects providers and defines routes.
- `vite.config.js` configures Vite and the `@` import alias.
- `netlify.toml` configures production build and React route redirects.

### Pages

- `src/pages/Index.jsx` — home page.
- `src/pages/ServicesPage.jsx` — lists all available services.
- `src/pages/ServiceDetailPage.jsx` — shows one service and its application form.
- `src/pages/TrackPage.jsx` — finds an application using a tracking code.
- `src/pages/DashboardPage.jsx` — citizen applications and status.
- `src/pages/AdminPage.jsx` — service, application, payment, and user management.
- `src/pages/LoginPage.jsx` — citizen login.
- `src/pages/RegisterPage.jsx` — citizen registration.
- `src/pages/VerifyEmailPage.jsx` — email verification instructions.
- `src/pages/ContactPage.jsx` / `FAQPage.jsx` / `AboutPage.jsx` — information pages.
- `src/pages/NotFound.jsx` — fallback for unknown routes.

### Shared components

- `src/components/Header.jsx` — Bootstrap navigation and login controls.
- `src/components/Footer.jsx` — site footer and contact details.
- `src/components/BrandLogo.jsx` — logo display with fallback.
- `src/components/ProtectedRoute.jsx` — prevents unauthorized route access.
- `src/components/StatusBadge.jsx` — visual application status.
- `src/components/LanguageSwitcher.jsx` — changes Marathi, Hindi, or English.
- `src/components/ThemeSwitcher.jsx` — changes the app appearance.

### Context providers

- `src/contexts/AuthContext.jsx` — login, logout, registration, current user, role, suspension, and profile.
- `src/contexts/ServiceCatalogContext.jsx` — loads and manages services.
- `src/contexts/ApplicationContext.jsx` — creates and reads applications.
- `src/contexts/ThemeContext.jsx` — light/dark/system theme state.
- `src/i18n/LanguageContext.jsx` — current language and translated text.

## Database structure

The main database objects are:

- `services` — service title, description, documents, fee, payment setup, and dynamic form fields.
- `service_applications` — citizen information, tracking code, status, documents, and payment details.
- `user_profiles` — profile information, role, and active/suspended status.
- `application-documents` — Supabase Storage bucket for uploaded documents and proofs.

Application statuses are:

```text
submitted -> received -> processing -> ready -> completed
```

## Setup instructions

### Requirements

- Node.js 20 or later
- npm
- A Supabase account
- A Netlify account for deployment

### Install dependencies

```bash
npm install
```

### Configure Supabase

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Copy everything from `supabase/schema.sql`.
4. Run it in the SQL Editor.
5. Copy the project URL and anonymous/public key.
6. Create `.env` from `.env.example`.

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_ADMIN_EMAILS=admin@example.com
VITE_FORMSPREE_ENDPOINT=https://formspree.io/f/YOUR_FORM_ID
```

Comma-separated emails can be used for multiple administrators:

```env
VITE_ADMIN_EMAILS=admin1@dayawan.in,admin2@dayawan.in
```

### Start the project

```bash
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:8080`.

### Test and build

```bash
npm test
npm run build
npm run preview
```

## Interview explanation

Use this short explanation:

> “This is a full-stack React village service portal. The frontend is built in JavaScript using React, Bootstrap, and Bootstrap Icons. React Router handles navigation, while React Context shares authentication and application state. Supabase provides authentication, PostgreSQL database storage, file storage, and role-based security. Citizens can register, apply for services, upload documents, make payment records, and track applications. Administrators can manage services, applications, users, and statuses. The project is deployed as a Netlify single-page application.”

## Feature checklist

- Multi-language interface
- Responsive Bootstrap layout
- Login and registration
- Role-based citizen/admin access
- Dynamic service application forms
- Document uploads
- Payment information
- Public tracking code
- Citizen dashboard
- Admin service management
- Admin application and user management
- Demo mode when Supabase is not configured

## Security notes

- Never expose the Supabase service-role key in the frontend.
- The frontend uses only the Supabase anonymous/public key.
- Supabase Row Level Security should protect citizen and administrator data.
- Create administrator accounts through Supabase Authentication and use unique production passwords.
- Verify environment variables before deployment.
