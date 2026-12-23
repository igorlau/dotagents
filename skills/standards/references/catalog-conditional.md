# Conditional standards

The topics of the [standards catalog](catalog.md) that apply only with React, DDD, or feature folders. The parts of each standard and its conditions are in that file.

## React

### no-effect-hook

- Condition: technology React
- Avoid: `useEffect`, `useLayoutEffect`, or `useInsertionEffect` that derives state, answers an event, or loads data.
- Instead: compute the value during render, or do the work in the event handler. Use an effect only to sync a named outside system, such as a browser API or a socket, in a hook whose name states that system.

Bad:

```tsx
import { useEffect, useState } from "react";

type TFullNameProps = { first: string; last: string };

export function FullName({ first, last }: TFullNameProps) {
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    setFullName(`${first} ${last}`);
  }, [first, last]);

  return <p>{fullName}</p>;
}
```

Good:

```tsx
type TFullNameProps = { first: string; last: string };

export function FullName({ first, last }: TFullNameProps) {
  const fullName = `${first} ${last}`;

  return <p>{fullName}</p>;
}
```

### server-data-in-query-library

- Condition: technology React
- Avoid: server data that local state, a context, or a store holds.
- Instead: read and change server data through the query library, and keep its cache as the only copy.

Bad:

```tsx
import { useState } from "react";

export function InvoiceCount() {
  const [invoices, setInvoices] = useState<TInvoice[]>([]);
  const load = async () => {
    const loaded = await fetchInvoices();
    setInvoices(loaded);
  };

  return <button onClick={load}>{invoices.length}</button>;
}
```

Good:

```tsx
import { useQuery } from "@tanstack/react-query";

export function InvoiceCount() {
  const { data } = useQuery({ queryFn: fetchInvoices, queryKey: INVOICE_QUERY_KEY.List });

  return <p>{data?.length}</p>;
}
```

### form-values-in-form-library

- Condition: technology React
- Avoid: form values that local state, a context, or a store holds.
- Instead: keep form values in the form library.

Bad:

```tsx
import { useState } from "react";

export function EmailForm() {
  const [email, setEmail] = useState("");

  return (
    <label>
      Email
      <input onChange={(event) => setEmail(event.target.value)} value={email} />
    </label>
  );
}
```

Good:

```tsx
import { useForm } from "react-hook-form";

export function EmailForm() {
  const { register } = useForm<TEmailForm>();

  return (
    <label>
      Email
      <input {...register("email")} />
    </label>
  );
}
```

### local-ui-state

- Condition: technology React
- Avoid: a global store or a context for state that is neither server data nor form values, or component state that is not UI state.
- Instead: keep that state in local state of the component, and keep there only UI state, such as open or selected.

Bad:

```tsx
import { useMenuStore } from "./menu.store";

export function Menu() {
  const { isOpen, toggle } = useMenuStore();

  return (
    <button aria-expanded={isOpen} onClick={toggle}>
      Menu
    </button>
  );
}
```

Good:

```tsx
import { useState } from "react";

export function Menu() {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen((current) => !current);

  return (
    <button aria-expanded={isOpen} onClick={toggle}>
      Menu
    </button>
  );
}
```

### no-jsx-constant

- Condition: technology React
- Avoid: JSX that a constant or a variable holds.
- Instead: write the JSX where the component returns it, or make it a component.

Bad:

```tsx
const TITLE = <h1>Invoices</h1>;

export function InvoicePage() {
  const footer = <footer>Total</footer>;

  return (
    <main>
      {TITLE}
      {footer}
    </main>
  );
}
```

Good:

```tsx
function InvoiceTitle() {
  return <h1>Invoices</h1>;
}

export function InvoicePage() {
  return (
    <main>
      <InvoiceTitle />
      <footer>Total</footer>
    </main>
  );
}
```

### grouped-early-returns

- Condition: technology React
- Avoid: an early return of a component with other statements between it and the main return.
- Instead: put the hooks and the values first, then group the early returns right before the main return.

Bad:

```tsx
export function InvoiceList({ invoices }: TInvoiceListProps) {
  if (invoices.length === 0) {
    return <p>No invoices</p>;
  }

  const sorted = invoices.toSorted(compareByDate);

  return <List items={sorted} />;
}
```

Good:

```tsx
export function InvoiceList({ invoices }: TInvoiceListProps) {
  const sorted = invoices.toSorted(compareByDate);

  if (sorted.length === 0) {
    return <p>No invoices</p>;
  }

  return <List items={sorted} />;
}
```

## API layers

### ddd-layers

- Condition: architecture DDD
- Avoid: API code outside the four layers, or a layer with another name.
- Instead: put the code of each module in `domain`, `application`, `infrastructure`, or `http`.

Bad:

```text
src/invoices/
  controllers/
  models/
  services/
```

