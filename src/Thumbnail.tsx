import React from "react";
import { AbsoluteFill } from "remotion";
import data from "../public/data.json";

const BG = (data as any).bgColor || "#0B132B";
const ACCENT = data.accentColor || "#FF7A59";
const MEDIA = data.mediaName || "LLAMA";
const SERIES = data.series || "TECH POWER";
const TITLE = data.title || "THE NEXT BIG TECH SHIFT";

const PixelLlama: React.FC<{ size?: number }> = ({ size = 220 }) => (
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
    <rect x="4" y="4" width="1" height="1" fill={BG} />
    <rect x="5" y="7" width="3" height="3" fill="#FFFFFF" />
    <rect x="4.5" y="7.5" width="4" height="1.2" fill={ACCENT} />
    <rect x="5" y="9" width="8" height="4" fill="#FFFFFF" />
    <rect x="13" y="10" width="1" height="2" fill="#E2E8F0" />
    <rect x="6" y="13" width="1.5" height="2" fill="#E2E8F0" />
    <rect x="10.5" y="13" width="1.5" height="2" fill="#E2E8F0" />
  </svg>
);

export const Thumbnail: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG,
        backgroundImage: `
          linear-gradient(rgba(255, 255, 255, 0.06) 2px, transparent 2px),
          linear-gradient(90deg, rgba(255, 255, 255, 0.06) 2px, transparent 2px)
        `,
        backgroundSize: "52px 52px",
        padding: 72,
        justifyContent: "space-between",
        fontFamily: "Inter, Arial, sans-serif",
      }}
    >
      {/* Halo corail d'ambiance */}
      <div
        style={{
          position: "absolute",
          top: -180,
          right: -180,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,122,89,0.28) 0%, transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -200,
          left: -160,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,122,89,0.22) 0%, transparent 70%)",
        }}
      />

      {/* Header : Badge Série */}
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 60,
        }}
      >
        <div
          style={{
            backgroundColor: ACCENT,
            color: BG,
            fontSize: 38,
            fontWeight: 900,
            padding: "14px 32px",
            borderRadius: 12,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {SERIES}
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 38,
            fontWeight: 900,
            letterSpacing: 4,
            opacity: 0.9,
          }}
        >
          {MEDIA}
        </div>
      </div>

      {/* Centre : Gros Titre ultra-lisible sur la grille TikTok/Insta */}
      <div
        style={{
          position: "relative",
          backgroundColor: "rgba(11,19,43,0.92)",
          border: "3px solid rgba(255,255,255,0.2)",
          borderLeft: `20px solid ${ACCENT}`,
          borderRadius: 32,
          padding: "64px 52px",
          boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 96,
            fontWeight: 900,
            lineHeight: 1.06,
            textTransform: "uppercase",
          }}
        >
          {TITLE}
        </div>
      </div>

      {/* Bas : Mascotte Lama + barre signature */}
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 40,
        }}
      >
        <div
          style={{
            height: 18,
            width: "56%",
            backgroundColor: ACCENT,
            borderRadius: 9,
          }}
        />
        <PixelLlama size={220} />
      </div>
    </AbsoluteFill>
  );
};
