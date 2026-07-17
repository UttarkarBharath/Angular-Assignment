# ETRMP

Enterprise Task and Resource Management Portal is a modern Angular 18 standalone application for managing users, projects, tasks, resources, and reports in a role-based enterprise environment.

## 1. Project Overview

ETRMP provides a production-style internal portal experience with:

- Authentication and role-based access control
- Dashboard and analytics-oriented workspace views
- User, project, task, resource, and report management
- Drag-and-drop Kanban task workflow
- Theme switching between light and dark mode
- Centralized notifications, loading, and error handling
- BehaviorSubject-based state services for core domain flows

### Key Features

- Mock authentication with local/session persistence
- Role-based route guards and navigation rules
- Material-based UI with responsive layout
- Mock domain services for users, projects, tasks, and resources
- Global error handling and loading interceptors
- Test coverage with Jasmine/Karma and Cypress scaffolding

## 2. Architecture Diagram

```text
User Browser
  │
  ▼
Angular Standalone App
  ├── App Shell (Main Layout)
  │     ├── Auth Routes
  │     ├── Dashboard
  │     ├── Users
  │     ├── Projects
  │     ├── Tasks
  │     ├── Resources
  │     └── Reports
  │
  ├── Core Services
  │     ├── Auth Service
  │     ├── Theme Service
  │     ├── Notifications
  │     ├── HTTP Base Layer
  │     └── Error Handling
  │
  └── State Stores
        ├── Users Service
        ├── Projects Service
        ├── Tasks Service
        └── Shared UI State
```

## 3. Folder Structure

```text
src/
  app/
    app.component.ts
    app.routes.ts
    core/
      auth/
      http/
      notifications/
      performance/
      theme/
    features/
      auth/
      dashboard/
      projects/
      reports/
      resources/
      tasks/
      unauthorized/
      users/
    layouts/
      main-layout/
    shared/
  environments/
    environment.ts
cypress/
  e2e/
  support/
```

## 4. Component Hierarchy

```text
AppComponent
  └── MainLayoutComponent
        ├── ThemeToggleComponent
        ├── DashboardFeature
        ├── UsersFeature
        ├── ProjectsFeature
        ├── TasksFeature
        ├── ResourcesFeature
        └── ReportsFeature
```

## 5. Routing Structure

The application uses a standalone route-based structure with lazy-loaded feature modules.

### Top-Level Routes

- `/` → protected dashboard shell
- `/auth/login` → login page
- `/auth/forgot-password` → password recovery view
- `/unauthorized` → access denied page

### Protected Module Routes

- `/users` → admin-only user management
- `/projects` → admin and project-manager access
- `/tasks` → admin, project manager, and team member access
- `/resources` → admin-only resource allocation
- `/reports` → admin and project-manager access

## 6. State Management Design

The application uses a lightweight store-style pattern based on RxJS BehaviorSubject.

### Patterns Used

- `AuthService` manages authentication state and sessions
- `UsersService`, `ProjectsService`, and `TasksService` expose observable state streams
- Components subscribe to state streams and react to changes
- Local UI state is maintained with reactive forms and service-driven data updates

### Benefits

- Predictable state transitions
- Centralized domain logic
- Simple data flow across components
- Easy extension to a real backend later

## 7. API Design

The application uses a thin API abstraction layer built around Angular HttpClient.

### Current Design

- `BaseService` centralizes GET, POST, PUT, and DELETE requests
- Requests are wrapped with retry logic and centralized error handling
- The default environment points to a mockable API endpoint via `environment.ts`

### Example Request Layer

```ts
protected get<T>(path: string, params?: HttpParams)
protected post<T>(path: string, body: unknown)
protected put<T>(path: string, body: unknown)
protected delete<T>(path: string)
```

## 8. Security Design

Security is implemented using a mock but structured enterprise-style approach.

### Security Controls

- Authentication guard for protected routes
- Role guard for feature-level access restriction
- Session persistence through browser storage
- Centralized error handling to avoid leaking sensitive details
- Route protections based on the user role supplied by the auth service

### Notes

This project currently uses mock credentials and mock data for demo and development purposes. A real backend integration should replace the mock auth and persistence layer before production deployment.

## 9. Testing Strategy

The project includes both unit and end-to-end testing support.

### Unit Testing

- Jasmine + Karma for component and service validation
- Example coverage includes auth, routing, and theme behavior

### End-to-End Testing

- Cypress project structure is scaffolded in the repository
- Test scenarios include login, user/project/task workflows, and logout

### Recommended Test Commands

```bash
npm run test
npm run cypress:run
```

## 10. Deployment Steps

### Prerequisites

- Node.js 18+ recommended
- npm
- Angular CLI

### Install Dependencies

```bash
npm install
```

### Run Locally

```bash
npm start
```

Then open:

```text
http://localhost:4200
```

### Build for Production

```bash
npm run build
```

### Deploy

1. Build the application
2. Publish the generated files from the `dist/etrmp` folder
3. Serve the built app from any static hosting provider or Node-based server

## Development Notes

- The project is built as a standalone Angular application
- Angular Material is used for UI components and theming
- Theme preference is persisted in local storage
- The app uses a lightweight state-store pattern instead of a full-state library

## License

This project is intended for educational and portfolio demonstration purposes.
