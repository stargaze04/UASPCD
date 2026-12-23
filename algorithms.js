/* Algoritma PCD: bekerja pada objek {width, height, data RGBA}.
   Tidak bergantung pada DOM atau pustaka eksternal. */
(function (root) {
  'use strict';
  const clamp = x => Math.max(0, Math.min(255, Math.round(x)));
  const make = (w,h) => ({width:w,height:h,data:new Uint8ClampedArray(w*h*4)});
  const map = (img, fn) => {
    const out=make(img.width,img.height);
    for(let i=0;i<img.data.length;i+=4){
      const rgb=fn(img.data[i],img.data[i+1],img.data[i+2],i);
      out.data.set([clamp(rgb[0]),clamp(rgb[1]),clamp(rgb[2]),255],i);
    }
    return out;
  };
  const luma=(r,g,b)=>Math.round(.299*r+.587*g+.114*b);
  const mono=v=>[v,v,v];
  function grayscale(img){return map(img,(r,g,b)=>mono(luma(r,g,b)));}
  function hsv(r,g,b){
    r/=255;g/=255;b/=255;
    const max=Math.max(r,g,b), min=Math.min(r,g,b), d=max-min;
    let h=0;
    if(d){ if(max===r) h=((g-b)/d)%6; else if(max===g) h=(b-r)/d+2; else h=(r-g)/d+4; h=(h*60+360)%360; }
    return [h,max===0?0:d/max,max];
  }
  function ycbcr(r,g,b){
    return [.299*r+.587*g+.114*b,128-.168736*r-.331264*g+.5*b,128+.5*r-.418688*g-.081312*b];
  }
  function channel(img,model,index){
    return map(img,(r,g,b)=>{let v=model==='hsv'?hsv(r,g,b)[index]* (index===0?255/360:255):ycbcr(r,g,b)[index];return mono(v);});
  }
  function arithmetic(a,b,op){
    const f={add:(x,y)=>x+y,subtract:(x,y)=>x-y,multiply:(x,y)=>x*y/255,divide:(x,y)=>y===0?0:255*x/y,
      and:(x,y)=>x&y,or:(x,y)=>x|y,xor:(x,y)=>x^y,not:x=>255-x}[op];
    if(!f) throw Error('Operasi tidak dikenal.');
    if(op!=='not'&&(!b||a.width!==b.width||a.height!==b.height))throw Error('Citra A dan B harus berukuran sama.');
    return map(a,(r,g,bl,i)=>[f(r,b?.data[i]),f(g,b?.data[i+1]),f(bl,b?.data[i+2])]);
  }
  function intensity(img,op,value=0){
    return map(img,(r,g,b)=>[r,g,b].map(x=>op==='negative'?255-x:op==='brightness'?x+value:(x-128)*value+128));
  }
  function threshold(img,t){return map(img,(r,g,b)=>mono(luma(r,g,b)>=t?255:0));}
  function adaptive(img,windowSize=15,c=5){
    const {width:w,height:h}=img,g=grayscale(img),stride=w+1,sat=new Float64Array(stride*(h+1));
    for(let y=1;y<=h;y++){let row=0;for(let x=1;x<=w;x++){row+=g.data[((y-1)*w+x-1)*4];sat[y*stride+x]=sat[(y-1)*stride+x]+row;}}
    const radius=Math.floor(windowSize/2);
    return map(g,(v,_,__,i)=>{
      let x=(i/4)%w,y=Math.floor(i/4/w),x0=Math.max(0,x-radius),y0=Math.max(0,y-radius),x1=Math.min(w,x+radius+1),y1=Math.min(h,y+radius+1);
      let sum=sat[y1*stride+x1]-sat[y0*stride+x1]-sat[y1*stride+x0]+sat[y0*stride+x0];
      return mono(v>=sum/((x1-x0)*(y1-y0))-c?255:0);
    });
  }
  function histogram(img,mode='gray'){
    const channels=mode==='rgb'?3:1,bins=Array.from({length:channels},()=>new Array(256).fill(0));
    for(let i=0;i<img.data.length;i+=4){
      if(channels===3){for(let k=0;k<3;k++)bins[k][img.data[i+k]]++;}
      else bins[0][luma(img.data[i],img.data[i+1],img.data[i+2])]++;
    }
    return bins;
  }
  function normalizedHistogram(img){return histogram(img)[0].map(n=>n/(img.width*img.height));}
  function stretch(img){
    const hist=histogram(img)[0],lo=hist.findIndex(n=>n>0),hi=hist.findLastIndex(n=>n>0);
    return map(img,(r,g,b)=>mono(hi===lo?luma(r,g,b):(luma(r,g,b)-lo)*255/(hi-lo)));
  }
  function matching(img,ref){
    if(!ref)throw Error('Unggah citra referensi B.');
    const cdf=a=>{let total=0,n=a.width*a.height;return histogram(a)[0].map(v=>(total+=v)/n);};
    const a=cdf(img),b=cdf(ref),lut=new Array(256);
    for(let i=0;i<256;i++){let best=0,diff=Infinity;for(let j=0;j<256;j++){let d=Math.abs(a[i]-b[j]);if(d<diff){diff=d;best=j;}}lut[i]=best;}
    return map(img,(r,g,bl)=>mono(lut[luma(r,g,bl)]));
  }
  function resample(img,w,h,source){
    const out=make(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const [sx,sy]=source(x,y),xx=Math.round(sx),yy=Math.round(sy),i=(y*w+x)*4;
      if(xx>=0&&yy>=0&&xx<img.width&&yy<img.height){
        const k=(yy*img.width+xx)*4;out.data[i]=img.data[k];out.data[i+1]=img.data[k+1];out.data[i+2]=img.data[k+2];
      }
      out.data[i+3]=255;
    }
    return out;
  }
  function resize(img,w,h){return resample(img,w,h,(x,y)=>[(x+.5)*img.width/w-.5,(y+.5)*img.height/h-.5]);}
  function transform(img,op,p){
    const {width:w,height:h}=img;
    if(op==='translate')return resample(img,w,h,(x,y)=>[x-p.x,y-p.y]);
    if(op==='rotate'){
      const t=p.angle*Math.PI/180,cos=Math.cos(t),sin=Math.sin(t),cx=(w-1)/2,cy=(h-1)/2;
      return resample(img,w,h,(x,y)=>[cos*(x-cx)+sin*(y-cy)+cx,-sin*(x-cx)+cos*(y-cy)+cy]);
    }
    if(op==='scale')return resize(img,Math.max(1,Math.round(w*p.scale)),Math.max(1,Math.round(h*p.scale)));
    return resample(img,w,h,(x,y)=>[p.axis==='horizontal'||p.axis==='both'?w-1-x:x,p.axis==='vertical'||p.axis==='both'?h-1-y:y]);
  }

  const kernels={
    sobel:{x:[-1,0,1,-2,0,2,-1,0,1],y:[-1,-2,-1,0,0,0,1,2,1],factor:4},
    prewitt:{x:[-1,0,1,-1,0,1,-1,0,1],y:[-1,-1,-1,0,0,0,1,1,1],factor:3}
  };
  function edge(img,method,cutoff=0){
    const {width:w,height:h}=img,gray=grayscale(img).data,k=kernels[method],out=make(w,h);
    if(!k)throw Error('Operator tepi tidak dikenal.');
    let sum=0,count=0;
    const response=new Float32Array(w*h);
    // Clamp-to-edge: piksel pinggir mengambil tetangga terdekat.
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let gx=0,gy=0,n=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const sx=Math.max(0,Math.min(w-1,x+dx)),sy=Math.max(0,Math.min(h-1,y+dy));
        const v=gray[(sy*w+sx)*4];gx+=v*k.x[n];gy+=v*k.y[n++];
      }
      const raw=Math.hypot(gx,gy)/k.factor;
      response[y*w+x]=raw;
      const strength=clamp(raw);
      // Mode threshold: binarisasi respons; cutoff=0 mempertahankan magnitudo.
      const v=cutoff===0?strength:(strength>=cutoff?255:0),i=(y*w+x)*4;
      out.data[i]=out.data[i+1]=out.data[i+2]=v;out.data[i+3]=255;
      sum+=strength;if(strength>=(cutoff||30))count++;
    }
    return {image:out,response,mean:sum/(w*h),coverage:100*count/(w*h),threshold:cutoff||30};
  }
  function edgeDifference(s,p){
    const w=s.image.width,h=s.image.height,n=w*h,out=make(w,h);
    let sum=0,max=0,changed=0,displayChanged=0;
    for(let i=0;i<n;i++){
      const delta=Math.abs(s.response[i]-p.response[i]);sum+=delta;max=Math.max(max,delta);
      if(delta>0.01)changed++;if(s.image.data[i*4]!==p.image.data[i*4])displayChanged++;
    }
    for(let i=0;i<n;i++){
      const t=max>0?Math.abs(s.response[i]-p.response[i])/max:0;
      // Peta selisih: hitam ke oranye/kuning; skala relatif terhadap delta maksimum.
      const j=i*4;out.data[j]=clamp(255*Math.sqrt(t));out.data[j+1]=clamp(195*t);out.data[j+2]=clamp(25*t);out.data[j+3]=255;
    }
    return {image:out,mean:sum/n,max,changed:100*changed/n,displayChanged:100*displayChanged/n};
  }
  const api={make,map,luma,grayscale,hsv,ycbcr,channel,arithmetic,intensity,threshold,adaptive,histogram,normalizedHistogram,stretch,matching,resize,transform,edge,edgeDifference,kernels};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PCD=api;
})(typeof globalThis!=='undefined'?globalThis:this);
