import { z } from 'zod';

export const foodLogSchema = z.object({
  date: z.string(),
  foodItem: z.string().min(1),
  preparedQuantity: z.number().positive(),
  soldQuantity: z.number().nonnegative(),
  wasteQuantity: z.number().nonnegative(),
});

export type FoodLogInput = z.infer<typeof foodLogSchema>;
