"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import {
  FiHelpCircle,
  FiMail,
  FiUsers,
  FiMessageSquare,
  FiPhone,
  FiMapPin,
  FiFeather,
  FiShield,
  FiGlobe,
  FiSend,
} from "react-icons/fi";
import Faq from "../Components/Faq";

const SUPPORT_EMAIL = "support@zoikolocal.com";

const supportOptions = [
  { icon: <FiHelpCircle />, title: "Help Center", subtitle: "Guides and common questions" },
  { icon: <FiMail />, title: "Email Support", subtitle: "Account, billing & technical help" },
  { icon: <FiUsers />, title: "Sales & Onboarding", subtitle: "New numbers and setup" },
];

const supportCategories = [
  {
    icon: <FiMessageSquare />,
    title: "Account & setup",
    description: "Help with your workspace, users, settings, and getting started.",
    href: "#support-form",
    cta: "Message support",
  },
  {
    icon: <FiPhone />,
    title: "Numbers & calling",
    description: "Help with local numbers, calling, routing, voicemail, and call quality questions.",
    href: "#support-form",
    cta: "Get technical help",
  },
  {
    icon: <FiMapPin />,
    title: "Number porting",
    description: "Questions about moving an existing number? We can guide you through eligibility and next steps.",
    href: "/number-porting",
    cta: "See porting guide",
  },
  {
    icon: <FiFeather />,
    title: "Sales & onboarding",
    description: "New to Zoiko Local or adding markets? Talk to sales for setup and the right plan.",
    href: "/contact-sales#request-sales-consultation",
    cta: "Talk to sales",
  },
  {
    icon: <FiShield />,
    title: "Billing",
    description: "Questions about plans, invoices, or payments? Send us the details and we’ll point you to the right answer.",
    href: "#support-form",
    cta: "Ask about billing",
  },
  {
    icon: <FiGlobe />,
    title: "Emergency calling",
    description: "Review emergency-calling availability and limitations for your location before relying on the service.",
    href: "/emergency-calling",
    cta: "Review emergency info",
  },
];

const faqItems = [
  {
    question: "How do I contact Zoiko Local support?",
    answer:
      "Use the support form on this page or email support@zoikolocal.com. Include your account email and a short description so we can route your request faster.",
  },
  {
    question: "How do I get help with my account?",
    answer:
      "Account assistance is available for billing, settings, number management, user access, and service configuration questions. Use the form below and choose the closest topic.",
  },
  {
    question: "Can support help me move my number?",
    answer:
      "Yes. We can guide you through number porting and migration options where supported. Start with the porting guide, then contact support if you need help with eligibility or documents.",
  },
  {
    question: "How do I reach sales?",
    answer:
      "Use the Talk to Sales page for pricing, plans, market availability, onboarding, and business requirements.",
  },
];

