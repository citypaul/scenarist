export type UserTier = "standard" | "premium";

export type User = {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly tier: UserTier;
  readonly cartTotal: number;
};

export type CreateUserInput = {
  readonly email: string;
  readonly name: string;
  readonly tier: UserTier;
  readonly cartTotal: number;
};

export type Order = {
  readonly id: string;
  readonly userId: string;
  readonly amount: number;
  readonly status: string;
  readonly stripeChargeId: string;
};

export type CreateOrderInput = {
  readonly userId: string;
  readonly amount: number;
  readonly status: string;
  readonly stripeChargeId: string;
};

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<readonly User[]>;
  create(data: CreateUserInput): Promise<User>;
}

export interface OrderRepository {
  findByUserId(userId: string): Promise<readonly Order[]>;
  create(data: CreateOrderInput): Promise<Order>;
}
