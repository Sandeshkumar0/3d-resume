import { identity } from "../data/identity";
import { useEffect, useRef } from "react";
import * as T from "three";
const fragmentShader = `
varying vec2 v;
uniform sampler2D a,b;
uniform float aspect,clock,damping;
uniform vec3 taps[16];
void main(){
 float height=0.;
 vec2 slope=vec2(0.);
 float mask=0.;
 for(int i=0;i<16;i++){
  float age=clock-taps[i].z;
  if(age>2.) continue;
  vec2 delta=(v-taps[i].xy)*vec2(aspect,1.);
  float r=max(length(delta),.0001);
  float f=r-.17*age;
  float env=exp(-180.*f*f-damping*age)*(1.-smoothstep(1.4,2.,age));
  float phase=f*118.;
  height+=env*sin(phase);
  slope+=env*(cos(phase)-3.05*f*sin(phase))*delta/r;
  mask+=env*env;
 }
 vec2 size=min(vec2(1.),vec2(aspect/1.77778,1.77778/aspect));
 vec2 anchor=vec2(.69,.5);
 vec2 uv=(v-anchor)*size+anchor;
 vec2 bend=.011*clamp(slope,vec2(-2.),vec2(2.))*size/vec2(aspect,1.);
 vec3 col=mix(texture2D(a,uv+bend).rgb,texture2D(b,uv-bend).rgb,smoothstep(.016,.68,mask));
 gl_FragColor=vec4(col+.09*pow(max(0.,dot(normalize(vec3(slope,1.)),normalize(vec3(.5,.6,.8)))),18.)*min(mask,1.)+.012*height,1.);
 #include <colorspace_fragment>
}`;
export default function Water() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      parent = el.parentElement!;
    const gl = el.getContext("webgl2", { alpha: true });
    if (!gl) {
      el.dataset.unavailable = "true";
      return;
    }
    const renderer = new T.WebGLRenderer({
      canvas: el,
      context: gl,
      alpha: true,
    });
    const scene = new T.Scene(),
      camera = new T.Camera(),
      loader = new T.TextureLoader();
    const taps = Array.from({ length: 16 }, () => new T.Vector3(0, 0, -10));
    let index = 0,
      last = -10,
      frame = 0,
      ready = 0,
      dead = false;
    const load = (url: string) => {
      const t = loader.load(url, () => ready++);
      t.colorSpace = T.SRGBColorSpace;
      return t;
    };
    const a = load(identity.first),
      b = load(identity.second);
    const uniforms = {
      a: { value: a },
      b: { value: b },
      taps: { value: taps },
      aspect: { value: 1 },
      clock: { value: 0 },
      damping: { value: 1.85 },
    };
    const mat = new T.ShaderMaterial({
      uniforms,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader,
    });
    const plane = new T.PlaneGeometry(2, 2);
    scene.add(new T.Mesh(plane, mat));
    function resize() {
      const w = parent.clientWidth,
        h = parent.clientHeight;
      uniforms.aspect.value = w / h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, 1600 / w));
      renderer.setSize(w, h, false);
    }
    function draw(ms: number) {
      frame = 0;
      if (dead) return;
      if (ms / 1000 - last > 2) {
        el.style.opacity = "0";
        return;
      }
      uniforms.clock.value = ms / 1000;
      renderer.render(scene, camera);
      el.style.opacity = "1";
      frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      const t = performance.now() / 1000;
      if (ready !== 2 || t - last < 0.032) return;
      const rect = parent.getBoundingClientRect();
      taps[index++ % 16].set(
        (e.clientX - rect.left) / rect.width,
        1 - (e.clientY - rect.top) / rect.height,
        t,
      );
      last = t;
      if (!frame) frame = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener("resize", resize);
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerdown", move);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerdown", move);
      plane.dispose();
      mat.dispose();
      a.dispose();
      b.dispose();
      renderer.dispose();
    };
  }, []);
  return (
    <canvas
      aria-hidden
      ref={ref}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-0"
    />
  );
}
