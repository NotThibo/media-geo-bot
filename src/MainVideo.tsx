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
const TICKER =
  (data as any).ticker ||
  "GEOPOLITICS • TECH POWER • SUPPLY CHAIN • DATA BRIEF • 2026";
const FPS = 30;

// Marges de sécurité pour TikTok / Instagram Reels / YouTube Shorts
const SAFE_SIDE = 84;
const SAFE_TOP = 150;
const SAFE_BOTTOM = 320;

// ---------- Mascotte Lama principale (Expert) ----------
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

// ---------- 2e Mascotte Pixel Art (Sidekick féminine qui pose les questions) ----------
const SidekickLlama: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    style={{ imageRendering: "pixelated", transform: "scaleX(-1)" }}
  >
    <rect x="4" y="1" width="1" height="2" fill="#FFE5DC" />
    <rect x="6" y="1" width="1" height="2" fill="#FFE5DC" />
    <rect x="2.5" y="2.2" width="5.5" height="1.3" fill="#38BDF8" />
    <rect x="3" y="3.5" width="5" height="3.5" fill={ACCENT} />
    <rect x="2" y="5" width="2" height="2" fill="#FFE5DC" />
    <rect x="2" y="5" width="1" height="1" fill={BG} />
    <rect x="4" y="4.2" width="1" height="1" fill={BG} />
    <rect x="5" y="7" width="3" height="3" fill={ACCENT} />
    <rect x="4.5" y="7.5" width="4" height="1.2" fill="#FFFFFF" />
    <rect x="5" y="9" width="8" height="4" fill={ACCENT} />
    <rect x="13" y="10" width="1" height="2" fill="#E86040" />
    <rect x="6" y="13" width="1.5" height="2" fill="#FFE5DC" />
    <rect x="10.5" y="13" width="1.5" height="2" fill="#FFE5DC" />
  </svg>
);

// ---------- Helper animation nerveuse (Zéro fondu vide) ----------
const useSceneMotion = (durationSec: number) => {
  const frame = useCurrentFrame();
  const totalFrames = Math.max(Math.round(durationSec * FPS), 15);
  const enter = spring({
    frame,
    fps: FPS,
    config: { damping: 14, stiffness: 180 },
  });
  const progress = Math.min(frame / totalFrames, 1);
  const breathe = 1 + Math.sin(frame / 14) * 0.012;
  const floatY = Math.sin(frame / 12) * 5;
  const shimmerX = interpolate(frame % 75, [0, 75], [-120, 220]);
  return { frame, totalFrames, enter, progress, breathe, floatY, shimmerX };
};

// ---------- Barre de durée intégrée à chaque carte ----------
const CardTimerBar: React.FC<{ progress: number; color?: string }> = ({
  progress,
  color = ACCENT,
}) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: 8,
      backgroundColor: "rgba(255,255,255,0.12)",
      overflow: "hidden",
      borderRadius: "24px 24px 0 0",
    }}
  >
    <div
      style={{
        width: `${progress * 100}%`,
        height: "100%",
        backgroundColor: color,
      }}
    />
  </div>
);

// ---------- Reflet lumineux continu (shimmer) ----------
const ShimmerOverlay: React.FC<{ x: number }> = ({ x }) => (
  <div
    style={{
      position: "absolute",
      top: 0,
      bottom: 0,
      left: `${x}%`,
      width: "35%",
      background:
        "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)",
      pointerEvents: "none",
    }}
  />
);

