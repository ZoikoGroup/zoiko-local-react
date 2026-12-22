"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useCallback } from "react";
import {
  FiActivity, FiMenu, FiX, FiMapPin, FiPhone, FiVideo, FiMic,
  FiSmartphone, FiGrid, FiBriefcase, FiHash, FiUsers, FiGlobe,
  FiTrendingUp, FiHeadphones, FiUser, FiChevronDown,
} from "react-icons/fi";

const platformItems = [
  { title: "Local Numbers", desc: "Search, reserve & manage local presence", icon: FiMapPin, href: "/get-local-number" },
  { title: "Calling", desc: "Business-grade inbound & outbound voice", icon: FiPhone, href: "/calling" },
  { title: "Video", desc: "Meetings & customer video calls", icon: FiVideo, href: "/video" },
  { title: "AI Receptionist", desc: "Answer, qualify & route missed calls", icon: FiMic, badge: "NEW", href: "/ai-receptionist" },
  { title: "Mobile Apps", desc: "Take your number anywhere", icon: FiSmartphone, href: "/business-mobile-phone-apps" },
  { title: "Business Workspace", desc: "Teams, roles, routing & billing", icon: FiGrid, href: "/business-communications" },
  { title: "Status Page", desc: "Live service & uptime status", icon: FiActivity, href: "/status" },
];

