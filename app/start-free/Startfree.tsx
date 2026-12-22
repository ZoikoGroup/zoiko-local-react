"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCheck,
  FiGlobe,
  FiMail,
  FiPhone,
  FiShield,
  FiUsers,
} from "react-icons/fi";
import Faq from "../Components/Faq";

const SALES_EMAIL = "sales@zoikolocal.com";

const benefits = [
  { icon: <FiGlobe />, title: "Local presence", text: "Get local numbers in the markets your customers trust." },
  { icon: <FiPhone />, title: "Calling that works", text: "Route calls, use voicemail, and keep business conversations in one place." },
  { icon: <FiUsers />, title: "Built for teams", text: "Add teammates, share numbers, and manage communication as you grow." },
  { icon: <FiShield />, title: "Clear next steps", text: "We’ll help you choose the right number, plan, and setup path." },
];

const steps = [
  { num: "01", title: "Tell us what you need", text: "Country, number type, team size, and whether you’re moving from Skype or another provider." },
  { num: "02", title: "We confirm the right setup", text: "We’ll guide you to the right number, plan, and onboarding path for your market." },
  { num: "03", title: "Start receiving calls", text: "Set up your number, routing, voicemail, and optional AI receptionist." },
];

const faqItems = [
  {
    question: "How do I get started with Zoiko Local?",
    answer:
      "Send a setup request on this page or talk to sales. We’ll help you pick a country, number type, and plan, then guide you through the next steps.",
  },
  {
    question: "Can I move an existing number?",
    answer:
      "In supported markets, yes. Number porting depends on eligibility, carrier rules, and documents. See the Number Porting page or include porting details in your setup request.",
  },
  {
    question: "Do I need to be in the country to get a local number?",
    answer:
      "It depends on the country and number type. Some numbers require local address or business verification. We’ll confirm what applies before you commit.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Trial and plan availability can vary by offer and market. Contact sales for the current onboarding options for your use case.",
  },
];

