import os
import json
import requests

DISCORD_WEBHOOK = os.environ.get("DISCORD_WEBHOOK")
VIDEO_PATH = "out/video_finale.mp4"
DATA_PATH = "public/data.json"
SUJETS_FILE = "sujets.txt"

def main():
    if not DISCORD_WEBHOOK:
        print("DISCORD_WEBHOOK missing.")
        return

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    sources_lines = "\n".join([f"- {s['title']}: {s['url']}" for s in data.get("sources", [])])
    message = (
        f"🎬 **{data['title']}**\n\n"
        f"**Caption (prête à poster) :**\n{data['caption']}\n\n"
        f"**Sources vérifiées (à épingler en commentaire) :**\n{sources_lines}"
    )

    with open(VIDEO_PATH, "rb") as f:
        r = requests.post(
            DISCORD_WEBHOOK,
            data={"content": message[:1950]},
            files={"file": ("video_finale.mp4", f, "video/mp4")},
            timeout=180,
        )
    r.raise_for_status()
    print("Sent to Discord!")

    # Retire le sujet traité de sujets.txt
    topic = data.get("topic_line", "").strip()
    if topic and os.path.exists(SUJETS_FILE):
        with open(SUJETS_FILE, "r", encoding="utf-8") as f:
            lines = f.readlines()
        with open(SUJETS_FILE, "w", encoding="utf-8") as f:
            removed = False
            for line in lines:
                if not removed and line.strip() == topic:
                    removed = True
                    continue
                f.write(line)

if __name__ == "__main__":
    main()
