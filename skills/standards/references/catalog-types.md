# Type standards

A topic of the [standards catalog](catalog.md). The parts of each standard and its conditions are in that file.

## Types

### no-explicit-any

- Condition: always
- Avoid: the `any` type, as an annotation or as a type argument.
- Instead: use `unknown`, then narrow the value with a check or a parse function.

Bad:

```ts
export function readName(payload: any) {
  return payload.name;
}

export function countRows(rows: Array<any>) {
  return rows.length;
}
```

Good:

```ts
export function readName(payload: unknown) {
  return parseUser(payload).name;
}

export function countRows(rows: Array<unknown>) {
  return rows.length;
}
```

### no-type-assertion

- Condition: always
- Avoid: a type assertion, `value as Type` or `<Type>value`. `as const` is the exception.
- Instead: parse or check an unknown value. Annotate a literal with its type, or check it with `satisfies`.

Bad:

```ts
type TUser = { name: string };

export function readUser(text: string) {
  return JSON.parse(text) as TUser;
}

export function createUser() {
  return <TUser>{};
}
```

Good:

```ts
type TUser = { name: string };

export function readUser(text: string) {
  return parseUser(JSON.parse(text));
}

export function createUser() {
  return { name: "Ada" } satisfies TUser;
}

export const USER_FIELDS = ["name"] as const;
```

### no-non-null-assertion

- Condition: always
- Avoid: a non-null assertion, `value!`.
- Instead: check for the missing value, then handle it or throw.

Bad:

```ts
type TUser = { email?: string };

export function readDomain(user: TUser) {
  return user.email!.split("@")[1];
}
```

Good:

```ts
type TUser = { email?: string };

export function readDomain(user: TUser) {
  if (!user.email) {
    throw new MissingEmailError();
  }
  return user.email.split("@")[1];
}
```

### no-ts-suppression

- Condition: always
- Avoid: `@ts-ignore`, `@ts-nocheck`, or a `@ts-expect-error` with no reason.
- Instead: fix the type error at its cause. When that is not possible, use `@ts-expect-error` and state the reason.

Bad:

```ts
// @ts-nocheck

// @ts-ignore
export const total: number = "1";

// @ts-expect-error
export const count: number = "2";
```

Good:

```ts
// @ts-expect-error: the types of the library omit the `retries` option
export const client = createClient({ retries: 3 });
```

### type-over-interface

- Condition: always
- Avoid: an `interface`.
- Instead: declare a `type`, and add fields with `&`.

Bad:

```ts
export interface TUser {
  name: string;
}
```

Good:

```ts
export type TUser = {
  name: string;
};

export type TAdmin = TUser & { permissions: Array<string> };
```

### no-enum

- Condition: always
- Avoid: an `enum`.
- Instead: declare a constant object with `as const`, and derive the type from it.

Bad:

```ts
export enum Status {
  Active = "active",
  Closed = "closed",
}
```

Good:

```ts
export const STATUS = {
  Active: "active",
  Closed: "closed",
} as const;

export type TStatus = (typeof STATUS)[keyof typeof STATUS];
```

### no-derived-type

- Condition: always
- Avoid: `Omit`, `Pick`, or an indexed access that derives a type from a type of the repository.
- Instead: write the small type first, and build the larger type by adding fields. A type derived from a constant object, or from a type of a library, is an exception.

Bad:

```ts
type TUser = { id: string; name: string; password: string };

export type TPublicUser = Omit<TUser, "password">;

export type TUserName = Pick<TUser, "name">;

export type TUserId = TUser["id"];
```

Good:

```ts
type TPublicUser = { id: string; name: string };

export type TUser = TPublicUser & { password: string };

export type TRequestOptions = Omit<RequestInit, "method">;

export const ROLE = { Admin: "admin", Member: "member" } as const;

export type TRole = (typeof ROLE)[keyof typeof ROLE];
```

### exhaustive-switch

- Condition: always
- Avoid: a `switch` on a union that does not list each member as a `case`, also when it has a `default`.
- Instead: branch on a union with a `switch` that lists each member, so that a new member fails the check.

Bad:

```ts
const STATUS = { Draft: "draft", Paid: "paid", Sent: "sent" } as const;

type TStatus = (typeof STATUS)[keyof typeof STATUS];

export function describeStatus(status: TStatus) {
  switch (status) {
    case STATUS.Draft:
      return "Draft";
    default:
      return "Sent";
  }
}

export function isFinal(status: TStatus) {
  switch (status) {
    case STATUS.Paid:
      return true;
  }
  return false;
}
```

Good:

```ts
const STATUS = { Draft: "draft", Paid: "paid", Sent: "sent" } as const;

type TStatus = (typeof STATUS)[keyof typeof STATUS];

export function describeStatus(status: TStatus) {
  switch (status) {
    case STATUS.Draft:
      return "Draft";
    case STATUS.Paid:
      return "Paid";
    case STATUS.Sent:
      return "Sent";
  }
}
```

### erasable-syntax-only

- Condition: always
- Avoid: syntax that a type stripper cannot erase, such as a parameter property or a `namespace` with values.
- Instead: when the framework allows it, turn on `erasableSyntaxOnly` in `tsconfig.json`. The code that the framework generators write must also pass.

Bad:

```ts
type TUserRepository = { list: () => Array<string> };

export class UserService {
  constructor(private readonly repository: TUserRepository) {}

  listUsers() {
    return this.repository.list();
  }
}

export namespace Limits {
  export const MAX_ITEMS = 10;
}
```

Good:

```ts
type TUserRepository = { list: () => Array<string> };

export class UserService {
  private readonly repository: TUserRepository;

  constructor(repository: TUserRepository) {
    this.repository = repository;
  }

  listUsers() {
    return this.repository.list();
  }
}

export const MAX_ITEMS = 10;
```
