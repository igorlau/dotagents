# Standards catalog

The catalog of [`dotagents:standards`](../SKILL.md), by topic. Each standard has its stable name as a heading, and these parts: a condition, what to avoid, what to do instead, one bad example, and one good example. The statement of a standard is its `Avoid` and `Instead` text.

A condition is one of these:

- `always`
- `technology NAME`: only with that technology, such as `technology React`.
- `architecture NAME`: only with that architecture, such as `architecture DDD`.
- `optional`

An example of more than one file has one code block for each file, and each block states its file name after the language.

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
