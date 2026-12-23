# Standards catalog

The catalog of [`dotagents:standards`](../SKILL.md), by topic. Each standard has its stable name as a heading, and these parts: a condition, what to avoid, what to do instead, one bad example, and one good example. The statement of a standard is its `Avoid` and `Instead` text.

A condition is one of these:

- `always`
- `technology NAME`: only with that technology, such as `technology React`.
- `architecture NAME`: only with that architecture, such as `architecture DDD`.
- `optional`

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