// ---------- Compteur numérique animé ----------
const useAnimatedValue = (rawValue: string, frame: number) => {
  const str = String(rawValue || "");
  const match = str.match(/^([^0-9.-]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  if (!match) return str;
  const [, prefix, numStr, suffix] = match;
  const target = parseFloat(numStr);
  const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
  const progress = interpolate(frame, [0, 28], [0, 1], {
    extrapolateRight: "clamp",
  });
  const eased = 1 - Math.pow(1 - progress, 3);
  const current = (target * eased).toFixed(decimals);
  return `${prefix}${current}${suffix}`;
};

// ---------- Fond HUD / Data ultra-vivant permanent ----------
const HyperHudBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.9) % 48;
  const pulse = 0.16 + Math.sin(frame / 16) * 0.06;
  const scanY = (frame * 5) % 1920;

  const particles = [
    { x: 100, y: 260, s: 7, v: 0.9 },
    { x: 890, y: 480, s: 9, v: 0.6 },
    { x: 220, y: 860, s: 6, v: 1.1 },
    { x: 780, y: 1120, s: 8, v: 0.7 },
    { x: 500, y: 180, s: 7, v: 0.85 },
    { x: 960, y: 1380, s: 10, v: 0.5 },
    { x: 140, y: 1520, s: 8, v: 0.75 },
    { x: 640, y: 740, s: 6, v: 0.95 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.065) 2px, transparent 2px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.065) 2px, transparent 2px)
        `,
        backgroundSize: "48px 48px",
        backgroundPosition: `${offset}px ${offset}px`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -220,
          left: -220,
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255,122,89,${pulse}) 0%, transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -240,
          right: -200,
          width: 840,
          height: 840,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(255,122,89,${pulse + 0.06}) 0%, transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: scanY,
          left: 0,
          right: 0,
          height: 4,
          background:
            "linear-gradient(90deg, transparent 0%, rgba(255,122,89,0.34) 50%, transparent 100%)",
        }}
      />
      {particles.map((p, idx) => {
        const py = (p.y - frame * p.v + 1920) % 1920;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: p.x,
              top: py,
              width: p.s,
              height: p.s,
              backgroundColor: idx % 2 === 0 ? ACCENT : "#FFFFFF",
              opacity: 0.4,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Fond image flouté (zoom léger pour éviter l'effet rogné) ----------
const SubtleSceneBackdrop: React.FC<{ imageFile?: string }> = ({ imageFile }) => {
  const frame = useCurrentFrame();
  if (!imageFile) return null;
  const scale = interpolate(frame, [0, 240], [1.04, 1.1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: 0.32 }}>
      <Img
        src={staticFile(imageFile)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "blur(6px) saturate(0.85)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11,19,43,0.82) 0%, rgba(11,19,43,0.45) 50%, rgba(11,19,43,0.92) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Barre de progression + Header + Ticker continu ----------
const BrandFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = Math.min((frame / durationInFrames) * 100, 100);
  const isBlinking = frame % 85 > 79;
  const bob = Math.sin(frame / 8) * 4;
  const tickerX = -(frame * 3.8) % 1400;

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
          top: 72,
          left: SAFE_SIDE,
          right: SAFE_SIDE,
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
            gap: 10,
            backgroundColor: "rgba(11,19,43,0.95)",
            border: `2px solid ${ACCENT}`,
            padding: "8px 18px 8px 12px",
            borderRadius: 12,
          }}
        >
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={38} blink={isBlinking} />
          </div>
          <span
            style={{
              color: "#FFFFFF",
              fontWeight: 900,
              fontSize: 24,
              letterSpacing: 3,
            }}
          >
            {MEDIA}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.12)",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 16,
              padding: "8px 12px",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#22C55E",
              }}
            />
            DATA
          </div>
          <div
            style={{
              backgroundColor: ACCENT,
              color: BG,
              fontWeight: 900,
              fontSize: 19,
              padding: "9px 16px",
              borderRadius: 8,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            {SERIES}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 58,
          backgroundColor: ACCENT,
          display: "flex",
          alignItems: "center",
          overflow: "hidden",
          fontFamily: "Inter, Arial, sans-serif",
        }}
      >
        <div
          style={{
            whiteSpace: "nowrap",
            transform: `translateX(${tickerX}px)`,
            color: BG,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {`${TICKER}   •   ${TICKER}   •   ${TICKER}   •   ${TICKER}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Sous-titres dynamiques mot à mot (remontés au-dessus de la description) ----------
