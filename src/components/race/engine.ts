import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { scenery } from "./scenery";
import { Lap, makeCircuit, type Telemetry } from "./lap";

export async function createRace(
  path: SVGPathElement,
  names: string[],
  report: (info: Telemetry) => void,
  signal: AbortSignal,
) {
  const mobile =
    matchMedia("(pointer:coarse), (max-width:850px)").matches ||
    navigator.hardwareConcurrency <= 4 ||
    ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <=
      4;
  const track = makeCircuit(path),
    lap = new Lap(track);
  async function bytes(url: string) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw Error("Failed to load " + url);
    return response.arrayBuffer();
  }
  const [carBytes, skyBytes, pine] = await Promise.all([
    bytes(mobile ? "/race/amr23-lite.glb" : "/race/amr23.glb"),
    bytes(mobile ? "/race/sky-lite.hdr" : "/race/sky.hdr"),
    new T.TextureLoader().loadAsync("/race/pine.webp"),
  ]);
  signal.throwIfAborted();
  const model = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(carBytes, "");
  signal.throwIfAborted();
  const hdr = new RGBELoader().parse(skyBytes);
  const sky = new T.DataTexture(
    hdr.data,
    hdr.width,
    hdr.height,
    T.RGBAFormat,
    T.HalfFloatType,
  );
  sky.colorSpace = T.LinearSRGBColorSpace;
  sky.minFilter = sky.magFilter = T.LinearFilter;
  sky.flipY = true;
  sky.needsUpdate = true;
  const renderer = new T.WebGLRenderer({
    antialias: !mobile,
    powerPreference: "high-performance",
  });
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.18, 1100);
  sky.mapping = T.EquirectangularReflectionMapping;
  scene.background = scene.environment = sky;
  scene.backgroundIntensity = 0.81;
  scene.fog = new T.FogExp2(0xc09282, 0.0027);
  scene.add(new T.HemisphereLight(0xb5c8ff, 0x765747, 0.95));
  const sun = new T.DirectionalLight(0xffb06a, 3.7);
  sun.castShadow = !mobile;
  sun.shadow.mapSize.setScalar(mobile ? 512 : 1024);
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    top: 23,
    bottom: -23,
    near: 2,
    far: 120,
  });
  sun.shadow.normalBias = 0.026;
  sun.shadow.bias = -0.00025;
  scene.add(sun, sun.target);
  const mirror = scenery(scene, track, names, mobile, pine);
  const car = new T.Group(),
    body = model.scene;
  const bounds = new T.Box3().setFromObject(body),
    center = bounds.getCenter(new T.Vector3());
  const scale = 5.54 / (bounds.max.z - bounds.min.z);
  body.scale.setScalar(scale);
  body.position.set(
    -center.x * scale,
    -bounds.min.y * scale + 0.06,
    -center.z * scale,
  );
  body.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  car.add(body);
  scene.add(car);
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const ctx = shade.getContext("2d")!,
    gradient = ctx.createRadialGradient(64, 64, 12, 64, 64, 64);
  gradient.addColorStop(0, "#000f");
  gradient.addColorStop(0.58, "#000a");
  gradient.addColorStop(1, "#0000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const ao = new T.Mesh(
    new T.PlaneGeometry(3.6, 7.5),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(shade),
      transparent: true,
      depthWrite: false,
    }),
  );
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.08;
  ao.renderOrder = 3;
  car.add(ao);
  const brakeLight = new T.Mesh(
    new T.BoxGeometry(0.2, 0.14, 0.04),
    new T.MeshBasicMaterial({ color: 0xff2010 }),
  );
  brakeLight.position.set(0, 0.43, -2.72);
  car.add(brakeLight);
  // Backlit airborne haze, integrated at eight samples along the view ray.
  const air = new T.Mesh(
    new T.SphereGeometry(140, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;
      void main(){
        vec3 ray=normalize(dir),sun=normalize(vec3(-38.,13.,12.));
        float mist=0.;
        for(int i=1;i<=8;i++){
          vec3 p=cameraPosition+ray*float(i)*12.;
          float shade=.55+.45*sin((p.x+p.y*.857)*.22+sin((p.z+p.y*1.143)*.3));
          mist+=exp(-abs(p.y)*.055)*shade;
        }
        float glow=pow(max(dot(ray,sun),0.),6.);
        gl_FragColor=vec4(1.,.53,.22,glow*mist*.046);
      }`,
    }),
  );
  scene.add(air);
  air.visible = !mobile;
  const dustGeo = new T.BufferGeometry(),
    points = new Float32Array(100 * 3);
  dustGeo.setAttribute("position", new T.BufferAttribute(points, 3));
  const dust = new T.Points(
    dustGeo,
    new T.PointsMaterial({
      size: 0.09,
      color: 0xffb342,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  dust.frustumCulled = false;
  car.add(dust);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-label", "Aston Martin AMR23 on the tech circuit");
  let host: HTMLElement,
    frame = 0,
    last = 0,
    ui = 0,
    step = 0,
    disposed = false;
  let quality = 1,
    slow = 0;
  const sunOffset = new T.Vector3(-38, 13, 12);
  let cameraSide = 0,
    visualHeading = 0;
  const resizeView = () => {
    if (disposed || !host?.clientWidth || !host.clientHeight) return;
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.fov = camera.aspect < 1 ? 72 : 54;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      quality *
        Math.min(
          devicePixelRatio,
          Math.sqrt(
            (mobile ? 480000 : 1300000) /
              (host.clientWidth * host.clientHeight),
          ),
        ),
    );
    renderer.setSize(host.clientWidth, host.clientHeight, false);

    wake();
  };
  const resize = new ResizeObserver(resizeView);
  function mount(el: HTMLElement) {
    host = el;
    host.appendChild(canvas);
    resize.observe(host);
    resizeView();
  }
  function wake() {
    if (!disposed && !frame && !document.hidden)
      frame = requestAnimationFrame(loop);
  }
  function loop(now: number) {
    frame = 0;
    if (disposed || document.hidden || !host.clientWidth || !host.clientHeight)
      return;
    const dt = last ? Math.min(0.3, (now - last) / 1000) : 0;
    if (lap.phase === "racing" && quality > 0.61) {
      slow = dt > 0.043 ? slow + 1 : Math.max(0, slow - 1);
      if (slow >= 12) {
        quality *= 0.77;
        if (mirror) mirror.visible = false;
        air.visible = false;
        renderer.shadowMap.enabled = sun.castShadow = false;
        slow = 0;
        resizeView();
      }
    }
    last = now;
    step += dt;
    while (step >= 1 / 120) {
      lap.tick(1 / 120);
      step -= 1 / 120;
    }
    if (now - ui > 60 || lap.phase !== "racing") {
      report(lap.snapshot());
      ui = now;
    }
    const s = lap.distance;
    const pos = track.at(s, lap.side),
      yaw = track.yaw(s);
    car.position.copy(pos);
    visualHeading = T.MathUtils.damp(visualHeading, lap.heading, 18, dt);
    car.rotation.y = yaw + visualHeading;
    body.rotation.z = lap.steering * 0.014;
    body.rotation.x = lap.keys.has("brake") ? 0.012 : 0;
    brakeLight.visible = lap.keys.has("brake") || lap.phase === "grid";
    const chase = camera.aspect < 1 ? 8.5 : 9;
    // Follow the centreline at full speed, softening lateral changes independently.
    cameraSide = T.MathUtils.damp(
      cameraSide,
      lap.side * 0.94,
      camera.aspect < 1 ? 12 : 8,
      dt,
    );
    camera.position.copy(track.at(s - chase, cameraSide, 3.75));
    camera.lookAt(
      track.at(
        s + (camera.aspect < 1 ? 3.2 : 6),
        cameraSide * 0.86 + lap.side * 0.1,
        0.75,
      ),
    );
    air.position.copy(camera.position);
    sun.position.copy(pos).add(sunOffset);
    sun.target.position.copy(pos);
    if (mirror?.visible) {
      mirror.position.copy(track.at(s + 5, 0, 0.012));
      mirror.rotation.y = track.yaw(s + 5);
    }
    dust.visible =
      lap.impact > 0 ||
      Math.abs(lap.side) > 6.5 ||
      (lap.keys.has("brake") && lap.speed > 34);
    if (dust.visible) {
      for (let i = 0; i < points.length; i += 3) {
        const age = (lap.elapsed * 2 + i * 0.117) % 1;
        points[i] = (i % 2 ? 1 : -1) * (0.86 + Math.sin(i) * age);
        points[i + 1] = 0.17 + age * (1 + Math.sin(i * 7)) * 0.55;
        points[i + 2] = -1.8 - age * 6;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (lap.phase === "grid" || lap.phase === "racing") wake();
  }
  function reset() {
    lap.reset("grid");
    cameraSide = visualHeading = 0;
    last = 0;
    step = 0;

    report(lap.snapshot());
    wake();
  }
  function pause() {
    if (lap.phase === "racing") {
      lap.phase = "paused";
      lap.keys.clear();
    } else if (lap.phase === "paused") {
      lap.phase = "racing";
      last = 0;
    }
    report(lap.snapshot());
    wake();
  }
  function visibility() {
    lap.keys.clear();
    if (document.hidden && lap.phase === "racing") pause();
    last = 0;
    wake();
  }
  document.addEventListener("visibilitychange", visibility);
  return {
    mount,
    reset,
    pause,
    keys: lap.keys,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();

      document.removeEventListener("visibilitychange", visibility);
      mirror?.dispose();
      sun.shadow.dispose();
      sky.dispose();
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          obj.geometry.dispose();
          for (const mat of [obj.material].flat()) {
            Object.values(mat).forEach((v) => {
              if (v instanceof T.Texture) {
                v.dispose();
                if (
                  typeof ImageBitmap !== "undefined" &&
                  v.image instanceof ImageBitmap
                )
                  v.image.close();
              }
            });
            mat.dispose();
          }
          if (obj instanceof T.InstancedMesh) obj.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
