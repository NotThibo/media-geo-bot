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

const BG = (data as any).bgColor || "#0B132B";
const ACCENT = data.accentColor || "#FF7A59";
const MEDIA = data.mediaName || "LLAMA";
const SERIES = data.series || "GEOPOLITICS";
const FPS = 30;

// ---------- Mascotte Lama en Pixel Art (SVG net à toute taille) ----------
const PixelLlama: React.FC<{ size?: number; blink?: boolean }> = ({
  size = 64,
  blink = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    style={{ imageRendering: "pixelated" }}
  >
    {/* Oreilles */}
    <rect x="4" y="1" width="1" height="2" fill="#FFFFFF" />
    <rect x="6" y="1" width="1" height="2" fill="#FFFFFF" />
    <rect x="4" y="2" width="1" height="1" fill={ACCENT} />
    <rect x="6" y="2" width="1" height="1" fill={ACCENT} />
    {/* Tête */}
    <rect x="3" y="3" width="5" height="4" fill="#FFFFFF" />
    {/* Museau */}
    <rect x="2" y="5" width="2" height="2" fill="#FDE2D8" />
    <rect x="2" y="5" width="1" height="1" fill={BG} />
    {/* Œil */}
    {!blink ? (
      <rect x="4" y="4" width="1" height="1" fill={BG} />
    ) : (
      <rect x="4" y="4.5" width="1" height="0.4" fill={BG} />
    )}
    {/* Cou */}
    <rect x="5" y="7" width="3" height="3" fill="#FFFFFF" />
    {/* Foulard corail signature */}
    <rect x="4.5" y="7.5" width="4" height="1.2" fill={ACCENT} />
    {/* Corps */}
    <rect x="5" y="9" width="8" height="4" fill="#FFFFFF" />
    <rect x="13" y="10" width="1" height="2" fill="#E2E8F0" />
    {/* Pattes */}
    <rect x="6" y="13" width="1.5" height="2" fill="#E2E8F0" />
    <rect x="10.5" y="13" width="1.5" height="2" fill="#E2E8F0" />
  </svg>
);

// ---------- Arrière-plan pixélisé subtil permanent ----------
const PixelGridBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.4) % 48;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.045) 2px, transparent 2px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.045) 2px, transparent 2px)
        `,
        backgroundSize: "48px 48px",
        backgroundPosition: `${offset}px ${offset}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -200,
          left: -200,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,122,89,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -240,
          right: -200,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,122,89,0.18) 0%, transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Fond image réutilisé & flouté pour habiller les scènes texte ----------
