// Görüş uzayında derinlikten konum çıkar. Kabinin ayrı derinlik dilimini dışarıda tut.
const ATM_SHADER = `
uniform mat4 oldClip, worldCam;
uniform vec3 fogTint, sunDir;
uniform vec3 weather; // ıslaklık, sis, poz süresi
vec3 eyeAt(vec2 uv){
  return vec3((uv*2.-1.)*kk.zw,-1.)*lin(texture2D(dt,uv).r);
}
vec3 atmosphere(vec3 rgb,vec2 uv,float depth){
  if(ic>.5 && depth<.08) return rgb;
  vec3 P=vec3((uv*2.-1.)*kk.zw,-1.)*lin(depth);
  vec3 D=normalize(P);
  if(weather.z>0. && depth<1. && -P.z>4.){
    vec4 prev=oldClip*vec4(P,1.);
    vec2 vel=(prev.xy/max(.01,prev.w)*.5+.5-uv);
    float speed=length(vel);
    vel*=min(weather.z,.012/max(speed,.00001));
    if(prev.w>0. && speed<.18 && length(vel)>px.x){
      vec3 sum=rgb;
      float total=1.;
      for(int i=1;i<=5;i++){
        vec2 q=clamp(uv+vel*float(i)*.2,px,1.-px);
        float z=texture2D(dt,q).r;
        float w=(1.-smoothstep(.02,.12,abs(lin(z)+P.z)/max(.1,-P.z)))*(1.-float(i)*.12);
        if(ic>.5 && z<.08) w=0.;
        sum+=texture2D(tx,q).rgb*w;
        total+=w;
      }
      rgb=sum/total;
    }
  }
  // Sadece yukarı bakan yakın yüzeylerde ışını ekran derinliğiyle kesiştir.
  if(weather.x>.01 && P.z< -1. && P.z> -165.){
    vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
    vec3 a=eyeAt(uv+dx)-P,b=P-eyeAt(uv-dx),c=eyeAt(uv+dy)-P,e=P-eyeAt(uv-dy);
    vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
    float up=(mat3(worldCam)*N).y;
    if(up>.89 && dot(D,N)<0.){
      vec3 R=reflect(D,N);
      float stride=max(.08,-P.z*.012);
      for(int i=1;i<=20;i++){
        float j=float(i);
        vec3 hit=P+R*stride*j*(1.+.19*j);
        if(hit.z>-.1) break;
        vec2 q=.5-.5*hit.xy/(hit.z*kk.zw);
        vec2 margin=min(q,1.-q);
        if(min(margin.x,margin.y)<.002) break;
        float z=texture2D(dt,q).r;
        if(ic>.5 && z<.08) break;
        float diff=-hit.z-lin(z);
        if(diff>.025){
          float fade=smoothstep(.0,.08,min(margin.x,margin.y))*(1.-j/21.);
          float k=weather.x*fade*(.11+.42*pow(1.+dot(D,N),3.));
          if(diff<stride*(2.+.55*j)) rgb=mix(rgb,texture2D(tx,q).rgb,k);
          break;
        }
      }
    }
  }
  if(weather.y>.001 && -P.z>18.){
    vec3 ray=mat3(worldCam)*D;
    float dist=min(length(P),2600.);
    float fog=0.;
    for(int i=0;i<7;i++){
      vec3 point=worldCam[3].xyz+ray*dist*((float(i)+.5)/7.);
      float cloud=ns(point.xz*.003+vec2(t*.012,point.y*.004));
      fog+=exp(-max(point.y,0.)*.003)*(.22+cloud*cloud*1.6);
    }
    float glare=pow(max(dot(ray,sunDir),0.),12.);
    rgb=mix(rgb,fogTint*(.93+glare*.24),1.-exp(-dist*weather.y*fog/7000.));
  }
  return rgb;
}`;
IS.atmosphere=function(U,C,f){
  const wet=FW.W?.is || 0;
  const now=performance.now(), gap=now-(this.lastFrame||0);
  const valid=gap>0 && gap<220 && this.view===FM.view && !GM.paused && FM.on;
  U.weather.value.set(f.ssr?wet:0,f.mist ? .07+.31*clamp(1.15-(FW.W?.sis??1),0,1) : 0,
    f.blur && valid ? Math.min(.45,8/gap) : 0);
  U.worldCam.value.copy(C.matrixWorld);
  U.oldClip.value.copy(this.prevClip||(this.prevClip=new GX.T.Matrix4())).multiply(C.matrixWorld);
  this.prevClip.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);
  this.lastFrame=now;
  this.view=FM.view;
  U.fogTint.value.copy(GX.scene.fog.color).convertLinearToSRGB();
  if(TR.sd) U.sunDir.value.copy(TR.sd);
};
