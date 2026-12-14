import { z } from 'zod/mini';
import { Result } from '../result.js';

export const idSchema = <Kind extends string>() => z.string().brand<Kind>();

export type Id<Kind extends string> = z.output<
  ReturnType<typeof idSchema<Kind>>
>;

export function createId<Kind extends string>(value: string): Id<Kind> {
  return idSchema<Kind>().parse(value) as Id<Kind>;
}

export const UUIDSchema = z
  .string()
  .check(
    z.regex(/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i, {
      error: 'Invalid UUID',
    }),
  )
  .brand<'UUID'>();

export type UUID = z.infer<typeof UUIDSchema>;

export const createUUID = (value: string): Result<UUID, z.core.$ZodError> => {
  const p = UUIDSchema.safeParse(value);

  return p.success ? Result.ok(p.data) : Result.error(p.error);
};
