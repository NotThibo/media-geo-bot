import os
import json
import time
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
VOICES = [
    "en-US-BrianMultilingualNeural",
    "en-US-AndrewMultilingualNeural",
    "en-US-ChristopherNeural",
    "en-US-GuyNeural",
]
VOICE_RATE = "+10%"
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
- Editorial tone: sharp, rigorous on facts, but young, punchy, and conversational on form (like a smart friend explaining geopolitics, zero stiff TV news jargon).
- Use natural spoken phrasing ("Here is the wild part", "Turns out", "Basically", "And that is the catch").
- Assign a short "series" badge (2 words max, uppercase): e.g. "RESOURCE WAR", "TECH POWER", "SUPPLY CHAIN", "DATA BRIEF".
- Provide a "ticker" string of 5-7 short uppercase keywords separated by " • " for the scrolling bottom news ticker (e.g. "CHIPS • EUV LIGHT • SUPPLY CHAIN • MONOPOLY • 2026 OUTLOOK").
- Split into **20 to 24 fast scenes** (each narration takes 5 to 8 seconds to speak).
- **VARIETY RULE**:
  - Use **MAX 2 "press_card" scenes** in the entire video.
  - Use **at least 2 "timeline" scenes**, **1 to 2 "quote" scenes**, **3 to 4 "big_stat" scenes**, **2 "comparison" scenes**, and **4 to 6 "visual" scenes**.
- Available scene "type" values and exact required fields:
  1. "hook": {{"type": "hook", "narration": "...", "headline": "Short 4-6 word punchy hook", "tag": "1-2 word badge"}}
  2. "big_stat": {{"type": "big_stat", "narration": "...", "value": "90%", "label": "short explanation under 8 words", "context": "2-3 word context badge"}}
  3. "comparison": {{"type": "comparison", "narration": "...", "leftLabel": "...", "leftValue": "...", "rightLabel": "...", "rightValue": "..."}}
  4. "list_point": {{"type": "list_point", "narration": "...", "number": "01", "title": "Short title", "body": "One punchy line"}}
  5. "press_card": {{"type": "press_card", "narration": "...", "source": "Bloomberg / Reuters / Official Report", "headline": "Short realistic headline summarizing the fact", "highlight": "Key 2-4 word stat or quote"}}
  6. "timeline": {{"type": "timeline", "narration": "...", "title": "Short timeline title", "steps": [{{"year": "2019", "text": "Short event"}}, {{"year": "2022", "text": "Short event"}}, {{"year": "2026", "text": "Short event"}}]}}
  7. "quote": {{"type": "quote", "narration": "...", "text": "Short punchy quote or key takeaway under 16 words", "author": "Role / Institution / Context"}}
  8. "visual": {{"type": "visual", "narration": "...", "keyword": "1-3 WORDS", "image_prompt": "Very concrete, simple, recognizable object or scene, no real politician faces, no text"}}

Scene 0 MUST be type "hook". Last scene should be a sharp takeaway or debate question.

Return ONLY valid JSON matching this structure:
{{
  "mediaName": {json.dumps(MEDIA_NAME)},
  "accentColor": {json.dumps(ACCENT_COLOR)},
  "bgColor": {json.dumps(BG_COLOR)},
  "series": "TECH POWER",
  "ticker": "GLOBAL SUPPLY CHAIN • DATA BRIEF • GEOPOLITICS • 2026",
  "title": "Short catchy video title",
  "caption": "Engaging English caption with 5 relevant hashtags",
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
            temperature=0.55,
        ),
    )
    return json.loads(response.text)


async def generate_scene_audio_with_retry(text, mp3_path):
    last_error = None
    for attempt in range(4):
        voice = VOICES[attempt % len(VOICES)]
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


def download_image(image_prompt, out_path):
    full_prompt = STYLE_PREFIX + image_prompt
    encoded = urllib.parse.quote(full_prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=1080&height=1920&nologo=true"
    try:
        r = requests.get(url, timeout=60)
        r.raise_for_status()
        with open(out_path, "wb") as f:
            f.write(r.content)
        return True
    except Exception as e:
        print(f"Image non générée ({e}). Fallback sur schéma SVG animé.")
        return False


def main():
    os.makedirs(PUBLIC_DIR, exist_ok=True)
    topic = get_next_topic()
    if not topic:
        print("No topic found in sujets.txt")
        return

    client = genai.Client(api_key=GEMINI_API_KEY)

    print(f"Researching & verifying facts for: {topic}")
    research_brief, sources = research_topic(client, topic)
    print(f"Found {len(sources)} verified sources.")

    print("Generating storyboard (~2m30, hyper-dynamic 2026)...")
    data = generate_storyboard(client, topic, research_brief, sources)

    current_time = 0.0
    available_images = []

    for i, scene in enumerate(data["scenes"]):
        print(f"Preparing scene {i+1}/{len(data['scenes'])} ({scene['type']})...")
        audio_filename = f"audio_{i}.mp3"
        audio_path = os.path.join(PUBLIC_DIR, audio_filename)

        words = asyncio.run(generate_scene_audio_with_retry(scene["narration"], audio_path))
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
                scene["bgImageFile"] = available_images[i % len(available_images)]

    data["outroDuration"] = 3.0
    data["totalDuration"] = round(current_time + data["outroDuration"], 3)

    data_path = os.path.join(PUBLIC_DIR, "data.json")
    with open(data_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Done! Total duration: {data['totalDuration']}s -> {data_path}")


if __name__ == "__main__":
    main()
