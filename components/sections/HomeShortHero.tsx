"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  AudioLines,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Pause,
  PhoneCall,
  Play,
  Scissors,
  Snowflake,
} from "lucide-react";
import pages from "@/lib/industries.json";
import { SARA_PRICE_LINE } from "@/lib/constants/pricing";
import { sampleLines, sampleNote } from "@/lib/sara-demo";
import "./sara.css";

/**
 * The photo, sample call and note for each trade. `slug` picks the recording
 * and its words from industries.json. Only trades with a callback recording
 * belong here: the older samples end with Sara booking a job, which she can't
 * do for customers yet.
 */
const industries = [
  {
    id: "plumbing",
    slug: "plumbers",
    name: "Plumbing",
    icon: Droplets,
    note: ["Leaking kitchen tap, Richmond", "Please call back tomorrow morning"],
  },
  {
    id: "hvac",
    slug: "hvac",
    name: "Heating & AC",
    icon: Snowflake,
    note: ["Split system service", "Friday afternoon would suit"],
  },
  {
    id: "carpet",
    slug: "cleaners",
    name: "Cleaning",
    icon: Sparkles,
    note: ["End-of-lease clean, two bedrooms", "Please call back with a quote"],
  },
  {
    id: "salon",
    slug: "salons",
    name: "Hair salon",
    icon: Scissors,
    note: ["Colour appointment", "Saturday morning, if possible"],
  },
  {
    id: "dental",
    slug: "dentists",
    name: "Dental clinic",
    icon: HeartPulse,
    note: ["Check-up, first visit", "Thursday morning would suit"],
  },
];
function IndustryTrack({
  index,
  choose,
  touching,
  setTouching,
}: {
  index: number;
  choose: (i: number) => void;
  touching: boolean;
  setTouching: (value: boolean) => void;
}) {
  const picker = useRef<HTMLDivElement>(null);
  function centerIndustry(position: number) {
    const row = picker.current;
    const button = row?.children[position] as HTMLButtonElement | undefined;
    if (!row || !button || !row.clientWidth) return;
    // Scroll just the picker. Changing the hero must never move the page.
    row.scrollTo({
      left: button.offsetLeft + (button.offsetWidth - row.clientWidth) / 2,
    });
  }

  useEffect(() => {
    centerIndustry(index);
    const observer = new ResizeObserver(() => centerIndustry(index));
    observer.observe(picker.current!);
    return () => observer.disconnect();
  }, [index]);

  // Wait for native snapping to finish, including momentum after finger lift.
  const selectCenteredIndustry = useEffectEvent(() => {
    const row = picker.current;
    if (!row?.clientWidth || touching) return;

    const center = row.scrollLeft + row.clientWidth / 2;
    const next = Array.from(row.querySelectorAll("button")).findIndex(
      (button) =>
        Math.abs(button.offsetLeft + button.offsetWidth / 2 - center) <= 2,
    );
    // Autoplay and button taps already selected their destination. Calling
    // choose again here would pause autoplay and restart the scroll.
    if (next !== -1 && next !== index) choose(next);
  });

  useEffect(() => {
    const row = picker.current!;
    const settle = () => selectCenteredIndustry();
    if ("onscrollend" in window) {
      row.addEventListener("scrollend", settle);
      return () => row.removeEventListener("scrollend", settle);
    }

    // Older mobile browsers do not fire scrollend.
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 140);
    };
    row.addEventListener("scroll", schedule);
    row.addEventListener("touchend", schedule);
    return () => {
      window.clearTimeout(timer);
      row.removeEventListener("scroll", schedule);
      row.removeEventListener("touchend", schedule);
    };
  }, []);

  return (
    <div
      ref={picker}
      className="sara-picker-track"
      onTouchStart={() => setTouching(true)}
      onTouchEnd={() => setTouching(false)}
      onTouchCancel={() => setTouching(false)}
    >
      {industries.map((item, i) => (
        <button
          key={item.id}
          aria-pressed={index === i}
          onClick={() => (i === index ? centerIndustry(i) : choose(i))}
        >
          <item.icon size={19} />
          {item.name}
        </button>
      ))}
    </div>
  );
}

