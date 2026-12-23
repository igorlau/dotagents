# Naming standards

A topic of the [standards catalog](catalog.md). The parts of each standard and its conditions are in that file.

## Naming

### type-prefix

- Condition: always
- Avoid: a type name with no `T` prefix.
- Instead: start each type name with `T`, such as `TUser`.

Bad:

```ts
export type User = { name: string };

export type Theme = "dark" | "light";
```

Good:

```ts
export type TUser = { name: string };

export type TTheme = "dark" | "light";
```

### constant-case

- Condition: always
- Avoid: a module constant that holds a literal, a list, or an object, with a name that is not `CONSTANT_CASE`.
- Instead: name it in `CONSTANT_CASE`. A function, an instance, and a computed value stay in `camelCase`.

Bad:

```ts
export const maxRetries = 3;

export const apiPath = "/users";

export const allowedRoles = ["admin"] as const;

export const userStatus = { Active: "active" } as const;
```

Good:

```ts
export const MAX_RETRIES = 3;

export const API_PATH = "/users";

export const ALLOWED_ROLES = ["admin"] as const;

export const USER_STATUS = { Active: "active" } as const;

export const loadUser = (id: string) => repository.find(id);

export const client = createClient();
```

### pascal-case-members

- Condition: always
- Avoid: a member name that is not `PascalCase` in a constant object, which is an object with `as const`.
- Instead: name each member in `PascalCase`. The value keeps the case that its use needs.

Bad:

```ts
export const USER_ROLE = {
  admin: "admin",
  READ_ONLY: "read_only",
} as const;
```

Good:

```ts
export const USER_ROLE = {
  Admin: "admin",
  ReadOnly: "read_only",
} as const;
```

### snake-case-values

- Condition: always
- Avoid: a stored value or a wire value that is not `snake_case`, such as a status, a role, or an event name.
- Instead: write the value in `snake_case`. Keep the format of an outside system where it sets one.

Bad:

```ts
export const PAYMENT_STATUS = {
  PartiallyPaid: "partiallyPaid",
  PastDue: "past-due",
} as const;
```

Good:

```ts
export const PAYMENT_STATUS = {
  PartiallyPaid: "partially_paid",
  PastDue: "past_due",
} as const;
```

### kebab-case-segments

- Condition: always
- Avoid: a route path, a header name, or a query-key segment that is not `kebab-case`.
- Instead: write each segment in `kebab-case`. A path parameter, such as `:userId`, keeps the case of a variable.

Bad:

```ts
export const ROUTE = { UserSettings: "/userSettings/:userId" } as const;

export const HEADER = { RequestId: "X_Request_Id" } as const;

export const QUERY_KEY = { UserInvoices: ["user_invoices"] } as const;
```

Good:

```ts
export const ROUTE = { UserSettings: "/user-settings/:userId" } as const;

export const HEADER = { RequestId: "x-request-id" } as const;

export const QUERY_KEY = { UserInvoices: ["user-invoices"] } as const;
```

### class-role-suffix

- Condition: always
- Avoid: a class name that does not end with the role of the class.
- Instead: end the name with the role, such as `Repository` or `Error`. Take the list of roles from the framework, such as `Controller`, `Guard`, and `Module` for NestJS. An entity or a value object needs no suffix.

Bad:

```ts
export class Users {
  static list() {
    return database.users.findMany();
  }
}

export class InvoiceNotFound extends Error {
  readonly code = "invoice_not_found";
}
```

Good:

```ts
export class UserRepository {
  static list() {
    return database.users.findMany();
  }
}

export class InvoiceNotFoundError extends Error {
  readonly code = "invoice_not_found";
}
```

### verb-function-names

- Condition: always
- Avoid: a function or method name that does not start with a verb.
- Instead: start the name with a verb, such as `load` or `format`. A component, and a name that a framework sets, keep their form.

Bad:

```ts
export function userById(id: string) {
  return users.find(id);
}

export const invoiceTotal = (amounts: Array<number>) => sum(amounts);

export class PostRepository {
  static latest() {
    return database.posts.findFirst();
  }
}
```

Good:

```ts
export function findUserById(id: string) {
  return users.find(id);
}

export const calculateInvoiceTotal = (amounts: Array<number>) => sum(amounts);

export class PostRepository {
  static findLatest() {
    return database.posts.findFirst();
  }
}
```

### boolean-prefix

- Condition: always
- Avoid: a boolean name that does not start with `is`, `has`, `can`, or `should`.
- Instead: start the name with one of these words, such as `canEdit`. A name that an outside contract sets keeps its form.

Bad:

```ts
export type TUser = { admin: boolean };

export function renderRow(active: boolean) {
  const visible: boolean = active;
  return visible;
}
```

Good:

```ts
export type TUser = { isAdmin: boolean };

export function renderRow(isActive: boolean) {
  const isVisible: boolean = isActive;
  return isVisible;
}
```

### no-async-suffix

- Condition: always
- Avoid: a function name that ends with `Async`.
- Instead: name the function for what it does. Its return type already states that it returns a promise.

Bad:

```ts
export async function loadUserAsync(id: string) {
  return users.find(id);
}

export const saveUserAsync = async (user: TUser) => users.save(user);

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

export const saveUser = async (user: TUser) => users.save(user);

export class UserRepository {
  async delete(id: string) {
    await users.delete(id);
  }
}
```

### kebab-case-files

- Condition: always
- Avoid: a file name that is not `kebab-case`, or that joins the role of the file with a hyphen.
- Instead: name the file in `kebab-case`, and add the role as a dot suffix. A name that a tool sets keeps its form.

Each line of these examples is a file name. To prove a lint rule, create an empty file with each name, in the folder of the proof.

Bad:

```text
UserRepository.ts
user_repository.ts
user-repository.ts
```

Good:

```text
user.repository.ts
create-invoice.use-case.ts
format-date.ts
```
