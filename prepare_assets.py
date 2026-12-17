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

# ================= IDENTITÉ DU MÉDIA =================
MEDIA_NAME = "SIGNAL"          # Change par le nom de ton média
ACCENT_COLOR = "#FFE600"       # Couleur signature (ex: #FFE600 jaune, #FF2E2E rouge)
VOICES = [
    "en-US-AndrewNeural",
    "en-US-ChristopherNeural",
    "en-US-EricNeural",
    "en-US-GuyNeural",
]
VOICE_RATE = "+10%"
# =====================================================

SUJETS_FILE = "sujets.txt"
PUBLIC_DIR = "public"
MODEL_NAME = "gemini-3.5-flash-lite"
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

# Charte graphique verrouillée pour les rares scènes illustrées (~30%)
STYLE_PREFIX = (
    "bold flat editorial illustration, iconic minimalist geopolitical poster aesthetic, "
    "high contrast, deep charcoal background (#0F0F12) with crisp white and electric yellow (#FFE600) accents, "
    "clean geometric shapes, subtle film grain texture, vertical 9:16 composition, "
    "no text, no words, no letters, no watermark. Scene: "
)


def call_gemini_with_retry(client, contents, config, max_retries=4):
    """Réessaie automatiquement en cas de pic de demande (503) ou de limite temporaire (429)."""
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
    """Tente une recherche Google Search ; si quota 429, bascule en mode direct sans planter."""
    prompt = f"""
Research the following topic carefully: "{topic}".
Provide verified key facts, numbers, dates, and major actors.
Write a concise, strictly factual research brief with bullet points and exact figures.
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
    """Génère le storyboard JSON calibré sur la charte éditoriale du média."""
    sources_text = (
        "\n".join([f"- {s['title']}: {s['url']}" for s in sources])
        if sources
        else "Use well-established public facts only."
    )

    prompt = f"""
You are the editor-in-chief of "{MEDIA_NAME}", a sharp, fast-paced vertical media brand (inspired by Brut, Blik, and Vox) covering Tech & Resource Geopolitics in English.
Create a punchy 60 to 75 second vertical video (Shorts/Reels/TikTok) on: "{topic}"

VERIFIED RESEARCH BRIEF (use ONLY these facts and numbers, do NOT invent any statistic):
{research_brief}

AVAILABLE SOURCES:
{sources_text}

STRICT RULES:
- Editorial tone: sharp, investigative, clear, zero filler, no emojis, no asterisks.
- Assign a short "series" badge (2 words max, uppercase): e.g. "RESOURCE WAR", "TECH POWER", "SUPPLY CHAIN", "DATA BRIEF".
- Split into 10 to 12 fast scenes (each narration takes 3 to 7 seconds to speak).
- Mix visual types: ~70% pure motion-design data/text scenes, only 2 to 3 "visual" scenes (~30%) for metaphorical illustrations.
- Available scene "type" values and exact required fields:
  1. "hook": {{"type": "hook", "narration": "...", "headline": "Short 4-6 word punchy hook", "tag": "1-2 word badge"}}
  2. "big_stat": {{"type": "big_stat", "narration": "...", "value": "90%", "label": "short explanation under 8 words"}}
  3. "comparison": {{"type": "comparison", "narration": "...", "leftLabel": "...", "leftValue": "...", "rightLabel": "...", "rightValue": "..."}}
  4. "list_point": {{"type": "list_point", "narration": "...", "number": "01", "title": "Short title", "body": "One punchy line"}}
  5. "visual": {{"type": "visual", "narration": "...", "keyword": "1-3 WORDS", "image_prompt": "English visual metaphor description, no real politician faces, no text"}}

Scene 0 MUST be type "hook". Last scene should be a sharp takeaway or debate question.

Return ONLY valid JSON matching this structure:
{{
  "mediaName": {json.dumps(MEDIA_NAME)},
  "accentColor": {json.dumps(ACCENT_COLOR)},
  "series": "RESOURCE WAR",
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
            temperature=0.5,
        ),
    )
    return json.loads(response.text)


async def generate_scene_audio_with_retry(text, mp3_path):
    """Génère le MP3 avec retry automatique et changement de voix en cas de coupure."""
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
    """Télécharge l'illustration via Pollinations.ai sans planter en cas d'erreur 402/429."""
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
        print(f"Image non générée ({e}). Fallback sur fond motion design propre.")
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

    print("Generating storyboard...")
    data = generate_storyboard(client, topic, research_brief, sources)

    current_time = 0.0
    for i, scene in enumerate(data["scenes"]):
        print(f"Preparing scene {i+1}/{len(data['scenes'])} ({scene['type']})...")
        audio_filename = f"audio_{i}.mp3"
        audio_path = os.path.join(PUBLIC_DIR, audio_filename)

        words = asyncio.run(generate_scene_audio_with_retry(scene["narration"], audio_path))
        duration = get_duration(audio_path) + 0.15

        scene["audioFile"] = audio_filename
        scene["start"] = round(current_time, 3)
        scene["duration"] = round(duration, 3)
        scene["words"] = words
        current_time += duration

        if scene["type"] == "visual":
            img_filename = f"visual_{i}.jpg"
            img_path = os.path.join(PUBLIC_DIR, img_filename)
            ok = download_image(scene["image_prompt"], img_path)
            if ok:
                scene["imageFile"] = img_filename

        time.sleep(2)

    # Ajoute 2.5s à la fin pour la signature du média + les sources vérifiées
    data["outroDuration"] = 2.5
    data["totalDuration"] = round(current_time + data["outroDuration"], 3)

    data_path = os.path.join(PUBLIC_DIR, "data.json")
    with open(data_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"Done! Total duration: {data['totalDuration']}s -> {data_path}")


if __name__ == "__main__":
    main()
