# Standards catalog

The catalog of [`dotagents:standards`](../SKILL.md), by topic. Each standard has its stable name as a heading, and these parts: a condition, what to avoid, what to do instead, one bad example, and one good example. The statement of a standard is its `Avoid` and `Instead` text.

A condition is one of these:

- `always`
- `technology NAME`: only with that technology, such as `technology React`.
- `architecture NAME`: only with that architecture, such as `architecture DDD`.
- `optional`

An example of more than one file has one code block for each file, and each block states its file name after the language.

## Repository

### issue-branch

- Condition: optional
- Avoid: work with no issue, or a branch name that does not name its issue.
- Instead: start each change from an issue, on a branch named `<type>/<issue>-<description>`.

Bad:

```sh
git switch -c new-export
```

Good:

```sh
git switch -c feat/12-export-invoices
```

### draft-pull-request

- Condition: optional
- Avoid: a pull request that opens as ready for review.
- Instead: open each pull request as a draft, and mark it ready when the work is done.

Bad:

```sh
gh pr create --fill
```

Good:

```sh
gh pr create --fill --draft
```

### squash-merge

- Condition: optional
- Avoid: a merge of work that puts each of its commits on `main`.
- Instead: merge each pull request into `main` with a squash. With `staging-branch`, squash into `staging`.

Bad:

```sh
gh pr merge 12 --merge
```

Good:

```sh
gh pr merge 12 --squash
```

### staging-branch

- Condition: optional
- Avoid: a pull request of work that merges straight into `main`.
- Instead: merge each pull request of work into a `staging` branch, and release with a merge commit from `staging` into `main`.

Bad:

```sh
gh pr create --draft --base main
```

Good:

```sh
gh pr create --draft --base staging
```

### final-check

- Condition: optional
- Avoid: a task that counts as done after only some of the checks.
- Instead: give the repository one command that runs each check, and run it before a task is done.

Bad:

```json
{
  "scripts": {
    "lint": "eslint .",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  }
}
```

Good:

```json
{
  "scripts": {
    "check": "npm run typecheck && npm run lint && npm run test",
    "lint": "eslint .",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  }
}
```

### english-code

- Condition: optional
- Avoid: an identifier, a file name, or a code comment in a language other than English.
- Instead: write the code in English. Text that the users of the application read keeps the language of the product.

Bad:

```ts
export const MAXIMO_DE_ITENS = 10;
```

Good:

```ts
export const MAXIMUM_ITEMS = 10;
```

### documentation-language

- Condition: optional
- Avoid: documents in a language that the user did not choose, or a document that mixes languages.
- Instead: write the documents, such as the README and the decision records, in the one language that the user chooses.

Bad:

```md
# Invoices

Execute `npm start` para iniciar o servidor.
```

Good:

```md
# Invoices

Run `npm start` to start the server.
```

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

Each line of these examples is a file name. To prove a lint rule, create an empty file with each name.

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

## Modules and classes

### logic-in-classes

- Condition: always
- Avoid: logic in a module-level function, and a class that creates or imports its own dependencies.
- Instead: put logic in a class that receives its dependencies through the constructor. Give a class with no state only static methods. Components, hooks, tests, and tool configuration are exempt.

Bad:

```ts
import { userRepository } from "./user.repository";

export function formatName(user: TUser) {
  return `${user.firstName} ${user.lastName}`;
}

export class UserService {
  private readonly mailer = new Mailer();

  async welcome(id: string) {
    const user = await userRepository.find(id);
    await this.mailer.send(user.email, formatName(user));
  }
}
```

Good:

```ts
export class UserFormatter {
  static formatName(user: TUser) {
    return `${user.firstName} ${user.lastName}`;
  }
}

export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly mailer: Mailer,
  ) {}

  async welcome(id: string) {
    const user = await this.users.find(id);
    const name = UserFormatter.formatName(user);
    await this.mailer.send(user.email, name);
  }
}
```

### no-stateful-private-static

- Condition: always
- Avoid: a private static method in a class with state.
- Instead: make it a private instance method. A class with no state can keep private static methods.

Bad:

```ts
export class CartService {
  constructor(private readonly carts: CartRepository) {}

  async total(id: string) {
    const items = await this.carts.listItems(id);
    return CartService.sum(items);
  }

  private static sum(items: TItem[]) {
    return items.reduce((total, item) => total + item.price, 0);
  }
}

export class CartCounter {
  private count = 0;

  add() {
    this.count = CartCounter.next(this.count);
  }

  private static next(count: number) {
    return count + 1;
  }
}
```

Good:

```ts
export class CartService {
  constructor(private readonly carts: CartRepository) {}

  async total(id: string) {
    const items = await this.carts.listItems(id);
    return this.sum(items);
  }

  private sum(items: TItem[]) {
    return items.reduce((total, item) => total + item.price, 0);
  }
}

export class PriceFormatter {
  static format(cents: number) {
    return PriceFormatter.toUnits(cents).toFixed(2);
  }

  private static toUnits(cents: number) {
    return cents / 100;
  }
}
```

### class-owned-constant

- Condition: always
- Avoid: a module-level constant that only one class reads.
- Instead: make the constant a static member of that class.

Bad:

```ts
const MAX_ATTEMPTS = 3;

export class LoginPolicy {
  static canRetry(attempts: number) {
    return attempts < MAX_ATTEMPTS;
  }
}
```

Good:

```ts
export class LoginPolicy {
  private static readonly MAX_ATTEMPTS = 3;

  static canRetry(attempts: number) {
    return attempts < LoginPolicy.MAX_ATTEMPTS;
  }
}
```

### nested-arrow-function

- Condition: always
- Avoid: a function declaration or a function expression inside another function.
- Instead: write a nested function as a `const` arrow function, and a callback as an arrow function.

Bad:

```ts
export class ReportService {
  static build(rows: TRow[]) {
    function toLine(row: TRow) {
      return `${row.name},${row.total}`;
    }

    const isVisible = function (row: TRow) {
      return row.total > 0;
    };

    return rows.filter((row) => isVisible(row)).map((row) => toLine(row));
  }
}
```

Good:

```ts
export class ReportService {
  static build(rows: TRow[]) {
    const toLine = (row: TRow) => `${row.name},${row.total}`;
    const isVisible = (row: TRow) => row.total > 0;

    return rows.filter((row) => isVisible(row)).map((row) => toLine(row));
  }
}
```

### named-exports

- Condition: always
- Avoid: a default export that no tool needs.
- Instead: use a named export. Keep a default export only where a tool needs it, such as a framework page or a configuration file.

Bad:

```ts
export default class UserService {
  static normalize(email: string) {
    return email.toLowerCase();
  }
}
```

Good:

```ts
export class UserService {
  static normalize(email: string) {
    return email.toLowerCase();
  }
}
```

### import-blocks

- Condition: always
- Avoid: imports of packages, aliases, and relative paths that share one block or are in another order.
- Instead: sort the imports in three blocks, with a blank line between the blocks: packages, then aliases, then relative paths.

Bad:

```ts
import { formatDate } from "./format-date";
import { logger } from "@/logger";
import * as Sentry from "@sentry/node";
import { z } from "zod";
```

Good:

```ts
import * as Sentry from "@sentry/node";
import { z } from "zod";

import { logger } from "@/logger";

import { formatDate } from "./format-date";
```

### public-entry-import

- Condition: always
- Avoid: an import of an internal file of another module.
- Instead: import another module only through its public entry, such as its index file.

Bad:

```ts
import { UserMapper } from "../users/user.mapper";
import { UserRepository } from "@/users/user.repository";
```

Good:

```ts
import { setTimeout } from "node:timers/promises";

import { UserMapper, UserRepository } from "@/users";

import { OrderMapper } from "./order.mapper";
```

### no-import-cycle

- Condition: always
- Avoid: modules that import each other, directly or through other modules.
- Instead: move the shared part to a module that each side imports.

Bad:

```ts order.service.ts
import { InvoiceService } from "./invoice.service";

export class OrderService {
  static total(prices: number[]) {
    return prices.reduce((sum, price) => sum + price, 0);
  }

  static summary(prices: number[]) {
    return InvoiceService.title(prices);
  }
}
```

