import type { PrismaClient } from "../generated/prisma/client.js";
import type {
  CreateOrderInput,
  CreateUserInput,
  Order,
  OrderRepository,
  User,
  UserRepository,
  UserTier,
} from "./types.js";

type PrismaRepositoryOptions = {
  readonly prisma: PrismaClient;
};

const toUserTier = (tier: string): UserTier =>
  tier === "premium" ? "premium" : "standard";

const toUser = (record: {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly tier: string;
  readonly cartTotal: number;
}): User => ({
  id: record.id,
  email: record.email,
  name: record.name,
  tier: toUserTier(record.tier),
  cartTotal: record.cartTotal,
});

const toOrder = (record: {
  readonly id: string;
  readonly userId: string;
  readonly amount: number;
  readonly status: string;
  readonly stripeChargeId: string;
}): Order => ({
  id: record.id,
  userId: record.userId,
  amount: record.amount,
  status: record.status,
  stripeChargeId: record.stripeChargeId,
});

export class PrismaUserRepository implements UserRepository {
  private readonly prisma: PrismaClient;

  constructor(options: PrismaRepositoryOptions) {
    this.prisma = options.prisma;
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user ? toUser(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    return user ? toUser(user) : null;
  }

  async findAll(): Promise<readonly User[]> {
    const users = await this.prisma.user.findMany({ orderBy: { id: "asc" } });
    return users.map(toUser);
  }

  async create(data: CreateUserInput): Promise<User> {
    const user = await this.prisma.user.create({ data });
    return toUser(user);
  }
}

export class PrismaOrderRepository implements OrderRepository {
  private readonly prisma: PrismaClient;

  constructor(options: PrismaRepositoryOptions) {
    this.prisma = options.prisma;
  }

  async findByUserId(userId: string): Promise<readonly Order[]> {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
    });
    return orders.map(toOrder);
  }

  async create(data: CreateOrderInput): Promise<Order> {
    const order = await this.prisma.order.create({ data });
    return toOrder(order);
  }
}
