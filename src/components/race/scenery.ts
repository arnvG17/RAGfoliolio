import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import type { Circuit } from "./lap";

export function scenery(
  scene: T.Scene,
  track: Circuit,
  labels: string[],
  mobile: boolean,
  pine: T.Texture,
) {
  let seed = 917;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function ribbon(
    left: number,
    right: number,
    y: number,
    mat: T.Material,
    repeat = 1,
  ) {
    const xyz = [],
      uv = [],
      idx = [];
    const count = mobile ? 800 : 1350;
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      for (const edge of [left, right])
        xyz.push(...track.at(track.length * u, edge, y).toArray());
      uv.push(0, u * repeat, 1, u * repeat);
      const j = i * 2;
      if (i < count) idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute("uv1", geo.attributes.uv);
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, mat);
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  function texture(
    width: number,
    height: number,
    pixel: (x: number, y: number) => number[],
  ) {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        data.set([...pixel(x, y), 255], (y * width + x) * 4);
    const map = new T.DataTexture(new Uint8Array(data.buffer), width, height);
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.minFilter = T.LinearMipMapLinearFilter;
    map.magFilter = T.LinearFilter;
    map.generateMipmaps = true;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  }
  const n = mobile ? 256 : 512,
    noise = Float32Array.from({ length: n * n }, rand);
  const sample = (x: number, y: number) =>
    noise[(y & (n - 1)) * n + (x & (n - 1))];
  const grit = texture(n, n, (x, y) => {
    const rut = Math.exp(-((Math.abs((x * 512) / n - 256) - 32) ** 2) / 120);
    const a = 24 + sample(x, y) * 33 + sample(x >> 1, y >> 1) * 9 - 11 * rut;
    return [a, a + 3, a + 6];
  });
  grit.colorSpace = T.SRGBColorSpace;
  const normal = texture(n, n, (x, y) => [
    128 + 80 * (sample(x - 1, y) - sample(x + 1, y)),
    128 + 80 * (sample(x, y - 1) - sample(x, y + 1)),
    255,
  ]);
  const packed = texture(n, n, (x, y) => {
    const edge = Math.min(x, n - x);
    const wet =
      Math.sin(x * 0.07 + Math.sin(y * 0.05)) * 22 + Math.cos(y * 0.025) * 15;
    return [
      Math.min(255, 85 + (edge * 1400) / n) - sample(x, y) * 26,
      92 + wet + sample(x, y) * 103,
      0,
    ];
  });
  ribbon(
    -9.8,
    9.8,
    0,
    new T.MeshStandardMaterial({
      map: grit,
      normalMap: normal,
      normalScale: new T.Vector2(0.4, 0.4),
      roughnessMap: packed,
      aoMap: packed,
      aoMapIntensity: 1.3,
      roughness: 0.88,
    }),
    Math.round(track.length / 18),
  );
  const base = (color: number) =>
    new T.MeshStandardMaterial({ color, roughness: 0.72 });
  const white = base(0xeeeeea),
    green = base(0x03755a);
  const curb = texture(8, 32, (_, y) =>
    y < 16 ? [232, 235, 220] : [160, 10, 4],
  );
  curb.colorSpace = T.SRGBColorSpace;
  const kerb = new T.MeshStandardMaterial({ map: curb });
  for (const sign of [-1, 1]) {
    const strip = (a: number, b: number, y: number, mat: T.Material, r = 1) =>
      ribbon(sign === 1 ? a : -b, sign === 1 ? b : -a, y, mat, r);
    strip(6.8, 9.7, 0.014, green);
    strip(6.65, 7.55, 0.03, kerb, Math.floor(track.length / 3));
    strip(6.45, 6.65, 0.035, white);
  }
  const grass = new T.Mesh(new T.PlaneGeometry(2200, 2200), base(0x45552b));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.14;
  scene.add(grass);
  const tiles: [number, number, number, number, number, number, number][] = [];
  function block(
    s: number,
    x: number,
    y: number,
    w: number,
    h: number,
    l: number,
    c: number,
  ) {
    tiles.push([s, x, y, w, h, l, c]);
  }
  const trees: T.Vector3[] = [];
  const segments = Math.ceil(track.length / 4);
  for (let i = 0; i < segments; i++) {
    const s = (i / segments) * track.length;
    for (const d of [-1, 1]) {
      block(s, d * 10, 0.51, 0.66, 1.15, 4.35, i % 6 < 3 ? 0xe9eee8 : 0x045449);
      block(s, d * 10, 1.18, 0.73, 0.12, 4.36, 0x99f05b);
      block(s, d * 10, 2.38, 0.085, 2.42, 0.09, 0x364146);
      for (let j = 0; j < 3; j++)
        block(s, d * 10, 1.9 + j * 0.8, 0.035, 0.035, 4.35, 0x343f45);
      if (i % 12 === 0) {
        block(s, d * 11, 6, 0.19, 12, 0.19, 0x272e36);
        block(s, d * 11, 12, 3.6, 1.15, 0.35, 0xe1e8ec);
      }
      if (i % 64 < 19) {
        for (let j = 0; j < 5; j++)
          block(
            s,
            d * (14 + j * 1.8),
            1.2 + j * 0.83,
            2.2,
            1.4,
            4.7,
            [0x23394b, 0xbc4938, 0xced7cb, 0x007050][Math.floor(rand() * 4)],
          );
        block(s, d * 21, 5, 0.35, 10, 0.35, 0x212c34);
        block(s, d * 17, 9.5, 12, 0.38, 4.7, 0xdce2dd);
        block(s, d * 11, 9.3, 0.22, 0.49, 4.7, 0x0d403c);
      } else if (i % 3 === 0) {
        const pos = track.at(s, d * (18 + rand() * 7));
        trees.push(pos);
      }
    }
  }
  function sign(text: string, s: number) {
    const board = document.createElement("canvas");
    board.width = 1024;
    board.height = 128;
    const ctx = board.getContext("2d")!;
    ctx.fillStyle = "#061917";
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = "#76ff5a";
    ctx.fillRect(0, 118, 1024, 10);
    ctx.font = "bold italic 74px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = "#f6fff9";
    ctx.fillText(text, 512, 85);
    ctx.fillStyle = "#76ff5a";
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++)
        if ((i + j) % 2 === 0)
          for (const x of [20, 862])
            ctx.fillRect(x + i * 23, 12 + j * 23, 23, 23);
    const map = new T.CanvasTexture(board);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const gate = new T.Mesh(
      new T.PlaneGeometry(20, 2.5),
      new T.MeshBasicMaterial({ map }),
    );
    gate.position.copy(track.at(s, 0, 6.95));
    gate.rotation.y = track.yaw(s) + Math.PI;
    scene.add(gate);
    for (const d of [-1, 1]) block(s, d * 9.66, 3, 0.42, 6, 0.6, 0x353c40);
    block(s + 0.36, 0, 6.95, 20, 2.5, 0.6, 0x15201e);
  }
  labels.forEach((label, i) =>
    sign(
      String(i + 1).padStart(2, "0") + "   /   " + label.toUpperCase(),
      (i * track.length) / labels.length,
    ),
  );
  for (let i = 0; i < 26; i++)
    for (let j = 0; j < 3; j++)
      block(
        j * 0.5,
        i * 0.5 - 6.25,
        0.052,
        0.501,
        0.03,
        0.501,
        (i + j) % 2 === 0 ? 0xffffff : 0x101111,
      );
  const facade = base(0xffffff);
  facade.aoMap = texture(32, 32, (_, y) => [
    Math.round(255 - 150 * Math.exp(-y / 5)),
    0,
    0,
  ]);
  facade.aoMap.wrapT = T.ClampToEdgeWrapping;
  const matrix = new T.Object3D(),
    boxes = new T.InstancedMesh(new T.BoxGeometry(), facade, tiles.length);
  tiles.forEach(([s, x, y, w, h, l, c], i) => {
    matrix.position.copy(track.at(s, x, y));
    matrix.rotation.y = track.yaw(s);
    matrix.scale.set(w, h, l);
    matrix.updateMatrix();
    boxes.setMatrixAt(i, matrix.matrix);
    boxes.setColorAt(i, new T.Color(c));
  });
  boxes.castShadow = true;
  boxes.receiveShadow = true;
  scene.add(boxes);
  // Crossed cutouts keep a full silhouette from every corner with one draw call.
  pine.colorSpace = T.SRGBColorSpace;
  pine.anisotropy = 2;
  const cluster = mobile ? 3 : 5;
  const treeCount = trees.length * cluster;
  const forest = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshLambertMaterial({
      emissive: 0x889b9c,
      emissiveMap: pine,
      emissiveIntensity: 1.45,
      map: pine,
      alphaTest: 0.38,
      side: T.DoubleSide,
    }),
    treeCount * 2,
  );
  const shade = texture(64, 64, (x, y) => {
    const f = Math.min(1, Math.hypot(x - 32, y - 32) / 32);
    return [255 * (1 - f), 255 * (1 - f), 255 * (1 - f)];
  });
  const contacts = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color: 0x090f0b,
      alphaMap: shade,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    }),
    treeCount,
  );
  let index = 0;
  for (const pos of trees) {
    for (let k = 0; k < cluster; k++) {
      const h = 8 + rand() * 12,
        w = h * (0.42 + rand() * 0.21),
        a = rand() * Math.PI;
      matrix.position.set(
        pos.x + rand() * 10 - 5,
        h * 0.5 - 0.22,
        pos.z + rand() * 10 - 5,
      );
      matrix.scale.set(w, h, 1);
      const tint = new T.Color().setHSL(
        0.14 + rand() * 0.16,
        0.12,
        0.62 + rand() * 0.29,
      );
      for (let j = 0; j < 2; j++) {
        matrix.rotation.y = a + (j * Math.PI) / 2;
        matrix.updateMatrix();
        forest.setMatrixAt(index * 2 + j, matrix.matrix);
        forest.setColorAt(index * 2 + j, tint);
      }
      matrix.position.y = -0.11;
      matrix.scale.set(w * 1.6, 1, w * 1.6);
      matrix.updateMatrix();
      contacts.setMatrixAt(index++, matrix.matrix);
    }
  }
  forest.castShadow = !mobile;
  forest.receiveShadow = true;
  scene.add(forest, contacts);
  for (let layer = 0; layer < 2; layer++) {
    const xyz = [],
      colors = [],
      indices = [];
    const m = 480;
    for (let i = 0; i <= m; i++) {
      const a = (i / m) * Math.PI * 2;
      const ridge =
        40 +
        layer * 38 +
        22 * Math.sin(7 * a + layer) +
        13 * Math.sin(15 * a) +
        9 * Math.cos(35 * a) +
        6 * Math.sin(73 * a) +
        rand() * 6;
      for (let j = 0; j <= 7; j++) {
        const f = j / 7,
          h = ridge * f - 9;
        const radius =
          333 + layer * 110 + f * 60 + Math.sin(a * 15) * 13 + rand() * 9;
        xyz.push(Math.sin(a) * radius, h, Math.cos(a) * radius);
        const color = new T.Color(
          h > 129 + rand() * 20 ? 0xa5afb2 : layer ? 0x444c55 : 0x1c302d,
        ).multiplyScalar(0.55 + rand() * 0.42);
        colors.push(...color.toArray());
        const b = i * 8 + j;
        if (i < m && j < 7) indices.push(b, b + 1, b + 8, b + 8, b + 1, b + 9);
      }
    }
    const mountain = new T.BufferGeometry();
    mountain.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    mountain.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    mountain.setIndex(indices);
    mountain.computeVertexNormals();
    scene.add(
      new T.Mesh(
        mountain,
        new T.MeshStandardMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          flatShading: true,
        }),
      ),
    );
  }
  if (mobile) return null;
  // A local wet patch follows the chase camera. The mirror pass is
  // downsampled, with granular Fresnel weighting instead of mirror gloss.
  const mirror = new Reflector(new T.PlaneGeometry(12.85, 46), {
    textureWidth: mobile ? 192 : 448,
    textureHeight: mobile ? 128 : 256,
    multisample: 0,
    clipBias: 0.001,
  });
  const material = mirror.material as T.ShaderMaterial;
  material.transparent = true;
  material.depthWrite = false;
  material.fragmentShader = material.fragmentShader
    .replace(
      "varying vec4 vUv;",
      "varying vec4 vUv; varying vec2 vRoad; uniform sampler2D grit;",
    )
    .replace(
      "gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );",
      `
    float f=smoothstep(0.,.22,min(vRoad.y,1.-vRoad.y))*smoothstep(0.,.20,min(vRoad.x,1.-vRoad.x));
    gl_FragColor=vec4(base.rgb,f*.22*(1.-texture2D(grit,vRoad*vec2(1.,3.)).g));`,
    );
  material.vertexShader = material.vertexShader
    .replace("varying vec4 vUv;", "varying vec4 vUv; varying vec2 vRoad;")
    .replace("vUv = textureMatrix", "vRoad=uv; vUv = textureMatrix");
  material.uniforms.grit = { value: packed };
  mirror.rotation.order = "YXZ";
  mirror.rotation.x = -Math.PI / 2;
  scene.add(mirror);
  return mirror;
}
