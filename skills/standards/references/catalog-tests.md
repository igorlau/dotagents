# Test standards

A topic of the [standards catalog](catalog.md). The parts of each standard and its conditions are in that file.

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
expect(() => UserMapper.mapToView(undefined)).toThrowErrorMatchingSnapshot();
```

Good:

```ts
expect(view).toEqual({ id: "user-1", name: "Ada Example" });
expect(() => UserMapper.mapToView(undefined)).toThrow("user is missing");
```

### no-test-cast

- Condition: always
- Avoid: a type cast in a test, except `as const`.
- Instead: build a value of the real type, with a typed factory or the shared double.

Bad:

```ts
const USER = { id: "user-1" } as TUser;
const users = {} as unknown as UserRepository;
```

Good:

```ts
const USER: TUser = { email: "ada@example.com", id: "user-1" };
const users = makeUserRepositoryStub();
const ROLES = ["admin"] as const;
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
