# Security Specification & Payload-First TDD

## 1. Data Invariants
- `users/{userId}`: Only the authenticated user with `request.auth.uid == userId` can read, create, or update their profile; `uid` and `createdAt` are immutable.
- `transactions/{transactionId}`: Only authenticated users with `incoming().userId == request.auth.uid` can create transactions, and only the owning user (`resource.data.userId == request.auth.uid`) can get, list, or update allowed fields.
- `users/{userId}/tasks/{taskId}`: Strictly owned by `request.auth.uid == userId` with validated fields and immutable `id`, `userId`, and `createdAt`.
- `users/{userId}/playgroundLogs/{logId}`: Strictly owned by `request.auth.uid == userId` with strict length boundaries and immutable `id`, `userId`, and `createdAt`.
- `users/{userId}/memory/{memoryId}`: Strictly owned by `request.auth.uid == userId` with strict schema keys and field size validation.

## 2. The Dirty Dozen Payloads
1. Unauthenticated read or write attempt on `/users/user_123` (previously bypassed via non-auth `userId` check).
2. Spoofed `uid` write on `/users/victim_uid` by `attacker_uid`.
3. Unauthenticated `get`, `create`, or `update` attempt on `/transactions/tx_123`.
4. Overly large string injection in `Task.title` (>256 chars) or `PlaygroundLog.prompt` (>4000 chars).
5. Invalid priority string in `Task.priority` (e.g. `"Critical"` instead of `"Low"|"Medium"|"High"`).
6. Identity spoofing on `Transaction.userId` (`incoming().userId != request.auth.uid`).
7. Modifying immutable field `createdAt` or `userId` on task, log, or transaction update.
8. Shadow field injection (`isAdmin: true`, `role: "admin"`) on user profile, memory, or transaction.
9. Cross-user subcollection read attempt on `/users/victim_uid/tasks/task_1` or `/users/victim_uid/memory/profile`.
10. Malformed ID poisoning attempt (path ID containing invalid characters like `$#@!` or >128 chars).
11. Attempting to update immutable `amount` or `paymentMethod` on `/transactions/{transactionId}`.
12. Attempting to delete another user's transaction or user profile.

## 3. Verification
- Validated via `@firebase/eslint-plugin-security-rules` and Eight Pillars audit prior to deployment via `DeployRules`.
