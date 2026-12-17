import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import data from "../public/data.json";

const BG = "#0F0F12";
const ACCENT = data.accentColor || "#FFE600";
const MEDIA = data.mediaName || "SIGNAL";
const SERIES = data.series || "GEOPOLITICS";
const FPS = 30;

// ---------- Barre de progression + Badge média permanent ----------
const BrandFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min((frame / durationInFrames) * 100, 100);
  const pulse = interpolate(Math.sin(frame / 6), [-1, 1], [0.4, 1]);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      {/* Barre de progression tout en haut */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 10,
          backgroundColor: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            backgroundColor: ACCENT,
          }}
        />
      </div>

      {/* Header Média */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            backgroundColor: "rgba(15,15,18,0.85)",
            border: `2px solid ${ACCENT}`,
            padding: "10px 22px",
            borderRadius: 999,
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: ACCENT,
              opacity: pulse,
            }}
          />
          <span
            style={{
              color: "#FFFFFF",
              fontWeight: 900,
              fontSize: 28,
              letterSpacing: 3,
            }}
          >
            {MEDIA}
          </span>
        </div>

        <div
          style={{
            backgroundColor: ACCENT,
            color: BG,
            fontWeight: 900,
            fontSize: 22,
            padding: "10px 20px",
            borderRadius: 8,
            letterSpacing: 1.5,
            textTransform: "uppercase",
          }}
        >
          {SERIES}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sous-titres dynamiques mot à mot ----------
