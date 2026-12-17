import os
import json
import time
import wave
import math
import struct
import asyncio
import subprocess
import urllib.parse
import requests
import edge_tts
from google import genai
from google.genai import types
from google.genai.errors import ClientError, ServerError

# ================= IDENTITÉ DU MÉDIA (VERROUILLÉE) =================
MEDIA_NAME = "LLAMA"
ACCENT_COLOR = "#FF7A59"       # Corail signature
BG_COLOR = "#0B132B"           # Bleu marine profond

# Voix principale (Lama Expert)
VOICES_MAIN = [
    "en-US-BrianMultilingualNeural",
    "en-US-AndrewMultilingualNeural",
    "en-US-ChristopherNeural",
]
# 2e voix féminine naturelle (nouvelle génération Multilingual)
VOICES_SIDEKICK = [
    "en-US-EmmaMultilingualNeural",
    "en-US-AvaMultilingualNeural",
    "en-US-JennyNeural",
]
VOICE_RATE = "+10%"
OUTRO_TEXT = "Follow for more hidden tech and geopolitics. See you in the next brief."
# ==================================================================

SUJETS_FILE = "sujets.txt"
PUBLIC_DIR = "public"
MODEL_NAME = "gemini-3.5-flash-lite"
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

STYLE_PREFIX = (
    "ultra crisp modern editorial vector illustration, bold minimalist graphic poster, "
    "clearly recognizable subject, deep navy blue background (#0B132B), crisp white and coral (#FF7A59) accents, "
    "flat geometric shapes, high contrast, vertical 9:16 composition, "
    "no text, no words, no letters, no watermark. Subject: "
)


# ---------- Génération automatique de micro SFX (0 dépendance externe) ----------
def generate_sfx_files(out_dir):
    sample_rate = 44100

    # 1. Pop discret (pour big_stat, press_card, list_point)
    pop_path = os.path.join(out_dir, "sfx_pop.wav")
    if not os.path.exists(pop_path):
        dur = 0.09
        n = int(sample_rate * dur)
        with wave.open(pop_path, "w") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            for i in range(n):
                t = i / sample_rate
                freq = 280 + (620 - 280) * (t / dur)
                env = math.sin(math.pi * (t / dur)) ** 1.5
                val = int(env * 0.22 * 32767 * math.sin(2 * math.pi * freq * t))
                wf.writeframes(struct.pack("<h", val))

    # 2. Whoosh doux (transitions de scènes)
    whoosh_path = os.path.join(out_dir, "sfx_whoosh.wav")
    if not os.path.exists(whoosh_path):
        dur = 0.16
        n = int(sample_rate * dur)
        with wave.open(whoosh_path, "w") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            for i in range(n):
                t = i / sample_rate
                freq = 120 + 40 * math.sin(math.pi * (t / dur))
                env = math.sin(math.pi * (t / dur)) ** 2
                wave_val = 0.6 * math.sin(2 * math.pi * freq * t) + 0.4 * math.sin(2 * math.pi * freq * 2.7 * t)
                val = int(env * 0.14 * 32767 * wave_val)
                wf.writeframes(struct.pack("<h", val))

    # 3. Blip/Ding de question (bulle de la 2e voix féminine)
    q_path = os.path.join(out_dir, "sfx_question.wav")
    if not os.path.exists(q_path):
        dur = 0.22
        n = int(sample_rate * dur)
        with wave.open(q_path, "w") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            for i in range(n):
                t = i / sample_rate
                freq = 587.33 if t < 0.09 else 880.0
                env = max(0.0, 1.0 - (t / dur)) ** 1.4
                val = int(env * 0.2 * 32767 * math.sin(2 * math.pi * freq * t))
                wf.writeframes(struct.pack("<h", val))


