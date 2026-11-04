"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  HeroIllustration,
  OnboardingDamageIllustration,
  OnboardingQueueIllustration,
  OnboardingSafetyIllustration,
} from "@/components/illustrations";
import { LOCALE_INFO, stripLocale } from "@/i18n/config";
import { useRouter, useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { SITE_NAME } from "@/lib/site";

// First-sign-in walkthrough, docs/copy-en.md 18.1. Shown once per account per
// browser: the "seen" flag is in localStorage, so a blocked storage means it
// simply shows again next time (never an error). Skippable from every screen.
// The screens are slides (shadcn Carousel, Embla): swipe with momentum and
// snapping, a soft pull at the ends, Back and Next buttons, the dots jump,
// arrow keys, mirrored right to left. Only the current slide is reachable
// (the others are inert) and a live line says which screen it is. Reduce
// Motion: the buttons, keys and dots change screens instantly
// (--motion-carousel-duration, globals.css). Pulling the sheet down still
// closes it; a sideways swipe is the carousel's (lib/sheet-drag.ts).
// Home's location ask never comes over these screens (components/my-position.ts):
// the server's HTML holds a hidden [data-onboarding-gate] for a signed-in
// member (this component is only rendered for one), and the ask waits until
// this has run and decided whether to show them (data-onboarding-checked on
// <html>, then pa:onboarding-checked), and while they are open
// (data-onboarding, cleared with pa:onboarding-closed on closing).

const SCREENS = [
  {
    Art: HeroIllustration,
    // {site} is the brand (SITE_NAME), filled in where shown.
    title: msg("Welcome to {site}"),
    text: msg("A non-profit library for gear, run by neighbours. The site itself charges nothing. It's in alpha, so things may change."),
  },
  {
    Art: OnboardingQueueIllustration,
    title: msg("Queue up, borrow, return"),
    text: msg("Add what you want to your queue. When it's your turn you have 48 hours to respond, then pick it up and bring it back."),
  },
  {
    Art: OnboardingDamageIllustration,
    title: msg("What's a damage price?"),
    text: msg("It's what you'd owe the lender if an item comes back damaged or lost. You settle it directly with them; the site never takes money."),
  },
  {
    Art: OnboardingSafetyIllustration,
    title: msg("Stay safe"),
    text: msg("You must be 18 or older. Chat through site messages only; your email is never shown to anyone."),
  },
];

// Pages (without the locale prefix) where a walkthrough would get in the way of finishing a task.
const SKIP_ON = ["/reset-password"];

const seenKey = (userId: string) => `pa:onboarded:${userId}`;

function hasSeen(userId: string) {
  try {
    return localStorage.getItem(seenKey(userId)) === "1";
  } catch {
    return false;
  }
}

function markSeen(userId: string) {
  try {
    localStorage.setItem(seenKey(userId), "1");
  } catch {
    // Storage blocked: it will show again next time, which is harmless.
  }
}

export function Onboarding({ userId }: { userId: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [api, setApi] = useState<CarouselApi>();
  const [duration, setDuration] = useState(30);
  const nextRef = useRef<HTMLButtonElement>(null);
  const dir = LOCALE_INFO[t.locale].dir;
  const total = SCREENS.length;

  useEffect(() => {
    // Storage is only readable after hydration; this effect is the earliest point.
    const root = document.documentElement;
    if (!SKIP_ON.includes(stripLocale(pathname)) && !hasSeen(userId)) {
      // Marked open now, before the ask is told the check is done (the open commit marks it too).
      root.setAttribute("data-onboarding", "");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpen(true);
    }
    if (!root.hasAttribute("data-onboarding-checked")) {
      root.setAttribute("data-onboarding-checked", "");
      window.dispatchEvent(new Event("pa:onboarding-checked"));
    }
  }, [userId, pathname]);

  // Marked from the commit that opens it (before Home's ask could look), cleared when it closes or unmounts.
  useLayoutEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.setAttribute("data-onboarding", "");
    return () => {
      root.removeAttribute("data-onboarding");
      window.dispatchEvent(new Event("pa:onboarding-closed"));
    };
  }, [open]);

  useEffect(() => {
    // The scroll duration is a Motion token (0 under Reduce Motion), read once the page is styled.
    const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-carousel-duration"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Number.isFinite(value)) setDuration(value);
  }, []);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setStep(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  function close() {
    markSeen(userId);
    setOpen(false);
  }

  function go(index: number) {
    // Back disappears on the first screen: keep focus on a visible button.
    if (index === 0 && document.activeElement?.hasAttribute("data-onboarding-back")) nextRef.current?.focus();
    api?.scrollTo(index);
  }

  const last = step === total - 1;
  const screenLabel = (n: number) => t("Screen {step} of {total}", { step: n + 1, total });

  return (
    <>
      {/* In the server's HTML: Home's location ask waits for this component to decide (see the top). */}
      <span hidden data-onboarding-gate="" />
      <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
        {/* Not the usual phone bottom sheet: full screen on phones (clear of the
            notch and home indicator), rising from the bottom like any sheet
            (globals.css, Motion); a centred card from md up. */}
        <DialogContent
          showCloseButton={false}
          aria-describedby="onboarding-text"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            nextRef.current?.focus();
          }}
          className="flex flex-col gap-0 text-base max-md:inset-0 max-md:max-h-none max-md:p-0 max-md:pt-[env(safe-area-inset-top,0px)] max-md:pr-[env(safe-area-inset-right)] max-md:pb-[max(env(safe-area-inset-bottom),1rem)] max-md:pl-[env(safe-area-inset-left)] md:max-w-md md:p-0 md:pt-[env(safe-area-inset-top,0px)] md:pr-[env(safe-area-inset-right)] md:pb-5 md:pl-[env(safe-area-inset-left)]"
        >
          {/* The whole walkthrough is the carousel region, so the arrow keys work from the dots and buttons too. */}
          <Carousel setApi={setApi} opts={{ direction: dir, duration, align: "start" }} className="flex flex-1 flex-col">
            <div className="flex items-center justify-between px-2 pt-2">
              <div role="group" aria-label={screenLabel(step)} className="flex">
                {SCREENS.map((s, i) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={screenLabel(i)}
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => go(i)}
                    className="flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      aria-hidden
                      className={`size-3 rounded-full border border-border transition-colors ${i === step ? "bg-foreground" : "bg-background"}`}
                    />
                  </button>
                ))}
              </div>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  {t("Skip")}
                </Button>
              </DialogClose>
            </div>

            <CarouselContent>
              {SCREENS.map(({ Art, title, text }, i) => {
                const current = i === step;
                // Only the current slide is the dialog's title and description; the others are out of reach.
                const Title = current ? DialogTitle : "h2";
                const Text = current ? DialogDescription : "p";
                return (
                  <CarouselItem key={title} aria-label={screenLabel(i)} inert={!current} className="flex flex-col justify-center gap-6 py-6 pe-6 ps-10">
                    {/* The illustration's frame takes the light theme (theme-light), so in dark mode it looks as in light mode. */}
                    <div className="theme-light mx-auto w-full max-w-72 rounded-lg border border-border bg-muted p-3">
                      <Art className="h-auto w-full" />
                    </div>
                    <div className="space-y-3 text-center">
                      <Title className="text-3xl font-bold">{t.rich(title, { site: <bdi>{SITE_NAME}</bdi> })}</Title>
                      <Text id={current ? "onboarding-text" : undefined} className="text-lg font-medium text-foreground">
                        {t(text)}
                      </Text>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            {/* Which screen, then its title (two phrases, no joining punctuation to translate). */}
            <p aria-live="polite" className="sr-only">
              <span>{screenLabel(step)}</span> <span>{t.rich(SCREENS[step].title, { site: <bdi>{SITE_NAME}</bdi> })}</span>
            </p>

            <div className="mt-auto flex gap-3 px-6">
              {/* Kept in place (invisible, out of reach) on the first screen, so Next never jumps in size. */}
              <Button
                type="button"
                variant="outline"
                size="lg"
                data-onboarding-back=""
                className={`flex-1 ${step === 0 ? "invisible" : ""}`}
                onClick={() => go(step - 1)}
              >
                {t("Back")}
              </Button>
              <Button
                ref={nextRef}
                type="button"
                size="lg"
                className="flex-1"
                onClick={() => {
                  if (!last) return go(step + 1);
                  close();
                  // Already on Home: just close (a push would add a second Home entry and drop a search).
                  if (stripLocale(pathname) !== "/") router.push("/");
                }}
              >
                {last ? t("Start browsing") : t("Next")}
              </Button>
            </div>
          </Carousel>
        </DialogContent>
      </Dialog>
    </>
  );
}
