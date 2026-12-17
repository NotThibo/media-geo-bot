import React from "react";
import { Composition, Still } from "remotion";
import { MainVideo } from "./MainVideo";
import { Thumbnail } from "./Thumbnail";
import data from "../public/data.json";

const FPS = 30;
const durationInFrames = Math.max(
  Math.round((data.totalDuration || 30) * FPS),
  30
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVideo"
        component={MainVideo}
        durationInFrames={durationInFrames}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="Thumbnail"
        component={Thumbnail}
        width={1080}
        height={1920}
      />
    </>
  );
};
