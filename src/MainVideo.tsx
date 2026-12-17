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
const SERIES = data.series || "TECH POWER";
const FPS = 30;

// ---------- Mascotte Lama en Pixel Art ----------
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
    <rect x="4" y="1" width="1" height="2" fill="#FFFFFF" />
    <rect x="6" y="1" width="1" height="2" fill="#FFFFFF" />
    <rect x="4" y="2" width="1" height="1" fill={ACCENT} />
    <rect x="6" y="2" width="1" height="1" fill={ACCENT} />
    <rect x="3" y="3" width="5" height="4" fill="#FFFFFF" />
    <rect x="2" y="5" width="2" height="2" fill="#FDE2D8" />
    <rect x="2" y="5" width="1" height="1" fill={BG} />
    {!blink ? (
      <rect x="4" y="4" width="1" height="1" fill={BG} />
    ) : (
      <rect x="4" y="4.5" width="1" height="0.4" fill={BG} />
    )}
    <rect x="5" y="7" width="3" height="3" fill="#FFFFFF" />
    <rect x="4.5" y="7.5" width="4" height="1.2" fill={ACCENT} />
    <rect x="5" y="9" width="8" height="4" fill="#FFFFFF" />
    <rect x="13" y="10" width="1" height="2" fill="#E2E8F0" />
    <rect x="6" y="13" width="1.5" height="2" fill="#E2E8F0" />
    <rect x="10.5" y="13" width="1.5" height="2" fill="#E2E8F0" />
  </svg>
);

// ---------- Helper animation d'entrée ET de sortie ----------
const useInOut = (durationSec: number) => {
  const frame = useCurrentFrame();
  const totalFrames = Math.max(Math.round(durationSec * FPS), 15);
  const enter = spring({ frame, fps: FPS, config: { damping: 13, stiffness: 130 } });
  const exit = interpolate(
    frame,
    [totalFrames - 8, totalFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const scaleOut = interpolate(
    frame,
    [totalFrames - 8, totalFrames],
    [1, 0.94],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return { frame, totalFrames, enter, exit, scaleOut };
};

// ---------- Arrière-plan pixélisé animé permanent ----------
const PixelGridBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.5) % 48;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.05) 2px, transparent 2px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.05) 2px, transparent 2px)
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
          width: 720,
          height: 720,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,122,89,0.14) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -240,
          right: -200,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,122,89,0.22) 0%, transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Fond image flouté (avec zoom anti-watermark) ----------
