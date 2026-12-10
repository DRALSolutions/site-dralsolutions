"use client";

import { useEffect, type RefObject } from "react";
import type * as THREE_NS from "three";
import { fontsReady, prefersSaveData } from "@/lib/motion";
import { projectUrl } from "@/data/projects";
import type { CaseModel, ProjectsModel } from "./model";

/* Notebook 3D real (Three.js + GLB).
   Lê as poses animadas por useProjectsScroll e desenha o modelo em cada caso.
   Um único renderizador WebGL é compartilhado: a cada quadro ele renderiza só
   os notebooks visíveis e copia o resultado para o <canvas> de cada caso
   (o layout e o scroll seguem no DOM). Se WebGL/módulos falharem, o notebook
   em CSS 3D continua como fallback. */

const MODEL_URL = "/assets/models/dral-notebook.glb";
const MODEL_W = 0.3124;      // largura real do modelo (m)
const LW_WORLD = 0.37;       // var(--lw) em unidades do mundo (define o tamanho em tela)
const HINGE_Y = 0.0174;      // dobradiça no modelo
const HINGE_Z = -0.10625;
const HINGE_OFFSET = 0.19;   // dobradiça fica 0,19·lw abaixo do centro do canvas (igual ao CSS)
const CANVAS_W = 1.5;        // canvas = 1,5·lw × 1,2·lw (ver .lap-gl no CSS)
const FOV = 20;
const DEG = Math.PI / 180;

type GLCase = {
  c: CaseModel;
  pivot: THREE_NS.Group;
  lid: THREE_NS.Object3D | undefined;
  ctx: CanvasRenderingContext2D | null;
  visible: boolean;
  sig: string;
};

