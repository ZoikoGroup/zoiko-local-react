"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  FiArrowUp,
  FiChevronDown,
  FiCopy,
  FiCheck,
  FiExternalLink,
  FiMenu,
  FiMinus,
  FiPhone,
  FiPlus,
  FiX,
} from "react-icons/fi";
import {
  HiOutlineChatAlt2,
  HiOutlineGlobeAlt,
  HiOutlineSparkles,
  HiOutlineSwitchHorizontal,
  HiOutlineUserGroup,
  HiOutlineViewGrid,
} from "react-icons/hi";
import Image from "next/image";
import { ApiError } from "@/lib/api";
import {
  createAssistantSession,
  endAssistantSession,
  fetchBootstrap,
  sendAssistantMessage,
  type AssistantMessageResponse,
  type AssistantSession,
  type Bootstrap,
  type MessageRequest,
  type Suggestion,
} from "@/lib/assistant";

type Turn =
  | { role: "user"; text: string }
  | { role: "assistant"; response: AssistantMessageResponse };

const MAX_TEXT = 2000;

const FALLBACK_BOOTSTRAP: Bootstrap = {
  enabled: true,
  assistant_name: "Zoiko Local Assistant",
  ai_disclosure: "AI assistant for general guidance.",
  safety_notice: "Do not share passwords, OTPs, or payment details.",
  content_version: "local-fallback",
  supported_locales: ["en-US"],
  default_locale: "en-US",
  privacy_url: "/privacy-policy",
  actions: [
    { intent_id: "NUMBER_DISCOVERY", title: "Find a local number", description: "Search by country or area." },
    { intent_id: "RECEPTIONIST_OVERVIEW", title: "Explore the AI Receptionist", description: "Never miss an opportunity." },
    { intent_id: "CALLING_OVERVIEW", title: "How calling works", description: "Stay connected." },
    { intent_id: "PLANS_OVERVIEW", title: "Plans & pricing", description: "Find your best fit." },
    { intent_id: "ACTIVATION_GUIDE", title: "Get started", description: "Set up in a few steps." },
    { intent_id: "CONTACT_HANDOFF", title: "Talk to a person", description: "Get personal guidance." },
  ],
};

const QUICK_CARDS: Record<
  string,
  { title: string; description: string; icon: typeof HiOutlineGlobeAlt }
> = {
  NUMBER_DISCOVERY: {
    title: "Find a local number",
    description: "Search by country or area.",
    icon: HiOutlineGlobeAlt,
  },
  GLOBAL_COVERAGE: {
    title: "Check country availability",
    description: "Markets and eligibility.",
    icon: HiOutlineSwitchHorizontal,
  },
  PLANS_OVERVIEW: {
    title: "Compare plans",
    description: "Find your best fit.",
    icon: HiOutlineViewGrid,
  },
  RECEPTIONIST_OVERVIEW: {
    title: "Explore AI Receptionist",
    description: "Never miss an opportunity.",
    icon: HiOutlineSparkles,
  },
  CALLING_OVERVIEW: {
    title: "Calling & video",
    description: "Stay connected.",
    icon: HiOutlineChatAlt2,
  },
  CONTACT_HANDOFF: {
    title: "Talk to our team",
    description: "Get personal guidance.",
    icon: HiOutlineUserGroup,
  },
  ACTIVATION_GUIDE: {
    title: "Get started",
    description: "Set up in a few steps.",
    icon: FiPhone,
  },
};


type DisplayAction = {
  label: string;
  destination_key: string;
  url: string;
  external: boolean;
  style: "primary" | "secondary";
};

const DESTINATION_LABELS: Record<string, string> = {
  GET_LOCAL_NUMBER: "Get a local number",
  GLOBAL_COVERAGE: "See global coverage",
  CLOUD_CALLING: "Explore calling",
  CLOUD_VIDEO: "Explore video meetings",
  AI_RECEPTIONIST: "Explore AI Receptionist",
  PRICING: "See plans & pricing",
  GET_STARTED: "Get started",
  CONTACT_SALES: "Talk to sales",
  CONTACT_SUPPORT: "Contact support",
  NUMBER_PORTING: "Number porting guide",
  EMERGENCY_CALLING: "Emergency calling info",
  PRIVACY_POLICY: "Privacy policy",
};


