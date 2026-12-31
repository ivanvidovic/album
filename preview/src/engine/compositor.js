// Native-size sRGB textures stay on the GPU. Compositing uses premultiplied alpha.
// No readback in the playback path. Film and print are a single final shader pass.
import {finish} from './surface.js';
const vertex=`#version 300 es
precision highp float;
uniform vec2 screen;
uniform vec4 rect,uv;
uniform vec4 motion;
out vec2 loc,tex;
void main(){
  loc=vec2(gl_VertexID & 1,gl_VertexID>>1);
  tex=uv.xy+loc*uv.zw;
  vec2 p=rect.xy+loc*rect.zw;
  if (motion.w!=1. || motion.z!=0.) {
    vec2 d=(p-motion.xy)*vec2(1.,motion.w);
    float c=cos(motion.z),s=sin(motion.z);
    p=motion.xy+mat2(c,s,-s,c)*d;
  }
  gl_Position=vec4(p/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const composite=`#version 300 es
precision highp float;
in vec2 loc,tex;
uniform sampler2D plate,mask;
uniform bool useMask;
out vec4 color;
void main() {
  color=texture(plate,tex);
  if(useMask)color*=texture(mask,loc).a;
}`;
export function compositor(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL 2 unavailable');
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const device=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  let W=canvas.width,H=canvas.height;
  function program(fragment) {
    const prog=gl.createProgram();
    for(let [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(prog,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const u={};
    for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
      const {name}=gl.getActiveUniform(prog,i);u[name]=gl.getUniformLocation(prog,name);
    }
    gl.uniform2f(u.screen,W,H);gl.uniform4f(u.motion,0,0,0,1);
    return {prog,u};
  }
  const a=program(composite);gl.uniform1i(a.u.plate,0);gl.uniform1i(a.u.mask,1);
  // A live plate already fills the destination. Sample it directly and
  // account for top-down Canvas coordinates in the final texture fetch.
  const direct=canvas.isConnected
  const b=program(direct?finish.replace('texelFetch(surface,at,0)','texelFetch(surface,ivec2(at.x,int(screen.y)-1-at.y),0)'):finish);gl.uniform1i(b.u.surface,0);gl.uniform1i(b.u.stock,1);gl.uniform1i(b.u.grain,2);gl.uniform1i(b.u.press,3);gl.uniform1i(b.u.zones,4);
  gl.uniform4f(b.u.rect,0,0,W,H);
  const cache=new Map();
  function bind(n,t){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)}
  function texture(src) {
    if(cache.has(src))return cache.get(src);
    const t=gl.createTexture();bind(0,t);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    for(const k of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    if(src){
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    cache.set(src,t);return t;
  }
  const surface=direct?null:texture(null),fb=direct?null:gl.createFramebuffer()
  if(!direct){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,surface,0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No render target');
  }
  gl.viewport(0,0,W,H);gl.disable(gl.DITHER);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return {
    name:'WebGL 2',device,
    // Resize the backing stores of the same GL context. Programs, geometry,
    // the mask and unchanged artwork stay resident through the movement.
    resize(base,previous,sheets){
      W=canvas.width;H=canvas.height;
      gl.viewport(0,0,W,H);
      for(const pass of [a,b]){
        gl.useProgram(pass.prog);gl.uniform2f(pass.u.screen,W,H)
      }
      gl.uniform4f(b.u.rect,0,0,W,H)
      for(const tex of [surface,texture(base)]){
        if(!tex)continue
        bind(0,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      }
      for(const src of previous)if(!sheets.includes(src)){
        gl.deleteTexture(cache.get(src));cache.delete(src)
      }
      this.warm(base,null,...sheets)
    },
    warm(...src){
      src.forEach(texture);
      for(const sheet of src.slice(2)){
        bind(0,texture(sheet));
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.REPEAT)
      }
    },
    reallocate(src){
      bind(0,texture(src));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
    },
    changed(src){if(cache.has(src)){bind(0,cache.get(src));gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src)}},
    begin(mask){
      gl.useProgram(a.prog);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.enable(gl.BLEND);
      bind(1,texture(mask));gl.uniform1i(a.u.useMask,0);
    },
    mask(on){gl.uniform1i(a.u.useMask,on?1:0)},
    travel(x,y,rad,v){gl.uniform4f(a.u.motion,x,y,rad,v)},
    crop(x,y,w,h){
      if(x==null){gl.disable(gl.SCISSOR_TEST);return}
      gl.enable(gl.SCISSOR_TEST);gl.scissor(x,H-y-h,w,h);
    },
    drawImage(src,...r){
      let x=0,y=0,w=src.width,h=src.height;
      let dx,dy,dw,dh;
      if(r.length===8)[x,y,w,h,dx,dy,dw,dh]=r;
      else [dx,dy,dw=w,dh=h]=r;
      bind(0,texture(src));gl.uniform4f(a.u.rect,dx,dy,dw,dh);gl.uniform4f(a.u.uv,x/src.width,y/src.height,w/src.width,h/src.height);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    },
    present(base,stock,press,grain,e,zones){
      this.changed(base)
      this.end(stock,press,grain,e,zones,texture(base))
    },
    end(stock,press,grain,e,zones,plate=surface) {
      gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(b.prog);
      const f=texture(stock),g=texture(grain),k=texture(press);
      bind(0,plate);bind(1,f);bind(2,g);bind(3,k);bind(4,texture(zones));
      gl.uniform1i(b.u.independent,e.material.on?1:0);
      gl.uniform2iv(b.u['salt[0]'],e.material.xy);gl.uniform3fv(b.u['strength[0]'],e.material.levels);
      gl.uniform2i(b.u.dotsShift,...e.dots);gl.uniform2i(b.u.paperShift,...e.paper);
      gl.uniform2i(b.u.inkShift,...e.press);gl.uniform2i(b.u.filmShift,...e.film);
      gl.uniform4f(b.u.levels,...e.levels);gl.uniform4fv(b.u.geom,e.geom);gl.uniform4fv(b.u.pitch,e.pitch);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
  };
}