const SubtleSceneBackdrop: React.FC<{ imageFile?: string }> = ({ imageFile }) => {
  const frame = useCurrentFrame();
  if (!imageFile) return null;
  const scale = interpolate(frame, [0, 240], [1.02, 1.12], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: 0.28 }}>
      <Img
        src={staticFile(imageFile)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "blur(6px) saturate(0.75)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11,19,43,0.85) 0%, rgba(11,19,43,0.55) 50%, rgba(11,19,43,0.92) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Barre de progression + Header + Footer compteur ----------
const BrandFrame: React.FC<{ sceneIndex: number; totalScenes: number }> = ({
  sceneIndex,
  totalScenes,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min((frame / durationInFrames) * 100, 100);
  const isBlinking = frame % 90 > 84;
  const bob = Math.sin(frame / 10) * 3;
  const paddedIdx = String(Math.min(sceneIndex + 1, totalScenes)).padStart(2, "0");
  const paddedTotal = String(totalScenes).padStart(2, "0");

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
      {/* Barre de progression tout en haut */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 12,
          backgroundColor: "rgba(255,255,255,0.14)",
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
          top: 48,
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
            gap: 12,
            backgroundColor: "rgba(11,19,43,0.92)",
            border: `2px solid ${ACCENT}`,
            padding: "8px 20px 8px 12px",
            borderRadius: 12,
          }}
        >
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={42} blink={isBlinking} />
          </div>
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

      {/* Footer discret : compteur de scène */}
      <div
        style={{
          position: "absolute",
          bottom: 58,
          left: 52,
          right: 52,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "Inter, Arial, sans-serif",
          opacity: 0.85,
        }}
      >
        <div
          style={{
            color: "#CBD5E1",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          {paddedIdx} / {paddedTotal}
        </div>
        <div
          style={{
            display: "flex",
            gap: 6,
          }}
        >
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              style={{
                width: 10,
                height: 10,
                backgroundColor: i === sceneIndex % 6 ? ACCENT : "rgba(255,255,255,0.22)",
              }}
            />
          ))}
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
        bottom: 180,
        left: 56,
        right: 56,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 12,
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
              fontSize: 50,
              fontWeight: 900,
              textTransform: "uppercase",
              color: isCurrent ? BG : "#FFFFFF",
              backgroundColor: isCurrent ? ACCENT : "rgba(11,19,43,0.88)",
              padding: "6px 16px",
              borderRadius: 8,
              lineHeight: 1.15,
              border: isCurrent ? "none" : "1px solid rgba(255,255,255,0.16)",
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
  const bob = Math.sin(frame / 8) * 6;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 70,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />
      <div
        style={{
          position: "relative",
          transform: `scale(${pop})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: "100%",
          backgroundColor: "rgba(11,19,43,0.72)",
          border: `2px solid rgba(255,255,255,0.14)`,
          borderLeft: `12px solid ${ACCENT}`,
          borderRadius: 20,
          padding: 50,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginBottom: 30,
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
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            {scene.tag || "BREAKING"}
          </div>
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={64} />
          </div>
        </div>
        <h1
          style={{
            color: "#FFFFFF",
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.06,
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

// ---------- Scène 2 : BIG STAT (avec data-viz animée) ----------
const BigStatScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const slide = spring({ frame, fps: FPS, config: { damping: 14 } });
  const barWidth = interpolate(frame, [0, 32], [0, 100], {
    extrapolateRight: "clamp",
  });

  // Barres décoratives façon graphique data en fond
  const bars = [42, 68, 55, 88, 62, 95, 74];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 64,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      {/* Mini graphique animé derrière la carte */}
      <div
        style={{
          position: "absolute",
          bottom: 420,
          left: 80,
          right: 80,
          height: 220,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 16,
          opacity: 0.22,
        }}
      >
        {bars.map((h, i) => {
          const animH = interpolate(frame, [i * 3, i * 3 + 22], [10, h], {
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${animH}%`,
                backgroundColor: i === 5 ? ACCENT : "#FFFFFF",
                borderRadius: "8px 8px 0 0",
              }}
            />
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          transform: `translateY(${(1 - slide) * 60}px)`,
          opacity: slide,
          textAlign: "center",
          width: "100%",
          backgroundColor: "rgba(11,19,43,0.82)",
          border: `2px solid rgba(255,255,255,0.14)`,
          borderTop: `8px solid ${ACCENT}`,
          borderRadius: 24,
          padding: "56px 40px",
        }}
      >
        <div
          style={{
            color: ACCENT,
            fontSize: 150,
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
            maxWidth: 620,
            backgroundColor: ACCENT,
            margin: "34px auto",
            borderRadius: 4,
          }}
        />
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 48,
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

// ---------- Scène 3 : COMPARISON (avec barres proportionnelles animées) ----------
const ComparisonScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const leftX = interpolate(frame, [0, 15], [-360, 0], {
    extrapolateRight: "clamp",
  });
  const rightX = interpolate(frame, [4, 20], [360, 0], {
    extrapolateRight: "clamp",
  });
  const fillLeft = interpolate(frame, [6, 30], [0, 72], {
    extrapolateRight: "clamp",
  });
  const fillRight = interpolate(frame, [10, 34], [0, 96], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: 58,
        gap: 32,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateX(${leftX}px)`,
          backgroundColor: "rgba(11,19,43,0.86)",
          border: "2px solid rgba(255,255,255,0.18)",
          borderLeft: "14px solid #FFFFFF",
          padding: "44px 40px",
          borderRadius: 18,
        }}
      >
        <div style={{ color: "#CBD5E1", fontSize: 28, fontWeight: 700, textTransform: "uppercase" }}>
          {scene.leftLabel}
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 60, fontWeight: 900, marginTop: 12 }}>
          {scene.leftValue}
        </div>
        <div
          style={{
            marginTop: 22,
            height: 12,
            width: "100%",
            backgroundColor: "rgba(255,255,255,0.12)",
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <div style={{ width: `${fillLeft}%`, height: "100%", backgroundColor: "#FFFFFF" }} />
        </div>
      </div>

      <div
        style={{
          position: "relative",
          textAlign: "center",
          color: ACCENT,
          fontWeight: 900,
          fontSize: 42,
          letterSpacing: 6,
        }}
      >
        VS
      </div>

      <div
        style={{
          position: "relative",
          transform: `translateX(${rightX}px)`,
          backgroundColor: ACCENT,
          padding: "44px 40px",
          borderRadius: 18,
        }}
      >
        <div style={{ color: BG, fontSize: 28, fontWeight: 800, textTransform: "uppercase", opacity: 0.85 }}>
          {scene.rightLabel}
        </div>
        <div style={{ color: BG, fontSize: 60, fontWeight: 900, marginTop: 12 }}>
          {scene.rightValue}
        </div>
        <div
          style={{
            marginTop: 22,
            height: 12,
            width: "100%",
            backgroundColor: "rgba(11,19,43,0.18)",
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <div style={{ width: `${fillRight}%`, height: "100%", backgroundColor: BG }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 4 : LIST POINT (carte éditoriale dense + lama) ----------
const ListPointScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame, fps: FPS, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: 64,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateY(${(1 - s) * 50}px)`,
          opacity: s,
          backgroundColor: "rgba(11,19,43,0.84)",
          border: "2px solid rgba(255,255,255,0.14)",
          borderLeft: `12px solid ${ACCENT}`,
          borderRadius: 22,
          padding: "48px 44px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ color: ACCENT, fontSize: 108, fontWeight: 900, lineHeight: 1 }}>
            {scene.number || "01"}
          </div>
          <PixelLlama size={86} />
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 60,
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
            color: "#CBD5E1",
            fontSize: 40,
            fontWeight: 600,
            marginTop: 22,
            lineHeight: 1.32,
          }}
        >
          {scene.body}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 5 : VISUAL (Illustration plein écran + Zoom) ----------
