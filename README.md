# Frontend Mentor - Mortgage repayment calculator solution

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React%20Hook%20Form-%23EC5990.svg?style=for-the-badge&logo=reacthookform&logoColor=white)
![Zod](https://img.shields.io/badge/zod-%233068b7.svg?style=for-the-badge&logo=zod&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-%234B3263.svg?style=for-the-badge&logo=eslint&logoColor=white)
![Frontend Mentor](https://img.shields.io/badge/Frontend_Mentor-%233F54A3.svg?style=for-the-badge&logo=frontendmentor&logoColor=white)

This is a solution to the [Mortgage repayment calculator challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/mortgage-repayment-calculator-Galx1LXK73). Frontend Mentor challenges help you improve your coding skills by building realistic projects. 

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshots](#screenshots)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- Input mortgage information and see monthly repayment and total repayment amounts after submitting the form
- See form validation messages if any field is incomplete
- Complete the form only using their keyboard
- View the optimal layout for the interface depending on their device's screen size
- See hover and focus states for all interactive elements on the page

### Screenshots

| Device  | Viewport | Screenshot                                       |
| ------- | -------- | ------------------------------------------------ |
| Mobile  | 375px    | ![Mobile screenshot](./screenshots/mobile.png)   |
| Tablet  | 768px    | ![Tablet screenshot](./screenshots/tablet.png)   |
| Desktop | 1440px   | ![Desktop screenshot](./screenshots/desktop.png) |

### Links

- Solution URL: [github.com/Yahyaball/mortgage-repayment-calculator](https://github.com/Yahyaball/mortgage-repayment-calculator)
- Live Site URL: [Add live site URL here](https://your-live-site-url.com)

## My process

### Built with

- Semantic HTML5 markup (`main`, `section`, `fieldset`/`legend`, `label`, `h1`/`h2`/`h3`)
- CSS custom properties via Tailwind CSS 4 `@theme` (custom slate/lime palette, `--spacing: 0.5rem`)
- Custom `@utility` presets (`preset-1` … `preset-5`) for the design's typography scale
- Fluid type and spacing with `clamp()`
- Flexbox and CSS Grid (stacked card on mobile → two-column card on desktop)
- Mobile-first workflow with `md:` / `lg:` breakpoints
- [React 19](https://react.dev/) - UI library
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Vite 8](https://vite.dev/) - Build tool
- [React Hook Form](https://react-hook-form.com/) - Form state and validation
- [Zod](https://zod.dev/) + [@hookform/resolvers](https://github.com/react-hook-form/resolvers) - Schema validation
- [react-number-format](https://github.com/s-yadav/react-number-format) - Controlled numeric inputs
- [vite-plugin-svgr](https://github.com/popeindustries/vite-plugin-svgr) - SVGs as React components
- [ESLint](https://eslint.org/) - Linting (`react-hooks`, `react-refresh`, `typescript-eslint`)

### What I learned

#### 1. `??` binds looser than arithmetic

The first version of the calculator was off by 100×. The rate guard looked harmless:

```ts
// ❌ parsed as: interest ?? (0 / 100)  → 5.25 when interest is defined
const r = interest ?? 0 / 100;

// ✅ parenthesise the fallback, then convert
const r = (interest ?? 0) / 100;
```

`??` only falls back for `null` / `undefined`, and because it has **lower** precedence than `/`, the division never ran while `interest` was defined. The rate went into the formula as `5.25` instead of `0.0525`, so the interest-only monthly payment became £131,250 instead of £1,312.50. The lesson: don't mix `??` with arithmetic without parentheses, and check the output against one known calculation before trusting the UI.

#### 2. One schema, two form types

The form has one source of truth — `src/lib/formSchema.ts` — and the error message lives next to the rule it describes:

```ts
export const formSchema = z.object({
  amount: z
    .number({ error: "This field is required" })
    .positive("Must be greater than zero"),
  // …
  mortgageType: z.enum(OPTIONS, { error: "This field is required" }),
});
```

`useForm` takes three generics: input values, context, output values:

```tsx
const { control, handleSubmit } = useForm<FormInput, unknown, FormValues>({
  resolver: zodResolver(formSchema),
});
```

`FormInput` is `z.input<typeof formSchema>` (what the fields hold) and `FormValues` is `z.infer<typeof formSchema>` (what `onSubmit` receives). They are identical today because the schema has no `.transform()`, but naming them separately means a future transform only changes the output type. An empty `NumericFormat` produces `undefined`, which is exactly what `z.number()` needs to report "This field is required". One tradeoff I accepted: `.positive()` also rejects `0`, so a 0% interest rate is not allowed.

#### 3. `react-number-format` is a controlled component in disguise

`NumericFormat` renders a wrapper, not the `<input>` itself, and it reports values as strings. The schema wants numbers, so the bridge is `floatValue`:

```tsx
<NumericFormat
  getInputRef={ref} // the real <input>, not the wrapper
  value={value ?? ""} // never undefined, or the field turns uncontrolled
  onValueChange={(values) => onChange(values.floatValue)}
  thousandSeparator={separator ? "," : undefined}
/>
```

Two details worth keeping:

- `value={value ?? ""}` — passing `undefined` lets `NumericFormat` treat itself as uncontrolled, and later resets stop updating the display.
- `getInputRef` — React Hook Form's `field.ref` must reach the DOM input for focus management to work. A wrapper component that only accepts `ref` for itself swallows it silently.

The visible unit (`£`, `years`, `%`) is a second `<label htmlFor={id}>`, so it joins the accessible name ("Mortgage Amount £") and clicking it focuses the input for free.

#### 4. `shouldFocusError` is only as good as your refs

```tsx
useForm<FormInput, unknown, FormValues>({
  resolver: zodResolver(formSchema),
  shouldFocusError: true,
});
```

On a failed submit, RHF focuses the first errored field in mount order — but only if every controlled field handed `field.ref` to its real input. Two contracts make that work here:

- The compound `NumberField.Input` forwards the ref through `getInputRef` (see above) instead of keeping a private ref.
- A radio group has **one** focus target. `field.ref` keeps the last value it receives, so passing it to both radios would focus the second one. Only the first `Radio` gets `field.ref`.

#### 5. Implicit labels for the radio row, required state on the group

Each radio is labelled by wrapping it in its `<label>`, with no `htmlFor` / `id` pair on top:

```tsx
<label className="cursor-pointer …">
  <input
    type="radio"
    name={name}
    aria-describedby="radio-error"
    aria-invalid={invalid || undefined}
    // …
  />
  <span>{children}</span>
</label>
```

That keeps the whole row clickable and gives the radio one accessible name. The group is required, so the error is conveyed on submit — `aria-invalid` plus a message referenced by `aria-describedby` — not by marking every radio `aria-required="true"`. With per-radio `aria-required`, TalkBack read "not checked" twice; removing it made the announcement read once.

The same rule applies to `aria-invalid`: pass `true` or `undefined`, not `false`. An absent attribute is the default "valid", and Tailwind's `has-aria-invalid:` only matches `aria-invalid="true"`.

#### 6. A live region has to exist before the news arrives

The results used to be conditionally rendered with their content already inside, so nothing was announced. `aria-live` only reports **changes inside an element that was already in the DOM**. The fix is a persistent wrapper whose children swap:

```tsx
<section aria-live="polite" aria-label="Results">
  {submittedData ? <Results … /> : <EmptyState />}
</section>
```

A named `<section>` is also a landmark ("Results"), whereas `aria-labelledby` on a generic `<div>` is ignored because a `div` has no role to name.

Related cleanup: the per-field `role="alert"` spans were removed. Once focus moves to the invalid field and the message is listed in `aria-describedby`, an alert announces the same sentence a second time and interrupts. The error is still read — just once.

#### 7. Tailwind 4 can style a parent from a child's state

Tailwind's `has-*` and `not-*` variants compile to `:has()` and `:not()`, so the input wrapper can react to the child input without JavaScript:

```tsx
<div className="outline-slate-500 focus-within:outline-lime has-aria-invalid:outline-red has-aria-invalid:*:first:bg-red has-aria-invalid:*:first:text-white">
```

`has-aria-invalid:` becomes `&:has([aria-invalid="true"])`. The red rules come after the focus/hover rules in the cascade, so an invalid field stays red while focused. I verified this by grepping the compiled CSS in `dist/assets/*.css`; a class that looks right in the source can emit zero CSS, and the built file is the judge.

The radio indicator uses the same idea with `has-checked:` on the row plus `checked:` on the `appearance-none` input — and `not-focus-within:hover:outline-slate-900` lets the row keep a hover outline only when the input isn't focused.

#### 8. The design is not the spec for the math

Repayment mortgages use the standard amortization formula:

```ts
const i = annualRate / 100 / 12;
const n = years * 12;
const monthly = (principal * (i * (1 + i) ** n)) / ((1 + i) ** n - 1);
const total = monthly * n;
```

For a £300,000 loan over 25 years at 5.25% that gives **£1,797.74** per month and **£539,322.94** over the term, which matches the design.

Interest-only is different: `principal * i` per month is only the interest. "Total you'll repay" should include the principal, otherwise the figure is just the interest bill, so I added it back:

```ts
monthly = principal * i; // £1,312.50
total = monthly * n + principal; // £693,750
```

The design only shows the repayment case, so this was an interpretation call — the UI numbers needed a decision, not just a transcription.

### Continued development

- **Focus-ring contrast** — the lime `#d8db2f` focus ring on white is 1.49:1. WCAG 2.2 non-text contrast expects **3:1** for focus indicators. A slate-900 ring with a lime halo (or a darker outline) is the planned fix; it is tracked separately from the form work.
- **Scope `aria-describedby` to when an error exists** — the `${id}-error` element is always in the DOM (hidden with `sr-only` when empty). Pointing at it only when there is an error would make the markup smaller.
- **Compute the result once per render** — `calculateMortgage()` runs at the monthly output and again inside `repayOverTerm()`. Extracting the math into `src/lib/mortgage.ts` and computing both values once at the top of the render would remove the duplicate call and make the formulas unit-testable.
- **Automated tests** — `vitest` for the repayment/interest-only math (£300k / 25y / 5.25%, empty and non-positive inputs) and `vitest` + React Testing Library for submission and reset; `vitest-axe` so the accessibility fixes don't regress.
- **Persist inputs** across reloads (`localStorage`) if the calculator should survive a refresh.
- **Manual screen-reader pass** on mobile TalkBack and desktop VoiceOver/NVDA, plus a keyboard-only submit before sharing the solution.
- **Screenshots** at 375px, 768px, and 1440px after deploy.

### Useful resources

- [MDN: Operator precedence](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence) - Why `??` and `/` don't associate the way they look.
- [React Hook Form: `useForm`](https://react-hook-form.com/docs/useform) - `shouldFocusError`, `mode`, and the input/context/output generics.
- [React Hook Form: `Controller`](https://react-hook-form.com/docs/usecontroller/controller) - How `field.ref`, `field.onChange`, and `fieldState` are wired.
- [react-number-format: `NumericFormat`](https://s-yadav.github.io/react-number-format/docs/numeric_format) - `getInputRef`, `thousandSeparator`, and `value` handling.
- [react-number-format: `onValueChange`](https://s-yadav.github.io/react-number-format/docs/props#onvaluechange) - The `floatValue` / `formattedValue` shape.
- [Zod](https://zod.dev/) - Schema validation and `z.input` vs `z.infer`.
- [MDN: `aria-invalid`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-invalid) - Why absent is the default "valid" state.
- [MDN: `aria-live`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-live) - Announcements only fire inside a region that already exists.
- [WAI-ARIA APG: Radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) - Group semantics and keyboard behavior for radios.
- [MDN: `:has()`](https://developer.mozilla.org/en-US/docs/Web/CSS/:has) - The selector behind Tailwind's `has-*` variants.
- [Tailwind CSS 4: Theme variables](https://tailwindcss.com/docs/theme) - `@theme` tokens and why `--spacing` changes every numeric utility.
- [WCAG 2.2: Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) - The 3:1 requirement the focus ring currently misses.
- [MDN: `Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) - Formatting the results as GBP currency.
- [web.dev: Learn Accessibility](https://web.dev/learn/accessibility/introduction) - Structured starting point if you want to go deeper than this project.

### AI Collaboration

**Tool:** [opencode](https://opencode.ai) (DeepSeek V4.1 Flash Free) as a paired mentor.

**How I used it:**

- **Concept explanations** — asking _why_ rather than _how_: why `??` swallowed the division, why the live region stayed silent, why `field.ref` has to reach the real `<input>`, why `aria-invalid={false}` is not the same as leaving the attribute off.
- **Bug and accessibility audit** before deploy — it caught the operator-precedence bug (the £131,250 result), missing ref forwarding for `shouldFocusError`, the live region that mounted with its content, the per-radio `aria-required` that made TalkBack repeat "not checked", and the `role="alert"` duplication.
- **Verification** — nothing was accepted on assertion. `npx tsc --noEmit -p tsconfig.app.json`, `npx eslint src`, a grep of the compiled CSS (`has-aria-invalid:` really does emit a rule), a hand calculation of the payments, and a real TalkBack pass decided what stayed.

**What worked:**

- **One issue at a time.** Diagnose → fix → typecheck/lint → next. The checkpoint after each change made the next instruction specific to _my_ code.
- **Being stopped from copy-pasting.** Writing each fix myself is why I can explain the `getInputRef` / `field.ref` chain now instead of guessing at it.
- **Testing with the actual assistive tech.** The duplicate TalkBack announcement was only visible in TalkBack — no amount of reading the JSX showed it.
- **Treating the compiled CSS as evidence.** Several "Tailwind isn't applying this" suspicions were settled by looking at `dist/assets/*.css`.

**What didn't:**

- Asking for full solutions early. The versions where I got a hint and wrote the code are the ones I still understand.
- Taking a review at face value — a couple of findings had already been fixed, so re-reading the current file before acting became part of the loop.
- Skipping the manual screen-reader pass "just this once". The announcement bugs were invisible until I actually listened.

**Rule of thumb I'd keep:** treat AI output as a _hypothesis_. `tsc`, `eslint`, a production build, the browser's accessibility pane, and a real screen reader are the judges.

## Author

- Frontend Mentor - [@Yahyaball](https://www.frontendmentor.io/profile/Yahyaball)
- GitHub - [@Yahyaball](https://github.com/Yahyaball)