const Subtitles: React.FC<{ words: any[]; isSidekick?: boolean }> = ({
  words,
  isSidekick = false,
}) => {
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
  const highlightColor = isSidekick ? "#38BDF8" : ACCENT;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 310,
        left: SAFE_SIDE,
        right: SAFE_SIDE,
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
              backgroundColor: isCurrent ? highlightColor : "rgba(11,19,43,0.94)",
              padding: "8px 16px",
              borderRadius: 10,
              lineHeight: 1.12,
              border: isCurrent ? "none" : "2px solid rgba(255,255,255,0.2)",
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

// ---------- Scène QUESTION (2e voix féminine + bulle animée) ----------
const QuestionScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, enter, progress, breathe, floatY } = useSceneMotion(
    scene.duration
  );
  const bob = Math.sin(frame / 6) * 8;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 20,
          transform: `translateY(${floatY}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            backgroundColor: "#FFFFFF",
            color: BG,
            borderRadius: 28,
            padding: "42px 38px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
            border: "6px solid #38BDF8",
            transform: `scale(${enter * breathe})`,
            overflow: "hidden",
          }}
        >
          <CardTimerBar progress={progress} color="#38BDF8" />
          <div
            style={{
              display: "inline-block",
              backgroundColor: "#38BDF8",
              color: BG,
              fontSize: 22,
              fontWeight: 900,
              padding: "6px 16px",
              borderRadius: 8,
              marginBottom: 20,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            {scene.tag || "QUICK QUESTION"}
          </div>
          <div
            style={{
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.12,
              color: BG,
            }}
          >
            “{scene.question || scene.narration}”
          </div>
        </div>

        <div
          style={{
            width: 0,
            height: 0,
            marginRight: 88,
            marginTop: -22,
            borderLeft: "22px solid transparent",
            borderRight: "22px solid transparent",
            borderTop: "28px solid #38BDF8",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginRight: 12,
            transform: `translateY(${bob}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(11,19,43,0.92)",
              color: "#38BDF8",
              border: "2px solid #38BDF8",
              fontSize: 22,
              fontWeight: 900,
              padding: "8px 16px",
              borderRadius: 10,
              letterSpacing: 2,
            }}
          >
            WAIT A SEC...
          </div>
          <SidekickLlama size={114} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 1 : HOOK ----------
const HookScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, enter, progress, breathe, floatY, shimmerX } = useSceneMotion(
    scene.duration
  );
  const bob = Math.sin(frame / 6) * 8;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />
      <div
        style={{
          position: "relative",
          transform: `translateY(${floatY}px) scale(${enter * breathe})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: "100%",
          backgroundColor: "rgba(11,19,43,0.88)",
          border: "2px solid rgba(255,255,255,0.2)",
          borderLeft: `14px solid ${ACCENT}`,
          borderRadius: 24,
          padding: 46,
          overflow: "hidden",
        }}
      >
        <CardTimerBar progress={progress} />
        <ShimmerOverlay x={shimmerX} />
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 26 }}>
          <div
            style={{
              backgroundColor: ACCENT,
              color: BG,
              fontSize: 28,
              fontWeight: 900,
              padding: "9px 22px",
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
            fontSize: 78,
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

// ---------- Scène 2 : BIG STAT (3 styles variés) ----------
const BigStatScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, enter, progress, breathe, floatY, shimmerX } = useSceneMotion(
    scene.duration
  );
  const animatedNumber = useAnimatedValue(scene.value, frame);
  const barWidth = interpolate(frame, [0, 30], [0, 100], {
    extrapolateRight: "clamp",
  });
  const variant = (scene.fallbackVariant ?? 0) % 3;
  const bars = [42, 68, 55, 88, 62, 95, 74];
  const circleOffset = interpolate(frame, [0, 32], [283, 65], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      {variant === 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 480,
            left: SAFE_SIDE + 16,
            right: SAFE_SIDE + 16,
            height: 220,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 14,
            opacity: 0.34,
          }}
        >
          {bars.map((h, i) => {
            const animH =
              interpolate(frame, [i * 2, i * 2 + 18], [10, h], {
                extrapolateRight: "clamp",
              }) *
              (0.88 + 0.12 * Math.sin(frame / 7 + i));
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
      )}

      {variant === 1 && (
        <svg
          width="480"
          height="480"
          viewBox="0 0 100 100"
          style={{ position: "absolute", opacity: 0.25, marginBottom: 140 }}
        >
          <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={ACCENT}
            strokeWidth="6"
            strokeDasharray="283"
            strokeDashoffset={circleOffset}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </svg>
      )}

      <div
        style={{
          position: "relative",
          transform: `translateY(${(1 - enter) * 40 + floatY}px) scale(${breathe})`,
          textAlign: "center",
          width: "100%",
          backgroundColor: "rgba(11,19,43,0.9)",
          border: "2px solid rgba(255,255,255,0.2)",
          borderRadius: 26,
          padding: "50px 32px",
          overflow: "hidden",
        }}
      >
        <CardTimerBar progress={progress} />
        <ShimmerOverlay x={shimmerX} />
        {scene.context && (
          <div
            style={{
              display: "inline-block",
              backgroundColor: "rgba(255,122,89,0.2)",
              color: ACCENT,
              fontSize: 24,
              fontWeight: 900,
              padding: "6px 16px",
              borderRadius: 8,
              marginBottom: 20,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}
          >
            {scene.context}
          </div>
        )}
        <div
          style={{
            color: ACCENT,
            fontSize: 144,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: -4,
          }}
        >
          {animatedNumber}
        </div>
        <div
          style={{
            height: 12,
            width: `${barWidth}%`,
            maxWidth: 560,
            backgroundColor: variant === 2 ? "#FFFFFF" : ACCENT,
            margin: "28px auto",
            borderRadius: 4,
          }}
        />
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 44,
            fontWeight: 900,
            lineHeight: 1.18,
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
  const { frame, floatY, shimmerX } = useSceneMotion(scene.duration);
  const leftX = interpolate(frame, [0, 12], [-300, 0], { extrapolateRight: "clamp" });
  const rightX = interpolate(frame, [3, 15], [300, 0], { extrapolateRight: "clamp" });
  const fillLeft = interpolate(frame, [4, 24], [0, 72], { extrapolateRight: "clamp" });
  const fillRight = interpolate(frame, [8, 28], [0, 96], { extrapolateRight: "clamp" });
  const vsScale = 1 + Math.sin(frame / 6) * 0.1;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        gap: 24,
        fontFamily: "Inter, Arial, sans-serif",
        transform: `translateY(${floatY}px)`,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateX(${leftX}px)`,
          backgroundColor: "rgba(11,19,43,0.92)",
          border: "2px solid rgba(255,255,255,0.22)",
          borderLeft: "14px solid #FFFFFF",
          padding: "40px 36px",
          borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <ShimmerOverlay x={shimmerX} />
        <div style={{ color: "#CBD5E1", fontSize: 26, fontWeight: 800, textTransform: "uppercase" }}>
          {scene.leftLabel}
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 60, fontWeight: 900, marginTop: 10 }}>
          {scene.leftValue}
        </div>
        <div style={{ marginTop: 20, height: 12, width: "100%", backgroundColor: "rgba(255,255,255,0.14)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ width: `${fillLeft}%`, height: "100%", backgroundColor: "#FFFFFF" }} />
        </div>
      </div>

      <div
        style={{
          position: "relative",
          textAlign: "center",
          color: ACCENT,
          fontWeight: 900,
          fontSize: 44,
          letterSpacing: 6,
          transform: `scale(${vsScale})`,
        }}
      >
        VS
      </div>

      <div
        style={{
          position: "relative",
          transform: `translateX(${rightX}px)`,
          backgroundColor: ACCENT,
          padding: "40px 36px",
          borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <ShimmerOverlay x={shimmerX} />
        <div style={{ color: BG, fontSize: 26, fontWeight: 800, textTransform: "uppercase", opacity: 0.85 }}>
          {scene.rightLabel}
        </div>
        <div style={{ color: BG, fontSize: 60, fontWeight: 900, marginTop: 10 }}>
          {scene.rightValue}
        </div>
        <div style={{ marginTop: 20, height: 12, width: "100%", backgroundColor: "rgba(11,19,43,0.2)", borderRadius: 6, overflow: "hidden" }}>
          <div style={{ width: `${fillRight}%`, height: "100%", backgroundColor: BG }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 4 : LIST POINT (alternance bleu marine / corail) ----------
const ListPointScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, enter, progress, breathe, floatY, shimmerX } = useSceneMotion(
    scene.duration
  );
  const bob = Math.sin(frame / 7) * 7;
  const numVal = parseInt(String(scene.number || "1"), 10);
  const isCoral = !isNaN(numVal) && numVal % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateY(${(1 - enter) * 40 + floatY}px) scale(${breathe})`,
          backgroundColor: isCoral ? ACCENT : "rgba(11,19,43,0.92)",
          border: isCoral ? "none" : "2px solid rgba(255,255,255,0.2)",
          borderLeft: isCoral ? `14px solid ${BG}` : `14px solid ${ACCENT}`,
          borderRadius: 24,
          padding: "44px 38px",
          overflow: "hidden",
        }}
      >
        <CardTimerBar progress={progress} color={isCoral ? BG : ACCENT} />
        <ShimmerOverlay x={shimmerX} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: isCoral ? BG : ACCENT, fontSize: 104, fontWeight: 900, lineHeight: 1 }}>
            {scene.number || "01"}
          </div>
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={84} />
          </div>
        </div>
        <div style={{ color: isCoral ? BG : "#FFFFFF", fontSize: 58, fontWeight: 900, marginTop: 20, lineHeight: 1.08, textTransform: "uppercase" }}>
          {scene.title}
        </div>
        <div style={{ color: isCoral ? BG : "#CBD5E1", fontSize: 38, fontWeight: 700, marginTop: 20, lineHeight: 1.28, opacity: isCoral ? 0.9 : 1 }}>
          {scene.body}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 5 : PRESS CARD ----------
const PressCardScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { enter, progress, breathe, floatY, shimmerX } = useSceneMotion(
    scene.duration
  );
  const rotate = interpolate(enter, [0, 1], [-4, -1.2]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateY(${floatY}px) rotate(${rotate}deg) scale(${enter * breathe})`,
          backgroundColor: "#F8FAFC",
          color: BG,
          borderRadius: 20,
          padding: 40,
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          borderTop: `14px solid ${ACCENT}`,
          overflow: "hidden",
        }}
      >
        <CardTimerBar progress={progress} color={BG} />
        <ShimmerOverlay x={shimmerX} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px solid #E2E8F0", paddingBottom: 16, marginBottom: 22 }}>
          <span style={{ fontSize: 24, fontWeight: 900, textTransform: "uppercase", letterSpacing: 2, color: ACCENT }}>
            {scene.source || "PRESS BRIEF"}
          </span>
          <span style={{ fontSize: 22, fontWeight: 700, color: "#64748B" }}>REPORT</span>
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.14, marginBottom: 24 }}>
          {scene.headline}
        </div>
        {scene.highlight && (
          <div style={{ display: "inline-block", backgroundColor: BG, color: ACCENT, fontSize: 32, fontWeight: 900, padding: "10px 20px", borderRadius: 10, textTransform: "uppercase" }}>
            {scene.highlight}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 6 : TIMELINE (focus progressif) ----------
const TimelineScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, progress, floatY, shimmerX } = useSceneMotion(scene.duration);
  const steps = scene.steps || [];
  const activeStep = Math.min(
    Math.floor(progress * Math.max(steps.length, 1)),
    Math.max(steps.length - 1, 0)
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
        transform: `translateY(${floatY}px)`,
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          backgroundColor: "rgba(11,19,43,0.92)",
          border: "2px solid rgba(255,255,255,0.2)",
          borderRadius: 24,
          padding: 40,
          overflow: "hidden",
        }}
      >
        <CardTimerBar progress={progress} />
        <ShimmerOverlay x={shimmerX} />
        <div style={{ color: ACCENT, fontSize: 36, fontWeight: 900, textTransform: "uppercase", marginBottom: 28, letterSpacing: 2 }}>
          {scene.title || "TIMELINE"}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {steps.map((step: any, i: number) => {
            const s = spring({ frame: Math.max(0, frame - i * 8), fps: FPS, config: { damping: 14 } });
            const isActive = i === activeStep;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  opacity: isActive ? 1 : 0.55,
                  transform: `translateX(${(1 - s) * -26}px) scale(${isActive ? 1.03 : 1})`,
                  backgroundColor: isActive ? "rgba(255,122,89,0.14)" : "transparent",
                  padding: "12px 14px",
                  borderRadius: 14,
                  borderLeft: isActive ? `6px solid ${ACCENT}` : "6px solid transparent",
                }}
              >
                <div
                  style={{
                    minWidth: 118,
                    backgroundColor: isActive ? ACCENT : "#FFFFFF",
                    color: BG,
                    fontSize: 30,
                    fontWeight: 900,
                    padding: "8px 14px",
                    borderRadius: 10,
                    textAlign: "center",
                  }}
                >
                  {step.year}
                </div>
                <div style={{ color: "#FFFFFF", fontSize: 32, fontWeight: 700, lineHeight: 1.2 }}>
                  {step.text}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 7 : QUOTE ----------
const QuoteScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, enter, progress, breathe, floatY, shimmerX } = useSceneMotion(
    scene.duration
  );
  const bob = Math.sin(frame / 7) * 6;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      <SubtleSceneBackdrop imageFile={scene.bgImageFile} />

      <div
        style={{
          position: "relative",
          transform: `translateY(${floatY}px) scale(${enter * breathe})`,
          backgroundColor: "rgba(11,19,43,0.92)",
          borderLeft: `14px solid ${ACCENT}`,
          borderRadius: 24,
          padding: 46,
          overflow: "hidden",
        }}
      >
        <CardTimerBar progress={progress} />
        <ShimmerOverlay x={shimmerX} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ color: ACCENT, fontSize: 104, fontWeight: 900, lineHeight: 0.6, marginBottom: 20 }}>
            “
          </div>
          <div style={{ transform: `translateY(${bob}px)` }}>
            <PixelLlama size={62} />
          </div>
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 48, fontWeight: 900, lineHeight: 1.18, marginBottom: 26 }}>
          {scene.text}
        </div>
        <div style={{ color: ACCENT, fontSize: 26, fontWeight: 800, textTransform: "uppercase", letterSpacing: 2 }}>
          — {scene.author || MEDIA}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Scène 8 : VISUAL (zoom réduit pour éviter l'image trop serrée) ----------
const VisualScene: React.FC<{ scene: any }> = ({ scene }) => {
  const { frame, totalFrames } = useSceneMotion(scene.duration);
  const scale = interpolate(frame, [0, totalFrames], [1.05, 1.11], {
    extrapolateRight: "clamp",
  });

  if (!scene.imageFile) {
    return <SubtleSceneBackdrop imageFile={scene.bgImageFile} />;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(scene.imageFile)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "brightness(0.82) contrast(1.08)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(11,19,43,0.68) 0%, rgba(11,19,43,0.12) 40%, rgba(11,19,43,0.9) 100%)",
        }}
      />
      {scene.keyword && (
        <div
          style={{
            position: "absolute",
            top: 220,
            left: SAFE_SIDE,
            backgroundColor: ACCENT,
            color: BG,
            fontFamily: "Inter, Arial, sans-serif",
            fontSize: 38,
            fontWeight: 900,
            padding: "10px 24px",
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

// ---------- Outro Signature : Lama en gros plan + bulle + voix off ----------
const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const sources = data.sources || [];
  const enter = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 160 } });
  const bob = Math.sin(frame / 6) * 8;
  const isBlinking = frame % 70 > 64;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: `${SAFE_TOP}px ${SAFE_SIDE}px ${SAFE_BOTTOM - 80}px ${SAFE_SIDE}px`,
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      {/* Bulle de dialogue du Lama */}
      <div
        style={{
          transform: `scale(${enter})`,
          backgroundColor: "#FFFFFF",
          color: BG,
          border: `6px solid ${ACCENT}`,
          borderRadius: 28,
          padding: "26px 34px",
          textAlign: "center",
          marginBottom: 12,
          boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
          maxWidth: "94%",
        }}
      >
        <div
          style={{
            fontSize: 40,
            fontWeight: 900,
            lineHeight: 1.12,
            textTransform: "uppercase",
          }}
        >
          Follow for the next brief!
        </div>
      </div>

      {/* Petite pointe de la bulle */}
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: "20px solid transparent",
          borderRight: "20px solid transparent",
          borderTop: `26px solid ${ACCENT}`,
          marginBottom: 10,
        }}
      />

      {/* Lama en gros plan */}
      <div style={{ transform: `translateY(${bob}px) scale(${enter})`, marginBottom: 14 }}>
        <PixelLlama size={230} blink={isBlinking} />
      </div>

      <div style={{ color: ACCENT, fontSize: 78, fontWeight: 900, letterSpacing: 6, marginBottom: 32 }}>
        {MEDIA}
      </div>

      {sources.length > 0 && (
        <div style={{ width: "100%", backgroundColor: "rgba(255,255,255,0.08)", padding: 26, borderRadius: 18, borderTop: `6px solid ${ACCENT}` }}>
          <div style={{ color: ACCENT, fontSize: 22, fontWeight: 900, letterSpacing: 2, marginBottom: 12 }}>
            SOURCES
          </div>
          {sources.map((s: any, idx: number) => {
            const label = typeof s === "string" ? s : s.title || s.url || "Source";
            return (
              <div
                key={idx}
                style={{
                  color: "#E2E8F0",
                  fontSize: 22,
                  fontWeight: 700,
                  marginBottom: 8,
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

// ---------- Assemblage Principal (avec SFX + Outro parlée) ----------
export const MainVideo: React.FC = () => {
  const scenes = data.scenes || [];
  const lastEnd =
    scenes.length > 0
      ? scenes[scenes.length - 1].start + scenes[scenes.length - 1].duration
      : 0;
  const outroAudioFile = (data as any).outroAudioFile;

  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <HyperHudBackground />

      {scenes.map((scene: any, idx: number) => {
        const from = Math.round(scene.start * FPS);
        const durationInFrames = Math.max(Math.round(scene.duration * FPS), 1);
        const isSidekick = scene.type === "question" || scene.speaker === "sidekick";
        const usePop =
          scene.type === "big_stat" ||
          scene.type === "press_card" ||
          scene.type === "list_point";

        return (
          <Sequence key={idx} from={from} durationInFrames={durationInFrames}>
            <Audio src={staticFile(scene.audioFile)} />

            {idx > 0 && (
              <Audio
                src={staticFile(
                  isSidekick
                    ? "sfx_question.wav"
                    : usePop
                    ? "sfx_pop.wav"
                    : "sfx_whoosh.wav"
                )}
                volume={isSidekick ? 0.55 : 0.4}
              />
            )}

            {scene.type === "hook" && <HookScene scene={scene} />}
            {scene.type === "question" && <QuestionScene scene={scene} />}
            {scene.type === "big_stat" && <BigStatScene scene={scene} />}
            {scene.type === "comparison" && <ComparisonScene scene={scene} />}
            {scene.type === "list_point" && <ListPointScene scene={scene} />}
            {scene.type === "press_card" && <PressCardScene scene={scene} />}
            {scene.type === "timeline" && <TimelineScene scene={scene} />}
            {scene.type === "quote" && <QuoteScene scene={scene} />}
            {scene.type === "visual" && <VisualScene scene={scene} />}
            <Subtitles words={scene.words} isSidekick={isSidekick} />
          </Sequence>
        );
      })}

      <Sequence
        from={Math.round(lastEnd * FPS)}
        durationInFrames={Math.round((data.outroDuration || 3.8) * FPS)}
      >
        <Audio src={staticFile("sfx_whoosh.wav")} volume={0.4} />
        {outroAudioFile && <Audio src={staticFile(outroAudioFile)} />}
        <OutroScene />
      </Sequence>

      <BrandFrame />
    </AbsoluteFill>
  );
};
