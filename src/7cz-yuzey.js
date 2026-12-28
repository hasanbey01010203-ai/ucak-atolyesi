// Tek tekrarlı RG normal / B pürüz haritası. Bütün kaplamalar aynı dokuyu paylaşır.
FM.panelMap = function () {
  if (this.panelTex) return this.panelTex;
  const T=GX.T, n=256, h=new Float32Array(n*n), data=new Uint8Array(n*n*4);
  let seed=1937;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const idx=(x,y)=>(x&255)+((y&255)<<8);
  for(let scale=32;scale>=1;scale/=2){
    const grid=Float32Array.from(h,random);
    const fade=t=>t*t*(3-2*t);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=x-x%scale,j=y-y%scale;
      const line=v=>lerp(grid[idx(i,v)],grid[idx(i+scale,v)],fade((x-i)/scale));
      h[idx(x,y)]+=lerp(line(j),line(j+scale),fade((y-j)/scale))/6;
    }
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=idx(x,y);
    data.set([127.5+118*(h[idx(x-1,y)]-h[idx(x+1,y)]),
              127.5+118*(h[idx(x,y-1)]-h[idx(x,y+1)]),255*h[k],255],4*k);
  }
  const t=this.panelTex=new T.DataTexture(data,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=4;
  t.needsUpdate=true;
  return t;
};