export function useLaptopRenderer(modelRef: RefObject<ProjectsModel | null>) {
  useEffect(() => {
    const model = modelRef.current;
    if (!model) return;
    // aparelhos modestos ou economia de dados: fica o fallback em CSS
    if (model.lite || prefersSaveData()) return;

    const { section, cases, tilt } = model;
    let disposed = false;
    const disposers: (() => void)[] = [];

    /* ---------- Carrega só quando a seção se aproxima ---------- */
    let started = false;
    const near = new IntersectionObserver((entries) => {
      if (started || !entries.some((e) => e.isIntersecting)) return;
      started = true;
      near.disconnect();
      init().catch((err) => {
        if (!disposed) console.warn("[DRAL] notebook 3D indisponível, usando fallback CSS:", err);
      });
    }, { rootMargin: "150% 0px" });
    near.observe(section);

    async function init() {
      const THREE = await import("three");
      const [{ GLTFLoader }, { RoomEnvironment }] = await Promise.all([
        import("three/addons/loaders/GLTFLoader.js"),
        import("three/addons/environments/RoomEnvironment.js"),
      ]);
      if (disposed) return;

      /* ---------- Renderizador compartilhado ---------- */
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      disposers.push(() => renderer.dispose());
      renderer.setPixelRatio(1); // controlamos a resolução manualmente
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.95;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      disposers.push(() => { envMap.dispose(); pmrem.dispose(); });
      scene.environment = envMap;
      scene.environmentIntensity = 0.55; // alumínio grafite, sem estourar
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(-0.6, 1.2, 1.0);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xbcd2ff, 0.8); // reflexo azulado do fundo
      rim.position.set(0.8, 0.4, -0.6);
      scene.add(rim);

      const camera = new THREE.PerspectiveCamera(FOV, 1.25, 0.01, 10);

      /* ---------- Modelo ---------- */
      const gltf = await new GLTFLoader().loadAsync(MODEL_URL);
      disposers.push(() => gltf.scene.traverse((obj) => {
        const mesh = obj as THREE_NS.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        ([] as THREE_NS.Material[]).concat(mesh.material).forEach((m) => m.dispose());
      }));
      if (disposed) return;
      const source = gltf.scene.getObjectByName("DRAL_Notebook") || gltf.scene;
      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // sombra de contato (textura radial suave)
      const shadowCanvas = document.createElement("canvas");
      shadowCanvas.width = shadowCanvas.height = 256;
      const sg = shadowCanvas.getContext("2d")!;
      const grd = sg.createRadialGradient(128, 128, 10, 128, 128, 128);
      grd.addColorStop(0, "rgba(1,10,48,0.55)");
      grd.addColorStop(0.55, "rgba(1,10,48,0.22)");
      grd.addColorStop(1, "rgba(1,10,48,0)");
      sg.fillStyle = grd;
      sg.fillRect(0, 0, 256, 256);
      const shadowTex = new THREE.CanvasTexture(shadowCanvas);
      shadowTex.colorSpace = THREE.SRGBColorSpace;
      const shadowGeo = new THREE.PlaneGeometry(MODEL_W * 1.5, MODEL_W * 1.15);
      const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false });
      disposers.push(() => { shadowTex.dispose(); shadowGeo.dispose(); shadowMat.dispose(); });

      await fontsReady();
      if (disposed) return;
      const monoFont = getComputedStyle(document.documentElement).getPropertyValue("--f-mono").trim() || "monospace";

      // tela do projeto: barra de navegador + captura, na proporção do display
      const screenTexture = (slug: string, imgSrc: string) =>
        new Promise<THREE_NS.CanvasTexture>((resolve) => {
          const W = 1536, H = 1008, BAR = 54;
          const cv = document.createElement("canvas");
          cv.width = W;
          cv.height = H;
          const g = cv.getContext("2d")!;
          const tex = new THREE.CanvasTexture(cv);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.flipY = false; // convenção de UV do glTF
          tex.anisotropy = maxAniso;
          disposers.push(() => tex.dispose());
          const draw = (img: HTMLImageElement | null) => {
            // o UV do display no modelo é invertido na vertical: desenhamos já invertido
            g.setTransform(1, 0, 0, -1, 0, H);
            g.fillStyle = "#f4f6fb";
            g.fillRect(0, 0, W, H);
            if (img) {
              const s = Math.max(W / img.width, (H - BAR) / img.height);
              g.drawImage(img, (W - img.width * s) / 2, BAR, img.width * s, img.height * s);
            }
            g.fillStyle = "#ffffff";
            g.fillRect(0, 0, W, BAR);
            g.fillStyle = "rgba(11,15,23,0.08)";
            g.fillRect(0, BAR - 1, W, 1);
            ["#0546f2", "#dfe3ea", "#dfe3ea"].forEach((col, i) => {
              g.fillStyle = col;
              g.beginPath();
              g.arc(30 + i * 22, BAR / 2, 6.5, 0, Math.PI * 2);
              g.fill();
            });
            const url = projectUrl(slug);
            g.font = `500 20px ${monoFont}`;
            const tw = g.measureText(url).width;
            g.fillStyle = "#f1f3f8";
            g.beginPath();
            g.roundRect(104, 12, tw + 40, BAR - 24, 15);
            g.fill();
            g.fillStyle = "#5b6474";
            g.textBaseline = "middle";
            g.fillText(url, 124, BAR / 2 + 1);
            tex.needsUpdate = true;
          };
          const img = new Image();
          img.decoding = "async";
          img.onload = () => { draw(img); resolve(tex); };
          img.onerror = () => { draw(null); resolve(tex); };
          img.src = imgSrc;
        });

      const items: GLCase[] = [];
      for (const c of cases) {
        const pivot = new THREE.Group(); // gira em torno da dobradiça (como o CSS)
        pivot.rotation.order = "YXZ";
        const inner = source.clone(true);
        inner.position.set(0, -HINGE_Y, -HINGE_Z);
        pivot.add(inner);

        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = -0.0006;
        shadow.renderOrder = -1;
        inner.add(shadow);

        const screen = inner.getObjectByName("screen");
        if (screen && (screen as THREE_NS.Mesh).isMesh) {
          const mesh = screen as THREE_NS.Mesh<THREE_NS.BufferGeometry, THREE_NS.MeshStandardMaterial>;
          const tex = await screenTexture(c.slug, c.screen);
          if (disposed) return;
          const mat = mesh.material.clone();
          disposers.push(() => mat.dispose());
          mat.emissiveMap = tex;
          mat.emissive = new THREE.Color(0xffffff);
          mat.emissiveIntensity = 1;
          mat.toneMapped = false; // cores fiéis à captura
          mesh.material = mat;
        }
        pivot.visible = false;
        scene.add(pivot);
        items.push({ c, pivot, lid: inner.getObjectByName("lid_hinge"), ctx: null, visible: false, sig: "" });
      }

      /* ---------- Tamanho / câmera ---------- */
      let px = 0, py = 0;
      const resize = () => {
        const ref = cases[0].canvas;
        const r = ref.getBoundingClientRect();
        const w = ref.clientWidth || r.width;
        const h = ref.clientHeight || r.height;
        if (!w || !h) return;
        const pr = Math.min(window.devicePixelRatio || 1, 1.75);
        px = Math.round(w * pr);
        py = Math.round(h * pr);
        renderer.setSize(px, py, false);
        items.forEach((it) => {
          it.c.canvas.width = px;
          it.c.canvas.height = py;
          it.ctx = it.c.canvas.getContext("2d");
          it.sig = "";
        });
        const lwPx = w / CANVAS_W;
        const wpp = LW_WORLD / lwPx; // mundo por pixel CSS
        const d = (h * wpp / 2) / Math.tan((FOV / 2) * DEG);
        const camY = HINGE_OFFSET * LW_WORLD;
        camera.aspect = w / h;
        camera.position.set(0, camY, d);
        camera.lookAt(0, camY, 0);
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(cases[0].canvas);
      disposers.push(() => ro.disconnect());

      /* ---------- Visibilidade ---------- */
      const vis = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          const it = items.find((k) => k.c.canvas === e.target);
          if (it) { it.visible = e.isIntersecting; it.sig = ""; }
        });
      }, { rootMargin: "10% 0px" });
      items.forEach((it) => vis.observe(it.c.canvas));
      disposers.push(() => vis.disconnect());

      /* ---------- Desenho ---------- */
      const LID_H = 0.625 * LW_WORLD; // altura da tampa: referência do yPercent do CSS
      const apply = ({ c, pivot, lid }: GLCase) => {
        const p = c.pose;
        pivot.position.set(0, -(p.y / 100) * LID_H, 0);
        // CSS: rotateX negativo inclina o topo para o leitor → em Three é rotação positiva
        pivot.rotation.set((-p.rx - tilt.rx) * DEG, (p.ry + tilt.ry) * DEG, 0);
        pivot.scale.setScalar(p.s);
        // CSS: tampa -86° = fechada … 11° = aberta → modelo: 0,5° … 101° sobre a base
        if (lid) lid.rotation.x = -(0.5 + ((p.lid + 86) / 97) * 100.5) * DEG;
      };

      let raf = 0;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!px) return;
        for (const it of items) {
          if (!it.visible || !it.ctx) continue;
          const p = it.c.pose;
          const sig = `${p.rx.toFixed(2)}|${p.ry.toFixed(2)}|${p.y.toFixed(2)}|${p.s.toFixed(3)}|${p.lid.toFixed(2)}|${tilt.rx.toFixed(2)}|${tilt.ry.toFixed(2)}`;
          if (sig === it.sig) continue;
          it.sig = sig;
          items.forEach((k) => { k.pivot.visible = k === it; });
          apply(it);
          renderer.render(scene, camera);
          it.ctx.clearRect(0, 0, px, py);
          it.ctx.drawImage(renderer.domElement, 0, 0);
        }
      };
      disposers.push(() => cancelAnimationFrame(raf));

      // pronto: troca o fallback CSS pelo modelo
      model!.gl = true;
      section.classList.add("projects--gl");
      disposers.push(() => {
        model!.gl = false;
        section.classList.remove("projects--gl");
      });
      raf = requestAnimationFrame(frame);
    }

    return () => {
      disposed = true;
      near.disconnect();
      disposers.splice(0).reverse().forEach((fn) => fn());
    };
  }, [modelRef]);
}