function primaryCtaLabel(response: AssistantMessageResponse): string | null {
  switch (response.intent_id) {
    case "NUMBER_DISCOVERY":
      return "Choose a local number";
    case "PLANS_OVERVIEW":
      return "View all plans";
    case "RECEPTIONIST_OVERVIEW":
      return "Explore AI Receptionist";
    case "CALLING_OVERVIEW":
      return "Explore calling";
    case "ACTIVATION_GUIDE":
      return "Start setup";
    case "CONTACT_HANDOFF":
      return "Talk to sales";
    default:
      return null;
  }
}

function collapseActions(response: AssistantMessageResponse): DisplayAction[] {
  const byKey = new Map(
    response.actions.map((a) => [a.destination_key, a.url])
  );
  const chosen: DisplayAction[] = [];
  const add = (key: string, style: "primary" | "secondary", label?: string) => {
    const url = byKey.get(key);
    if (!url || chosen.some((a) => a.destination_key === key)) return;
    chosen.push({
      destination_key: key,
      url,
      external: /^https?:\/\//i.test(url),
      style,
      label: label ?? DESTINATION_LABELS[key] ?? key,
    });
  };
  const intent = response.intent_id;
  const primaryKey =
    intent === "NUMBER_DISCOVERY"
      ? "GET_LOCAL_NUMBER"
      : intent === "PLANS_OVERVIEW"
      ? "PRICING"
      : intent === "RECEPTIONIST_OVERVIEW"
      ? "AI_RECEPTIONIST"
      : intent === "CALLING_OVERVIEW"
      ? "CLOUD_CALLING"
      : intent === "ACTIVATION_GUIDE"
      ? "GET_STARTED"
      : intent === "CONTACT_HANDOFF"
      ? "CONTACT_SALES"
      : response.actions.find((a) => a.style === "primary")?.destination_key ??
        response.actions[0]?.destination_key;
  if (primaryKey) add(primaryKey, "primary", primaryCtaLabel(response) ?? undefined);
  for (const a of response.actions) {
    if (chosen.length >= 2) break;
    add(a.destination_key, "secondary");
  }
  return chosen;
}

function suggestionsFor(response: AssistantMessageResponse): Suggestion[] {
  return (response.suggestions ?? []).slice(0, 3);
}

function isRepetitiveSuggestion(s: Suggestion, response: AssistantMessageResponse): boolean {
  if (s.kind === "country" || s.kind === "customer_type") return false;
  const label = s.label.trim().toLowerCase();
  const intent = (response.intent_id ?? "").toLowerCase();
  if (s.kind === "intent" && s.value.toLowerCase() === intent) return true;
  return (response.actions ?? []).some((a) => {
    const actionLabel = (DESTINATION_LABELS[a.destination_key] ?? a.destination_key)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    const sug = label.replace(/[^a-z0-9]+/g, " ").trim();
    return sug.length > 3 && (actionLabel.includes(sug) || sug.includes(actionLabel));
  });
}

function resolveErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = err.message || "";
    if (detail.includes("SESSION_MESSAGE_LIMIT_REACHED")) {
      return "This chat has reached its message limit. Please start a new chat.";
    }
    if (detail.includes("ASSISTANT_SESSION_RATE_LIMITED")) {
      return "You're sending messages a bit quickly. Please wait a moment and try again.";
    }
    if (err.status >= 500) {
      return "I'm having trouble right now. Please try again in a moment or use one of the options below.";
    }
    if (detail && !detail.startsWith("Assistant service error")) return detail;
  }
  return "Something went wrong. Please try again, or start a new chat.";
}

