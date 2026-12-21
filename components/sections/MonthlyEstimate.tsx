"use client";
import { useState } from "react";
const fields = [
  "Base fee per month",
  "Monthly call minutes",
  "Included minutes",
  "Cost per extra minute",
  "Monthly texts",
  "Cost per text",
];
export default function MonthlyEstimate() {
  const [values, set] = useState(fields.map(() => ""));
  const [base, minutes, included, rate, texts, price] = values.map(Number);
  const valid =
    values.some(Boolean) &&
    values.every((v) => Number(v) >= 0 && Number(v) <= 1000000);
  const total = base + Math.max(0, minutes - included) * rate + texts * price;
  return (
    <section className="container-site py-8">
      <div className="mx-auto max-w-4xl rounded-3xl border border-blue-100 bg-blue-50 p-6 md:p-10">
        <h2 className="text-2xl font-bold">Estimate monthly costs in USD</h2>
        <p className="mt-2">
          Use your provider’s rates. Blank fields count as zero. This planning
          estimate excludes setup, taxes and other fees.
        </p>
        <div className="my-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {fields.map((label, i) => (
            <label key={label} className="text-sm font-semibold">
              {label}
              <input
                type="number"
                step="any"
                inputMode="decimal"
                min="0"
                max="1000000"
                placeholder="0"
                className="mt-1 block w-full rounded-xl border bg-white p-3"
                value={values[i]}
                onChange={(e) =>
                  set(
                    values.map((v, index) =>
                      index === i ? e.target.value : v,
                    ),
                  )
                }
              />
            </label>
          ))}
        </div>
        <output className="block text-xl font-bold text-blue-700">
          {valid
            ? total.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              }) + " USD / month"
            : values.some(Boolean)
              ? "Use amounts between 0 and 1,000,000."
              : "Enter rates to see your monthly total"}
        </output>
      </div>
    </section>
  );
}
