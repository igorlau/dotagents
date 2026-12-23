# Standards catalog

The catalog of [`dotagents:standards`](../SKILL.md), by topic. Each standard has its stable name as a heading, and these parts: a condition, what to avoid, what to do instead, one bad example, and one good example. The statement of a standard is its `Avoid` and `Instead` text.

A condition is one of these:

- `always`
- `technology NAME`: only with that technology, such as `technology React`.
- `architecture NAME`: only with that architecture, such as `architecture DDD`.
- `optional`

## Naming

### no-async-suffix

- Condition: always
- Avoid: a function name that ends with `Async`.
- Instead: name the function for what it does. Its return type already states that it returns a promise.

Bad:

```ts
export async function loadUserAsync(id: string) {
  return users.find(id);
}

export const saveUserAsync = async (user: User) => users.save(user);

export class UserRepository {
  async deleteAsync(id: string) {
    await users.delete(id);
  }
}
```

Good:

```ts
export async function loadUser(id: string) {
  return users.find(id);
}

export const saveUser = async (user: User) => users.save(user);

export class UserRepository {
  async delete(id: string) {
    await users.delete(id);
  }
}
```

## Errors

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
