"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import {
  AudioLines,
  ArrowUpRight,
  Car,
  Sparkles,
  CheckCircle2,
  Dumbbell,
  HeartPulse,
  Pause,
  Play,
  Scissors,
  Snowflake,
} from "lucide-react";
import { SARA_BUSINESS_DEMOS } from "@/lib/constants/saraDemo";
import "./sara.css";

const industries = [
  {
    id: "salon",
    name: "Hair salon",
    icon: Scissors,
    lead: "Keep styling.",
    result: "Sara books the next cut.",
  },
  {
    id: "dental",
    name: "Dental clinic",
    icon: HeartPulse,
    lead: "Focus on care.",
    result: "Sara books the next visit.",
  },
  {
    id: "hvac",
    name: "Heating & AC",
    icon: Snowflake,
    lead: "Stay on the job.",
    result: "Sara books the next visit.",
  },
  {
    id: "gym",
    name: "Fitness studio",
    icon: Dumbbell,
    lead: "Keep coaching.",
    result: "Sara books the next tour.",
  },
  {
    id: "car-wash",
    name: "Auto detailing",
    icon: Car,
    lead: "Keep polishing.",
    result: "Sara books the next detail.",
  },
  {
    id: "carpet",
    name: "Carpet cleaning",
    icon: Sparkles,
    lead: "Keep cleaning.",
    result: "Sara books the next job.",
  },
];
export default function HomeShortHero() {
  const [industry, select] = useState(industries[0]);
  const demo = SARA_BUSINESS_DEMOS.find((d) => d.id === industry.id)!;
  const [service, slot, note] = demo.confirmation.lines;
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const active = demo.turns.filter((turn) => turn.at <= time).length - 1;
  async function toggle() {
    const player = audio.current!;
    if (!player.paused) {
      player.pause();
      return;
    }
    setError(false);
    try {
      await player.play();
    } catch {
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
        src={demo.audioSrc}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
      />
      <section className="sara-stage">
        <Image
          className="sara-photo"
          src={"/sara/" + industry.id + ".webp"}
          alt=""
          width={1100}
          height={1100}
          priority
          unoptimized
        />
        <div className="container-site sara-frame">
          <div className="sara-copy">
            <small>
              <AudioLines /> 24/7 AI receptionist
            </small>
            <h1>
              {industry.lead} <span>{industry.result}</span>
            </h1>
            <p>
              When you can’t pick up, Sara answers questions, checks your
              calendar and texts a booking confirmation.
            </p>
            <div className="sara-actions">
              <button onClick={toggle}>
                <Control size={18} fill="currentColor" />
                {label}
              </button>
              <a href="#create-receptionist">
                Try your site <ArrowUpRight size={18} />
              </a>
            </div>
            {error && (
              <p role="alert">
                Audio unavailable.{" "}
                <a href="#talk-to-sara">Read the transcript</a>
              </p>
            )}
          </div>
          <a className="sara-receipt" href="#talk-to-sara">
            <Image
              src="/sara/phone.webp"
              width={88}
              height={88}
              alt=""
              unoptimized
            />
            <div>
              <small>{playing ? "Playing sample" : "Example booking"}</small>
              <strong>{service.split(" — ")[1]}</strong>
              <span>
                <CheckCircle2 size={16} />
                {slot}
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
        {industries.map((item) => (
          <button
            key={item.id}
            aria-pressed={industry === item}
            onClick={() => {
              if (item === industry) return;
              audio.current?.pause();
              setTime(0);
              setDuration(0);
              setPlaying(false);
              setError(false);
              select(item);
            }}
          >
            <item.icon size={19} />
            {item.name}
          </button>
        ))}
      </div>
      <section id="while-you-work" className="container-site sara-steps">
        <h2>What happens while you work?</h2>
        <div>
          {[
            ["phone", "Sara picks up", demo.turns[0].text],
            ["calendar", "She finds a time", service + " · " + slot],
            ["sms", "The customer gets a text", note],
          ].map(([src, title, body]) => (
            <article key={src}>
              <Image
                width={170}
                height={170}
                src={"/sara/" + src + ".webp"}
                unoptimized
                alt=""
              />
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="talk-to-sara" className="sara-listen">
        <div className="container-site">
          <div>
            <small>{industry.name} · Sample call</small>
            <h2>Hear Sara in action</h2>
            <Image
              src="/sara/orb.webp"
              width={260}
              height={260}
              unoptimized
              alt=""
              data-playing={playing}
            />
            <div className="sara-actions">
              <button onClick={toggle}>
                <Control size={18} fill="currentColor" />
                {label}
              </button>
            </div>
            {error && (
              <p role="alert">
                Audio unavailable. Read the conversation below.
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
          </div>
          <div className="sara-script">
            {demo.turns.map((turn, i) => (
              <p key={turn.at} aria-current={time > 0 && active === i}>
                <b>{turn.speaker === "agent" ? "Sara" : "Caller"}</b>
                {turn.text}
              </p>
            ))}
            <strong>
              <CheckCircle2 size={18} /> {demo.confirmation.title} · {slot}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}
