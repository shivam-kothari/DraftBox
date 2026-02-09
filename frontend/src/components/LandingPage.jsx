import { motion } from "framer-motion";

const ABOUT_SECTIONS = [
  {
    label: "WHAT WE DO",
    body: "Turn one idea into polished LinkedIn and Twitter drafts. Pick a tone, hit generate, and refine until it’s ready to ship.",
  },
  {
    label: "HOW IT WORKS",
    body: "Enter your idea, choose a tone—Professional, Witty, Urgent, Empathetic, or Informative—and get two drafts in seconds. Edit and refine with natural instructions.",
  },
  {
    label: "WHY DRAFTBOX",
    body: "Built for people who care about how they sound. No fluff, no templates—just you, your idea, and drafts that match your voice.",
  },
];

/** Ghost cards: only in left/right margins so they never overlap center text. */
const GHOST_CARDS = [
  { platform: "in", text: "Just shipped v2. 🚀 Grateful for the team and everyone who gave feedback along the way.", x: "6%", y: "10%", accent: "blue" },
  { platform: "𝕏", text: "Hot take: consistency > virality. ✨", x: "80%", y: "14%", accent: "yellow" },
  { platform: "in", text: "5 lessons from scaling content this year: ship often, listen to your audience, double down on what works, cut the rest, and have a system. 📈", x: "82%", y: "52%", accent: "green" },
  { platform: "𝕏", text: "Thread: How we 10x'd our reach 🔥", x: "4%", y: "58%", accent: "blue" },
  { platform: "in", text: "Idea of the week: ship in public. Share the process, not just the outcome. It builds trust and keeps you accountable. 💡", x: "14%", y: "6%", accent: "yellow" },
  { platform: "𝕏", text: "Draft → Edit → Ship. That's it. ✍️", x: "10%", y: "72%", accent: "green" },
  { platform: "in", text: "Building in public isn't easy, but it's worth it. You learn faster and the right people find you. 🌟", x: "84%", y: "38%", accent: "blue" },
  { platform: "𝕏", text: "One tip that changed my writing: say it out loud before you post. 🎯", x: "18%", y: "32%", accent: "yellow" },
  { platform: "in", text: "Content strategy that actually works: one idea, multiple formats, consistent voice. No magic—just systems. 📌", x: "78%", y: "70%", accent: "green" },
  { platform: "𝕏", text: "Stop overthinking. Just post. ⚡️", x: "16%", y: "26%", accent: "blue" },
  { platform: "in", text: "From idea to post in 10 minutes. Here's the framework we use every time. 🧵", x: "8%", y: "44%", accent: "green" },
  { platform: "𝕏", text: "Your best post is the next one. Keep going. 📝", x: "86%", y: "80%", accent: "yellow" },
  { platform: "in", text: "Weekly wins > perfectionism. Ship something small every week and compound. ✅", x: "12%", y: "64%", accent: "green" },
  { platform: "𝕏", text: "Ship it. Then improve. 🎉", x: "80%", y: "22%", accent: "blue" },
];

const ACCENT_STYLES = {
  blue: { borderLeft: "3px solid #3B82F6", bg: "#FFFFFF" },
  green: { borderLeft: "3px solid #22C55E", bg: "#FFFFFF" },
  yellow: { borderLeft: "3px solid #EAB308", bg: "#FFFBEB" },
};

const floatVariants = (delay, duration, yOffset) => ({
  initial: { y: 0 },
  animate: {
    y: [0, yOffset, 0],
    transition: { duration, delay, repeat: Infinity, repeatType: "reverse" },
  },
});

/**
 * Landing: hero + about sections, thin typography, soft gradient blurs, floating posts in background.
 */
export function LandingPage({ sectionRef, heroX, aboutX, opacity }) {
  return (
    <motion.section
      ref={sectionRef}
      className="relative z-10 flex min-h-screen items-center justify-center overflow-hidden"
      style={{ opacity }}
    >
      {/* Ghost cards + overlay only; grey background is global in App so it never fades */}
      {/* Social mosaic: floating post cards (left/right margins only) */}
      <div className="absolute inset-0" aria-hidden="true">
        {GHOST_CARDS.map((card, i) => {
          const duration = 8 + (i % 5);
          const delay = i * 0.35;
          const yOffset = (i % 3 === 0 ? 1 : -1) * (10 + (i % 4) * 5);
          const accentStyle = ACCENT_STYLES[card.accent] || ACCENT_STYLES.blue;
          return (
            <motion.div
              key={i}
              className="absolute w-[140px] max-w-[180px] rounded-lg border border-[#E5E7EB] p-2.5 shadow-md"
              style={{
                left: card.x,
                top: card.y,
                backgroundColor: accentStyle.bg,
                borderLeft: accentStyle.borderLeft,
              }}
              variants={floatVariants(delay, duration, yOffset)}
              initial="initial"
              animate="animate"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span
                  className="font-mono text-[9px] font-bold"
                  style={{ color: card.platform === "in" ? "#0A66C2" : "#1D9BF0" }}
                >
                  {card.platform}
                </span>
              </div>
              <p className="font-mono text-[8px] leading-tight text-[#111827]">
                {card.text}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Slight overlay so cards stay in background */}
      <div
        className="absolute inset-0 z-[1]"
        aria-hidden="true"
        style={{ backgroundColor: "rgba(232, 230, 227, 0.3)" }}
      />

      {/* Content: hero + about (no box) */}
      <div className="relative z-[2] w-full max-w-2xl mx-auto px-8 flex flex-col items-center justify-center gap-10 py-12">
        {/* Hero — thin, uppercase, generous tracking */}
        <motion.h1
          className="font-thin text-[clamp(2.5rem,10vw,6rem)] uppercase tracking-[0.2em] text-[#111827] select-none text-center"
          style={{ fontFamily: "'Outfit', 'Manrope', sans-serif", fontWeight: 200, x: heroX }}
        >
          Draft Box
        </motion.h1>

        <div className="w-12 h-px bg-[#111827]/20" aria-hidden="true" />

        {/* About sections — thin labels + body */}
        <motion.div className="flex flex-col gap-8 w-full" style={{ x: aboutX }}>
          {ABOUT_SECTIONS.map((section, i) => (
            <div key={i} className="flex flex-col gap-2">
              <p
                className="font-thin text-xs uppercase tracking-[0.25em] text-[#111827]/70"
                style={{ fontFamily: "'Outfit', 'Manrope', sans-serif", fontWeight: 300 }}
              >
                {section.label}
              </p>
              <p
                className="font-light text-[15px] leading-relaxed text-[#111827]/90 max-w-xl"
                style={{ fontFamily: "'Outfit', 'Manrope', sans-serif", fontWeight: 300 }}
              >
                {section.body}
              </p>
              {i < ABOUT_SECTIONS.length - 1 && (
                <div className="w-8 h-px bg-[#111827]/15 mt-2" aria-hidden="true" />
              )}
            </div>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.p
          className="font-thin text-[11px] uppercase tracking-[0.2em] text-[#111827]/50 mt-4"
          style={{ fontFamily: "'Outfit', 'Manrope', sans-serif", fontWeight: 200, x: heroX }}
        >
          Scroll to start
        </motion.p>
      </div>
    </motion.section>
  );
}
