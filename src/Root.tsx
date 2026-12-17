import React from "react";
import { Composition } from "remotion";
import { MainVideo } from "./MainVideo";
import data from "../public/data.json";

const FPS = 30;
const durationInFrames = Math.max(
  Math.ceil((data.totalDuration || 60) * FPS),
  90
);

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MainVideo"
      component={MainVideo}
      durationInFrames={durationInFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