```ts invoice.service.ts
import { OrderService } from "./order.service";

export class InvoiceService {
  static title(prices: number[]) {
    return `Total: ${OrderService.total(prices)}`;
  }
}
```

Good:

```ts price.service.ts
export class PriceService {
  static total(prices: number[]) {
    return prices.reduce((sum, price) => sum + price, 0);
  }
}
```

```ts receipt.service.ts
import { PriceService } from "./price.service";

export class ReceiptService {
  static title(prices: number[]) {
    return `Total: ${PriceService.total(prices)}`;
  }
}
```

### no-dead-code

- Condition: always
- Avoid: code that nothing runs or imports, such as an unused import, variable, export, or file.
- Instead: delete it. Git keeps the history.

Bad:

```ts
import { PriceService } from "./price.service";

export class CartService {
  static count(items: TItem[]) {
    const limit = 10;
    return items.length;
  }
}
```

Good:

```ts
export class CartService {
  static count(items: TItem[]) {
    return items.length;
  }
}
```

## Literals

### literal-once

- Condition: always
- Avoid: a status, a role, a route, or a query key that is a literal in more than one place.
- Instead: write each status, role, route, and query key once, in a constant or a contract, and refer to it.

Bad:

```ts
export class OrderPolicy {
  static canRefund(order: TOrder) {
    return order.status === "paid";
  }

  static canShip(order: TOrder) {
    return order.status === "paid";
  }
}
```

Good:

```ts
export const ORDER_STATUS = { Paid: "paid", Pending: "pending" } as const;

export class OrderPolicy {
  static canRefund(order: TOrder) {
    return order.status === ORDER_STATUS.Paid;
  }

  static canShip(order: TOrder) {
    return order.status === ORDER_STATUS.Paid;
  }
}
```

## Comments

### allowed-comments

- Condition: always
- Avoid: a comment in application code that explains or disables code, or that is not of an allowed kind.
- Instead: in application code, keep only a license header, a tool directive, and a lint suppression with a reason. Keep also a `TODO` with an issue number, and a link for an outside constraint. When code needs an explanation, rename or extract it.

Bad:

```ts
/** Sends the payments of the application. */
export class PaymentService {
  private static readonly MAX_REQUESTS = 100;

  static canRequest(count: number) {
    // Compare the count with the limit of the provider.
    // TODO: read the limit from the configuration.
    // return true;
    // eslint-disable-next-line no-console
    console.log(count);
    return count < PaymentService.MAX_REQUESTS;
  }
}
```

Good:

```ts
// SPDX-License-Identifier: MIT

export class PaymentService {
  // https://docs.stripe.com/rate-limits
  private static readonly MAX_REQUESTS = 100;

  // prettier-ignore
  private static readonly MATRIX = [1, 0, 0, 1];

  static canRequest(count: number) {
    // TODO #42: read the limit from the configuration.
    // eslint-disable-next-line no-console -- the operator reads the count in the terminal
    console.log(count);
    return count < PaymentService.MAX_REQUESTS;
  }
}
```

## Tests

### make-sut-factory

- Condition: always
- Avoid: a suite that builds its subject and its doubles in more than one place.
- Instead: write one `makeSut` factory for each suite whose subject needs setup.

Bad:

```ts
describe("UserService", () => {
  describe("find", () => {
    it("returns the user", async () => {
      const sut = new UserService(makeUserRepositoryStub());

      const user = await sut.find(USER.id);

      expect(user).toEqual(USER);
    });

    it("reads the repository", async () => {
      const users = makeUserRepositoryStub();
      const sut = new UserService(users);
      const find = vi.spyOn(users, "find");

      await sut.find(USER.id);

      expect(find).toHaveBeenCalledWith(USER.id);
    });
  });
});
```

Good:

```ts
const makeSut = () => {
  const users = makeUserRepositoryStub();
  return { sut: new UserService(users), users };
};

describe("UserService", () => {
  let suite: ReturnType<typeof makeSut>;

  beforeAll(() => {
    suite = makeSut();
  });

  describe("find", () => {
    it("returns the user", async () => {
      const { sut } = suite;

      const user = await sut.find(USER.id);

      expect(user).toEqual(USER);
    });
  });
});
```

