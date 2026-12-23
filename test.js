// Uji unit sederhana tanpa library. Jalankan: node test.js
const assert=require('node:assert/strict'),A=require('./algorithms');
function img(w,h,values){const out=A.make(w,h);for(let i=0;i<w*h;i++){let v=values[i];if(!Array.isArray(v))v=[v,v,v];out.data.set([...v,255],i*4);}return out;}
const values=im=>Array.from(im.data).filter((_,i)=>i%4===0);
const p=img(2,2,[0,64,128,255]),q=img(2,2,[255,128,64,0]);
assert.deepEqual(values(A.grayscale(img(1,1,[[255,0,0]]))),[76]);
assert.deepEqual(A.hsv(255,0,0),[0,1,1]);
assert.deepEqual(A.ycbcr(0,0,0),[0,128,128]);
assert.deepEqual(values(A.threshold(p,128)),[0,0,255,255]);
assert.deepEqual(values(A.arithmetic(p,q,'add')),[255,192,192,255]);
assert.deepEqual(values(A.arithmetic(p,q,'subtract')),[0,0,64,255]);
assert.deepEqual(values(A.arithmetic(p,q,'multiply')),[0,32,32,0]);
assert.deepEqual(values(A.arithmetic(p,q,'divide')),[0,128,255,0]);
assert.deepEqual(values(A.arithmetic(p,q,'and')),[0,0,0,0]);
assert.deepEqual(values(A.arithmetic(p,q,'or')),[255,192,192,255]);
assert.deepEqual(values(A.arithmetic(p,q,'xor')),[255,192,192,255]);
assert.deepEqual(values(A.arithmetic(p,null,'not')),[255,191,127,0]);
assert.deepEqual(values(A.intensity(p,'brightness',30)),[30,94,158,255]);
assert.deepEqual(values(A.intensity(p,'contrast',1)),values(p));
assert.deepEqual(values(A.intensity(p,'negative')),values(A.arithmetic(p,null,'not')));
assert.deepEqual(values(A.adaptive(img(2,2,[100,100,100,100]),3,0)),[255,255,255,255]);
assert.equal(A.histogram(p)[0].reduce((a,b)=>a+b),4);
assert.equal(A.histogram(p,'rgb').length,3);
assert.equal(A.normalizedHistogram(p).reduce((a,b)=>a+b),1);
assert.deepEqual(values(A.stretch(img(2,1,[50,150]))),[0,255]);
assert.deepEqual(values(A.stretch(img(2,1,[50,50]))),[50,50]);
assert.deepEqual(values(A.matching(img(2,1,[50,150]),img(2,1,[0,255]))),[0,255]);
assert.deepEqual(values(A.transform(p,'flip',{axis:'horizontal'})),[64,0,255,128]);
assert.deepEqual(values(A.transform(p,'flip',{axis:'vertical'})),[128,255,0,64]);
assert.deepEqual(values(A.transform(p,'translate',{x:1,y:0})),[0,0,0,128]);
assert.deepEqual(values(A.transform(p,'rotate',{angle:0})),values(p));
assert.equal(A.transform(p,'scale',{scale:2}).width,4);
for(const method of ['sobel','prewitt']){
 assert.deepEqual(values(A.edge(img(3,3,new Array(9).fill(100)),method).image),new Array(9).fill(0));
 const e=A.edge(img(3,3,[0,0,255,0,0,255,0,0,255]),method);
 assert.equal(e.image.data[4*4],255);
 assert.equal(A.edge(img(3,3,new Array(9).fill(100)),method,1).coverage,0);
}
console.log('LULUS: semua pengujian unit algoritma.');

// Sobel vs Prewitt: tepi lurus persis sama, pola sudut berbeda.
const straight=img(3,3,[0,0,255,0,0,255,0,0,255]);
const corner=img(3,3,[0,0,0,0,255,255,0,255,255]);
const ds=A.edgeDifference(A.edge(straight,'sobel'),A.edge(straight,'prewitt'));
assert.equal(ds.max,0);
const dc=A.edgeDifference(A.edge(corner,'sobel'),A.edge(corner,'prewitt'));
assert.ok(dc.max>0&&dc.changed>0);
console.log('LULUS: perbedaan Sobel/Prewitt terukur:',dc.max.toFixed(3));

const C=require('./compression');
const pattern=img(3,2,[[250,1,4],[250,1,4],[0,20,128],[0,20,128],[0,20,128],[255,255,0]]);
const constant=img(256,256,new Array(256*256).fill(80));
const random=A.make(37,29);let seed=123;
for(let i=0;i<random.data.length;i+=4){for(let j=0;j<3;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;random.data[i+j]=seed>>>24;}random.data[i+3]=255;}
for(const im of [pattern,constant,random,img(1,1,[0]),img(1,1,[[255,0,128]])]){
 for(const [enc,dec] of [[C.rleEncode,C.rleDecode],[C.huffmanEncode,C.huffmanDecode]]){
  const encoded=enc(im),recovered=dec(encoded.bytes);
  assert.deepEqual(recovered.data,im.data);
  assert.equal(C.qualityMetrics(im,recovered).mse,0);
  assert.equal(C.qualityMetrics(im,recovered).psnr,Infinity);
  assert.throws(()=>dec(encoded.bytes.slice(0,encoded.bytes.length-1)));
 }
}
assert.equal(C.rleEncode(pattern).bytes.length,12+3*5);
assert.equal(C.rleEncode(constant).runs,2); // run > 65535 dipecah
assert.ok(C.rleEncode(constant).bytes.length<C.bytes(constant));
const dct=C.dctQuantize(img(8,8,new Array(64).fill(128)),50);
assert.equal(dct.zeroPercent,100);assert.equal(dct.quality.mse,0);
const high=C.dctQuantize(random,100),low=C.dctQuantize(random,10);
assert.equal(low.image.width,random.width);
assert.equal(low.image.height,random.height);
assert.ok(low.zeroPercent>=high.zeroPercent);
assert.ok(low.quality.mse>=high.quality.mse);
assert.equal(low.example.quantized.length,64);
console.log('LULUS: RLE/Huffman round-trip, data rusak ditolak, DCT/kuantisasi.');
