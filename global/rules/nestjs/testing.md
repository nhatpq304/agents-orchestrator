---
description: NestJS unit tests - what to test per layer, test modules, mocks
paths:
  - "**/*.controller.spec.ts"
  - "**/*.use-case.spec.ts"
  - "**/*.behavior.spec.ts"
  - "**/*.handler.spec.ts"
  - "**/*.repository.spec.ts"
  - "**/*.helper.spec.ts"
  - "**/backend/**/*.service.spec.ts"
  - "**/backend-services/**/*.service.spec.ts"
  - "**/data-api/**/*.service.spec.ts"
  - "**/gateway/**/*.service.spec.ts"
  - "**/service/src/**/*.service.spec.ts"
  - "**/engine/src/**/*.service.spec.ts"
  - "**/*-engine/src/**/*.service.spec.ts"
  - "**/*-service/src/**/*.service.spec.ts"
  - "**/*-backend/src/**/*.service.spec.ts"
  - "**/*backend-common/src/**/*.service.spec.ts"
---

# NestJS - Testing

Backend only. Structure, assertions and fakes are in the global `typescript/testing.md`.

- Check the runner (Jest or Vitest) and its version before using a flag or mock API.
- **Business layer:** test the rules and each error with the repository faked. Use `new` directly when the class has few dependencies; use `Test.createTestingModule` when it needs Nest.
- **Controller:** test validation, guards and error mapping. Do not repeat the business tests.
- **Repository:** a mocked query builder proves little. Test against a real database if the project has that setup, otherwise say the query was not run.
- **Helper:** plain input and output tests, no Nest module.
- Reuse the project's existing mocks and fixtures.
- Skip `should be defined` tests, even where older specs have them.
