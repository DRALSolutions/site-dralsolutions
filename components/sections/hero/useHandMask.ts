"use client";

import { useEffect, type RefObject } from "react";

/* Mão na frente da tipografia.
   O vídeo tem cor (metade de cima) + máscara (metade de baixo).
   Um canvas WebGL acima do texto desenha só a mão, recortada pela
   máscara, sincronizada quadro a quadro com o mesmo <video>.
   Sem WebGL, o canvas some (.is-off) e o vídeo de fundo continua normal. */

const VERTEX = "attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const FRAGMENT =
  "precision mediump float;varying vec2 uv;uniform sampler2D t;uniform float px;" +
  "void main(){vec3 c=texture2D(t,vec2(uv.x,min(uv.y*.5,.5-px))).rgb;" +
  "float a=texture2D(t,vec2(uv.x,max(.5+uv.y*.5,.5+px))).g;" +
  "gl_FragColor=vec4(c*a,a);}";

export function useHandMask(
  videoRef: RefObject<HTMLVideoElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
) {
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let stopped = false;
    const fail = () => { stopped = true; canvas.classList.add("is-off"); };

    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { fail(); return; }

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERTEX);
    const fs = shader(gl.FRAGMENT_SHADER, FRAGMENT);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { fail(); return; }
    gl.useProgram(prog);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const uPx = gl.getUniformLocation(prog, "px");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (w && h && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const draw = () => {
      if (stopped) return false;
      if (video.readyState < 2) return true;
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      } catch {
        fail(); // ex.: origem bloqueada
        return false;
      }
      gl.uniform1f(uPx, 0.5 / (video.videoHeight || 1880));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    };

    // sincroniza com os quadros do vídeo quando possível; senão, com o rAF
    let frameId = 0;
    let rafId = 0;
    const onLoaded = () => { draw(); };
    if ("requestVideoFrameCallback" in video) {
      const loop = () => { if (draw()) frameId = video.requestVideoFrameCallback(loop); };
      frameId = video.requestVideoFrameCallback(loop);
      video.addEventListener("loadeddata", onLoaded, { once: true });
    } else {
      const loop = () => { if (draw()) rafId = requestAnimationFrame(loop); };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      stopped = true;
      ro.disconnect();
      video.removeEventListener("loadeddata", onLoaded);
      if (frameId && "cancelVideoFrameCallback" in video) video.cancelVideoFrameCallback(frameId);
      cancelAnimationFrame(rafId);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [videoRef, canvasRef]);
}