function timeLabel(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-[#123533] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function renderMessageText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <span key={i} className="block h-2" aria-hidden="true" />;
    }
    const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numbered) {
      return (
        <span key={i} className="mt-2 flex items-baseline gap-1.5 first:mt-0">
          <span className="font-semibold text-[#07574F] dark:text-teal-300">
            {numbered[1]}.
          </span>
          <span className="min-w-0 flex-1 font-semibold">
            {renderInline(numbered[2])}
          </span>
        </span>
      );
    }
    const bullet = trimmed.match(/^[-•]\s+(.*)$/);
    if (bullet) {
      return (
        <span key={i} className="mt-1 flex gap-1.5 pl-1">
          <span
            aria-hidden="true"
            className="mt-[8px] h-1 w-1 flex-shrink-0 rounded-full bg-[#0F6660] dark:bg-teal-400"
          />
          <span className="min-w-0 flex-1">{renderInline(bullet[1])}</span>
        </span>
      );
    }
    return (
      <span key={i} className="block">
        {renderInline(trimmed)}
      </span>
    );
  });
}

export default function AssistantWidget() {
  const [bootstrap, setBootstrap] = useState<Bootstrap | null>(null);
  const [open, setOpen] = useState(false);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [session, setSession] = useState<AssistantSession | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionBusy, setSessionBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const panelId = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchBootstrap()
      .then((b) => {
        if (mounted) setBootstrap(b);
      })
      .catch(() => {
        if (mounted) setBootstrap(FALLBACK_BOOTSTRAP);
      })
      .finally(() => {
        if (mounted) setLoadingBootstrap(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, sending, open]);

  const ensureSession = useCallback(async (): Promise<AssistantSession | null> => {
    if (session) return session;
    try {
      const next = await createAssistantSession(
        typeof window !== "undefined" ? window.location.pathname : undefined
      );
      setSession(next);
      return next;
    } catch (err) {
      setBanner(resolveErrorMessage(err));
      return null;
    }
  }, [session]);

  const send = useCallback(
    async (payload: MessageRequest, userText: string) => {
      if (sending) return;
      setBanner(null);
      setMenuOpen(false);
      const s = await ensureSession();
      if (!s) return;
      setSending(true);
      if (userText) setTurns((prev) => [...prev, { role: "user", text: userText }]);
      try {
        const res = await sendAssistantMessage(s, payload);
        setTurns((prev) => [...prev, { role: "assistant", response: res }]);
      } catch (err) {
        setBanner(resolveErrorMessage(err));
      } finally {
        setSending(false);
      }
    },
    [ensureSession, sending]
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    if (text.length > MAX_TEXT) {
      setBanner(`Please keep your message under ${MAX_TEXT} characters.`);
      return;
    }
    setInput("");
    void send({ text, client_message_id: crypto.randomUUID() }, text);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const text = input.trim();
      if (!text || sending) return;
      if (text.length > MAX_TEXT) {
        setBanner(`Please keep your message under ${MAX_TEXT} characters.`);
        return;
      }
      setInput("");
      void send({ text, client_message_id: crypto.randomUUID() }, text);
    }
  };

  const submitSelection = (s: Suggestion) => {
    if (sending) return;
    if (s.kind === "intent") {
      void send({ intent_id: s.value, client_message_id: crypto.randomUUID() }, s.label);
      return;
    }
    const selection =
      s.kind === "country"
        ? { country_code: s.value }
        : { customer_type: s.value };
    void send({ selection, client_message_id: crypto.randomUUID() }, s.label);
  };

  const startNewChat = async () => {
    const current = session;
    setSession(null);
    setTurns([]);
    setBanner(null);
    setInput("");
    setMenuOpen(false);
    setPrivacyOpen(false);
    setCopiedIndex(null);
    if (current) {
      try { await endAssistantSession(current); } catch {}
    }
  };

  if (loadingBootstrap || !bootstrap || !bootstrap.enabled) return null;

  const welcomeText =
    "I can help you explore local numbers, countries, plans, calling, video, and AI Receptionist. What would you like to do?";
  const activeCards = (bootstrap.actions.length ? bootstrap.actions : FALLBACK_BOOTSTRAP.actions)
    .slice(0, 6)
    .map((a) => ({
      ...a,
      meta: QUICK_CARDS[a.intent_id] ?? {
        title: a.title,
        description: a.description || "Get help with this topic.",
        icon: HiOutlineChatAlt2,
      },
    }));

  const hasTurns = turns.length > 0;
  const lastTurn = turns[turns.length - 1];
  const activeSuggestions =
    lastTurn && lastTurn.role === "assistant"
      ? suggestionsFor(lastTurn.response).filter((s) => !isRepetitiveSuggestion(s, lastTurn.response))
      : [];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close Zoiko Local Assistant chat" : "Open Zoiko Local Assistant chat"}
        title={open ? "Close chat" : "Chat with Zoiko Local"}
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#07574F] text-white shadow-[0_14px_34px_rgba(7,87,79,0.35)] transition-all hover:scale-[1.03] hover:bg-[#064A43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F]"
      >
        {open ? (
          <FiX size={22} aria-hidden="true" />
        ) : (
          <Image
            src="/zoiko-local-icon.svg"
            alt=""
            width={30}
            height={30}
            priority
            unoptimized
            className="h-8 w-8 rounded-full"
          />
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Zoiko Local Assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[min(78vh,680px)] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[24px] border border-[#DCE8E5] bg-[#F7F6F2] shadow-[0_24px_70px_rgba(12,35,32,0.22)] dark:border-slate-700 dark:bg-slate-900 sm:right-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#07574F] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/12 ring-1 ring-white/15">
                <Image
                  src="/zoiko-local-icon.svg"
                  alt=""
                  width={26}
                  height={26}
                  unoptimized
                  className="h-7 w-7"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold leading-tight tracking-[-0.01em]">
                  Zoiko Local Assistant
                </p>
                <p className="mt-0.5 truncate text-[11px] text-white/75">
                  Ask about numbers, calling &amp; AI Receptionist
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={startNewChat}
                aria-label="Start a new chat"
                title="New chat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <FiPlus size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize chat"
                title="Minimize"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <FiMinus size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                }}
                aria-label="Close chat"
                title="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <FiX size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
            aria-label="Chat messages"
            aria-live="polite"
          >
            {/* Welcome / intro */}
            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#07574F] text-white shadow-sm">
                <Image src="/zoiko-local-icon.svg" alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px]" />
              </div>
              <div className="max-w-[88%]">
                <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[13px] leading-6 text-[#263B38] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-[#E6ECEA] dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
                  <p className="font-semibold text-[#07574F] dark:text-teal-300">
                    Welcome to Zoiko Local <span aria-hidden="true">✦</span>
                  </p>
                  <p className="mt-1.5 text-[#52625F] dark:text-slate-300">
                    {welcomeText}
                  </p>
                </div>
                <p className="mt-1 pl-1 text-[10px] text-[#82918D]">Zoiko Local Assistant</p>
              </div>
            </div>

            {/* Quick action cards */}
            {!hasTurns && (
              <div className="mt-4">
                <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#82918D]">
                  Quick actions
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {activeCards.map((card) => {
                    const Icon = card.meta.icon;
                    return (
                      <button
                        key={card.intent_id}
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void send(
                            { intent_id: card.intent_id, client_message_id: crypto.randomUUID() },
                            card.meta.title
                          )
                        }
                        className="group flex min-h-[84px] flex-col items-start rounded-2xl border border-[#E3EAE8] bg-white p-3 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-[1px] hover:border-[#BFD7D2] hover:shadow-[0_8px_20px_rgba(7,87,79,0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600"
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2EF] text-[#07574F] transition-colors group-hover:bg-[#DCEDEA] dark:bg-slate-700 dark:text-teal-300">
                          <Icon size={16} aria-hidden="true" />
                        </span>
                        <span className="mt-2 text-[12px] font-semibold leading-4 text-[#263B38] dark:text-slate-100">
                          {card.meta.title}
                        </span>
                        <span className="mt-1 text-[10px] leading-4 text-[#82918D] dark:text-slate-400">
                          {card.meta.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Turns */}
            <div className="mt-4 space-y-4">
              {turns.map((turn, i) =>
                turn.role === "user" ? (
                  <div key={`u-${i}`} className="flex justify-end">
                    <div className="max-w-[82%]">
                      <div className="rounded-2xl rounded-tr-md bg-[#07574F] px-4 py-2.5 text-[13px] leading-6 text-white shadow-sm">
                        {turn.text}
                      </div>
                      <p className="mt-1 pr-1 text-right text-[10px] text-[#82918D]">{timeLabel()}</p>
                    </div>
                  </div>
                ) : (
                  <div key={`a-${i}`} className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#07574F] text-white shadow-sm">
                      <Image src="/zoiko-local-icon.svg" alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px]" />
                    </div>
                    <div className="min-w-0 max-w-[88%]">
                      <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[13px] leading-6 text-[#263B38] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-[#E6ECEA] dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
                        <div>{renderMessageText(turn.response.text)}</div>

                        {turn.response.plan_cards && turn.response.plan_cards.length > 0 && (
                          <div className="mt-3 -mx-1 flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
                            {turn.response.plan_cards.map((plan) => (
                              <div
                                key={plan.plan_code}
                                className={`${turn.response.plan_cards!.length === 1 ? "min-w-[260px] max-w-full w-full" : "min-w-[250px] max-w-[280px]"} snap-start flex-shrink-0 rounded-2xl border p-3.5 shadow-sm ${
                                  plan.recommended
                                    ? "border-[#0F6660] bg-[#F4FAF8] ring-1 ring-[#0F6660]/15 dark:border-teal-500 dark:bg-slate-900"
                                    : "border-[#E3EAE8] bg-white dark:border-slate-700 dark:bg-slate-900"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-[14px] font-bold text-[#123533] dark:text-white">{plan.name}</p>
                                    {plan.best_for ? (
                                      <p className="mt-1 text-[10px] leading-4 text-[#6A7C78] dark:text-slate-400">{plan.best_for}</p>
                                    ) : null}
                                  </div>
                                  {plan.recommended ? (
                                    <span className="rounded-full bg-[#07574F] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">Recommended</span>
                                  ) : plan.is_free_trial ? (
                                    <span className="rounded-full bg-[#EEF5F3] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#07574F] dark:bg-slate-700 dark:text-teal-200">Free trial</span>
                                  ) : null}
                                </div>

                                <div className="mt-3 rounded-xl bg-[#F7FAF9] px-3 py-2 dark:bg-slate-800/80">
                                  <div className="flex items-end gap-1">
                                    <span className="text-[20px] font-bold leading-none text-[#123533] dark:text-white">{plan.monthly_price || "See pricing"}</span>
                                    {plan.monthly_price && !/custom/i.test(plan.monthly_price) ? <span className="pb-0.5 text-[10px] text-[#6A7C78] dark:text-slate-400">/month</span> : null}
                                  </div>
                                  {plan.annual_price ? (
                                    <p className="mt-1 text-[10px] text-[#6A7C78] dark:text-slate-400">Annual: {plan.annual_price}{!/custom/i.test(plan.annual_price) ? " /year" : ""}</p>
                                  ) : null}
                                  {plan.price_note ? <p className="mt-1 text-[10px] leading-4 text-[#82918D] dark:text-slate-400">{plan.price_note}</p> : null}
                                </div>

                                <div className="mt-3 space-y-1.5 text-[11px] text-[#425553] dark:text-slate-300">
                                  {plan.users ? <p><span className="font-semibold text-[#123533] dark:text-white">Users:</span> {plan.users}</p> : null}
                                  {plan.support ? <p><span className="font-semibold text-[#123533] dark:text-white">Support:</span> {plan.support}</p> : null}
                                </div>

                                {plan.features?.length > 0 ? (
                                  <div className="mt-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#647872] dark:text-slate-400">Includes</p>
                                    <ul className="mt-1.5 space-y-1">
                                      {(turn.response.plan_cards!.length === 1 ? plan.features : plan.features.slice(0, 5)).map((feature) => (
                                        <li key={feature} className="flex gap-1.5 text-[10px] leading-4 text-[#425553] dark:text-slate-300">
                                          <span className="mt-[2px] text-[#0F6660] dark:text-teal-400">✓</span>
                                          <span>{feature}</span>
                                        </li>
                                      ))}
                                      {turn.response.plan_cards!.length > 1 && plan.features.length > 5 ? (
                                        <li className="text-[10px] text-[#82918D] dark:text-slate-400">+{plan.features.length - 5} more features</li>
                                      ) : null}
                                    </ul>
                                  </div>
                                ) : (plan.limits?.length > 0 ? (
                                  <div className="mt-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#647872] dark:text-slate-400">Limits</p>
                                    <ul className="mt-1.5 space-y-1">
                                      {plan.limits.slice(0, turn.response.plan_cards!.length === 1 ? 8 : 3).map((limit) => (
                                        <li key={limit} className="flex gap-1.5 text-[10px] leading-4 text-[#425553] dark:text-slate-300">
                                          <span className="mt-[2px] text-[#0F6660] dark:text-teal-400">•</span>
                                          <span>{limit}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ) : null)}

                                {turn.response.plan_cards!.length === 1 && plan.features?.length > 0 && plan.limits?.length > 0 && (
                                  <div className="mt-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#647872] dark:text-slate-400">Limits</p>
                                    <ul className="mt-1.5 space-y-1">
                                      {plan.limits.map((limit) => (
                                        <li key={limit} className="flex gap-1.5 text-[10px] leading-4 text-[#425553] dark:text-slate-300">
                                          <span className="mt-[2px] text-[#0F6660] dark:text-teal-400">•</span>
                                          <span>{limit}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                <div className="mt-3 flex flex-col gap-2">
                                  {plan.secondary_url ? (
                                    plan.secondary_url.startsWith("prompt:") ? (
                                      <button
                                        type="button"
                                        disabled={sending}
                                        onClick={() => {
                                          const prompt = plan.secondary_url!.slice("prompt:".length);
                                          void send({ text: prompt, client_message_id: crypto.randomUUID() }, prompt);
                                        }}
                                        className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-[#D5E3E0] bg-white px-3 py-2 text-[11px] font-semibold text-[#07574F] transition-colors hover:bg-[#F1F7F5] disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-teal-300"
                                      >
                                        {plan.secondary_label || "View details"}
                                      </button>
                                    ) : (
                                      <a href={plan.secondary_url} className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-[#D5E3E0] bg-white px-3 py-2 text-[11px] font-semibold text-[#07574F] transition-colors hover:bg-[#F1F7F5] dark:border-slate-600 dark:bg-slate-800 dark:text-teal-300">
                                        {plan.secondary_label || "View details"}
                                      </a>
                                    )
                                  ) : null}
                                  {plan.cta_url ? (
                                    <a
                                      href={plan.cta_url}
                                      target={/^https?:\/\//i.test(plan.cta_url) ? "_blank" : undefined}
                                      rel={/^https?:\/\//i.test(plan.cta_url) ? "noopener" : undefined}
                                      className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-[#EA6043] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#D9543A]"
                                    >
                                      {plan.cta_label || "Choose plan"}
                                    </a>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {turn.response.actions?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {collapseActions(turn.response).map((action) => (
                              <a
                                key={action.destination_key}
                                href={action.url}
                                target={action.external ? "_blank" : undefined}
                                rel={action.external ? "noopener" : undefined}
                                className={
                                  action.style === "primary"
                                    ? "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#EA6043] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D9543A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6043]"
                                    : "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D5E3E0] bg-[#FBFCFB] px-3.5 py-2 text-xs font-semibold text-[#07574F] transition-colors hover:bg-[#F1F7F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F] dark:border-slate-600 dark:bg-slate-900 dark:text-teal-300"
                                }
                              >
                                <span>{action.label}</span>
                                <FiExternalLink aria-hidden="true" size={13} className="flex-shrink-0" />
                                {action.external && <span className="sr-only">(opens in a new tab)</span>}
                              </a>
                            ))}
                          </div>
                        )}

                        {turn.response.sources?.length > 0 && (
                          <details className="mt-3">
                            <summary className="cursor-pointer text-[11px] font-medium text-[#82918D] hover:text-[#07574F]">
                              Sources
                            </summary>
                            <ul className="mt-2 space-y-1.5">
                              {turn.response.sources.map((s) => (
                                <li key={s.slug} className="text-[11px] text-[#52625F] dark:text-slate-400">
                                  <a
                                    href={s.canonical_url}
                                    target={/^https?:\/\//i.test(s.canonical_url) ? "_blank" : undefined}
                                    rel={/^https?:\/\//i.test(s.canonical_url) ? "noopener" : undefined}
                                    className="underline decoration-[#C9D8D5] underline-offset-2 hover:text-[#07574F]"
                                  >
                                    {s.title}
                                  </a>
                                  {s.reviewed_at ? (
                                    <span className="text-[#82918D]"> · reviewed {s.reviewed_at.slice(0, 10)}</span>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>


                      <div className="mt-1 flex items-center gap-2 pl-1 text-[10px] text-[#82918D]">
                        <span>Zoiko Local Assistant · {timeLabel()}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(turn.response.text);
                              setCopiedIndex(i);
                              setTimeout(() => setCopiedIndex((v) => (v === i ? null : v)), 1500);
                            } catch {}
                          }}
                          aria-label="Copy answer"
                          title={copiedIndex === i ? "Copied" : "Copy answer"}
                          className="inline-flex items-center gap-1 rounded px-1 py-0.5 transition-colors hover:text-[#07574F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F]"
                        >
                          {copiedIndex === i ? <FiCheck size={12} aria-hidden="true" /> : <FiCopy size={12} aria-hidden="true" />}
                          <span>{copiedIndex === i ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}

              {sending && (
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#07574F] text-white shadow-sm">
                    <Image src="/zoiko-local-icon.svg" alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px]" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 ring-1 ring-[#E6ECEA] dark:bg-slate-800 dark:ring-slate-700">
                    <div className="flex items-center gap-1.5" aria-label="Assistant is typing">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#82918D] [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#82918D] [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#82918D]" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Suggestions / footer */}
          <div className="border-t border-[#E3EAE8] bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
            {banner && (
              <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
                {banner}
              </div>
            )}

            {activeSuggestions.length > 0 && (
              <div className="mb-3">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#647872] dark:text-slate-400">
                  Suggested next
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeSuggestions.map((s) => (
                    <button
                      key={`${s.kind}-${s.value}`}
                      type="button"
                      disabled={sending}
                      onClick={() => submitSelection(s)}
                      className="inline-flex min-h-[34px] items-center rounded-full border border-[#9DBDB7] bg-[#DCEBE8] px-3 py-1.5 text-[11px] font-semibold text-[#06443F] transition-colors hover:bg-[#C9DED9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-500 dark:bg-slate-700 dark:text-teal-200 dark:hover:bg-slate-600"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasTurns && bootstrap.actions.length > 0 && (
              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen((p) => !p)}
                  aria-expanded={menuOpen}
                  aria-controls={`${panelId}-main-menu`}
                  className="inline-flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl bg-[#07574F] px-4 py-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white shadow-[0_6px_16px_rgba(7,87,79,0.28)] ring-2 ring-[#BFE0D9] transition-all hover:bg-[#0A6B62] hover:shadow-[0_8px_20px_rgba(7,87,79,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F] dark:bg-teal-600 dark:ring-teal-400/30 dark:hover:bg-teal-500"
                >
                  <span className="inline-flex items-center gap-2">
                    <FiMenu size={15} aria-hidden="true" />
                    {menuOpen ? "Hide main menu" : "Main menu"}
                  </span>
                  <FiChevronDown size={16} aria-hidden="true" className={`transition-transform ${menuOpen ? "rotate-180" : ""}`} />
                </button>
                {menuOpen && (
                  <div id={`${panelId}-main-menu`} className="mt-2 flex flex-wrap gap-1.5">
                    {(bootstrap.actions.length ? bootstrap.actions : FALLBACK_BOOTSTRAP.actions).map((a) => (
                      <button
                        key={a.intent_id}
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void send(
                            { intent_id: a.intent_id, client_message_id: crypto.randomUUID() },
                            a.title
                          )
                        }
                        className="inline-flex min-h-[34px] items-center rounded-full border border-[#B7D1CC] bg-[#F3F8F7] px-3 py-1.5 text-[11px] font-semibold text-[#06443F] transition-colors hover:bg-[#DCEBE8] hover:text-[#053B36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-500 dark:bg-slate-700 dark:text-teal-100 dark:hover:bg-slate-600"
                      >
                        {a.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={onSubmit} className="flex items-end gap-2">
              <label htmlFor={`${panelId}-input`} className="sr-only">
                Message Zoiko Local Assistant
              </label>
              <textarea
                ref={inputRef}
                id={`${panelId}-input`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                maxLength={MAX_TEXT}
                placeholder="Ask about phone numbers, calling, or plans..."
                className="max-h-28 min-h-[46px] flex-1 resize-none rounded-2xl border border-[#D7E4E1] bg-[#FBFCFB] px-4 py-3 text-[13px] leading-5 text-[#263B38] placeholder:text-[#9AA7A4] focus:border-[#9FC5BE] focus:outline-none focus:ring-2 focus:ring-[#DCEDEA] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="inline-flex h-[46px] w-[46px] flex-shrink-0 items-center justify-center rounded-2xl bg-[#EA6043] text-white shadow-sm transition-colors hover:bg-[#D9543A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6043] disabled:cursor-not-allowed disabled:bg-[#E8CFC8] disabled:text-white/80 dark:disabled:bg-slate-700"
              >
                <FiArrowUp size={18} aria-hidden="true" />
              </button>
            </form>

            <div className="mt-2.5 flex items-center justify-between gap-3 text-[10px] text-[#82918D]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={startNewChat}
                  className="transition-colors hover:text-[#07574F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F]"
                >
                  New chat
                </button>
                <button
                  type="button"
                  onClick={() => void send({ intent_id: "CONTACT_HANDOFF", client_message_id: crypto.randomUUID() }, "Talk to our team")}
                  disabled={sending}
                  className="transition-colors hover:text-[#07574F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F] disabled:opacity-50"
                >
                  Human support
                </button>
                <a
                  href="/contact-support#support-form"
                  className="transition-colors hover:text-[#07574F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F]"
                >
                  Help center
                </a>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen((v) => !v)}
                  aria-expanded={privacyOpen}
                  className="transition-colors hover:text-[#07574F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07574F]"
                >
                  Cookie settings
                </button>
              </div>
              <span>{input.length}/{MAX_TEXT}</span>
            </div>

            {privacyOpen && (
              <div className="mt-2 rounded-xl border border-[#DCE8E5] bg-[#F7FAF9] p-3 text-[10px] leading-5 text-[#52625F] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <p className="font-semibold text-[#263B38] dark:text-slate-100">Privacy &amp; cookie settings</p>
                <p className="mt-1">
                  This chatbot uses only essential service communication to respond to your messages. It does not set optional
                  analytics, advertising, or tracking cookies, and it does not store chat data in browser storage.
                </p>
                <p className="mt-2">
                  Optional website technologies (if any) are managed by the website&apos;s cookie controls. You can review details in our{" "}
                  <a href="/zoiko-local-privacy-policy" className="underline underline-offset-2 hover:text-[#07574F]">Privacy Policy</a>.
                </p>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(false)}
                  className="mt-2 font-semibold text-[#07574F] underline underline-offset-2 hover:text-[#064A43] dark:text-teal-300"
                >
                  Close
                </button>
              </div>
            )}

            <p className="mt-2 text-[10px] leading-4 text-[#9AA7A4]">
              General guidance only. No passwords/OTP/payment details.{" "}
              <button
                type="button"
                onClick={async () => {
                  if (!session || sessionBusy) return;
                  setSessionBusy(true);
                  try { await endAssistantSession(session); } catch {}
                  setSession(null);
                  setTurns([]);
                  setBanner(null);
                  setSessionBusy(false);
                }}
                className="underline decoration-[#C9D8D5] underline-offset-2 hover:text-[#07574F]"
              >
                End &amp; clear
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
