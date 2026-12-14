import z from "zod";

const OPTIONS = ["repayment", "interest-only"] as const;

export const formSchema = z.object({
  amount: z
    .number({ error: "This field is required" })
    .positive("Must be greater than zero"),
  term: z
    .number({ error: "This field is required" })
    .positive("Must be greater than zero"),
  interest: z
    .number({ error: "This field is required" })
    .positive("Must be greater than zero"),
  mortgageType: z.enum(OPTIONS, { error: "This field is required" }),
});

export type FormValues = z.infer<typeof formSchema>;

export type FormInput = z.input<typeof formSchema>;