function buildMailto(form: {
  name: string;
  email: string;
  company: string;
  country: string;
  need: string;
  message: string;
}) {
  const subject = `[Zoiko Local] Start free setup request${form.country ? ` - ${form.country}` : ""}`;
  const body = [
    "Hi Zoiko Local team,",
    "",
    "I'd like to get started with Zoiko Local.",
    "",
    `Name: ${form.name || "-"}`,
    `Work email: ${form.email || "-"}`,
    `Company: ${form.company || "-"}`,
    `Country/market: ${form.country || "-"}`,
    `I need: ${form.need || "-"}`,
    "",
    "Details:",
    form.message || "-",
    "",
    "Sent from the Zoiko Local Start Free page.",
  ].join("\n");
  return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function Startfree() {
  const formId = useId();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    country: "",
    need: "A local business number",
    message: "",
  });

  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setSubmitted(false);
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    window.location.href = buildMailto(form);
    setSubmitted(true);
  }

  return (
    <>
      <section className="bg-[#F7F3ED] px-4 py-14 md:py-20 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[4px] text-[#F26B45]">
                Start Free
              </p>
              <h1 className="text-[38px] font-bold leading-tight text-[#143A36] dark:text-white md:text-[56px]">
                Start with a local number
                <span className="italic text-[#F26B45]"> your customers trust.</span>
              </h1>
              <p className="mt-6 max-w-xl text-[17px] leading-8 text-slate-600 dark:text-slate-400">
                Tell us what you need and we’ll help you get set up with the right number, plan, and
                calling flow. No fake signup steps — just a real next step.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <a
                  href="#start-form"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-[#F26B45] px-8 text-sm font-semibold text-white shadow-lg transition hover:bg-[#e45b35]"
                >
                  Request free setup <FiArrowRight className="ml-2" aria-hidden="true" />
                </a>
                <Link
                  href="/pricing#core-plans"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#D8D2C9] bg-white px-8 text-sm font-semibold text-[#143A36] transition hover:bg-[#F7F3ED] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  View plans & pricing
                </Link>
              </div>

              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[#0F6660] hover:underline dark:text-teal-300">
                  Sign in
                </Link>
              </p>
            </div>

            <div className="rounded-[28px] border border-[#E6DDD1] bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:border-slate-700 dark:bg-slate-900">
              <div className="grid gap-4 sm:grid-cols-2">
                {benefits.map((b) => (
                  <div key={b.title} className="rounded-2xl bg-[#FBF8F3] dark:bg-slate-800 p-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF6F2] text-[#0F6660] dark:bg-slate-700 dark:text-teal-300">
                      {b.icon}
                    </div>
                    <h3 className="mt-4 font-semibold text-[#143A36] dark:text-white">{b.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{b.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[4px] text-[#F26B45]">How it works</p>
            <h2 className="text-3xl font-bold text-[#143A36] dark:text-white md:text-5xl">A simple, real start.</h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.num} className="rounded-3xl border border-[#E6DDD1] bg-[#FBF8F3] p-7 dark:border-slate-700 dark:bg-slate-800">
                <div className="text-sm font-bold text-[#F26B45]">{s.num}</div>
                <h3 className="mt-4 text-xl font-semibold text-[#143A36] dark:text-white">{s.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="start-form" className="bg-[#F7F3ED] px-4 py-14 md:py-20 dark:bg-slate-950 scroll-mt-28">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-2 items-start">
            <div>
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[4px] text-[#F26B45]">Request setup</p>
              <h2 className="text-3xl font-bold text-[#143A36] dark:text-white md:text-5xl">
                Tell us what you need.
              </h2>
              <p className="mt-6 max-w-lg text-[16px] leading-8 text-slate-600 dark:text-slate-400">
                We’ll help you choose the right local number, plan, and setup path. Your email app will open a pre-filled request to our team.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Local number in the country you need",
                  "Help choosing the right plan",
                  "Porting/migration guidance if you’re moving from Skype or another provider",
                ].map((t) => (
                  <div key={t} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#EAF5F2] text-[#0F6660] dark:bg-slate-800 dark:text-teal-300">
                      <FiCheck size={14} aria-hidden="true" />
                    </span>
                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">{t}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-[#E6DDD1] bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-sm font-semibold text-[#143A36] dark:text-white">Prefer to talk to sales?</p>
                <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
                  For multi-country rollout, porting, or team setup, sales can guide you directly.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link href="/contact-sales#request-sales-consultation" className="inline-flex h-10 items-center justify-center rounded-full bg-[#143A36] px-5 text-sm font-semibold text-white hover:bg-[#0f2f2c]">
                    Talk to Sales
                  </Link>
                  <a href={`mailto:${SALES_EMAIL}`} className="inline-flex h-10 items-center justify-center rounded-full border border-[#D8D2C9] px-5 text-sm font-semibold text-[#143A36] hover:bg-[#F7F3ED] dark:border-slate-700 dark:text-white dark:hover:bg-slate-800">
                    Email {SALES_EMAIL}
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border border-[#DED7CF] bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.06)] dark:border-slate-700 dark:bg-slate-900 md:p-8">
              <form className="space-y-5" onSubmit={onSubmit}>
                <div>
                  <label htmlFor={`${formId}-name`} className="mb-2 block text-sm font-medium text-[#143A36] dark:text-white">Full name</label>
                  <input id={`${formId}-name`} name="name" value={form.name} onChange={onChange} autoComplete="name" required
                    className="h-12 w-full rounded-xl border border-[#DDD4C8] bg-white px-4 text-sm outline-none focus:border-[#F26B45] dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Your name" />
                </div>
                <div>
                  <label htmlFor={`${formId}-email`} className="mb-2 block text-sm font-medium text-[#143A36] dark:text-white">Work email</label>
                  <input id={`${formId}-email`} name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" required
                    className="h-12 w-full rounded-xl border border-[#DDD4C8] bg-white px-4 text-sm outline-none focus:border-[#F26B45] dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="you@company.com" />
                </div>
                <div>
                  <label htmlFor={`${formId}-company`} className="mb-2 block text-sm font-medium text-[#143A36] dark:text-white">Company</label>
                  <input id={`${formId}-company`} name="company" value={form.company} onChange={onChange} autoComplete="organization"
                    className="h-12 w-full rounded-xl border border-[#DDD4C8] bg-white px-4 text-sm outline-none focus:border-[#F26B45] dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Company name" />
                </div>
                <div>
                  <label htmlFor={`${formId}-country`} className="mb-2 block text-sm font-medium text-[#143A36] dark:text-white">Country / market</label>
                  <input id={`${formId}-country`} name="country" value={form.country} onChange={onChange}
                    className="h-12 w-full rounded-xl border border-[#DDD4C8] bg-white px-4 text-sm outline-none focus:border-[#F26B45] dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="e.g. United States, UK, Canada" />
                </div>
                <div>
                  <label htmlFor={`${formId}-need`} className="mb-2 block text-sm font-medium text-[#143A36] dark:text-white">What do you need?</label>
                  <select id={`${formId}-need`} name="need" value={form.need} onChange={onChange}
                    className="h-12 w-full rounded-xl border border-[#DDD4C8] bg-white px-4 text-sm outline-none focus:border-[#F26B45] dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                    <option>A local business number</option>
                    <option>Calling for my team</option>
                    <option>AI receptionist</option>
                    <option>Port an existing number</option>
                    <option>Move from Skype</option>
                    <option>Multi-country setup</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`${formId}-message`} className="mb-2 block text-sm font-medium text-[#143A36] dark:text-white">Details (optional)</label>
                  <textarea id={`${formId}-message`} name="message" value={form.message} onChange={onChange} rows={4}
                    className="w-full rounded-xl border border-[#DDD4C8] bg-white px-4 py-3 text-sm outline-none focus:border-[#F26B45] dark:border-slate-700 dark:bg-slate-800 dark:text-white" placeholder="Team size, current provider, countries, or anything else we should know." />
                </div>
                <button type="submit" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F26B45] px-8 text-sm font-semibold text-white shadow-lg transition hover:bg-[#e45b35]">
                  <FiMail aria-hidden="true" />
                  Request free setup
                </button>
                <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
                  This opens your email app with the details pre-filled. No account is created by this form.
                </p>
                {submitted && (
                  <p className="text-sm text-[#0F6660] dark:text-teal-300" role="status">
                    Your email app should have opened the setup request. If not, email <a className="underline" href={`mailto:${SALES_EMAIL}`}>{SALES_EMAIL}</a>.
                  </p>
                )}
              </form>
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                Already have an account? <Link href="/login" className="font-semibold text-[#0F6660] hover:underline dark:text-teal-300">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 dark:bg-slate-900">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[28px] bg-[#143A36] px-8 py-10 text-white md:px-12 md:py-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[4px] text-[#F4A58E]">Not sure where to start?</p>
                <h2 className="text-3xl font-bold md:text-4xl">Pick the path that fits.</h2>
                <p className="mt-4 max-w-2xl text-white/75 leading-7">
                  Find a number, compare plans, move an existing number, or talk to sales for a guided setup.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link href="/get-local-number" className="inline-flex h-11 items-center justify-center rounded-full bg-[#F26B45] px-6 text-sm font-semibold text-white hover:bg-[#e45b35]">Find a local number</Link>
                <Link href="/pricing#core-plans" className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white hover:bg-white/10">See pricing</Link>
                <Link href="/number-porting" className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white hover:bg-white/10">Port a number</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Faq heading="Start Free FAQ" subHeading="Answers before you start." items={faqItems} />
    </>
  );
}