const solutionItems = [
  { title: "For Business", desc: "One communication layer for every team", icon: FiBriefcase, href: "/business-communications" },
  { title: "Business Numbers", desc: "Local & toll-free numbers for work", icon: FiHash, href: "/local-business-number" },
  { title: "Remote Teams", desc: "Connect distributed teams anywhere", icon: FiUsers, href: "/remote-teams" },
  { title: "Diaspora Founders", desc: "Stay local in home & host markets", icon: FiGlobe, href: "/diaspora-founders" },
  { title: "International Expansion", desc: "Local presence in new markets", icon: FiTrendingUp, href: "/international-expansion" },
  { title: "Customer Support", desc: "Route, capture & resolve enquiries", icon: FiHeadphones, href: "/customer-support" },
  { title: "Founder-Led Business", desc: "A professional front desk for one", icon: FiUser, href: "/founder-led-business" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<"platform" | "solutions" | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<"platform" | "solutions" | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Small delay on leave so the menu doesn't vanish during fast mouse movement
  const handleEnter = useCallback((menu: "platform" | "solutions") => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setActiveMegaMenu(menu);
  }, []);

  const handleLeave = useCallback(() => {
    closeTimer.current = setTimeout(() => setActiveMegaMenu(null), 150);
  }, []);

  return (
    <>
      <meta name="google-site-verification" content="rgZnqmV9GEv5IpGFTCAf_dsqE8yrYdgO152o2VY2yLQ" />
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 text-slate-900 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90 dark:text-slate-100">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 lg:px-8">
          {/* Logo - remove 'dark:brightness-0 dark:invert' if your logo already has light text */}
          <Link href="/" className="shrink-0">
            <Image
              src="/Zoiko-Local-Logo.png"
              alt="Zoiko Local"
              width={180}
              height={40}
              priority
              className=""
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:block">
            <ul className="m-0 flex list-none items-center gap-8 p-0">

              {/* Platform */}
              <li
                className="static"
                onMouseEnter={() => handleEnter("platform")}
                onMouseLeave={handleLeave}
              >
                <button className="flex items-center gap-2 py-7 text-base font-medium text-slate-800 transition hover:text-[#F26B45] dark:text-slate-200 dark:hover:text-[#F26B45]">
                  Platform
                  <FiChevronDown className={`transition-transform ${activeMegaMenu === "platform" ? "rotate-180" : ""}`} />
                </button>

                {activeMegaMenu === "platform" && (
                  <>
                    <div className="absolute inset-x-0 top-20 h-4" />
                    <div className="absolute left-1/2 top-[calc(5rem+16px)] -translate-x-1/2">
                      <MegaMenu
                        title="Platform"
                        items={platformItems}
                        buttonText="Start Free"
                        buttonlink="/start-free"
                        onClose={() => setActiveMegaMenu(null)}
                      />
                    </div>
                  </>
                )}
              </li>

              {/* Solutions */}
              <li
                className="static"
                onMouseEnter={() => handleEnter("solutions")}
                onMouseLeave={handleLeave}
              >
                <button className="flex items-center gap-2 py-7 text-base font-medium text-slate-800 transition hover:text-[#F26B45] dark:text-slate-200 dark:hover:text-[#F26B45]">
                  Solutions
                  <FiChevronDown className={`transition-transform ${activeMegaMenu === "solutions" ? "rotate-180" : ""}`} />
                </button>

                {activeMegaMenu === "solutions" && (
                  <>
                    <div className="absolute inset-x-0 top-20 h-4" />
                    <div className="absolute left-1/2 top-[calc(5rem+16px)] -translate-x-1/2">
                      <MegaMenu
                        title="Solutions"
                        items={solutionItems}
                        buttonText="Talk to Sales"
                        buttonlink="/contact-sales#request-sales-consultation"
                        onClose={() => setActiveMegaMenu(null)}
                      />
                    </div>
                  </>
                )}
              </li>

              {[
                { label: "Global Coverage", href: "/global-coverage" },
                { label: "Plans and Pricing", href: "/pricing#core-plans" },
                { label: "Resources", href: "/resources" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-base font-medium text-slate-800 transition hover:text-[#F26B45] dark:text-slate-200 dark:hover:text-[#F26B45]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-4 lg:flex">
            <Link
              href="/login"
              className="text-base font-medium text-slate-600 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/start-free"
              className="rounded-full bg-[#F26B45] px-6 py-3 text-base font-semibold text-white transition hover:opacity-90"
            >
              Start Free
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="text-slate-900 dark:text-slate-100 lg:hidden"
            aria-label="Menu"
          >
            {open ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="border-t border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 lg:hidden">
            <div className="space-y-1 px-4 py-6">

              {/* Platform accordion */}
              <div>
                <button
                  onClick={() => setMobileExpanded(mobileExpanded === "platform" ? null : "platform")}
                  className="flex w-full items-center justify-between py-3 text-base font-medium text-slate-900 dark:text-slate-100"
                >
                  Platform
                  <FiChevronDown className={`transition-transform ${mobileExpanded === "platform" ? "rotate-180" : ""}`} />
                </button>
                {mobileExpanded === "platform" && (
                  <div className="grid grid-cols-1 gap-4 pb-4 pl-2 sm:grid-cols-2">
                    {platformItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex items-start gap-3 rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-900"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4F2] dark:bg-slate-800">
                            <Icon size={16} className="text-[#0D5C54] dark:text-teal-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold leading-tight text-slate-900 dark:text-slate-100">{item.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Solutions accordion */}
              <div>
                <button
                  onClick={() => setMobileExpanded(mobileExpanded === "solutions" ? null : "solutions")}
                  className="flex w-full items-center justify-between py-3 text-base font-medium text-slate-900 dark:text-slate-100"
                >
                  Solutions
                  <FiChevronDown className={`transition-transform ${mobileExpanded === "solutions" ? "rotate-180" : ""}`} />
                </button>
                {mobileExpanded === "solutions" && (
                  <div className="grid grid-cols-1 gap-4 pb-4 pl-2 sm:grid-cols-2">
                    {solutionItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex items-start gap-3 rounded-lg p-1.5 transition hover:bg-slate-100 dark:hover:bg-slate-900"
                        >
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4F2] dark:bg-slate-800">
                            <Icon size={16} className="text-[#0D5C54] dark:text-teal-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold leading-tight text-slate-900 dark:text-slate-100">{item.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Regular links */}
              {[
                { label: "Global Coverage", href: "/global-coverage" },
                { label: "Plans and Pricing", href: "/pricing#core-plans" },
                { label: "Resources", href: "/resources" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-base font-medium text-slate-900 dark:text-slate-100"
                >
                  {item.label}
                </Link>
              ))}

              <div className="flex flex-col gap-3 pt-4">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-3 text-center font-medium text-slate-900 dark:border-slate-700 dark:text-slate-100"
                >
                  Sign In
                </Link>
                <Link
                  href="/start-free"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-[#F26B45] px-4 py-3 text-center font-semibold text-white"
                >
                  Start Free
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

function MegaMenu({
  title,
  items,
  buttonText,
  buttonlink,
  onClose,
}: {
  title: string;
  items: typeof platformItems;
  buttonText: string;
  buttonlink: string;
  onClose: () => void;
}) {
  return (
    <div className="w-[min(1000px,90vw)] overflow-hidden rounded-[28px] border border-[#E5DDD4] bg-white text-slate-900 shadow-[0_25px_80px_rgba(0,0,0,0.08)] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[0_25px_80px_rgba(0,0,0,0.5)]">
      <div className="p-8">
        <div className="mb-10 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[4px] text-slate-500 dark:text-slate-400">
            {title}
          </span>
          <Link href={`/${title.toLowerCase()}`} onClick={onClose}>
            <button className="font-medium text-[#F26B45] hover:underline">
              View {title} →
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-x-7 gap-y-7">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                onClick={onClose}
                className="group -m-2 block rounded-xl p-2 transition hover:bg-[#F8F5F1] dark:hover:bg-slate-800/80"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF4F2] dark:bg-slate-800">
                  <Icon size={20} className="text-[#0D5C54] dark:text-teal-400" />
                </div>
                <h4 className="mb-2 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                  {"badge" in item && item.badge && (
                    <span className="rounded-full bg-[#F26B45] px-2 py-0.5 text-[10px] text-white">
                      {item.badge}
                    </span>
                  )}
                </h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#E5DDD4] bg-[#F8F5F1] px-10 py-5 dark:border-slate-800 dark:bg-slate-800/70">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Use one product or build the full stack.
        </p>
        <Link href={buttonlink} onClick={onClose}>
          <button className="rounded-full bg-[#F26B45] px-8 py-3 font-semibold text-white transition hover:opacity-90">
            {buttonText}
          </button>
        </Link>
      </div>
    </div>
  );
}