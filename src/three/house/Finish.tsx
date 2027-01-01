/* eslint-disable react-hooks/immutability -- Three.js renderer and scene are imperative GPU resources restored on cleanup. */
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { PMREMGenerator, ACESFilmicToneMapping } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Local HDR radiance from area lights, prefiltered once for material roughness.
export default function Finish({ lite }: { lite: boolean }) {
  const { gl, scene, invalidate } = useThree();
  const lowResolution = useThree((state) => state.viewport.dpr < 0.9);
  useEffect(() => {
    const previous = scene.environment;
    const intensity = scene.environmentIntensity;
    const tone = gl.toneMapping;
    gl.toneMapping = ACESFilmicToneMapping;
    if (lite || lowResolution)
      return () => {
        gl.toneMapping = tone;
      };
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const map = generator.fromScene(room, 0.04);
    scene.environment = map.texture;
    scene.environmentIntensity = 0.22;
    invalidate();
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = intensity;
      map.dispose();
      gl.toneMapping = tone;
    };
  }, [gl, scene, lite, lowResolution, invalidate]);
  return null;
}
