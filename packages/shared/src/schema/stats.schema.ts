import z from "zod"


export const GenericStat = z.object({
  label: z.coerce.string(),
  subLabel: z.coerce.string(),
  value: z.coerce.string()
})