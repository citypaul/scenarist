import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

type CreatePrismaClientOptions = {
  readonly connectionString: string | undefined;
};

export const createPrismaClient = (
  options: CreatePrismaClientOptions,
): PrismaClient => {
  const adapter = new PrismaPg({
    connectionString: options.connectionString,
  });

  return new PrismaClient({ adapter });
};
