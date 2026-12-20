"""Render the public sample dialogues. No form data is used."""
import asyncio, json, subprocess, tempfile
from pathlib import Path
import edge_tts

root = Path(__file__).resolve().parents[1]
async def record(page,folder):
    lines = ["Hi, this is Sara. How can I help you today?",
             "Hi, I'm calling about "+page["request"]+".",page["question"],page["answer"],
             "Thank you. What’s the best number for the team to call you back on?"]
    parts=[]
    for i,line in enumerate(lines):
        f=folder/f"{page['slug']}-{i}.mp3"
        for attempt in range(4):
            try:
                voice="en-US-GuyNeural" if i%2 else "en-US-JennyNeural"
                await edge_tts.Communicate(line,voice,rate="+8%").save(str(f))
                if f.stat().st_size>3000: break
            except Exception:
                await asyncio.sleep(2+attempt)
        else: raise RuntimeError(f.name)
        parts.append(f.read_bytes())
    output=root/"public"/"sara"/(page["slug"]+".mp3")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","mp3","-i","pipe:0","-b:a","48k",str(output)],input=b"".join(parts),check=True)
    print(output.name,output.stat().st_size,flush=True)

async def main():
    pages=json.loads((root/"lib/industries.json").read_text(encoding='utf8'))
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(0,len(pages),2):
            await asyncio.gather(*(record(p,Path(tmp)) for p in pages[i:i+2]))
if __name__=='__main__':asyncio.run(main())
