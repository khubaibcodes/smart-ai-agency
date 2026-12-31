"""Generate natural longer Talk-to-Sara demos with edge-tts neural voices."""
from __future__ import annotations

import asyncio
import json
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(r"D:\smart-ai-agency")
PUBLIC = ROOT / "public"
TMP = ROOT / "tmp-audio-natural"
FFMPEG = Path(
    r"C:\Users\Khubab Boxer\AppData\Local\Microsoft\WinGet\Packages"
    r"\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe"
)
FFPROBE = FFMPEG.with_name("ffprobe.exe")

# Neural voices — Sara = warm receptionist; caller = natural male
SARA_VOICE = "en-US-JennyNeural"
CALLER_VOICE = "en-US-GuyNeural"
# Conversational pace (not slow A–Z)
SARA_RATE = "+18%"
CALLER_RATE = "+22%"
GAP_SEC = 0.22

DEMOS = {
    "dental": {
        "label": "Dental",
        "context": "Dental practice · after hours",
        "idleHint": "After-hours dental cleaning — hear Sara handle a real booking negotiation.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "John Smith — Cleaning",
                "Tomorrow at 10:00 AM",
                "Arrive 10 minutes early · SMS sent",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hey — I'd like to book a dental cleaning. Can I come in tomorrow at 10 PM?",
                "speak": "Hey — I'd like to book a dental cleaning. Can I come in tomorrow at ten P M?",
            },
            {
                "speaker": "agent",
                "text": "Thanks for calling. We're open nine to five, so 10 at night isn't available. I do have openings tomorrow morning though.",
                "speak": "Thanks for calling. We're open nine to five, so ten at night isn't available. I do have openings tomorrow morning though.",
            },
            {
                "speaker": "caller",
                "text": "Oh right, yeah that makes sense. What about 10 AM?",
                "speak": "Oh right, yeah that makes sense. What about ten A M?",
            },
            {
                "speaker": "agent",
                "text": "Ten AM is open for a cleaning. Want me to hold that for you?",
                "speak": "Ten A M is open for a cleaning. Want me to hold that for you?",
            },
            {
                "speaker": "caller",
                "text": "Yeah, please. Name's John Smith.",
                "speak": "Yeah, please. Name's John Smith.",
            },
            {
                "speaker": "agent",
                "text": "Got it, John. You're booked tomorrow at 10 for a cleaning. Please arrive about ten minutes early — I've just texted you the confirmation and the address.",
                "speak": "Got it, John. You're booked tomorrow at ten for a cleaning. Please arrive about ten minutes early — I've just texted you the confirmation and the address.",
            },
            {
                "speaker": "caller",
                "text": "Perfect, thanks.",
                "speak": "Perfect, thanks.",
            },
            {
                "speaker": "agent",
                "text": "You're welcome. See you tomorrow.",
                "speak": "You're welcome. See you tomorrow.",
            },
        ],
    },
    "gym": {
        "label": "Gym",
        "context": "Fitness gym · after hours",
        "idleHint": "After-hours gym tour — hear Sara negotiate hours and lock the booking.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "Maya Chen — Gym tour + membership",
                "Tomorrow at 6:00 PM",
                "Arrive a few minutes early · SMS sent",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hi — I want to book a gym tour and maybe start a membership. Can I come tomorrow at 10 PM?",
                "speak": "Hi — I want to book a gym tour and maybe start a membership. Can I come tomorrow at ten P M?",
            },
            {
                "speaker": "agent",
                "text": "Thanks for calling. Tours run until eight, so ten at night won't work. I've got a trainer free tomorrow evening though.",
                "speak": "Thanks for calling. Tours run until eight, so ten at night won't work. I've got a trainer free tomorrow evening though.",
            },
            {
                "speaker": "caller",
                "text": "Okay, cool. What times do you have?",
                "speak": "Okay, cool. What times do you have?",
            },
            {
                "speaker": "agent",
                "text": "Five-thirty or six PM. Six is usually quieter if you want a proper walkthrough.",
                "speak": "Five thirty or six P M. Six is usually quieter if you want a proper walkthrough.",
            },
            {
                "speaker": "caller",
                "text": "Six PM works. I'm Maya Chen.",
                "speak": "Six P M works. I'm Maya Chen.",
            },
            {
                "speaker": "agent",
                "text": "Perfect, Maya. You're booked for a tour tomorrow at six. Come a few minutes early — I've texted the confirmation and the front-desk details.",
                "speak": "Perfect, Maya. You're booked for a tour tomorrow at six. Come a few minutes early — I've texted the confirmation and the front desk details.",
            },
            {
                "speaker": "caller",
                "text": "Awesome, thank you.",
                "speak": "Awesome, thank you.",
            },
            {
                "speaker": "agent",
                "text": "Anytime. See you tomorrow evening.",
                "speak": "Anytime. See you tomorrow evening.",
            },
        ],
    },
    "hvac": {
        "label": "HVAC",
        "context": "HVAC service · after hours",
        "idleHint": "After-hours AC call — hear Sara correct hours and book a service slot.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "Chris Rivera — AC service",
                "Tomorrow at 10:00 AM",
                "Tech window noted · SMS sent",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hey, my AC isn't cooling at all. Can someone come out tomorrow at 10 PM?",
                "speak": "Hey, my A C isn't cooling at all. Can someone come out tomorrow at ten P M?",
            },
            {
                "speaker": "agent",
                "text": "Sorry you're dealing with that. Service calls run nine to five, so ten at night isn't a bookable slot. I can get someone out tomorrow during the day.",
                "speak": "Sorry you're dealing with that. Service calls run nine to five, so ten at night isn't a bookable slot. I can get someone out tomorrow during the day.",
            },
            {
                "speaker": "caller",
                "text": "Alright — what about tomorrow morning then?",
                "speak": "Alright — what about tomorrow morning then?",
            },
            {
                "speaker": "agent",
                "text": "I've got ten AM open for an AC service call. Shall I book that?",
                "speak": "I've got ten A M open for an A C service call. Shall I book that?",
            },
            {
                "speaker": "caller",
                "text": "Yes please. Chris Rivera.",
                "speak": "Yes please. Chris Rivera.",
            },
            {
                "speaker": "agent",
                "text": "Booked, Chris. Tech is down for ten AM tomorrow. I've texted the confirmation — they'll call when they're about twenty minutes out.",
                "speak": "Booked, Chris. Tech is down for ten A M tomorrow. I've texted the confirmation — they'll call when they're about twenty minutes out.",
            },
            {
                "speaker": "caller",
                "text": "Great, appreciate it.",
                "speak": "Great, appreciate it.",
            },
            {
                "speaker": "agent",
                "text": "You're welcome. Hang tight until tomorrow.",
                "speak": "You're welcome. Hang tight until tomorrow.",
            },
        ],
    },
    "car-wash": {
        "label": "Car Wash",
        "context": "Car wash · after hours",
        "idleHint": "After-hours detailing call — hear Sara fix the time and book a bay.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "Alex Morgan — Full detail",
                "Tomorrow at 11:00 AM",
                "Bay reserved · SMS sent",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hi — I need a full detail on my SUV. Can I bring it in tomorrow at 10 PM?",
                "speak": "Hi — I need a full detail on my S U V. Can I bring it in tomorrow at ten P M?",
            },
            {
                "speaker": "agent",
                "text": "Thanks for calling. We're open eight to six, so ten at night isn't available. I can get you a bay tomorrow morning though.",
                "speak": "Thanks for calling. We're open eight to six, so ten at night isn't available. I can get you a bay tomorrow morning though.",
            },
            {
                "speaker": "caller",
                "text": "Okay. What about eleven AM?",
                "speak": "Okay. What about eleven A M?",
            },
            {
                "speaker": "agent",
                "text": "Eleven is open for a full detail. Want me to reserve that bay?",
                "speak": "Eleven is open for a full detail. Want me to reserve that bay?",
            },
            {
                "speaker": "caller",
                "text": "Yes please. Alex Morgan.",
                "speak": "Yes please. Alex Morgan.",
            },
            {
                "speaker": "agent",
                "text": "Booked, Alex. Full detail tomorrow at eleven. Plan on about two hours — I've texted the confirmation and the bay entrance notes.",
                "speak": "Booked, Alex. Full detail tomorrow at eleven. Plan on about two hours — I've texted the confirmation and the bay entrance notes.",
            },
            {
                "speaker": "caller",
                "text": "Sounds good, thanks.",
                "speak": "Sounds good, thanks.",
            },
            {
                "speaker": "agent",
                "text": "You're welcome. See you tomorrow.",
                "speak": "You're welcome. See you tomorrow.",
            },
        ],
    },
    "carpet": {
        "label": "Carpet Cleaner",
        "context": "Carpet cleaning · after hours",
        "idleHint": "After-hours carpet call — hear Sara negotiate hours and book a visit.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "Priya Patel — Living room + hallway",
                "Tomorrow at 1:00 PM",
                "Tech notes · SMS sent",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hey — I need the carpets cleaned. Can someone come tomorrow at 10 PM?",
                "speak": "Hey — I need the carpets cleaned. Can someone come tomorrow at ten P M?",
            },
            {
                "speaker": "agent",
                "text": "Thanks for calling. Our techs finish by six, so ten at night isn't a bookable slot. I can schedule a daytime visit tomorrow.",
                "speak": "Thanks for calling. Our techs finish by six, so ten at night isn't a bookable slot. I can schedule a daytime visit tomorrow.",
            },
            {
                "speaker": "caller",
                "text": "Alright — do you have anything after lunch?",
                "speak": "Alright — do you have anything after lunch?",
            },
            {
                "speaker": "agent",
                "text": "One PM is open for living room and hallway. Shall I book that?",
                "speak": "One P M is open for living room and hallway. Shall I book that?",
            },
            {
                "speaker": "caller",
                "text": "Yes. Priya Patel.",
                "speak": "Yes. Priya Patel.",
            },
            {
                "speaker": "agent",
                "text": "Booked, Priya. Carpet clean tomorrow at one. Please clear small furniture if you can — I've texted the confirmation.",
                "speak": "Booked, Priya. Carpet clean tomorrow at one. Please clear small furniture if you can — I've texted the confirmation.",
            },
            {
                "speaker": "caller",
                "text": "Will do, thank you.",
                "speak": "Will do, thank you.",
            },
            {
                "speaker": "agent",
                "text": "You're welcome. See you tomorrow afternoon.",
                "speak": "You're welcome. See you tomorrow afternoon.",
            },
        ],
    },
    "salon": {
        "label": "Salon",
        "context": "Hair salon · after hours",
        "idleHint": "After-hours salon call — hear Sara correct hours and book a cut.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "Sam Torres — Haircut + style",
                "Tomorrow at 2:00 PM",
                "Stylist reserved · SMS sent",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hi — I need a haircut. Can I come in tomorrow at 10 PM?",
                "speak": "Hi — I need a haircut. Can I come in tomorrow at ten P M?",
            },
            {
                "speaker": "agent",
                "text": "Thanks for calling. We close at seven, so ten at night isn't available. I do have openings tomorrow afternoon.",
                "speak": "Thanks for calling. We close at seven, so ten at night isn't available. I do have openings tomorrow afternoon.",
            },
            {
                "speaker": "caller",
                "text": "Cool. What about two PM?",
                "speak": "Cool. What about two P M?",
            },
            {
                "speaker": "agent",
                "text": "Two is open for a cut and style. Want me to hold that?",
                "speak": "Two is open for a cut and style. Want me to hold that?",
            },
            {
                "speaker": "caller",
                "text": "Yes please. Sam Torres.",
                "speak": "Yes please. Sam Torres.",
            },
            {
                "speaker": "agent",
                "text": "Got it, Sam. You're booked tomorrow at two. Please arrive five minutes early — I've texted the confirmation.",
                "speak": "Got it, Sam. You're booked tomorrow at two. Please arrive five minutes early — I've texted the confirmation.",
            },
            {
                "speaker": "caller",
                "text": "Perfect, thanks so much.",
                "speak": "Perfect, thanks so much.",
            },
            {
                "speaker": "agent",
                "text": "You're welcome. See you tomorrow.",
                "speak": "You're welcome. See you tomorrow.",
            },
        ],
    },
    "plumbing": {
        "label": "Plumbing",
        "context": "Plumbing · plumber on a job",
        "idleHint": "A leaking tap while the plumber is on a job — hear Sara book the visit.",
        "confirmation": {
            "title": "Booking confirmed",
            "lines": [
                "Ben Carter — Leaking kitchen tap",
                "Tomorrow at 2:30 PM",
                "Suburb and problem noted",
            ],
        },
        "turns": [
            {
                "speaker": "caller",
                "text": "Hi — my kitchen tap won't stop dripping. Can someone come and look at it tomorrow?",
                "speak": "Hi — my kitchen tap won't stop dripping. Can someone come and look at it tomorrow?",
            },
            {
                "speaker": "agent",
                "text": "Thanks for calling. Sorry about the drip. Which suburb are you in, and does it still leak when the tap is off?",
                "speak": "Thanks for calling. Sorry about the drip. Which suburb are you in, and does it still leak when the tap is off?",
            },
            {
                "speaker": "caller",
                "text": "I'm in Richmond. And yeah, it drips even when it's off.",
                "speak": "I'm in Richmond. And yeah, it drips even when it's off.",
            },
            {
                "speaker": "agent",
                "text": "Got it. The plumber is free tomorrow at 2:30 in the afternoon. Shall I book that for you?",
                "speak": "Got it. The plumber is free tomorrow at two thirty in the afternoon. Shall I book that for you?",
            },
            {
                "speaker": "caller",
                "text": "Yes please. Ben Carter.",
                "speak": "Yes please. Ben Carter.",
            },
            {
                "speaker": "agent",
                "text": "Booked, Ben. That's tomorrow at 2:30 for a leaking kitchen tap. Please clear the space under the sink if you can. The plumber will call when they're on the way.",
                "speak": "Booked, Ben. That's tomorrow at two thirty for a leaking kitchen tap. Please clear the space under the sink if you can. The plumber will call when they're on the way.",
            },
            {
                "speaker": "caller",
                "text": "Brilliant, thanks.",
                "speak": "Brilliant, thanks.",
            },
            {
                "speaker": "agent",
                "text": "You're welcome. See you tomorrow.",
                "speak": "You're welcome. See you tomorrow.",
            },
        ],
    },
}


def duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            str(FFPROBE),
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


async def synth(text: str, voice: str, rate: str, out: Path) -> None:
    communicate = edge_tts.Communicate(text, voice, rate=rate)
    await communicate.save(str(out))


async def build_demo(demo_id: str, demo: dict) -> dict:
    demo_dir = TMP / demo_id
    demo_dir.mkdir(parents=True, exist_ok=True)
    gap_path = demo_dir / "gap.wav"
    subprocess.run(
        [
            str(FFMPEG),
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            str(GAP_SEC),
            str(gap_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    segment_files: list[Path] = []
    ats: list[float] = []
    cursor = 0.0

    for i, turn in enumerate(demo["turns"]):
        is_agent = turn["speaker"] == "agent"
        voice = SARA_VOICE if is_agent else CALLER_VOICE
        rate = SARA_RATE if is_agent else CALLER_RATE
        mp3 = demo_dir / f"{i:02d}-{turn['speaker']}.mp3"
        await synth(turn["speak"], voice, rate, mp3)
        # normalize to wav for clean concat
        wav = demo_dir / f"{i:02d}-{turn['speaker']}.wav"
        subprocess.run(
            [
                str(FFMPEG),
                "-y",
                "-i",
                str(mp3),
                "-ar",
                "24000",
                "-ac",
                "1",
                str(wav),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        dur = duration(wav)
        ats.append(round(cursor, 2))
        segment_files.append(wav)
        cursor += dur
        if i < len(demo["turns"]) - 1:
            segment_files.append(gap_path)
            cursor += GAP_SEC

    concat_list = demo_dir / "concat.txt"
    lines = []
    for p in segment_files:
        # ffmpeg concat needs forward slashes / escaped quotes
        escaped = str(p).replace("\\", "/").replace("'", "'\\''")
        lines.append(f"file '{escaped}'")
    concat_list.write_text("\n".join(lines), encoding="ascii")

    out_mp3 = PUBLIC / f"sara-{demo_id}-demo.mp3"
    subprocess.run(
        [
            str(FFMPEG),
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(out_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    turns_out = []
    for turn, at in zip(demo["turns"], ats):
        turns_out.append(
            {
                "speaker": turn["speaker"],
                "text": turn["text"],
                "at": at,
            }
        )

    return {
        "id": demo_id,
        "label": demo["label"],
        "context": demo["context"],
        "idleHint": demo["idleHint"],
        "audioSrc": f"/sara-{demo_id}-demo.mp3",
        "turns": turns_out,
        "confirmation": demo["confirmation"],
        "total": round(duration(out_mp3), 2),
        "size": out_mp3.stat().st_size,
    }


async def main(only: list[str] | None = None) -> None:
    selected = {
        demo_id: demo
        for demo_id, demo in DEMOS.items()
        if not only or demo_id in only
    }
    if not selected:
        raise SystemExit(f"No demos matched {only!r}. Known: {list(DEMOS)}")

    TMP.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    results = []
    for demo_id, demo in selected.items():
        print(f"Building {demo_id}...")
        results.append(await build_demo(demo_id, demo))
        print(
            f"  -> {results[-1]['total']}s, {results[-1]['size']} bytes, "
            f"ats={[t['at'] for t in results[-1]['turns']]}"
        )

    out_json = TMP / "demos.json"
    out_json.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"Wrote {out_json}")


if __name__ == "__main__":
    import sys

    only_ids = [arg for arg in sys.argv[1:] if not arg.startswith("-")]
    asyncio.run(main(only_ids or None))

