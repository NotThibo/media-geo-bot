import os
import json
import smtplib
import subprocess
from email.message import EmailMessage

GMAIL_USER = os.environ.get("GMAIL_USER")
GMAIL_APP_PASSWORD = os.environ.get("GMAIL_APP_PASSWORD")
VIDEO_PATH = "out/video_finale.mp4"
COMPRESSED_PATH = "out/video_email.mp4"
DATA_PATH = "public/data.json"
SUJETS_FILE = "sujets.txt"
MAX_MB = 22.0  # Limite Gmail = 25 Mo (on garde une marge)


def format_sources(sources):
    if not sources:
        return "Aucune source externe retournée pour cette exécution."
    lines = []
    for s in sources:
        if isinstance(s, dict):
            title = s.get("title", "Source")
            url = s.get("url", "")
            lines.append(f"- {title}: {url}" if url else f"- {title}")
        else:
            lines.append(f"- {str(s)}")
    return "\n".join(lines)


def ensure_under_limit(input_path):
    """Compresse légèrement uniquement si la vidéo dépasse 22 Mo."""
    size_mb = os.path.getsize(input_path) / (1024 * 1024)
    print(f"Taille vidéo originale : {size_mb:.2f} Mo")
    if size_mb <= MAX_MB:
        return input_path

    res = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", input_path
        ],
        capture_output=True, text=True, check=True
    )
    duration = float(res.stdout.strip())
    target_total_kbps = int((20.0 * 8192) / max(duration, 1))
    video_kbps = max(target_total_kbps - 128, 400)

    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-c:v", "libx264", "-preset", "fast",
        "-b:v", f"{video_kbps}k", "-maxrate", f"{video_kbps}k", "-bufsize", f"{video_kbps * 2}k",
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        COMPRESSED_PATH
    ]
    subprocess.run(cmd, check=True)
    return COMPRESSED_PATH


def main():
    if not GMAIL_USER or not GMAIL_APP_PASSWORD:
        print("GMAIL_USER ou GMAIL_APP_PASSWORD manquant.")
        return

    with open(DATA_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    send_path = ensure_under_limit(VIDEO_PATH)
    sources_lines = format_sources(data.get("sources", []))

    msg = EmailMessage()
    msg["Subject"] = f"[LLAMA] {data.get('title', 'Nouvelle vidéo prête')}"
    msg["From"] = GMAIL_USER
    msg["To"] = GMAIL_USER
    msg.set_content(
        f"Nouvelle vidéo générée et prête à publier !\n\n"
        f"TITRE : {data.get('title', '')}\n\n"
        f"CAPTION :\n{data.get('caption', '')}\n\n"
        f"SOURCES VÉRIFIÉES :\n{sources_lines}\n"
    )

    with open(send_path, "rb") as f:
        msg.add_attachment(
            f.read(),
            maintype="video",
            subtype="mp4",
            filename="video_finale.mp4",
        )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(GMAIL_USER, GMAIL_APP_PASSWORD)
        smtp.send_message(msg)

    print("Envoyé par Gmail avec succès !")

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
