# AGENTS.md - Guidelines for Agentic Coding Assistants

This document provides guidelines for agents working in this Angular 17 admin-clinica codebase.

## Build, Lint, and Test Commands

### Core Commands
```bash
npm start          # Start dev server (ng serve)
npm run build      # Production build (ng build)
npm run watch      # Dev build with watch mode
npm run lint       # Run ESLint on all .ts and .html files
npm run test       # Run Karma/Jasmine tests
```

### Single Test Execution
To run a **single test file**, use:
```bash
ng test --include='**/websocket.service.spec.ts'
```

To run tests with **watch mode disabled**:
```bash
ng test --watch=false --browsers=ChromeHeadless
```

### Linting
```bash
# Lint specific files
npx eslint "src/**/*.ts" --fix
npx eslint "src/**/*.html"
```

## Code Style Guidelines

### Project Structure
- Feature modules in `src/app/[feature]/`
- Shared code in `src/app/shared/`
- Core singletons in `src/app/core/`
- Common components in `src/app/common-component/`
- Authentication in `src/app/authentication/`

### Angular Conventions
- **Component selectors**: kebab-case, prefix with `app-` (e.g., `app-login`, `app-sidebar`)
- **Directive selectors**: attribute, camelCase, prefix with `app` (e.g., `[appCustomDirective]`)
- **Component class names**: PascalCase (e.g., `LoginComponent`)
- **File naming**: kebab-case (e.g., `login.component.ts`, `login.component.html`)
- **Style files**: component-scoped `.scss` files

### TypeScript Guidelines
- **Strict mode enabled**: All TypeScript strict flags are on (`strict: true` in tsconfig.json)
- **No `any` types**: Avoid using `any`. Use proper types or `unknown` with validation
- **Interfaces over types**: Use interfaces for object shapes, types for unions/primitives
- **Return types**: Always define return types for functions
- **Parameter types**: Explicitly type function parameters

### Imports
- Angular imports first, then third-party, then app imports
- Absolute imports for app code: `src/app/shared/...`
- Relative imports only when necessary: `./`, `../`
- Group imports by type (interfaces, classes, decorators)

### Naming Conventions
- **Variables/functions**: camelCase (e.g., `userName`, `getData()`)
- **Constants**: SCREAMING_SNAKE_CASE for global constants
- **Private members**: Prefix with underscore (e.g., `_privateMethod()`)
- **Observables**: Suffix with `$` (e.g., `users$`, `data$`)
- **Booleans**: Prefix with `is`, `has`, `can` (e.g., `isValid`, `hasAccess`)

### Error Handling
- Use RxJS `catchError` operator for HTTP calls
- Always return user-friendly error messages
- Log errors appropriately (console.error for dev debugging)
- Handle null/undefined values defensively with optional chaining (`?.`)
- Use `of()` to return typed error responses from catchError

### Forms (Reactive Forms)
- Use `FormControl`, `FormGroup`, `FormBuilder`
- Validators: `Validators.required`, `Validators.email`, `Validators.pattern()`
- Use getter for form controls: `get f() { return this.form.controls; }`
- Validate form before submission: `if (this.form.invalid) return;`
- Handle nullable values with nullish coalescing: `value ?? ''`

### Services
- Use `@Injectable({ providedIn: 'root' })` for global singletons
- HTTP services return Observables with proper typing
- Use `HttpClient` for API calls
- Handle auth tokens in `AuthService`
- Follow separation of concerns: validation in dedicated services

### Templates (HTML)
- Use `*ngIf` and `*ngFor` with `else` clause for conditionals
- Use async pipe for Observables: `{{ users$ | async }}`
- Avoid complex expressions in templates; move to component methods
- Use event binding with `$event`: `(click)="onClick($event)"`

### Styling (SCSS)
- Component styles are SCSS, scoped automatically
- Use `::ng-deep` sparingly (prefer component encapsulation)
- Follow Bootstrap naming for consistency with included libraries
- Use mixins for repeated style patterns

### RxJS Patterns
- Subscribe in components only (never in services unless necessary)
- Use `pipe()` for operator chains
- Common operators: `map`, `catchError`, `tap`, `switchMap`, `take`
- Always unsubscribe or use `AsyncPipe`
- Handle loading states with boolean flags

### Testing (Jasmine/Karma)
- Place spec files alongside components/services
- Test patterns: `describe()`, `it()`, `beforeEach()`
- Mock services with jasmine.createSpyObj()
- Use `detectChanges()` after component initialization

### Best Practices
- No console.log in production code; use proper logging services
- Environment variables for API URLs (see `src/environments/`)
- Use strict templates (`strictTemplates: true` in angular.json)
- Single responsibility principle for components and services
- Keep components lean; delegate logic to services
- Use lazy loading for feature modules via routing
