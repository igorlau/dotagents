# Module, literal, and comment standards

A topic of the [standards catalog](catalog.md). The parts of each standard and its conditions are in that file.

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
  private readonly users: UserRepository;
  private readonly mailer: Mailer;

  constructor(users: UserRepository, mailer: Mailer) {
    this.users = users;
    this.mailer = mailer;
  }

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
  private readonly carts: CartRepository;

  constructor(carts: CartRepository) {
    this.carts = carts;
  }

  async calculateTotal(id: string) {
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
  private readonly carts: CartRepository;

  constructor(carts: CartRepository) {
    this.carts = carts;
  }

  async calculateTotal(id: string) {
    const items = await this.carts.listItems(id);
    return this.sum(items);
  }

  private sum(items: TItem[]) {
    return items.reduce((total, item) => total + item.price, 0);
  }
}

export class PriceFormatter {
  static format(cents: number) {
    return PriceFormatter.convertToUnits(cents).toFixed(2);
  }

  private static convertToUnits(cents: number) {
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
    function formatLine(row: TRow) {
      return `${row.name},${row.total}`;
    }

    const isVisible = function (row: TRow) {
      return row.total > 0;
    };

    return rows.filter((row) => isVisible(row)).map((row) => formatLine(row));
  }
}
```

Good:

```ts
export class ReportService {
  static build(rows: TRow[]) {
    const formatLine = (row: TRow) => `${row.name},${row.total}`;
    const isVisible = (row: TRow) => row.total > 0;

    return rows.filter((row) => isVisible(row)).map((row) => formatLine(row));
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
  static calculateTotal(prices: number[]) {
    return prices.reduce((sum, price) => sum + price, 0);
  }

  static formatSummary(prices: number[]) {
    return InvoiceService.formatTitle(prices);
  }
}
```

```ts invoice.service.ts
import { OrderService } from "./order.service";

export class InvoiceService {
  static formatTitle(prices: number[]) {
    return `Total: ${OrderService.calculateTotal(prices)}`;
  }
}
```

Good:

```ts price.service.ts
export class PriceService {
  static calculateTotal(prices: number[]) {
    return prices.reduce((sum, price) => sum + price, 0);
  }
}
```

```ts receipt.service.ts
import { PriceService } from "./price.service";

export class ReceiptService {
  static formatTitle(prices: number[]) {
    return `Total: ${PriceService.calculateTotal(prices)}`;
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