function buildMailto(form: { name: string; email: string; topic: string; message: string }) {
  const subject = `[Zoiko Local Support] ${form.topic || "Support request"}`;
  const body = [
    "Hi Zoiko Local Support,",
    "",
    form.message || "I need help with:",
    "",
    `Name: ${form.name || "-"}`,
    `Email: ${form.email || "-"}`,
    `Topic: ${form.topic || "-"}`,
    "",
    "Sent from the Zoiko Local contact support page.",
  ].join("\n");
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function Contactsupport() {
  const formId = useId();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", topic: "Account / setup", message: "" });

  function onChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setSubmitted(false);
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    window.location.href = buildMailto(form);
    setSubmitted(true);
  }

  return (
    <>
      {/* Hero section */}
      <section className="bg-[#F7F5F2] dark:bg-slate-900 py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="uppercase tracking-[0.35em] text-[10px] font-semibold text-[#EB643F]">
                Contact Support
              </p>
              <h1 className="mt-5 text-4xl md:text-[58px] leading-[1.08] font-bold text-[#123533] dark:text-white">
                We&apos;re here to
                <span className="text-[#EB643F] italic"> help.</span>
              </h1>
              <p className="mt-8 max-w-lg text-[17px] leading-8 text-[#666666] dark:text-gray-400">
                Get help with your numbers, account, billing, porting, or anything technical.
                Choose the option that fits and we&apos;ll point you to the fastest route.
                Sound local. Reach anywhere.
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <a
                  href="#support-form"
                  className="inline-flex h-12 px-8 items-center justify-center rounded-xl bg-[#EB643F] text-white text-sm font-semibold shadow-lg hover:bg-[#D95A37] transition-all duration-300"
                >
                  Contact Support →
                </a>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex h-12 px-8 items-center justify-center rounded-xl border border-[#0F6660] dark:border-slate-600 bg-white dark:bg-slate-800 text-[#123533] dark:text-white text-sm font-semibold hover:bg-[#0F6660] hover:text-white transition-all duration-300"
                >
                  Email {SUPPORT_EMAIL}
                </a>
              </div>
              <p className="mt-4 text-sm text-[#666666] dark:text-gray-400">
                Sales question?{" "}
                <Link href="/contact-sales#request-sales-consultation" className="font-semibold text-[#0F6660] hover:underline">
                  Talk to sales
                </Link>
                .
              </p>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-lg rounded-[24px] overflow-hidden bg-white dark:bg-slate-800 shadow-2xl border border-[#E5DDD2] dark:border-slate-700">
                <div className="bg-[#0F6660] text-white px-7 py-5">
                  <h3 className="font-medium text-sm">Support — fastest route</h3>
                </div>
                <div className="p-6 space-y-4">
                  {supportOptions.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center gap-4 rounded-xl border border-[#E7E0D4] dark:border-slate-700 bg-[#FBF9F5] dark:bg-slate-700 px-5 py-4"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-600 flex items-center justify-center text-[#0F6660] text-lg flex-shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-[#123533] dark:text-white">{item.title}</h4>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{item.subtitle}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Help Center */}
      <section className="bg-[#F7F5F2] dark:bg-slate-900 py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center max-w-3xl mx-auto">
            <p className="uppercase tracking-[0.35em] text-[10px] font-semibold text-[#EB643F]">
              How Can We Help?
            </p>
            <h2 className="mt-5 text-3xl md:text-[50px] font-bold leading-[1.15] text-[#123533] dark:text-white">
              Choose the right route.
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {supportCategories.map((item) => (
              <div
                key={item.title}
                className="group rounded-[24px] bg-white dark:bg-slate-800 border border-[#E6DDD2] dark:border-slate-700 p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="w-12 h-12 rounded-xl bg-[#EDF6F2] dark:bg-slate-700 flex items-center justify-center text-[#0F6660] text-xl">
                  {item.icon}
                </div>
                <h3 className="mt-6 text-[22px] font-semibold text-[#123533] dark:text-white">{item.title}</h3>
                <p className="mt-4 text-[15px] leading-7 text-[#666666] dark:text-gray-400">{item.description}</p>
                <Link href={item.href} className="mt-5 inline-block text-sm font-semibold text-[#EB643F] hover:underline">
                  {item.cta} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Support form */}
      <section id="support-form" className="bg-[#F7F5F2] dark:bg-slate-900 py-10 md:py-14 scroll-mt-28">
        <div className="max-w-6xl mx-auto px-5">
          <div className="grid lg:grid-cols-2 gap-14 items-start">
            <div>
              <p className="uppercase tracking-[0.35em] text-[10px] font-semibold text-[#EB643F]">Send a message</p>
              <h2 className="mt-5 text-3xl md:text-[46px] font-bold leading-[1.15] text-[#123533] dark:text-white">
                Tell us what you need help with.
              </h2>
              <p className="mt-6 text-[16px] leading-8 text-[#666666] dark:text-gray-400 max-w-lg">
                Share a few details and your email app will open a pre-filled message to Zoiko Local support.
                Include your account email and any number/country involved so we can help faster.
              </p>
              <div className="mt-8 rounded-2xl border border-[#E6DDD2] dark:border-slate-700 bg-white dark:bg-slate-800 p-6">
                <p className="text-sm font-semibold text-[#123533] dark:text-white">Direct email</p>
                <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-2 inline-block text-[#0F6660] font-semibold hover:underline">
                  {SUPPORT_EMAIL}
                </a>
                <p className="mt-4 text-sm text-[#666666] dark:text-gray-400">
                  For sales, pricing, or onboarding, use{" "}
                  <Link href="/contact-sales#request-sales-consultation" className="font-semibold text-[#EB643F] hover:underline">
                    Contact Sales
                  </Link>.
                </p>
              </div>
            </div>

            <div className="rounded-[24px] bg-white dark:bg-slate-800 border border-[#E6DDD2] dark:border-slate-700 shadow-xl p-7 md:p-8">
              <form className="space-y-5" onSubmit={onSubmit}>
                <div>
                  <label htmlFor={`${formId}-name`} className="block text-sm font-medium text-[#123533] dark:text-white mb-2">Name</label>
                  <input id={`${formId}-name`} name="name" value={form.name} onChange={onChange} autoComplete="name"
                    placeholder="Your name"
                    className="w-full h-12 rounded-xl border border-[#DDD6CB] dark:border-slate-600 bg-white dark:bg-slate-700 px-4 text-sm outline-none focus:border-[#0F6660]" />
                </div>
                <div>
                  <label htmlFor={`${formId}-email`} className="block text-sm font-medium text-[#123533] dark:text-white mb-2">Email</label>
                  <input id={`${formId}-email`} name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" required
                    placeholder="you@company.com"
                    className="w-full h-12 rounded-xl border border-[#DDD6CB] dark:border-slate-600 bg-white dark:bg-slate-700 px-4 text-sm outline-none focus:border-[#0F6660]" />
                </div>
                <div>
                  <label htmlFor={`${formId}-topic`} className="block text-sm font-medium text-[#123533] dark:text-white mb-2">Topic</label>
                  <select id={`${formId}-topic`} name="topic" value={form.topic} onChange={onChange}
                    className="w-full h-12 rounded-xl border border-[#DDD6CB] dark:border-slate-600 bg-white dark:bg-slate-700 px-4 text-sm outline-none focus:border-[#0F6660]">
                    <option>Account / setup</option>
                    <option>Numbers &amp; calling</option>
                    <option>Number porting</option>
                    <option>Billing</option>
                    <option>Emergency calling</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`${formId}-message`} className="block text-sm font-medium text-[#123533] dark:text-white mb-2">How can we help?</label>
                  <textarea id={`${formId}-message`} name="message" value={form.message} onChange={onChange} required rows={5}
                    placeholder="Tell us what happened, what you expected, and any number/country involved."
                    className="w-full rounded-xl border border-[#DDD6CB] dark:border-slate-600 bg-white dark:bg-slate-700 px-4 py-3 text-sm outline-none focus:border-[#0F6660] resize-none" />
                </div>
                <button type="submit"
                  className="inline-flex w-full h-12 items-center justify-center gap-2 rounded-xl bg-[#EB643F] text-white font-semibold shadow-lg hover:bg-[#D95A37] transition-all duration-300">
                  <FiSend aria-hidden="true" />
                  Send support request
                </button>
                <p className="text-xs leading-6 text-[#666666] dark:text-gray-400">
                  This opens your email app with the details pre-filled. No account data is submitted by this website form.
                </p>
                {submitted && (
                  <p className="text-sm text-[#0F6660] dark:text-teal-300" role="status">
                    Your email app should have opened with the support request. If it didn&apos;t, email{" "}
                    <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ section */}
      <Faq
        heading="QUESTIONS"
        subHeading="Getting help, answered."
        items={faqItems}
      />

      {/* Final CTA Section */}
      <section className="bg-[#F7F5F2] dark:bg-slate-900 py-10 md:py-14">
        <div className="max-w-6xl mx-auto px-5">
          <div
            className="relative overflow-hidden rounded-[32px] px-8 py-16 md:px-16 md:py-20 text-center text-white"
            style={{
              background:
                "radial-gradient(circle at top right, rgba(20,135,120,0.28), transparent 38%), linear-gradient(135deg,#0F6660 0%, #083D3A 100%)",
            }}
          >
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute -top-16 right-0 w-80 h-80 rounded-full bg-white/5 blur-[110px]" />
              <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-[#0F8B80]/20 blur-[120px]" />
            </div>
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-[52px] font-bold leading-[1.1]">
                Sound local.
                <span className="text-[#F4A58E] italic"> Reach anywhere.</span>
              </h2>
              <p className="mt-7 text-[16px] leading-8 text-white/75 max-w-2xl mx-auto">
                However you need help — numbers, account, billing, porting, or setup — we&apos;ll get you to the right place.
              </p>
              <div className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-4">
                <a
                  href="#support-form"
                  className="inline-flex h-12 px-8 items-center justify-center rounded-xl bg-[#EB643F] text-white text-sm font-semibold shadow-lg hover:bg-[#D95A37] hover:shadow-xl transition-all duration-300"
                >
                  Contact Support →
                </a>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex h-12 px-8 items-center justify-center rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white hover:text-[#123533] transition-all duration-300"
                >
                  Email Support
                </a>
                <Link
                  href="/contact-sales#request-sales-consultation"
                  className="inline-flex h-12 px-8 items-center justify-center rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white hover:text-[#123533] transition-all duration-300"
                >
                  Talk to Sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
