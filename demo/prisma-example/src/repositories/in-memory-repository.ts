import type {
  CreateOrderInput,
  CreateUserInput,
  Order,
  OrderRepository,
  User,
  UserRepository,
} from "./types.js";

type InMemoryRepositoryOptions = {
  readonly getTestId: () => string;
};

export class InMemoryUserRepository implements UserRepository {
  private readonly store = new Map<string, Map<string, User>>();
  private readonly counters = new Map<string, number>();
  private readonly getTestId: () => string;

  constructor(options: InMemoryRepositoryOptions) {
    this.getTestId = options.getTestId;
  }

  private getPartition(): Map<string, User> {
    const testId = this.getTestId();
    const existing = this.store.get(testId);
    if (existing) {
      return existing;
    }
    const created = new Map<string, User>();
    this.store.set(testId, created);
    return created;
  }

  private nextId(): string {
    const testId = this.getTestId();
    const next = (this.counters.get(testId) ?? 0) + 1;
    this.counters.set(testId, next);
    return `user-${next}`;
  }

  async findById(id: string): Promise<User | null> {
    return this.getPartition().get(id) ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const users = Array.from(this.getPartition().values());
    return users.find((user) => user.email === email) ?? null;
  }

  async findAll(): Promise<readonly User[]> {
    return Array.from(this.getPartition().values());
  }

  async create(data: CreateUserInput): Promise<User> {
    const user: User = {
      id: this.nextId(),
      email: data.email,
      name: data.name,
      tier: data.tier,
      cartTotal: data.cartTotal,
    };
    this.getPartition().set(user.id, user);
    return user;
  }
}

export class InMemoryOrderRepository implements OrderRepository {
  private readonly store = new Map<string, readonly Order[]>();
  private readonly counters = new Map<string, number>();
  private readonly getTestId: () => string;

  constructor(options: InMemoryRepositoryOptions) {
    this.getTestId = options.getTestId;
  }

  private nextId(): string {
    const testId = this.getTestId();
    const next = (this.counters.get(testId) ?? 0) + 1;
    this.counters.set(testId, next);
    return `order-${next}`;
  }

  async findByUserId(userId: string): Promise<readonly Order[]> {
    const orders = this.store.get(this.getTestId()) ?? [];
    return orders.filter((order) => order.userId === userId);
  }

  async create(data: CreateOrderInput): Promise<Order> {
    const testId = this.getTestId();
    const existing = this.store.get(testId) ?? [];
    const order: Order = {
      id: this.nextId(),
      userId: data.userId,
      amount: data.amount,
      status: data.status,
      stripeChargeId: data.stripeChargeId,
    };
    this.store.set(testId, [...existing, order]);
    return order;
  }
}