const SubtleSceneBackdrop: React.FC<{ imageFile?: string }> = ({ imageFile }) => {
  const frame = useCurrentFrame();
  if (!imageFile) return null;
  const scale = interpolate(frame, [0, 240], [1.18, 1.28], {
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
          filter: "blur(6px) saturate(0.8)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11,19,43,0.82) 0%, rgba(11,19,43,0.5) 50%, rgba(11,19,43,0.92) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Barre de progression + Header (sans compteur 1/19) ----------
const BrandFrame: React.FC<{ sceneIndex: number }> = ({ sceneIndex }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min((frame / durationInFrames) * 100, 100);
  const isBlinking = frame % 90 > 84;
  const bob = Math.sin(frame / 9) * 3.5;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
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

      <div
        style={{
          position: "absolute",
          top: 46,
          left: 48,
          right: 48,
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
            backgroundColor: "rgba(11,19,43,0.94)",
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

      {/* Points de rythme discrets en bas à droite uniquement */}
      <div
        style={{
          position: "absolute",
          bottom: 52,
          right: 52,
          display: "flex",
          gap: 6,
        }}
      >
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              backgroundColor: i === sceneIndex % 6 ? ACCENT : "rgba(255,255,255,0.22)",
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sous-titres dynamiques mot à mot (Gros caractères 2026) ----------
const Subtitles: React.FC<{ words: any[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!words || words.length === 0) return null;

  let activeIdx = words.findIndex((w) => t >= w.start && t <= w.end);
  if (activeIdx === -1) {
    activeIdx = words.findIndex((w) => w.start > t);
    activeIdx = activeIdx === -1 ? words.length - 1 : Math.max(0, activeIdx - 1);
  }
  const chunkStart = Math.floor(activeIdx / 3) * 3;
  const visible = words.slice(chunkStart, chunkStart + 3);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 170,
        left: 48,
        right: 48,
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
              fontSize: 58,
              fontWeight: 900,
              textTransform: "uppercase",
              color: isCurrent ? BG : "#FFFFFF",
              backgroundColor: isCurrent ? ACCENT : "rgba(11,19,43,0.9)",
              padding: "8px 18px",
              borderRadius: 10,
              lineHeight: 1.12,
              border: isCurrent ? "none" : "2px solid rgba(255,255,255,0.16)",
              transform: isCurrent ? "scale(1.08)" : "scale(1)",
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
  const { frame, enter, exit, scaleOut } = useInOut(scene.duration);
  const bob = Math.sin(frame / 7) * 6;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 58,
        fontFamily: "Inter, Arial, sans-serif",
        opacity: exit,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />
      <div
        style={{
          position: "relative",
          transform: `scale(${enter * scaleOut})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: "100%",
          backgroundColor: "rgba(11,19,43,0.8)",
          border: "2px solid rgba(255,255,255,0.16)",
          borderLeft: `14px solid ${ACCENT}`,
          borderRadius: 24,
          padding: 52,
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
              fontSize: 32,
              fontWeight: 900,
              padding: "10px 26px",
              borderRadius: 8,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            {scene.tag || "BREAKING"}
          </div>
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={72} />
          </div>
        </div>
        <h1
          style={{
            color: "#FFFFFF",
            fontSize: 94,
            fontWeight: 900,
            lineHeight: 1.03,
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
  const { frame, enter, exit, scaleOut } = useInOut(scene.duration);
  const barWidth = interpolate(frame, [0, 30], [0, 100], {
    extrapolateRight: "clamp",
  });
  const bars = [42, 68, 55, 88, 62, 95, 74];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 54,
        fontFamily: "Inter, Arial, sans-serif",
        opacity: exit,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "absolute",
          bottom: 390,
          left: 72,
          right: 72,
          height: 250,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 16,
          opacity: 0.28,
        }}
      >
        {bars.map((h, i) => {
          const animH = interpolate(frame, [i * 2, i * 2 + 20], [10, h], {
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${animH}%`,
                backgroundColor: i === 5 ? ACCENT : "#FFFFFF",
                borderRadius: "10px 10px 0 0",
              }}
            />
          );
        })}
      </div>

      <div
        style={{
          position: "relative",
          transform: `translateY(${(1 - enter) * 60}px) scale(${scaleOut})`,
          opacity: enter,
          textAlign: "center",
          width: "100%",
          backgroundColor: "rgba(11,19,43,0.86)",
          border: "2px solid rgba(255,255,255,0.16)",
          borderTop: `10px solid ${ACCENT}`,
          borderRadius: 26,
          padding: "58px 36px",
        }}
      >
        <div
          style={{
            color: ACCENT,
            fontSize: 168,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: -4,
          }}
        >
          {scene.value}
        </div>
        <div
          style={{
            height: 14,
            width: `${barWidth}%`,
            maxWidth: 640,
            backgroundColor: ACCENT,
            margin: "34px auto",
            borderRadius: 4,
          }}
        />
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.16,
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
  const { frame, exit, scaleOut } = useInOut(scene.duration);
  const leftX = interpolate(frame, [0, 14], [-380, 0], {
    extrapolateRight: "clamp",
  });
  const rightX = interpolate(frame, [4, 18], [380, 0], {
    extrapolateRight: "clamp",
  });
  const fillLeft = interpolate(frame, [6, 28], [0, 72], {
    extrapolateRight: "clamp",
  });
  const fillRight = interpolate(frame, [10, 32], [0, 96], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: 52,
        gap: 30,
        fontFamily: "Inter, Arial, sans-serif",
        opacity: exit,
        transform: `scale(${scaleOut})`,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateX(${leftX}px)`,
          backgroundColor: "rgba(11,19,43,0.9)",
          border: "2px solid rgba(255,255,255,0.2)",
          borderLeft: "16px solid #FFFFFF",
          padding: "46px 40px",
          borderRadius: 20,
        }}
      >
        <div style={{ color: "#CBD5E1", fontSize: 30, fontWeight: 800, textTransform: "uppercase" }}>
          {scene.leftLabel}
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 70, fontWeight: 900, marginTop: 10 }}>
          {scene.leftValue}
        </div>
        <div
          style={{
            marginTop: 22,
            height: 14,
            width: "100%",
            backgroundColor: "rgba(255,255,255,0.12)",
            borderRadius: 7,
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
          fontSize: 46,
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
          padding: "46px 40px",
          borderRadius: 20,
        }}
      >
        <div style={{ color: BG, fontSize: 30, fontWeight: 800, textTransform: "uppercase", opacity: 0.85 }}>
          {scene.rightLabel}
        </div>
        <div style={{ color: BG, fontSize: 70, fontWeight: 900, marginTop: 10 }}>
          {scene.rightValue}
        </div>
        <div
          style={{
            marginTop: 22,
            height: 14,
            width: "100%",
            backgroundColor: "rgba(11,19,43,0.18)",
            borderRadius: 7,
            overflow: "hidden",
          }}
        >
          <div style={{ width: `${fillRight}%`, height: "100%", backgroundColor: BG }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 4 : LIST POINT ----------
const ListPointScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, enter, exit, scaleOut } = useInOut(scene.duration);
  const bob = Math.sin(frame / 8) * 5;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: 56,
        fontFamily: "Inter, Arial, sans-serif",
        opacity: exit,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateY(${(1 - enter) * 50}px) scale(${scaleOut})`,
          opacity: enter,
          backgroundColor: "rgba(11,19,43,0.88)",
          border: "2px solid rgba(255,255,255,0.16)",
          borderLeft: `14px solid ${ACCENT}`,
          borderRadius: 24,
          padding: "50px 44px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: ACCENT, fontSize: 120, fontWeight: 900, lineHeight: 1 }}>
            {scene.number || "01"}
          </div>
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={92} />
          </div>
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 68,
            fontWeight: 900,
            marginTop: 22,
            lineHeight: 1.08,
            textTransform: "uppercase",
          }}
        >
          {scene.title}
        </div>
        <div
          style={{
            color: "#CBD5E1",
            fontSize: 44,
            fontWeight: 700,
            marginTop: 22,
            lineHeight: 1.28,
          }}
        >
          {scene.body}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 5 : PRESS CARD ----------
const PressCardScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { enter, exit, scaleOut } = useInOut(scene.duration);
  const rotate = interpolate(enter, [0, 1], [-4, -1.5]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: 54,
        fontFamily: "Inter, Arial, sans-serif",
        opacity: exit,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `rotate(${rotate}deg) scale(${enter * scaleOut})`,
          backgroundColor: "#F8FAFC",
          color: BG,
          borderRadius: 20,
          padding: 46,
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          borderTop: `16px solid ${ACCENT}`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px solid #E2E8F0",
            paddingBottom: 18,
            marginBottom: 24,
          }}
        >
          <span
            style={{
              fontSize: 28,
              fontWeight: 900,
              textTransform: "uppercase",
              letterSpacing: 2,
              color: ACCENT,
            }}
          >
            {scene.source || "PRESS BRIEF"}
          </span>
          <span style={{ fontSize: 24, fontWeight: 700, color: "#64748B" }}>
            REPORT
          </span>
        </div>

        <div
          style={{
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.12,
            marginBottom: 28,
          }}
        >
          {scene.headline}
        </div>

        {scene.highlight && (
          <div
            style={{
              display: "inline-block",
              backgroundColor: BG,
              color: ACCENT,
              fontSize: 36,
              fontWeight: 900,
              padding: "12px 24px",
              borderRadius: 10,
              textTransform: "uppercase",
            }}
          >
            {scene.highlight}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 6 : VISUAL (Zoom fort anti-watermark) ----------
const VisualScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, totalFrames, exit } = useInOut(scene.duration);
  const scale = interpolate(frame, [0, totalFrames], [1.18, 1.28], {
    extrapolateRight: "clamp",
  });
  const pulse = interpolate(Math.sin(frame / 6), [-1, 1], [0.55, 1]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: exit }}>
      {scene.imageFile ? (
        <>
          <Img
            src={staticFile(scene.imageFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${scale})`,
              filter: "brightness(0.8) contrast(1.1)",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(11,19,43,0.68) 0%, rgba(11,19,43,0.12) 40%, rgba(11,19,43,0.9) 100%)",
            }}
          />
        </>
      ) : (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 18,
              height: 280,
              opacity: 0.35,
            }}
          >
            {[40, 75, 55, 95, 65, 85, 50].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 34,
                  height: `${h * pulse}%`,
                  backgroundColor: i % 2 === 0 ? ACCENT : "#FFFFFF",
                  borderRadius: 8,
                }}
              />
            ))}
          </div>
          <div style={{ position: "absolute", opacity: 0.9 }}>
            <PixelLlama size={220} />
          </div>
        </AbsoluteFill>
      )}
      {scene.keyword && (
        <div
          style={{
            position: "absolute",
            top: 205,
            left: 48,
            backgroundColor: ACCENT,
            color: BG,
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: 42,
            fontWeight: 900,
            padding: "12px 28px",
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

// ---------- Outro Signature + Lama + Sources ----------
const OutroScene: React.FC = () => {
  const sources = data.sources || [];
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: 72,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <div style={{ marginBottom: 20 }}>
        <PixelLlama size={190} />
      </div>
      <div
        style={{
          color: ACCENT,
          fontSize: 96,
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
          fontSize: 34,
          fontWeight: 700,
          marginBottom: 56,
          opacity: 0.92,
          textAlign: "center",
        }}
      >
        Follow for daily geopolitics & tech briefs
      </div>

      {sources.length > 0 && (
        <div
          style={{
            width: "100%",
            backgroundColor: "rgba(255,255,255,0.08)",
            padding: 36,
            borderRadius: 18,
            borderTop: `6px solid ${ACCENT}`,
          }}
        >
          <div
            style={{
              color: ACCENT,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 2,
              marginBottom: 18,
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
                  fontSize: 26,
                  fontWeight: 700,
                  marginBottom: 12,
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
            {scene.type === "press_card" && <PressCardScene scene={scene} />}
            {scene.type === "visual" && <VisualScene scene={scene} />}
            <Subtitles words={scene.words} />
          </Sequence>
        );
      })}

      <Sequence
        from={Math.round(lastEnd * FPS)}
        durationInFrames={Math.round((data.outroDuration || 3.0) * FPS)}
      >
        <OutroScene />
      </Sequence>

      <BrandFrame sceneIndex={currentSceneIdx} />
    </AbsoluteFill>
  );
};