def call_gemini_with_retry(client, contents, config, max_retries=4):
    for attempt in range(1, max_retries + 1):
        try:
            return client.models.generate_content(
                model=MODEL_NAME,
                contents=contents,
                config=config,
            )
        except ServerError as e:
            if attempt == max_retries:
                raise
            wait = 10 * attempt
            print(f"Serveur Google saturé ({e}). Nouvelle tentative {attempt}/{max_retries} dans {wait}s...")
            time.sleep(wait)
        except ClientError as e:
            if "429" in str(e) and attempt < max_retries:
                wait = 15 * attempt
                print(f"Quota temporaire atteint ({e}). Nouvelle tentative {attempt}/{max_retries} dans {wait}s...")
                time.sleep(wait)
            else:
                raise


def get_next_topic():
    if not os.path.exists(SUJETS_FILE):
        return None
    with open(SUJETS_FILE, "r", encoding="utf-8") as f:
        lines = [l.strip() for l in f if l.strip() and not l.startswith("#")]
    return lines[0] if lines else None


def research_topic(client, topic):
    prompt = f"""
Research the following topic in depth: "{topic}".
Provide verified key facts, statistics, dates, timeline milestones, press headlines, key quotes, consequences, and major actors.
Write a detailed, strictly factual research brief with bullet points and exact figures.
"""
    try:
        response = call_gemini_with_retry(
            client,
            contents=prompt,
            config=types.GenerateContentConfig(
                tools=[types.Tool(google_search=types.GoogleSearch())],
                temperature=0.2,
            ),
            max_retries=2,
        )
        sources = []
        seen_urls = set()
        if response.candidates and response.candidates[0].grounding_metadata:
            gm = response.candidates[0].grounding_metadata
            for chunk in getattr(gm, "grounding_chunks", []) or []:
                web = getattr(chunk, "web", None)
                if web and web.uri and web.uri not in seen_urls:
                    seen_urls.add(web.uri)
                    sources.append({
                        "title": web.title or "Source",
                        "url": web.uri,
                    })
        return response.text, sources[:3]
    except (ClientError, ServerError) as e:
        print(f"Google Search unavailable ({e}). Falling back to standard research brief...")
        time.sleep(5)
        response = call_gemini_with_retry(
            client,
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.2),
        )
        return response.text, []


