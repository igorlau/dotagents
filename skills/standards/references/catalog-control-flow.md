# Control flow and error standards

A topic of the [standards catalog](catalog.md). The parts of each standard and its conditions are in that file.

## Control flow

### no-else-return

- Condition: always
- Avoid: an `else` or an `else if` after a branch that returns.
- Instead: return early, and write the next case after the `if`.

Bad:

```ts
export function describeAge(age: number) {
  if (age < 18) {
    return "minor";
  } else {
    return "adult";
  }
}

export function describeScore(score: number) {
  if (score > 90) {
    return "high";
  } else if (score > 50) {
    return "medium";
  }
  return "low";
}
```

Good:

```ts
export function describeAge(age: number) {
  if (age < 18) {
    return "minor";
  }
  return "adult";
}

export function describeScore(score: number) {
  if (score > 90) {
    return "high";
  }
  if (score > 50) {
    return "medium";
  }
  return "low";
}
```

### braces-on-blocks

- Condition: always
- Avoid: an `if`, an `else`, or a loop body with no braces.
- Instead: put braces on every block, also on a block of one line.

Bad:

```ts
export function removeAll(ids: Array<string>) {
  if (ids.length === 0) return;
  for (const id of ids) remove(id);
}
```

Good:

```ts
export function removeAll(ids: Array<string>) {
  if (ids.length === 0) {
    return;
  }
  for (const id of ids) {
    remove(id);
  }
}
```

### no-nested-ternary

- Condition: always
- Avoid: a ternary inside another ternary.
- Instead: return early from a function, or name each step in a constant.

Bad:

```ts
export function describeScore(score: number) {
  return score > 90 ? "high" : score > 50 ? "medium" : "low";
}
```

Good:

```ts
export function describeScore(score: number) {
  if (score > 90) {
    return "high";
  }
  return score > 50 ? "medium" : "low";
}
```

### named-condition

- Condition: always
- Avoid: a condition that is not trivial, such as two or more joined checks, written inside the `if`.
- Instead: give the condition a boolean name before the `if`.

Bad:

```ts
export function publishPost(post: TPost, user: TUser) {
  if (post.authorId === user.id && !post.isPublished && !user.isBlocked) {
    save(post);
  }
}
```

Good:

```ts
export function publishPost(post: TPost, user: TUser) {
  const canPublish = post.authorId === user.id && !post.isPublished && !user.isBlocked;
  if (canPublish) {
    save(post);
  }
}
```

### no-inline-await

- Condition: always
- Avoid: an `await` in a condition, or in an argument of another call.
- Instead: await into a named constant first, then use the name.

Bad:

```ts
export async function inviteUser(email: string) {
  if (await isTaken(email)) {
    return;
  }
  sendInvite(await createUser(email));
  logEvent({ user: await findUser(email) });
}
```

Good:

```ts
export async function inviteUser(email: string) {
  const isEmailTaken = await isTaken(email);
  if (isEmailTaken) {
    return;
  }
  const user = await createUser(email);
  sendInvite(user);
  logEvent({ user });
}

export async function loadNames(ids: Array<string>) {
  return Promise.all(
    ids.map(async (id) => {
      const user = await findUser(id);
      return user.name;
    }),
  );
}
```

## Errors

### try-catch-for-await

- Condition: always
- Avoid: `.catch()` on a promise that the code awaits.
- Instead: put the `await` in a `try/catch`. Use `.catch()` only for a promise that the code does not await.

Bad:

```ts
export async function syncUsers() {
  await pushUsers().catch((error: unknown) => {
    throw new SyncError(error);
  });
}
```

Good:

```ts
export async function syncUsers() {
  try {
    await pushUsers();
  } catch (error) {
    throw new SyncError(error);
  }
}

export function warmCache() {
  void loadSettings().catch((error: unknown) => reportError(error));
}
```

### coded-errors

- Condition: always
- Avoid: a thrown value that is not an instance of an error class with a stable code, or an error class with no code.
- Instead: throw a class that extends `Error` and has a `code` that does not change. A caller branches on the code, not on the message.

Bad:

```ts
export class UserBlockedError extends Error {}

export function requireUser(user?: TUser) {
  if (!user) {
    throw new Error("User not found");
  }
  return user;
}

export function requireName(name?: string) {
  if (!name) {
    throw "name_missing";
  }
  return name;
}
```

Good:

```ts
export class UserNotFoundError extends Error {
  readonly code = "user_not_found";
}

export function requireUser(user?: TUser) {
  if (!user) {
    throw new UserNotFoundError();
  }
  return user;
}
```

### no-empty-success

- Condition: always
- Avoid: an error handler that returns an empty or default result, so that a failure looks like a success with no data.
- Instead: let the error reach a caller that can handle it, or return a result that states the failure.

Bad:

```ts
export async function listInvoices(userId: string) {
  try {
    return await invoices.list(userId);
  } catch {
    return [];
  }
}
```

Good:

```ts
export async function listInvoices(userId: string) {
  return invoices.list(userId);
}
```