Good:

```text
src/invoices/
  application/
  domain/
  http/
  infrastructure/
```

### framework-free-domain

- Condition: architecture DDD
- Avoid: an import of a framework in `domain`, such as a web framework or an ORM.
- Instead: keep the domain in plain TypeScript, and put the framework code in `infrastructure` or `http`.

Bad:

```ts
import { Injectable } from "@nestjs/common";

@Injectable()
export class Invoice {}
```

Good:

```ts
export class Invoice {
  readonly total = 0;
}
```

### aggregate-owns-rules

- Condition: architecture DDD
- Avoid: a rule of an aggregate that a use case or a controller checks and applies from outside.
- Instead: give the rule to a method of the aggregate, and let the use case call that method.

Bad:

```ts
export class PayInvoiceUseCase {
  static execute(invoice: Invoice) {
    if (invoice.status !== INVOICE_STATUS.Open) {
      throw new InvoiceNotOpenError();
    }

    invoice.status = INVOICE_STATUS.Paid;
  }
}
```

Good:

```ts
export class Invoice {
  private status: TInvoiceStatus = INVOICE_STATUS.Open;

  pay() {
    if (this.status !== INVOICE_STATUS.Open) {
      throw new InvoiceNotOpenError();
    }

    this.status = INVOICE_STATUS.Paid;
  }
}
```

### one-class-per-use-case

- Condition: architecture DDD
- Avoid: a class that holds more than one use case.
- Instead: write one class for each use case.

Bad:

```ts
export class InvoiceService {
  static pay(invoice: Invoice) {
    invoice.pay();
  }

  static cancel(invoice: Invoice) {
    invoice.cancel();
  }
}
```

Good:

```ts
export class PayInvoiceUseCase {
  static execute(invoice: Invoice) {
    invoice.pay();
  }
}

export class CancelInvoiceUseCase {
  static execute(invoice: Invoice) {
    invoice.cancel();
  }
}
```

### no-model-role-suffix

- Condition: architecture DDD
- Avoid: an entity or a value object whose class name ends with a role, such as `Entity` or `ValueObject`.
- Instead: name it with the domain word, such as `Invoice` or `Money`.

Bad:

```ts
export class InvoiceEntity {
  readonly total = 0;
}

export class MoneyValueObject {
  readonly cents = 0;
}
```

Good:

```ts
export class Invoice {
  readonly total = 0;
}

export class Money {
  readonly cents = 0;
}
```

## Web layers

### web-data-layers

- Condition: architecture feature folders
- Avoid: data that skips a layer on its way between the network and a component.
- Instead: pass data through a repository, a mapper, a manager, and a hook, in this order. The repository calls the network, and the mapper converts the wire shape. The manager joins the two, and the components use the hook.

Bad:

```ts
import { useQuery } from "@tanstack/react-query";

import { InvoiceRepository } from "./invoice.repository";

export function useInvoices() {
  return useQuery({ queryFn: InvoiceRepository.list, queryKey: INVOICE_QUERY_KEY.List });
}
```

Good:

```ts
import { useQuery } from "@tanstack/react-query";

import { InvoiceMapper } from "./invoice.mapper";
import { InvoiceRepository } from "./invoice.repository";

export class InvoiceManager {
  static async list() {
    const invoices = await InvoiceRepository.list();

    return invoices.map((invoice) => InvoiceMapper.mapToInvoice(invoice));
  }
}

export function useInvoices() {
  return useQuery({ queryFn: InvoiceManager.list, queryKey: INVOICE_QUERY_KEY.List });
}
```

### network-only-in-repository

- Condition: architecture feature folders
- Avoid: a network call outside a repository, such as `fetch` or an HTTP client in a component, a hook, or a manager.
- Instead: put each network call in the repository class of its feature.

Bad:

```ts
export class InvoiceManager {
  static async list() {
    const response = await fetch(API_ROUTE.Invoices);

    if (!response.ok) {
      throw new InvoiceRequestError();
    }

    return response.json();
  }
}
```

Good:

```ts
export class InvoiceManager {
  static async list() {
    const invoices = await InvoiceRepository.list();

    return invoices.map((invoice) => InvoiceMapper.mapToInvoice(invoice));
  }
}
```

### no-web-business-rules

- Condition: architecture feature folders
- Avoid: a business rule that the web application decides, such as who can do an action or how to compute a price.
- Instead: let the API decide, and show what it returns.

Bad:

```tsx
export function PayButton({ invoice }: TPayButtonProps) {
  const canPay = invoice.status === INVOICE_STATUS.Open && invoice.total > 0;

  return <button disabled={!canPay}>Pay</button>;
}
```

Good:

```tsx
export function PayButton({ invoice }: TPayButtonProps) {
  return <button disabled={!invoice.canPay}>Pay</button>;
}
```