def generate_storyboard(client, topic, research_brief, sources):
    sources_text = (
        "\n".join([f"- {s['title']}: {s['url']}" for s in sources])
        if sources
        else "Use well-established public facts only."
    )

    prompt = f"""
You are the editor-in-chief of "{MEDIA_NAME}", a hyper-dynamic 2026 vertical media brand (inspired by Blik, Brut, and Vox) covering Tech & Resource Geopolitics in English.
Create an engaging **2 minute 20 second to 2 minute 35 second** vertical video (140-155 seconds) on: "{topic}"

VERIFIED RESEARCH BRIEF (use ONLY these facts and numbers, do NOT invent any statistic):
{research_brief}

AVAILABLE SOURCES:
{sources_text}

STRICT RULES:
- Editorial tone: sharp, rigorous on facts, but young, punchy, and conversational on form.
- **RETENTION RULE**:
  - Open with a shocking, counter-intuitive claim in Scene 0 (no slow "Hello" or "In this video").
  - Include natural mid-video tension shifts every 30-35 seconds ("Here's the part nobody talks about...", "But it gets worse...", "And that's when everything changed.").
  - End with a polarizing debate question to drive comments.
- **TITLE & DESCRIPTION RULE**:
  - "title": A click-worthy, high-curiosity, bold hook under 60 characters (e.g. "99% of the Internet Runs Through This Fragile Wire", "One Tiny Island Holds the Entire World Hostage"). Do NOT make it boring or academic.
  - "caption": 1 short punchy hook sentence + 1 polarizing question for comments + 4 targeted hashtags (2 broad niche like #geopolitics #tech + 2 topic-specific, NO #fyp or #viral).
- Assign a short "series" badge (2 words max, uppercase): e.g. "RESOURCE WAR", "TECH POWER", "SUPPLY CHAIN", "DATA BRIEF".
- Provide a "ticker" string of 5-7 short uppercase keywords separated by " • " for the scrolling bottom news ticker.
- Split into **20 to 24 fast scenes** (each narration takes 5 to 8 seconds to speak).
- **DUO VOICE RULE**:
  - Include **2 to 3 "question" scenes** spoken by a curious female sidekick voice ("speaker": "sidekick").
  - Keep "question" scenes SHORT and punchy (1 sentence, 3-5 seconds).
  - For the "tag" field on "question" scenes, use ONLY natural editorial labels like "QUICK Q", "WAIT A SEC", or "KEY QUESTION" (NEVER write meta words like "RE-HOOK").
- **VARIETY RULE**:
  - Use **MAX 2 "press_card" scenes**.
  - Use **at least 2 "timeline" scenes**, **1 to 2 "quote" scenes**, **3 to 4 "big_stat" scenes**, **2 "comparison" scenes**, and **3 to 4 "visual" scenes**.
- Available scene "type" values and exact required fields:
  1. "hook": {{"type": "hook", "narration": "...", "headline": "Short 4-6 word punchy hook", "tag": "1-2 word badge"}}
  2. "question": {{"type": "question", "speaker": "sidekick", "narration": "Short curious question?", "question": "Short 5-8 word question displayed in speech bubble", "tag": "QUICK Q"}}
  3. "big_stat": {{"type": "big_stat", "narration": "...", "value": "90%", "label": "short explanation under 8 words", "context": "2-3 word context badge"}}
  4. "comparison": {{"type": "comparison", "narration": "...", "leftLabel": "...", "leftValue": "...", "rightLabel": "...", "rightValue": "..."}}
  5. "list_point": {{"type": "list_point", "narration": "...", "number": "01", "title": "Short title", "body": "One punchy line"}}
  6. "press_card": {{"type": "press_card", "narration": "...", "source": "Bloomberg / Reuters / Official Report", "headline": "Short realistic headline summarizing the fact", "highlight": "Key 2-4 word stat or quote"}}
  7. "timeline": {{"type": "timeline", "narration": "...", "title": "Short timeline title", "steps": [{{"year": "2019", "text": "Short event"}}, {{"year": "2022", "text": "Short event"}}, {{"year": "2026", "text": "Short event"}}]}}
  8. "quote": {{"type": "quote", "narration": "...", "text": "Short punchy quote or key takeaway under 16 words", "author": "Role / Institution / Context"}}
  9. "visual": {{"type": "visual", "narration": "...", "keyword": "1-3 WORDS", "image_prompt": "Very concrete, simple, recognizable object or scene, no real politician faces, no text"}}

Scene 0 MUST be type "hook". Last scene should be a sharp takeaway or debate question.

Return ONLY valid JSON matching this structure:
{{
  "mediaName": {json.dumps(MEDIA_NAME)},
  "accentColor": {json.dumps(ACCENT_COLOR)},
  "bgColor": {json.dumps(BG_COLOR)},
  "series": "TECH POWER",
  "ticker": "GLOBAL SUPPLY CHAIN • DATA BRIEF • GEOPOLITICS • 2026",
  "title": "Short catchy click-worthy title under 60 chars",
  "caption": "Hook sentence. Debate question? #geopolitics #tech #topic1 #topic2",
  "sources": {json.dumps(sources)},
  "topic_line": {json.dumps(topic)},
  "scenes": [ ... ]
}}
"""
    time.sleep(5)
    response = call_gemini_with_retry(
        client,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.6,
        ),
    )
    return json.loads(response.text)


async def generate_scene_audio_with_retry(text, mp3_path, is_sidekick=False):
    voices = VOICES_SIDEKICK if is_sidekick else VOICES_MAIN
    last_error = None
    for attempt in range(4):
        voice = voices[attempt % len(voices)]
        try:
            communicate = edge_tts.Communicate(text, voice, rate=VOICE_RATE)
            words = []
            with open(mp3_path, "wb") as f:
                async for chunk in communicate.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        start_sec = chunk["offset"] / 10_000_000
                        dur_sec = chunk["duration"] / 10_000_000
                        words.append({
                            "word": chunk["text"],
                            "start": round(start_sec, 3),
                            "end": round(start_sec + dur_sec, 3),
                        })
            return words
        except Exception as e:
            last_error = e
            wait = 5 * (attempt + 1)
            print(f"edge-tts ({voice}) échoué : {e}. Nouvel essai dans {wait}s...")
            await asyncio.sleep(wait)
    raise last_error