export default function HomeShortHero() {
  const [index, setIndex] = useState(0);
  const industry = industries[index];
  const [previous, setPrevious] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [touching, setTouching] = useState(false);
  const continuePlayback = useRef(false);
  const stage = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const page = pages.find((p) => p.slug === industry.slug)!;
  const [job, callback] = industry.note;
  const sampleSection = useRef<HTMLElement>(null);
  const sampleControl = useRef<HTMLButtonElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(motion.matches);
    updateMotion();
    motion.addEventListener("change", updateMotion);
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.45;
        sync();
      },
      { threshold: 0.45 },
    );
    observer.observe(stage.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);

  // Load only the upcoming photo and wait for it before changing the copy.
  useEffect(() => {
    if (!visible || paused || reduced || playing || touching) return;
    const next = (index + 1) % industries.length;
    const photo = new window.Image();
    photo.fetchPriority = "low";
    photo.src = "/sara/" + industries[next].id + ".webp";
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        await photo.decode();
      } catch {
        return;
      }
      if (cancelled || !audio.current?.paused) return;
      setPrevious(index);
      setIndex(next);
      setTime(0);
      setDuration(0);
      setError(false);
    }, 6500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [index, visible, paused, reduced, playing, touching]);

  function choose(next: number, fromPlayer = false) {
    setPaused(true);
    if (next === index) return;
    continuePlayback.current = fromPlayer && audio.current?.paused === false;
    audio.current?.pause();
    setTime(0);
    setDuration(0);
    setPlaying(false);
    setError(false);
    setPrevious(index);
    setIndex(next);
  }

  // A change in the player continues an active call with the new recording.
  // Browsing while paused never starts sound.
  useEffect(() => {
    const player = audio.current;
    if (!player || !continuePlayback.current) return;
    continuePlayback.current = false;
    const source = player.src;
    void player.play().catch((reason) => {
      if (player.src === source && reason.name !== "AbortError") setError(true);
    });
  }, [index]);

  function toggleFromHero() {
    if (audio.current?.paused) {
      if (window.location.hash !== "#talk-to-sara") {
        window.history.pushState(null, "", "#talk-to-sara");
      }
      sampleSection.current?.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
      sampleControl.current?.focus({ preventScroll: true });
    }
    void toggle();
  }

  async function toggle() {
    setPaused(true);
    const player = audio.current!;
    if (!player.paused) {
      player.pause();
      return;
    }
    setError(false);
    try {
      await player.play();
    } catch (reason) {
      if (!(reason instanceof DOMException && reason.name === "AbortError"))
        setError(true);
    }
  }
  const Control = playing ? Pause : Play;
  const label = playing
    ? "Pause sample"
    : time > 0 && time < duration
      ? "Resume sample"
      : "Hear a sample call";
  return (
    <div className="sara-home" id="home">
      <audio
        ref={audio}
        preload="none"
        src={"/sara/" + industry.slug + ".mp3"}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      />
      <section
        ref={stage}
        className="sara-stage"
        aria-label="AI receptionist by industry"
        aria-roledescription="carousel"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            choose(
              (index +
                (event.key === "ArrowRight" ? 1 : -1) +
                industries.length) %
                industries.length,
            );
          }
        }}
        onFocus={(event) => {
          if (
            event.target.matches(":focus-visible") &&
            !event.target.closest(".industry-rotation")
          )
            setPaused(true);
        }}
        onTouchStart={(event) => {
          const t = event.touches[0];
          touch.current =
            event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          setTouching(true);
        }}
        onTouchCancel={() => {
          touch.current = null;
          setTouching(false);
        }}
        onTouchEnd={(event) => {
          setTouching(false);
          if (!touch.current) return;
          const t = event.changedTouches[0],
            dx = t.clientX - touch.current.x,
            dy = t.clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5)
            choose(
              (index + (dx < 0 ? 1 : -1) + industries.length) %
                industries.length,
            );
        }}
      >
        {previous !== null && !reduced && (
          <Image
            className="sara-photo"
            src={"/sara/" + industries[previous].id + ".webp"}
            alt=""
            width={1100}
            height={1100}
            unoptimized
          />
        )}
        <Image
          key={industry.id}
          className={previous === null ? "sara-photo" : "sara-photo sara-enter"}
          src={"/sara/" + industry.id + ".webp"}
          alt=""
          width={1100}
          height={1100}
          priority={previous === null}
          loading={previous === null ? undefined : "eager"}
          unoptimized
        />
        <div className="container-site sara-frame">
          <div className="sara-copy">
            <div className="industry-line">
              <span className="sara-kicker">
                <AudioLines aria-hidden="true" /> AI receptionist for plumbers
                and small service businesses
              </span>
              {!reduced && (
                <button
                  type="button"
                  className="industry-rotation"
                  aria-label={
                    paused
                      ? "Resume industry slideshow"
                      : "Pause industry slideshow"
                  }
                  disabled={playing}
                  onClick={() => setPaused((value) => !value)}
                >
                  {paused ? (
                    <Play size={14} fill="currentColor" />
                  ) : (
                    <Pause size={14} fill="currentColor" />
                  )}
                  {index + 1} / {industries.length}
                </button>
              )}
            </div>
            <h1 className="sara-headline">
              An AI receptionist for the calls <span>you can’t answer</span>
            </h1>
            <p>
              When you’re busy, Sara picks up, asks what the caller needs and
              sends you a note. You ring back already knowing the job, the
              suburb and the best time to call.
            </p>
            <div className="sara-actions">
              <button onClick={toggleFromHero} aria-controls="talk-to-sara">
                <Control size={18} fill="currentColor" />
                {label}
              </button>
              <a href="#try-sara">
                Try it with your business name <ArrowUpRight size={18} />
              </a>
            </div>
            <Link className="sara-price" href="/pricing">
              {SARA_PRICE_LINE}
            </Link>
            {error && (
              <p role="alert">
                Audio unavailable.{" "}
                <a href="#talk-to-sara">Read the transcript</a>
              </p>
            )}
          </div>
          <a
            className="sara-receipt"
            href="#talk-to-sara"
            onClick={() => setPaused(true)}
          >
            <Image
              src="/sara/phone.webp"
              width={88}
              height={88}
              alt=""
              unoptimized
            />
            <div
              key={industry.id}
              className={previous === null ? undefined : "receipt-enter"}
            >
              <small>{playing ? "Playing sample" : "Example note"}</small>
              <strong>{job}</strong>
              <span>
                <PhoneCall size={16} />
                {callback}
              </span>
            </div>
          </a>
        </div>
      </section>
      <div
        className="container-site sara-picker"
        role="group"
        aria-label="Choose your industry"
      >
        <b>See your business</b>
        <IndustryTrack
          index={index}
          choose={choose}
          touching={touching}
          setTouching={setTouching}
        />
      </div>
      <div id="while-you-work" />
      <section
        ref={sampleSection}
        id="talk-to-sara"
        className="sara-listen"
        aria-labelledby="sample-heading"
      >
        <h2 id="sample-heading">Hear Sara in action</h2>
        <nav
          className="container-site sara-picker demo-picker"
          aria-label="Choose a sample call by industry"
        >
          <IndustryTrack
            index={index}
            choose={(next) => choose(next, true)}
            touching={touching}
            setTouching={setTouching}
          />
        </nav>
        <div className="container-site">
          <div>
            <small id="sample-context" role="status">
              {industry.name} ·{" "}
              {playing
                ? "Playing sample call"
                : time > 0 && time < duration
                  ? "Sample paused"
                  : "Sample call"}
            </small>

            <Image
              src="/sara/orb.webp"
              width={260}
              height={260}
              unoptimized
              alt=""
              data-playing={playing}
            />
            <div className="sara-actions">
              <button
                ref={sampleControl}
                onClick={toggle}
                aria-describedby="sample-context"
              >
                <Control size={18} fill="currentColor" />
                {label}
              </button>
            </div>
            {error && (
              <p role="alert">
                Audio unavailable. You can still read the transcript.
              </p>
            )}
            {duration > 0 && (
              <input
                aria-label="Seek through sample"
                type="range"
                min={0}
                max={duration}
                step=".1"
                value={time}
                onChange={(e) =>
                  (audio.current!.currentTime = Number(e.target.value))
                }
              />
            )}
            <p className="sara-sample-note">{sampleNote}</p>
          </div>
          <div
            className="sara-script"
            role="region"
            aria-label="Sample call transcript"
            tabIndex={0}
          >
            <h3>Call transcript</h3>
            {sampleLines(page).map((line, i) => (
              <p key={line}>
                <b>{i % 2 ? "Caller" : "Sara"}</b>
                {line}
              </p>
            ))}
            <strong>
              <CheckCircle2 size={18} /> Your note: {page.summary}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}