const Subtitles: React.FC<{ words: any[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!words || words.length === 0) return null;

  // Trouve le mot actif et affiche une fenêtre de 4 mots
  let activeIdx = words.findIndex((w) => t >= w.start && t <= w.end);
  if (activeIdx === -1) {
    activeIdx = words.findIndex((w) => w.start > t);
    activeIdx = activeIdx === -1 ? words.length - 1 : Math.max(0, activeIdx - 1);
  }
  const chunkStart = Math.floor(activeIdx / 4) * 4;
  const visible = words.slice(chunkStart, chunkStart + 4);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 220,
        left: 60,
        right: 60,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 14,
        zIndex: 40,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      {visible.map((w, i) => {
        const isCurrent = chunkStart + i === activeIdx;
        return (
          <span
            key={`${chunkStart}-${i}`}
            style={{
              fontSize: 54,
              fontWeight: 900,
              textTransform: "uppercase",
              color: isCurrent ? BG : "#FFFFFF",
              backgroundColor: isCurrent ? ACCENT : "rgba(0,0,0,0.68)",
              padding: "6px 16px",
              borderRadius: 10,
              lineHeight: 1.15,
              transform: isCurrent ? "scale(1.06)" : "scale(1)",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

// ---------- Scène 1 : HOOK ----------
const HookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const pop = spring({ frame, fps: FPS, config: { damping: 12 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        justifyContent: "center",
        alignItems: "center",
        padding: 70,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div
        style={{
          transform: `scale(${pop})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: "100%",
        }}
      >
        <div
          style={{
            backgroundColor: ACCENT,
            color: BG,
            fontSize: 30,
            fontWeight: 900,
            padding: "10px 24px",
            borderRadius: 8,
            marginBottom: 34,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {scene.tag || "BREAKING"}
        </div>
        <h1
          style={{
            color: "#FFFFFF",
            fontSize: 94,
            fontWeight: 900,
            lineHeight: 1.05,
            margin: 0,
            textTransform: "uppercase",
          }}
        >
          {scene.headline}
        </h1>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 2 : BIG STAT ----------
const BigStatScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const slide = spring({ frame, fps: FPS, config: { damping: 14 } });
  const barWidth = interpolate(frame, [0, 28], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        justifyContent: "center",
        alignItems: "center",
        padding: 80,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div
        style={{
          transform: `translateY(${(1 - slide) * 60}px)`,
          opacity: slide,
          textAlign: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            color: ACCENT,
            fontSize: 170,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: -3,
          }}
        >
          {scene.value}
        </div>
        <div
          style={{
            height: 12,
            width: `${barWidth}%`,
            maxWidth: 680,
            backgroundColor: ACCENT,
            margin: "36px auto",
            borderRadius: 999,
          }}
        />
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1.2,
            textTransform: "uppercase",
          }}
        >
          {scene.label}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 3 : COMPARISON ----------
const ComparisonScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const leftX = interpolate(frame, [0, 15], [-400, 0], {
    extrapolateRight: "clamp",
  });
  const rightX = interpolate(frame, [4, 20], [400, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        justifyContent: "center",
        padding: 60,
        gap: 40,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div
        style={{
          transform: `translateX(${leftX}px)`,
          backgroundColor: "#1B1B22",
          borderLeft: "14px solid #FFFFFF",
          padding: "50px 44px",
          borderRadius: 18,
        }}
      >
        <div style={{ color: "#A1A1AA", fontSize: 32, fontWeight: 700, textTransform: "uppercase" }}>
          {scene.leftLabel}
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 66, fontWeight: 900, marginTop: 14 }}>
          {scene.leftValue}
        </div>
      </div>

      <div
        style={{
          textAlign: "center",
          color: ACCENT,
          fontWeight: 900,
          fontSize: 42,
          letterSpacing: 4,
        }}
      >
        VS
      </div>

      <div
        style={{
          transform: `translateX(${rightX}px)`,
          backgroundColor: ACCENT,
          padding: "50px 44px",
          borderRadius: 18,
        }}
      >
        <div style={{ color: "#18181B", fontSize: 32, fontWeight: 800, textTransform: "uppercase" }}>
          {scene.rightLabel}
        </div>
        <div style={{ color: BG, fontSize: 66, fontWeight: 900, marginTop: 14 }}>
          {scene.rightValue}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 4 : LIST POINT ----------
const ListPointScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        justifyContent: "center",
        padding: 80,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div style={{ transform: `translateY(${(1 - s) * 50}px)`, opacity: s }}>
        <div style={{ color: ACCENT, fontSize: 120, fontWeight: 900, lineHeight: 1 }}>
          {scene.number || "01"}
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 68,
            fontWeight: 900,
            marginTop: 24,
            lineHeight: 1.1,
            textTransform: "uppercase",
          }}
        >
          {scene.title}
        </div>
        <div
          style={{
            color: "#D4D4D8",
            fontSize: 44,
            fontWeight: 600,
            marginTop: 26,
            lineHeight: 1.3,
          }}
        >
          {scene.body}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 5 : VISUAL (Illustration + Zoom) ----------
const VisualScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const durationFrames = Math.ceil(scene.duration * FPS);
  const scale = interpolate(frame, [0, durationFrames], [1.0, 1.12], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      {scene.imageFile && (
        <Img
          src={staticFile(scene.imageFile)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            filter: "brightness(0.75) contrast(1.1)",
          }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(15,15,18,0.55) 0%, rgba(15,15,18,0.1) 40%, rgba(15,15,18,0.85) 100%)",
        }}
      />
      {scene.keyword && (
        <div
          style={{
            position: "absolute",
            top: 220,
            left: 52,
            backgroundColor: ACCENT,
            color: BG,
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: 38,
            fontWeight: 900,
            padding: "12px 26px",
            borderRadius: 10,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {scene.keyword}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Outro Signature + Crédits Sources ----------
const OutroScene: React.FC = () => {
  const sources = data.sources || [];
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        justifyContent: "center",
        alignItems: "center",
        padding: 80,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div
        style={{
          color: ACCENT,
          fontSize: 96,
          fontWeight: 900,
          letterSpacing: 6,
          marginBottom: 24,
        }}
      >
        {MEDIA}
      </div>
      <div
        style={{
          color: "#FFFFFF",
          fontSize: 34,
          fontWeight: 700,
          marginBottom: 60,
          opacity: 0.9,
        }}
      >
        Follow for daily geopolitics & tech briefs
      </div>

      {sources.length > 0 && (
        <div
          style={{
            width: "100%",
            backgroundColor: "#1B1B22",
            padding: 36,
            borderRadius: 16,
            borderTop: `4px solid ${ACCENT}`,
          }}
        >
          <div
            style={{
              color: ACCENT,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 2,
              marginBottom: 16,
            }}
          >
            SOURCES
          </div>
          {sources.map((s: any, idx: number) => (
            <div
              key={idx}
              style={{
                color: "#E4E4E7",
                fontSize: 24,
                fontWeight: 600,
                marginBottom: 10,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              • {s.title}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Assemblage Principal ----------
export const MainVideo: React.FC = () => {
  const scenes = data.scenes || [];
  const lastEnd =
    scenes.length > 0
      ? scenes[scenes.length - 1].start + scenes[scenes.length - 1].duration
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      {scenes.map((scene: any, idx: number) => {
        const from = Math.round(scene.start * FPS);
        const durationInFrames = Math.max(Math.round(scene.duration * FPS), 1);

        return (
          <Sequence key={idx} from={from} durationInFrames={durationInFrames}>
            <Audio src={staticFile(scene.audioFile)} />
            {scene.type === "hook" && <HookScene scene={scene} />}
            {scene.type === "big_stat" && <BigStatScene scene={scene} />}
            {scene.type === "comparison" && <ComparisonScene scene={scene} />}
            {scene.type === "list_point" && <ListPointScene scene={scene} />}
            {scene.type === "visual" && <VisualScene scene={scene} />}
            <Subtitles words={scene.words} />
          </Sequence>
        );
      })}

      {/* Outro Sources */}
      <Sequence
        from={Math.round(lastEnd * FPS)}
        durationInFrames={Math.round((data.outroDuration || 2.5) * FPS)}
      >
        <OutroScene />
      </Sequence>

      <BrandFrame />
    </AbsoluteFill>
  );
};