def get_duration(mp3_path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", mp3_path
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return round(float(res.stdout.strip()), 3)


def download_image(image_prompt, out_path, max_retries=3):
    full_prompt = STYLE_PREFIX + image_prompt
    encoded = urllib.parse.quote(full_prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=1080&height=1920&nologo=true"
    for attempt in range(1, max_retries + 1):
        try:
            r = requests.get(url, timeout=60)
            r.raise_for_status()
            with open(out_path, "wb") as f:
                f.write(r.content)
            return True
        except Exception as e:
            print(f"Image tentative {attempt}/{max_retries} échouée ({e}).")
            if attempt < max_retries:
                time.sleep(4)
    return False


def main():
    os.makedirs(PUBLIC_DIR, exist_ok=True)
    generate_sfx_files(PUBLIC_DIR)

    topic = get_next_topic()
    if not topic:
        print("No topic found in sujets.txt")
        return

    client = genai.Client(api_key=GEMINI_API_KEY)

    print(f"Researching & verifying facts for: {topic}")
    research_brief, sources = research_topic(client, topic)
    print(f"Found {len(sources)} verified sources.")

    print("Generating storyboard (~2m30, duo voix + SFX + outro)...")
    data = generate_storyboard(client, topic, research_brief, sources)

    current_time = 0.0
    available_images = []

    for i, scene in enumerate(data["scenes"]):
        is_sidekick = scene.get("type") == "question" or scene.get("speaker") == "sidekick"
        role_label = "SIDEKICK" if is_sidekick else "MAIN"
        print(f"Preparing scene {i+1}/{len(data['scenes'])} ({scene['type']} - {role_label})...")
        audio_filename = f"audio_{i}.mp3"
        audio_path = os.path.join(PUBLIC_DIR, audio_filename)

        words = asyncio.run(
            generate_scene_audio_with_retry(
                scene["narration"], audio_path, is_sidekick=is_sidekick
            )
        )
        duration = get_duration(audio_path) + 0.12

        if not words and scene.get("narration"):
            tokens = scene["narration"].split()
            step = duration / max(len(tokens), 1)
            words = [
                {"word": w, "start": round(idx * step, 3), "end": round((idx + 1) * step, 3)}
                for idx, w in enumerate(tokens)
            ]

        scene["audioFile"] = audio_filename
        scene["start"] = round(current_time, 3)
        scene["duration"] = round(duration, 3)
        scene["words"] = words
        scene["fallbackVariant"] = i % 3
        scene["speaker"] = "sidekick" if is_sidekick else "main"
        current_time += duration

        if scene["type"] == "visual":
            img_filename = f"visual_{i}.jpg"
            img_path = os.path.join(PUBLIC_DIR, img_filename)
            ok = download_image(scene["image_prompt"], img_path)
            if ok:
                scene["imageFile"] = img_filename
                available_images.append(img_filename)

        time.sleep(2)

    if available_images:
        for i, scene in enumerate(data["scenes"]):
            if not scene.get("imageFile"):
                reused = available_images[i % len(available_images)]
                scene["bgImageFile"] = reused
                if scene["type"] == "visual":
                    scene["imageFile"] = reused

    # Génération de la voix off de fin ("Follow for more hidden tech and geopolitics...")
    print("Preparing outro audio...")
    outro_audio_filename = "audio_outro.mp3"
    outro_audio_path = os.path.join(PUBLIC_DIR, outro_audio_filename)
    asyncio.run(generate_scene_audio_with_retry(OUTRO_TEXT, outro_audio_path, is_sidekick=False))
    outro_dur = max(get_duration(outro_audio_path) + 0.6, 3.8)

    data["outroAudioFile"] = outro_audio_filename
    data["outroDuration"] = round(outro_dur, 3)
    data["totalDuration"] = round(current_time + data["outroDuration"], 3)

    data_path = os.path.join(PUBLIC_DIR, "data.json")
    with open(data_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Done! Total duration: {data['totalDuration']}s -> {data_path}")


if __name__ == "__main__":
    main()
