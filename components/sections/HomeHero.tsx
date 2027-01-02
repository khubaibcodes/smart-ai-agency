"use client";

import { useRef } from "react";
import { Play } from "lucide-react";
import { HOME_HERO } from "@/lib/constants/home";
import { SARA_OFFER_LINE, SARA_PRICE_LINE } from "@/lib/constants/pricing";
import SaraVideo, { type SaraVideoHandle } from "./SaraVideo";
import "./home.css";

/** What Sara does, in one line and one film. */
export default function HomeHero() {
  const film = useRef<SaraVideoHandle>(null);

  return (
    <section className="home-hero" id="home" aria-labelledby="hero-heading">
      <div className="home-hero-grid">
        <div className="home-hero-copy">
          <h1 id="hero-heading">
            {HOME_HERO.headline[0]} <span>{HOME_HERO.headline[1]}</span>
          </h1>
          <p className="home-hero-lead">{HOME_HERO.subline}</p>
          <div className="home-hero-actions">
            <button
              type="button"
              className="btn-square btn-slip"
              aria-controls="film"
              onClick={() => {
                document.getElementById("film")?.scrollIntoView({ block: "nearest" });
                film.current?.start();
              }}
            >
              <Play aria-hidden="true" fill="currentColor" />
              {HOME_HERO.cta}
            </button>
            <a className="btn-square btn-ghost" href="#talk-to-sara">
              Hear a call
            </a>
          </div>
        </div>
        <SaraVideo ref={film} />
      </div>
      <a className="tear-strip" href="#pricing">
        <span className="tear-strip-inner">
          <b>{SARA_OFFER_LINE}</b>
          <span>{SARA_PRICE_LINE}</span>
          <u>See the plans</u>
        </span>
      </a>
    </section>
  );
}
