import z from "zod";

const OPTIONS = ["repayment", "interest-only"] as const;

export const formSchema = z.object({
  amount: z
    .number({ error: "This field is required" })
    .min(0, "Cannot be less than 0"),
  term: z
    .number({ error: "This field is required" })
    .min(0, "Cannot be less than 0"),
  interest: z
    .number({ error: "This field is required" })
    .min(0, "Cannot be less than 0"),
  type: z.enum(OPTIONS, { error: "This field is required" }),
});

export type FormValues = z.infer<typeof formSchema>;

export type FormInput = z.input<typeof formSchema>;