### test-in-describe

- Condition: always
- Avoid: a test outside a `describe`.
- Instead: put each test in a `describe`.

Bad:

```ts
it("formats the price", () => {
  expect(PriceFormatter.format(150)).toBe("1.50");
});

test("formats zero", () => {
  expect(PriceFormatter.format(0)).toBe("0.00");
});
```

Good:

```ts
describe("PriceFormatter", () => {
  describe("format", () => {
    it("formats the price", () => {
      expect(PriceFormatter.format(150)).toBe("1.50");
    });

    test("formats zero", () => {
      expect(PriceFormatter.format(0)).toBe("0.00");
    });
  });
});
```

### describe-by-method

- Condition: always
- Avoid: a suite of a class that mixes the tests of several methods in one `describe`.
- Instead: group the tests of a class by method, with one nested `describe` for each method.

Bad:

```ts
describe("PriceFormatter", () => {
  it("formats the price", () => {
    expect(PriceFormatter.format(150)).toBe("1.50");
  });

  it("parses the price", () => {
    expect(PriceFormatter.parse("1.50")).toBe(150);
  });
});
```

Good:

```ts
describe("PriceFormatter", () => {
  describe("format", () => {
    it("formats the price", () => {
      expect(PriceFormatter.format(150)).toBe("1.50");
    });
  });

  describe("parse", () => {
    it("parses the price", () => {
      expect(PriceFormatter.parse("1.50")).toBe(150);
    });
  });
});
```

### shared-test-double

- Condition: always
- Avoid: a double of one class that more than one test file declares.
- Instead: write one shared double for each class, and import it in each suite that needs it.

Bad:

```ts
const users: UserRepository = {
  async find(id) {
    return { email: "ada@example.com", id };
  },
};
```

Good:

```ts
import { makeUserRepositoryStub } from "./testing/user-repository.stub";

const users = makeUserRepositoryStub();
```

### no-snapshot

- Condition: always
- Avoid: a snapshot assertion.
- Instead: assert the values that the test is about.

Bad:

```ts
expect(view).toMatchSnapshot();
expect(view).toMatchInlineSnapshot();
expect(() => UserMapper.toView(undefined)).toThrowErrorMatchingSnapshot();
```

Good:

```ts
expect(view).toEqual({ id: "user-1", name: "Ada Example" });
expect(() => UserMapper.toView(undefined)).toThrow("user is missing");
```

### no-test-cast

- Condition: always
- Avoid: a type cast in a test, except `as const`.
- Instead: build a value of the real type, with a typed factory or the shared double.

Bad:

```ts
const user = { id: "user-1" } as TUser;
const users = {} as unknown as UserRepository;
```

Good:

```ts
const user: TUser = { email: "ada@example.com", id: "user-1" };
const users = makeUserRepositoryStub();
const roles = ["admin"] as const;
```

### no-raw-sql-in-test

- Condition: always
- Avoid: raw SQL in a test.
- Instead: set up and read data through the code of the application, such as a repository or a query builder.

Bad:

```ts
await database.query("INSERT INTO users (id) VALUES ('user-1')");
const rows = await database.query(`SELECT * FROM users WHERE id = '${USER.id}'`);
```

Good:

```ts
await users.save(USER);
const saved = await users.find(USER.id);
```

### silent-passing-test

- Condition: always
- Avoid: a passing test that prints output, also output from the logger of the subject.
- Instead: give the subject a silent logger double, and assert on the double when the message matters.

Bad:

```ts
const makeSut = () => {
  return { sut: new UserService(console) };
};
```

Good:

```ts
const makeSut = () => {
  const logger = makeLoggerStub();
  return { logger, sut: new UserService(logger) };
};
```

### fictional-test-data

- Condition: always
- Avoid: data of a real person or company in a test, and a real key or password.
- Instead: write fictional data, such as an address at `example.com`.

Bad:

```ts
const CUSTOMER = { company: "Microsoft", email: "billing@microsoft.com" };
```

Good:

```ts
const CUSTOMER = { company: "Example Company", email: "billing@example.com" };
```
