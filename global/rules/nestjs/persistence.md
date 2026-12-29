---
description: NestJS persistence - TypeORM queries, transactions, SQL migrations
paths:
  - "**/*.entity.ts"
  - "**/*.repository.ts"
  - "**/*query-builder.ts"
  - "**/migrations/**/*.sql"
---

# NestJS - Persistence

Backend only.

## Queries

- Bind every value as a parameter. Never build SQL from input.
- Column names and sort directions cannot be bound. Map them through a fixed allow list.
- Load relations with a join or one `IN` query, never one query per row.
- Page any list that can grow, with a stable sort that ends in a unique column.
- A new filter often passes through several types (DTO, use case input, repository filters). Follow it the whole way, because a missed copy drops it silently.

## Writes

- Use a transaction when two writes must succeed together, and pass its manager to every query inside it.
- Do not call another service or publish a message inside an open transaction.
- Back a uniqueness rule with a database constraint. A check before the insert does not stop two requests at once.

## Migrations

- Never use `synchronize: true` outside throwaway databases. Schema changes are migrations.
- Look up the project's migrations folder and version format. They can differ by product and branch.
- Never edit a migration that has been merged. Add a new one.
- Update the entity in the same change, and check that existing rows survive it: a new `NOT NULL` column needs a default or a backfill.
- Index the columns that new filters and foreign keys use.
