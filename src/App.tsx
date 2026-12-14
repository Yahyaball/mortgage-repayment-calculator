import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import "./App.css";
import { Button } from "./components/Button";
import { formSchema, type FormInput, type FormValues } from "./lib/formSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { NumberField } from "./components/NumberField";
import { Radio } from "./components/Radio";
import Calculator from "./assets/images/icon-calculator.svg?react";
import Empty from "./assets/images/illustration-empty.svg?react";

const formatCurrency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

const App = () => {
  const [submittedData, setSubmittedData] = useState<FormValues | null>(null);

  const { control, handleSubmit, reset } = useForm<
    FormInput,
    unknown,
    FormValues
  >({
    resolver: zodResolver(formSchema),
    shouldFocusError: true,
  });

  const onSubmit: SubmitHandler<FormValues> = (data: FormValues) => {
    setSubmittedData(data);
  };

  const handleClearAll = () => {
    reset();
    setSubmittedData(null);
  };

  function calculateMortgage() {
    if (!submittedData) return;
    const p = submittedData.amount;
    const y = submittedData.term;
    const r = submittedData.interest / 100;

    if (submittedData.mortgageType === "repayment") {
      const i = r / 12;
      const n = y * 12;
      return p * ((i * (1 + i) ** n) / ((1 + i) ** n - 1));
    } else if (submittedData.mortgageType === "interest-only") {
      return p * (r / 12);
    }
  }

  function repayOverTerm() {
    if (!submittedData) return;
    const monthlyRepayment = calculateMortgage();
    if (monthlyRepayment === undefined) return;

    const repayment = monthlyRepayment * (submittedData.term * 12);
    if (submittedData.mortgageType === "repayment") {
      return repayment;
    } else if (submittedData.mortgageType === "interest-only") {
      return repayment + submittedData.amount;
    }
  }

  return (
    <div className="flex flex-col h-dvh md:w-86 md:h-auto lg:flex-row lg:w-126 lg:bg-white md:rounded-3xl shadow-[0_32px_64px_0_rgba(19,48,65,0.1)]">
      <main className="flex flex-col gap-[clamp(1.5rem,0.546rem+4.071vw,2.5rem)] px-[clamp(1.5rem,0.546rem+4.071vw,2.5rem)] py-[clamp(2rem,1.523rem+2.036vw,2.5rem)] bg-white md:rounded-t-3xl lg:flex-1/2 lg:rounded-l-3xl lg:rounded-r-none lg:p-5">
        <div className="gap-1 flex flex-col items-start md:flex-row md:items-center md:justify-between">
          <h1 className="preset-2">Mortgage Calculator</h1>
          <button
            type="button"
            onClick={handleClearAll}
            className="cursor-pointer text-slate-700 preset-4 underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-lime"
          >
            Clear All
          </button>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid grid-cols-1 gap-3 w-full md:grid-cols-2"
        >
          <Controller
            name="amount"
            control={control}
            render={({ field, fieldState }) => (
              <NumberField
                error={fieldState.error?.message}
                className="md:col-span-2"
              >
                <NumberField.Label>Mortgage Amount</NumberField.Label>
                <NumberField.Input
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  separator={true}
                >
                  £
                </NumberField.Input>
                <NumberField.Error />
              </NumberField>
            )}
          />
          <Controller
            name="term"
            control={control}
            render={({ field, fieldState }) => (
              <NumberField error={fieldState.error?.message}>
                <NumberField.Label>Mortgage Term</NumberField.Label>
                <NumberField.Input
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  position="suffix"
                  ref={field.ref}
                  separator={true}
                >
                  years
                </NumberField.Input>
                <NumberField.Error />
              </NumberField>
            )}
          />
          <Controller
            name="interest"
            control={control}
            render={({ field, fieldState }) => (
              <NumberField error={fieldState.error?.message}>
                <NumberField.Label>Interest Rate</NumberField.Label>
                <NumberField.Input
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  position="suffix"
                  ref={field.ref}
                >
                  %
                </NumberField.Input>
                <NumberField.Error />
              </NumberField>
            )}
          />
          <Controller
            name="mortgageType"
            control={control}
            render={({ field, fieldState }) => (
              <fieldset className="flex flex-col gap-1.5 md:col-span-2">
                <legend className="pb-1.5 preset-4 text-slate-700">
                  Mortgage Type
                </legend>
                <Radio
                  name={field.name}
                  value="repayment"
                  checked={field.value === "repayment"}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  describe="radio-error"
                  invalid={Boolean(fieldState.error)}
                  ref={field.ref}
                >
                  Repayment
                </Radio>
                <Radio
                  name={field.name}
                  value="interest-only"
                  checked={field.value === "interest-only"}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  describe="radio-error"
                  invalid={Boolean(fieldState.error)}
                >
                  Interest Only
                </Radio>
                <span
                  className={`preset-5 text-red ${fieldState.error ? "" : "sr-only"}`}
                  id="radio-error"
                >
                  {fieldState.error?.message}
                </span>
              </fieldset>
            )}
          />
          <Button className="flex gap-1.5 items-center justify-center mt-[clamp(0rem,-0.954rem+4.071vw,1rem)] md:min-w-39.25 lg:w-auto">
            <Calculator aria-hidden="true" /> Calculate Repayments
          </Button>
        </form>
      </main>
      <section
        aria-live="polite"
        aria-label="Results"
        className="flex-1 lg:flex-1/2"
      >
        {submittedData ? (
          <div className="px-[clamp(1.5rem,0.546rem+4.071vw,2.5rem)] py-[clamp(2rem,1.523rem+2.036vw,2.5rem)] bg-slate-900 gap-[clamp(1.5rem,0.546rem+4.071vw,2.5rem)] flex flex-col justify-center md:rounded-b-3xl lg:rounded-r-3xl lg:rounded-bl-[5rem] lg:justify-start lg:p-5 h-full">
            <div className="flex flex-col gap-2">
              <h2 className="preset-2 text-white" id="results-heading">
                Your results
              </h2>
              <p className="preset-4 text-slate-300">
                Your results are shown below based on the information you
                provided. To adjust the results, edit the form and click
                “calculate repayments” again.
              </p>
            </div>
            <div className="bg-black/25 rounded-lg flex flex-col gap-[clamp(1rem,0.046rem+4.071vw,2rem)] px-[clamp(1rem,0.046rem+4.071vw,2rem)] py-[clamp(1.5rem,1.023rem+2.036vw,2rem)] text-slate-300 preset-4 shadow-[inset_0_0.25rem_0_0_var(--color-lime)]">
              <div className="flex flex-col gap-1">
                <h3>Your monthly repayments</h3>
                <p className="preset-1 text-lime wrap-break-word">
                  {formatCurrency.format(calculateMortgage() ?? 0)}
                </p>
              </div>
              <div className="h-px w-full bg-slate-300/25"></div>
              <div className="flex flex-col gap-1">
                <h3>Total you'll repay over the term</h3>
                <p className="preset-2 text-white wrap-break-word">
                  {formatCurrency.format(repayOverTerm() ?? 0)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="px-[clamp(1.5rem,0.546rem+4.071vw,2.5rem)] py-[clamp(2rem,1.523rem+2.036vw,2.5rem)] bg-slate-900 gap-2 flex flex-col text-center items-center justify-center md:rounded-b-3xl lg:rounded-r-3xl lg:rounded-bl-[5rem] lg:p-5 h-full ">
            <Empty aria-hidden="true" />
            <h2 className="preset-2 text-white" id="heading">
              Results shown here
            </h2>
            <p className="preset-4 text-slate-300">
              Complete the form and click “calculate repayments” to see what
              your monthly repayments would be.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default App;