const VisualScene: React.FC<{ scene: any }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const durationFrames = Math.ceil(scene.duration * FPS);
  const scale = interpolate(frame, [0, durationFrames], [1.0, 1.12], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {scene.imageFile ? (
        <>
          <Img
            src={staticFile(scene.imageFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${scale})`,
              filter: "brightness(0.78) contrast(1.08)",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(11,19,43,0.65) 0%, rgba(11,19,43,0.12) 40%, rgba(11,19,43,0.88) 100%)",
            }}
          />
        </>
      ) : (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 0.28 }}>
          <PixelLlama size={340} />
        </AbsoluteFill>
      )}
      {scene.keyword && (
        <div
          style={{
            position: "absolute",
            top: 210,
            left: 52,
            backgroundColor: ACCENT,
            color: BG,
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: 38,
            fontWeight: 900,
            padding: "12px 26px",
            borderRadius: 8,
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

// ---------- Outro Signature + Lama + Crédits Sources ----------
const OutroScene: React.FC = () => {
  const sources = data.sources || [];
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 80,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div style={{ marginBottom: 20 }}>
        <PixelLlama size={190} />
      </div>
      <div
        style={{
          color: ACCENT,
          fontSize: 92,
          fontWeight: 900,
          letterSpacing: 6,
          marginBottom: 16,
        }}
      >
        {MEDIA}
      </div>
      <div
        style={{
          color: "#FFFFFF",
          fontSize: 32,
          fontWeight: 700,
          marginBottom: 56,
          opacity: 0.9,
          textAlign: "center",
        }}
      >
        Follow for daily geopolitics & tech briefs
      </div>

      {sources.length > 0 && (
        <div
          style={{
            width: "100%",
            backgroundColor: "rgba(255,255,255,0.06)",
            padding: 34,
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
          {sources.map((s: any, idx: number) => {
            const label = typeof s === "string" ? s : s.title || s.url || "Source";
            return (
              <div
                key={idx}
                style={{
                  color: "#E2E8F0",
                  fontSize: 24,
                  fontWeight: 600,
                  marginBottom: 10,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                • {label}
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- Assemblage Principal ----------
export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const scenes = data.scenes || [];
  const lastEnd =
    scenes.length > 0
      ? scenes[scenes.length - 1].start + scenes[scenes.length - 1].duration
      : 0;

  const currentTimeSec = frame / FPS;
  let currentSceneIdx = scenes.findIndex(
    (s: any) => currentTimeSec >= s.start && currentTimeSec < s.start + s.duration
  );
  if (currentSceneIdx === -1) currentSceneIdx = Math.max(0, scenes.length - 1);

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <PixelGridBackground />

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
        durationInFrames={Math.round((data.outroDuration || 3.0) * FPS)}
      >
        <OutroScene />
      </Sequence>

      <BrandFrame sceneIndex={currentSceneIdx} totalScenes={scenes.length} />
    </AbsoluteFill>
  );
};
