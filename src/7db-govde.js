// Hangardaki veya uçuşa hazır araç için, metre cinsinden Blender ayrıntıları.
// Ana gövde çizilmeye devam ederken indir. Önizleme araçları bu belleği kullanmaz.
const AIR = {
  async attach(O) {
    const { id, S } = O, T = GX.T;
    O.airRequest = new AbortController();
    try {
      const r = await fetch('./models/airframe/' + id + '.bin', { signal: O.airRequest.signal });
      if (!r.ok) throw Error('HTTP ' + r.status);
      const bytes = await r.arrayBuffer();
      if (O.airGone) return;
      const n = new DataView(bytes).getUint32(0, true), base = n + 4;
      const info = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, n)));
      if (info.id !== id) throw Error('Model uyuşmuyor');
      let total = 0;
      for (const [key, index, offset, count] of info.ao) {
        const g = GX.geo(key)[index]?.[1];
        if (!g || g.attributes.position.count !== count || g.attributes.airOcclusion) continue;
        // Geometri ortak. Yalnız tek baytlık gölge verisini sakla.
        g.setAttribute('airOcclusion', new T.BufferAttribute(new Uint8Array(bytes, base + offset, count).slice(), 1, true));
      }
      const mat = O.airMat = new T.MeshStandardMaterial({
        vertexColors: true, metalness: 0.44, roughness: 0.38, side: T.DoubleSide, envMapIntensity: 1.02,
      });
      mat.customProgramCacheKey = () => 'hardware-' + id;
      mat.onBeforeCompile = (s) => {
        const root = FLX[id];
        if (root) {
          s.uniforms.flex = O.tint.uF;
          s.vertexShader = 'uniform float flex;\n' + s.vertexShader.replace('#include <begin_vertex>',
            `#include <begin_vertex>
            float zFlex=max(0.,(abs(position.z)-${root.toFixed(4)})/${(S.span/2-root).toFixed(4)});
            transformed.y+=flex*zFlex*zFlex;`);
        }
        s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=mix(.74,.26,smoothstep(.03,.52,vColor.g));');
      };
      O.hardware = [];
      for (const [label, offset, count, len, scale] of info.parts) {
        const at = base + offset, p = new Float32Array(new Int16Array(bytes, at, count*3));
        const colors = new Float32Array(new Uint8Array(bytes, at + count*9, count*3));
        for (let i=0; i<p.length; i++) {
          p[i] *= scale[i%3];
          colors[i] = Math.pow(colors[i] / 255, 2.2);
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(p, 3));
        g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes, at + count*6, count*3), 3, true));
        g.setAttribute('color', new T.BufferAttribute(colors, 3));
        g.setIndex(new T.BufferAttribute(new Uint16Array(bytes, at + count*12, len), 1));
        const m = new T.Mesh(g, mat);
        m.name = 'airframe-' + label;
        m.castShadow = m.receiveShadow = true;
        (label === 'hub' ? O.hr.m : label === 'tail' ? O.hr.k : O.g).add(m);
        O.hardware.push(m);
        total += len/3;
      }
      O.fidelity = { triangles: total, batches: O.hardware.length };
    } catch (e) {
      if (!O.airGone) console.warn('Gövde ayrıntısı', id, e.message);
    }
  },
  drop(O) {
    O.airGone = true;
    O.airRequest?.abort();
    for (const mesh of O.hardware || []) mesh.geometry.dispose();
    O.airMat?.dispose();
  },
};
