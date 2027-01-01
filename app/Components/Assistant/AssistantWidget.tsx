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
  FiArrowUpRight,
  FiCalendar,
  FiChevronDown,
  FiChevronUp,
  FiCopy,
  FiCheck,
  FiExternalLink,
  FiGlobe,
  FiLifeBuoy,
  FiMapPin,
  FiMenu,
  FiMinus,
  FiPhone,
  FiPhoneCall,
  FiPlus,
  FiTag,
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

const MAIN_MENU_TOPICS: { id: string; label: string; questions: string[] }[] = [
  {
    id: "numbers",
    label: "Local Numbers",
    questions: [
      "How do I get a local number?",
      "What number types are available?",
      "Can I choose a city or area code?",
      "How does number verification work?",
    ],
  },
  {
    id: "countries",
    label: "Countries",
    questions: [
      "Which countries do you support?",
      "Can I get a number outside my country?",
      "Is my country available for a local number?",
    ],
  },
  {
    id: "plans",
    label: "Plans & Pricing",
    questions: [
      "What plans do you offer?",
      "How much does pricing cost?",
      "What is included in the Free plan?",
      "Do you offer annual billing?",
    ],
  },
  {
    id: "calling",
    label: "Calling & Video",
    questions: [
      "How does cloud calling work?",
      "Can I make video calls?",
      "Do I need a desk phone to use Zoiko Local?",
    ],
  },
  {
    id: "receptionist",
    label: "AI Receptionist",
    questions: [
      "What does the AI Receptionist do?",
      "Can the AI Receptionist take messages and route calls?",
      "Is the AI Receptionist included in plans?",
    ],
  },
  {
    id: "support",
    label: "Human Support",
    questions: [
      "How do I contact support?",
      "Can I talk to sales?",
      "I need help getting started",
    ],
  },
];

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
  return (response.suggestions ?? []).slice(0, 6);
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
    const bullet = trimmed.match(/^[-â€¢]\s+(.*)$/);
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
  const [menuTopic, setMenuTopic] = useState<string | null>(null);
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const panelId = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSendRef = useRef<{ payload: MessageRequest; userText: string } | null>(null);
  const [canRetry, setCanRetry] = useState(false);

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
    async (payload: MessageRequest, userText: string, opts?: { skipUserAppend?: boolean }) => {
      if (sending) return;
      lastSendRef.current = { payload, userText };
    setCanRetry(true);
      setBanner(null);
      setMenuOpen(false);
      const s = await ensureSession();
      if (!s) return;
      setSending(true);
      if (userText && !opts?.skipUserAppend) setTurns((prev) => [...prev, { role: "user", text: userText }]);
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
    if (s.kind === "text") {
      void send({ text: s.value, client_message_id: crypto.randomUUID() }, s.label === "Try again" ? s.value : s.label);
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
    setMenuTopic(null);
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

  void activeCards;
  void activeSuggestions;
  const iconProps = { size: 18, "aria-hidden": true as const };
  const menuCards = [
    { key: "numbers", icon: <FiMapPin {...iconProps} />, title: "Find a local number", subtitle: "Search by country or area", onClick: () => void send({ intent_id: "NUMBER_DISCOVERY", client_message_id: crypto.randomUUID() }, "Find a local number") },
    { key: "countries", icon: <FiGlobe {...iconProps} />, title: "Check country availability", subtitle: "Markets & eligibility", onClick: () => void send({ text: "Which countries do you support?", client_message_id: crypto.randomUUID() }, "Which countries do you support?") },
    { key: "plans", icon: <FiTag {...iconProps} />, title: "Compare plans", subtitle: "Find your best fit", onClick: () => void send({ intent_id: "PLANS_OVERVIEW", client_message_id: crypto.randomUUID() }, "Compare plans") },
    { key: "receptionist", icon: <FiCalendar {...iconProps} />, title: "Explore AI Receptionist", subtitle: "Never miss an opportunity", onClick: () => void send({ intent_id: "RECEPTIONIST_OVERVIEW", client_message_id: crypto.randomUUID() }, "Explore AI Receptionist") },
    { key: "calling", icon: <FiPhoneCall {...iconProps} />, title: "Calling & video", subtitle: "Stay connected", onClick: () => void send({ intent_id: "CALLING_OVERVIEW", client_message_id: crypto.randomUUID() }, "Calling & video") },
    { key: "support", icon: <FiLifeBuoy {...iconProps} />, title: "Talk to our team", subtitle: "Get personal guidance", onClick: () => void send({ intent_id: "CONTACT_HANDOFF", client_message_id: crypto.randomUUID() }, "Talk to our team") },
  ];

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open chat"
          aria-haspopup="dialog"
          aria-expanded={false}
          className="fixed bottom-5 right-5 z-[80] inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6660] shadow-[0_10px_28px_rgba(15,102,96,0.35)] transition-transform hover:scale-[1.03] hover:bg-[#0B5853] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6660]"
        >
          <Image src="/zoiko-local-icon.svg" alt="Zoiko Local" width={34} height={34} className="h-9 w-9 rounded-full" unoptimized />
        </button>
      )}

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Zoiko Local Assistant"
          className="fixed inset-0 z-[90] flex flex-col bg-[#F7F8F7] text-[#263B38] shadow-2xl sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(860px,calc(100vh-2.5rem))] sm:w-[min(660px,calc(100vw-2rem))] sm:rounded-[24px] sm:border sm:border-[#DCE8E5]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#0A5A55] bg-[#0F6660] px-4 py-3 text-white sm:rounded-t-[24px]">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/95 shadow-sm">
                <Image src="/zoiko-local-icon.svg" alt="Zoiko Local" width={28} height={28} className="h-7 w-7" unoptimized />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold leading-5">Zoiko Local Assistant</p>
                <p className="truncate text-[12px] text-white/80">Ask about numbers, calling &amp; AI Receptionist</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => { void startNewChat(); }} aria-label="New chat" title="New chat" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <FiPlus size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Minimize chat" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <FiMinus size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <FiX size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable messages */}
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5" aria-label="Chat messages" aria-live="polite">
            <div className="mb-4 flex justify-center">
              <span className="rounded-full bg-[#EDF1EF] px-3 py-1 text-[11px] font-medium text-[#6A7A77]">Today · Welcome</span>
            </div>

            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#0F6660] text-white shadow-sm">
                <Image src="/zoiko-local-icon.svg" alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px]" />
              </div>
              <div className="max-w-[88%] sm:max-w-[82%]">
                <div className="rounded-2xl rounded-tl-md border border-[#E5EBE9] bg-[#F4F7F6] px-4 py-4 text-[14px] leading-7 text-[#3E4E4C] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                  <p className="text-[16px] font-semibold text-[#163D39]">Welcome to Zoiko Local <span aria-hidden="true">✦</span></p>
                  <p className="mt-2">{welcomeText}</p>
                </div>
                <p className="mt-1 pl-1 text-[11px] text-[#82918D]">Zoiko Local Assistant</p>
              </div>
            </div>

            {!hasTurns && (
              <div className="mt-5">
                <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A9794]">How can I help?</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {/* eslint-disable-next-line react-hooks/refs -- menuCards is render-local data, not a ref */}
                  {menuCards.map((card) => (
                      <button
                        key={card.key}
                        type="button"
                        disabled={sending}
                        onClick={card.onClick}
                        className="group flex min-h-[74px] items-center gap-3 rounded-2xl border border-[#DCE7E4] bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-[#BFD7D2] hover:shadow-[0_6px_18px_rgba(15,102,96,0.06)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6660] disabled:opacity-60"
                      >
                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F3F7F6] text-[#0F6660]">
                          {card.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold leading-5 text-[#1F3634]">{card.title}</span>
                          <span className="mt-0.5 block text-[12px] leading-4 text-[#7C8B89]">{card.subtitle}</span>
                        </span>
                        <FiArrowUpRight size={16} aria-hidden="true" className="flex-shrink-0 text-[#96A6A3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F6660]" />
                      </button>
                    ))}
                </div>
              </div>
            )}



            <div className="mt-5 space-y-4">
              {turns.map((turn, i) =>
                turn.role === "user" ? (
                  <div key={`u-${i}`} className="flex justify-end">
                    <div className="max-w-[82%] sm:max-w-[74%]">
                      <div className="rounded-2xl rounded-tr-md bg-[#0F6660] px-4 py-3 text-[14px] leading-6 text-white shadow-sm">{turn.text}</div>
                    </div>
                  </div>
                ) : (
                  <div key={`a-${i}`} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#0F6660] text-white shadow-sm">
                      <Image src="/zoiko-local-icon.svg" alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px]" />
                    </div>
                    <div className="min-w-0 max-w-[88%] sm:max-w-[82%]">
                      <div className="rounded-2xl rounded-tl-md border border-[#E5EBE9] bg-[#F4F7F6] px-4 py-3 text-[14px] leading-7 text-[#3E4E4C] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                        <div className="space-y-1">{renderMessageText(turn.response.text)}</div>

                        {turn.response.plan_cards && turn.response.plan_cards.length > 0 && (
                          <div className="mt-3 grid grid-cols-1 gap-3">
                            {turn.response.plan_cards.map((plan) => (
                              <div key={plan.plan_code} className={`rounded-2xl border p-4 ${plan.recommended ? "border-[#0F6660] bg-[#F4FAF9] ring-1 ring-[#0F6660]/15" : "border-[#DCE7E4] bg-white"}`}>
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6A7A77]">{plan.name}{plan.recommended ? <span className="ml-2 rounded-full bg-[#0F6660] px-2 py-0.5 text-[10px] font-bold text-white">Recommended</span> : null}</p>
                                    {plan.monthly_price ? <p className="mt-1 text-lg font-semibold text-[#163D39]">{plan.monthly_price}<span className="ml-1 text-[12px] font-normal text-[#6A7A77]">/ month</span></p> : <p className="mt-1 text-sm font-semibold text-[#163D39]">{plan.price_note || "Contact sales for pricing"}</p>}
                                  </div>
                                </div>
                                {plan.tagline ? <p className="mt-2 text-[12px] leading-5 text-[#52625F]">{plan.tagline}</p> : null}
                                {plan.features?.length > 0 && <ul className="mt-3 space-y-1.5">{plan.features.slice(0, 4).map((f) => <li key={f} className="flex gap-2 text-[12px] text-[#52625F]"><span className="mt-[7px] h-1 w-1 flex-shrink-0 rounded-full bg-[#0F6660]" />{f}</li>)}</ul>}
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {plan.secondary_url && plan.secondary_url.startsWith("prompt:") && (
                                    <button type="button" disabled={sending} onClick={() => { const prompt = plan.secondary_url!.slice("prompt:".length); void send({ text: prompt, client_message_id: crypto.randomUUID() }, prompt); }} className="inline-flex min-h-[36px] items-center rounded-xl border border-[#D5E3E0] bg-white px-3 py-2 text-[11px] font-semibold text-[#0F6660] hover:bg-[#F1F7F5] disabled:opacity-60">{plan.secondary_label || "View details"}</button>
                                  )}
                                  {plan.secondary_url && !plan.secondary_url.startsWith("prompt:") && (
                                    <a href={plan.secondary_url} className="inline-flex min-h-[36px] items-center rounded-xl border border-[#D5E3E0] bg-white px-3 py-2 text-[11px] font-semibold text-[#0F6660] hover:bg-[#F1F7F5]">{plan.secondary_label || "View details"}</a>
                                  )}
                                  {plan.cta_url && (
                                    <a href={plan.cta_url} target={/^https?:\/\//i.test(plan.cta_url) ? "_blank" : undefined} rel={/^https?:\/\//i.test(plan.cta_url) ? "noopener" : undefined} className="inline-flex min-h-[36px] items-center rounded-xl bg-[#EA6043] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#D9543A]">{plan.cta_label || "Choose plan"}</a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {turn.response.actions?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {collapseActions(turn.response).map((action) => (
                              <a key={action.destination_key} href={action.url} target={action.external ? "_blank" : undefined} rel={action.external ? "noopener" : undefined} className={action.style === "primary" ? "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0F6660] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B5853]" : "inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D5E3E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F6660] hover:bg-[#F1F7F5]"}>
                                <span>{action.label}</span>
                                <FiExternalLink aria-hidden="true" size={13} className="flex-shrink-0" />
                                {action.external && <span className="sr-only">(opens in a new tab)</span>}
                              </a>
                            ))}
                          </div>
                        )}

                        {turn.response.suggestions?.filter((s) => !isRepetitiveSuggestion(s, turn.response)).length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {turn.response.suggestions!.filter((s) => !isRepetitiveSuggestion(s, turn.response)).map((s) => (
                              <button key={`${s.kind}-${s.value}`} type="button" disabled={sending} onClick={() => submitSelection(s)} className="inline-flex min-h-[34px] items-center rounded-full border border-[#BFD7D2] bg-[#EAF4F2] px-3 py-1.5 text-[11px] font-semibold text-[#0F6660] hover:bg-[#DCEDEA] disabled:opacity-60">{s.label}</button>
                            ))}
                          </div>
                        )}

                        {turn.response.sources?.length > 0 && (
                          <details className="mt-3">
                            <summary className="cursor-pointer text-[11px] font-medium text-[#82918D] hover:text-[#0F6660]">Sources</summary>
                            <ul className="mt-2 space-y-1.5">
                              {turn.response.sources.map((s) => (
                                <li key={s.slug} className="text-[11px] text-[#52625F]">
                                  <a href={s.canonical_url} target={/^https?:\/\//i.test(s.canonical_url) ? "_blank" : undefined} rel={/^https?:\/\//i.test(s.canonical_url) ? "noopener" : undefined} className="underline decoration-[#C9D8D5] underline-offset-2 hover:text-[#0F6660]">{s.title}</a>
                                </li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </div>
                      <p className="mt-1 pl-1 text-[11px] text-[#82918D]">Zoiko Local Assistant</p>
                    </div>
                  </div>
                )
              )}

              {sending && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#0F6660] text-white shadow-sm">
                    <Image src="/zoiko-local-icon.svg" alt="" width={18} height={18} unoptimized className="h-[18px] w-[18px]" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md border border-[#E5EBE9] bg-[#F4F7F6] px-4 py-3 text-[13px] text-[#6A7A77]">Typing...</div>
                </div>
              )}

            <div className="mt-4 rounded-2xl border border-[#BFD7D2] bg-[#F7FBFA] p-3 shadow-[0_1px_2px_rgba(15,102,96,0.05)]">
              <button type="button" onClick={() => setShowMainMenu((v) => !v)} className="flex w-full items-center justify-between gap-2 text-left" aria-expanded={showMainMenu} aria-controls={`${panelId}-main-menu`}>
                <span className="inline-flex items-center rounded-full bg-[#0F6660] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">Main menu</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#0F6660]" aria-hidden="true">{showMainMenu ? <FiChevronUp size={18} /> : <FiChevronDown size={18} />}</span>
              </button>
              {showMainMenu && (
                <div id={`${panelId}-main-menu`} className="mt-3">
                  <div className="flex flex-wrap gap-2">
                    {MAIN_MENU_TOPICS.map((topic) => (
                      <button key={topic.id} type="button" disabled={sending} onClick={() => setMenuTopic((prev) => prev === topic.id ? null : topic.id)} className={`inline-flex min-h-[36px] items-center rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors ${menuTopic === topic.id ? "border-[#0F6660] bg-[#0F6660] text-white" : "border-[#D5E3E0] bg-[#FBFCFB] text-[#0F6660] hover:bg-[#F1F7F5]"}`}>{topic.label}</button>
                    ))}
                  </div>
                  <div className="mt-3">
                    <p className="mb-2 text-[12px] font-medium text-[#52625F]">{menuTopic ? "Suggested questions" : "Suggested topics"}</p>
                    <div className="flex flex-col gap-2">
                      {(menuTopic ? (MAIN_MENU_TOPICS.find((t) => t.id === menuTopic)?.questions ?? []) : ["Which countries do you support?", "What plans do you offer?", "How does cloud calling work?"]).map((q) => (
                        <button key={q} type="button" disabled={sending} onClick={() => void send({ text: q, client_message_id: crypto.randomUUID() }, q)} className="min-h-[40px] rounded-xl border border-[#D5E3E0] bg-[#FBFCFB] px-3 py-2 text-left text-[12px] font-medium text-[#0F6660] hover:bg-[#F1F7F5] disabled:opacity-60">{q}</button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            </div>
          </div>
          {/* Footer */}
          <div className="border-t border-[#DCE7E4] bg-white px-4 py-3 sm:rounded-b-[24px] sm:px-5">
            {banner && (
              <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">
                <div>{banner}</div>
                {canRetry && (
                  <button type="button" disabled={sending} onClick={() => { const last = lastSendRef.current; if (!last) return; void send(last.payload, last.userText, { skipUserAppend: true }); }} className="mt-2 inline-flex min-h-[32px] items-center rounded-lg bg-[#0F6660] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0B5853] disabled:opacity-60">Retry</button>
                )}
              </div>
            )}

            <form onSubmit={onSubmit} className="flex items-end gap-2">
              <div className="relative flex-1">
                <label htmlFor={`${panelId}-input`} className="sr-only">Message Zoiko Local Assistant</label>
                <textarea
                  ref={inputRef}
                  id={`${panelId}-input`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  rows={1}
                  maxLength={MAX_TEXT}
                  placeholder="Ask about phone numbers, calling, or plans..."
                  className="max-h-28 min-h-[48px] w-full resize-none rounded-2xl border border-[#D7E4E1] bg-[#FBFCFB] px-4 py-3 pr-12 text-[14px] leading-5 text-[#263B38] placeholder:text-[#9AA7A4] focus:border-[#9FC5BE] focus:outline-none focus:ring-2 focus:ring-[#DCEDEA]"
                />
                <button type="button" onClick={() => setMenuOpen((p) => !p)} aria-label="More options" aria-expanded={menuOpen} className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6A7A77] hover:bg-[#F1F5F4] hover:text-[#0F6660]" title="More options">
                  <span className="text-[18px] leading-none">⋯</span>
                </button>
              </div>
              <button type="submit" disabled={sending || !input.trim()} aria-label="Send message" className="inline-flex h-[48px] w-[48px] flex-shrink-0 items-center justify-center rounded-2xl bg-[#EA6043] text-white shadow-sm transition-colors hover:bg-[#D9543A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6043] disabled:cursor-not-allowed disabled:bg-[#E8CFC8]">
                <FiArrowUp size={18} aria-hidden="true" />
              </button>
            </form>

            {menuOpen && (
              <div className="mt-2 flex flex-wrap gap-2 rounded-xl border border-[#E3EAE8] bg-[#F8FAF9] p-2 text-[11px]">
                <button type="button" onClick={() => { setMenuOpen(false); setShowMainMenu(true); }} className="rounded-lg px-2.5 py-1.5 font-semibold text-[#0F6660] hover:bg-[#EDF4F2]">Main menu</button>
                <button type="button" onClick={() => { setMenuOpen(false); void startNewChat(); }} className="rounded-lg px-2.5 py-1.5 text-[#52625F] hover:bg-[#EDF4F2]">New chat</button>
                <button type="button" onClick={() => { setMenuOpen(false); setPrivacyOpen((v) => !v); }} className="rounded-lg px-2.5 py-1.5 text-[#52625F] hover:bg-[#EDF4F2]">Cookie settings</button>
                <button type="button" onClick={async () => { if (!session || sessionBusy) return; setSessionBusy(true); try { await endAssistantSession(session); } catch {} setSession(null); setTurns([]); setBanner(null); setMenuOpen(false); setSessionBusy(false); }} className="rounded-lg px-2.5 py-1.5 text-[#52625F] hover:bg-[#EDF4F2]">End &amp; clear</button>
                <span className="ml-auto self-center px-2 text-[#82918D]">{input.length}/{MAX_TEXT}</span>
              </div>
            )}

            {privacyOpen && (
              <div className="mt-2 rounded-xl border border-[#DCE8E5] bg-[#F7FAF9] p-3 text-[10px] leading-5 text-[#52625F]">
                <p className="font-semibold text-[#263B38]">Privacy &amp; cookie settings</p>
                <p className="mt-1">This chatbot uses only essential service communication to respond to your messages. It does not set optional analytics, advertising, or tracking cookies, and it does not store chat data in browser storage.</p>
                <p className="mt-2">Optional website technologies (if any) are managed by the website&apos;s cookie controls. You can review details in our <a href="/zoiko-local-privacy-policy" className="underline underline-offset-2 hover:text-[#0F6660]">Privacy Policy</a>.</p>
                <button type="button" onClick={() => setPrivacyOpen(false)} className="mt-2 font-semibold text-[#0F6660] underline underline-offset-2">Close</button>
              </div>
            )}

            <div className="mt-2.5 flex items-center justify-between gap-3 text-[10px] text-[#82918D]">
              <p className="min-w-0 truncate">AI assistant · Responses may require verification.</p>
              <button type="button" onClick={() => void send({ intent_id: "CONTACT_HANDOFF", client_message_id: crypto.randomUUID() }, "Talk to a person")} disabled={sending} className="flex-shrink-0 font-medium text-[#52625F] hover:text-[#0F6660] disabled:opacity-60">
                Talk to a person <span aria-hidden="true">↗</span>
              </button>
            </div>

            <div className="mt-2 flex items-center gap-3 text-[10px] text-[#82918D] sm:hidden">
              <button type="button" onClick={() => setPrivacyOpen((v) => !v)} className="hover:text-[#0F6660]">Privacy</button>
              <button type="button" onClick={() => void send({ intent_id: "CONTACT_HANDOFF", client_message_id: crypto.randomUUID() }, "Talk to our team")} disabled={sending} className="hover:text-[#0F6660] disabled:opacity-60">Human support</button>
              <a href="/contact-support#support-form" className="hover:text-[#0F6660]">Help Center</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


