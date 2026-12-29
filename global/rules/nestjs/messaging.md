---
description: NestJS messaging - RPC between gateway and service, events, handlers
paths:
  - "**/*.handler.ts"
  - "**/*.publisher.ts"
  - "**/*messaging.client.ts"
  - "**/*.event.ts"
---

# NestJS - Messaging

Backend only.

## RPC Between Gateway and Service

- Message types live in a shared library that both apps import. Never declare the same payload twice.
- When handlers dispatch on an `action`, extend that union and its handler together.
- Keep the project's reply envelope, and turn a failed reply into the matching HTTP error in the gateway.
- Without an envelope, throw `RpcException` in a handler. Never let an `HttpException` out of one: the caller only sees "Internal server error".
- A new endpoint usually touches the shared payload, the service handler, the gateway service, and the controller with its DTO.

## Events

- Publish after the write has committed.
- Name events for what happened (`ClusterCreated`), not for what a consumer should do.
- Assume a message can arrive twice or out of order. Handlers must be safe to repeat.
- Validate a consumed payload before using it.
- Let a failed handler reach the broker's retry or dead-letter path. Do not catch and ignore.
- A change to an event is a contract change: find its consumers, audit trails included, and report them.
