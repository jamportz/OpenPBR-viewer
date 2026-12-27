(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const dc="159",Ir={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Nr={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},wd=0,Vc=1,Ed=2,dh=1,ph=2,Ni=3,ui=0,Mn=1,jn=2,Qi=0,hs=1,Hc=2,Gc=3,Wc=4,Sd=5,_r=100,Md=101,Td=102,Xc=103,qc=104,Ad=200,Ld=201,Rd=202,Cd=203,Vl=204,Hl=205,Dd=206,Pd=207,Id=208,Nd=209,Fd=210,Od=211,Ud=212,Bd=213,zd=214,kd=0,Vd=1,Hd=2,bo=3,Gd=4,Wd=5,Xd=6,qd=7,pc=0,jd=1,Yd=2,er=0,$d=1,Kd=2,Zd=3,Jd=4,Qd=5,jc="attached",ep="detached",mh=300,_s=301,gs=302,xo=303,Gl=304,Co=306,tr=1e3,Yn=1001,yo=1002,Ot=1003,Wl=1004,go=1005,Rn=1006,_h=1007,Mr=1008,yi=1009,Xl=1010,gh=1011,Do=1012,Js=1013,Bn=1014,En=1015,fa=1016,vh=1017,bh=1018,xr=1020,tp=1021,fn=1023,np=1024,ip=1025,yr=1026,vs=1027,xh=1028,mc=1029,yh=1030,Po=1031,ha=1033,Wo=33776,Xo=33777,qo=33778,jo=33779,Yc=35840,$c=35841,Kc=35842,Zc=35843,wh=36196,Jc=37492,Qc=37496,eu=37808,tu=37809,nu=37810,iu=37811,ru=37812,su=37813,au=37814,ou=37815,lu=37816,cu=37817,uu=37818,fu=37819,hu=37820,du=37821,Yo=36492,pu=36494,mu=36495,rp=36283,_u=36284,gu=36285,vu=36286,da=2300,bs=2301,$o=2302,bu=2400,xu=2401,yu=2402,sp=2500,ap=0,Eh=1,ql=2,Sh=3e3,wr=3001,op=3200,lp=3201,_c=0,cp=1,$n="",Ut="srgb",Kt="srgb-linear",gc="display-p3",Io="display-p3-linear",wo="linear",Rt="srgb",Eo="rec709",So="p3",Fr=7680,wu=519,up=512,fp=513,hp=514,Mh=515,dp=516,pp=517,mp=518,_p=519,jl=35044,Eu="300 es",Yl=1035,Oi=2e3,Mo=2001;class Ar{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const i=this._listeners[e];if(i!==void 0){const s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,e);e.target=null}}}const mn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Su=1234567;const Qs=Math.PI/180,xs=180/Math.PI;function oi(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(mn[r&255]+mn[r>>8&255]+mn[r>>16&255]+mn[r>>24&255]+"-"+mn[e&255]+mn[e>>8&255]+"-"+mn[e>>16&15|64]+mn[e>>24&255]+"-"+mn[t&63|128]+mn[t>>8&255]+"-"+mn[t>>16&255]+mn[t>>24&255]+mn[n&255]+mn[n>>8&255]+mn[n>>16&255]+mn[n>>24&255]).toLowerCase()}function an(r,e,t){return Math.max(e,Math.min(t,r))}function vc(r,e){return(r%e+e)%e}function gp(r,e,t,n,i){return n+(r-e)*(i-n)/(t-e)}function vp(r,e,t){return r!==e?(t-r)/(e-r):0}function ea(r,e,t){return(1-t)*r+t*e}function bp(r,e,t,n){return ea(r,e,1-Math.exp(-t*n))}function xp(r,e=1){return e-Math.abs(vc(r,e*2)-e)}function yp(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*(3-2*r))}function wp(r,e,t){return r<=e?0:r>=t?1:(r=(r-e)/(t-e),r*r*r*(r*(r*6-15)+10))}function Ep(r,e){return r+Math.floor(Math.random()*(e-r+1))}function Sp(r,e){return r+Math.random()*(e-r)}function Mp(r){return r*(.5-Math.random())}function Tp(r){r!==void 0&&(Su=r);let e=Su+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Ap(r){return r*Qs}function Lp(r){return r*xs}function $l(r){return(r&r-1)===0&&r!==0}function Rp(r){return Math.pow(2,Math.ceil(Math.log(r)/Math.LN2))}function To(r){return Math.pow(2,Math.floor(Math.log(r)/Math.LN2))}function Cp(r,e,t,n,i){const s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+n)/2),u=a((e+n)/2),h=s((e-n)/2),f=a((e-n)/2),p=s((n-e)/2),_=a((n-e)/2);switch(i){case"XYX":r.set(o*u,l*h,l*f,o*c);break;case"YZY":r.set(l*f,o*u,l*h,o*c);break;case"ZXZ":r.set(l*h,l*f,o*u,o*c);break;case"XZX":r.set(o*u,l*_,l*p,o*c);break;case"YXY":r.set(l*p,o*u,l*_,o*c);break;case"ZYZ":r.set(l*_,l*p,o*u,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function xi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function Et(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}const Th={DEG2RAD:Qs,RAD2DEG:xs,generateUUID:oi,clamp:an,euclideanModulo:vc,mapLinear:gp,inverseLerp:vp,lerp:ea,damp:bp,pingpong:xp,smoothstep:yp,smootherstep:wp,randInt:Ep,randFloat:Sp,randFloatSpread:Mp,seededRandom:Tp,degToRad:Ap,radToDeg:Lp,isPowerOfTwo:$l,ceilPowerOfTwo:Rp,floorPowerOfTwo:To,setQuaternionFromProperEuler:Cp,normalize:Et,denormalize:xi};class Fe{constructor(e=0,t=0){Fe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(an(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class rt{constructor(e,t,n,i,s,a,o,l,c){rt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c)}set(e,t,n,i,s,a,o,l,c){const u=this.elements;return u[0]=e,u[1]=i,u[2]=o,u[3]=t,u[4]=s,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],h=n[7],f=n[2],p=n[5],_=n[8],g=i[0],m=i[3],d=i[6],b=i[1],v=i[4],x=i[7],y=i[2],M=i[5],T=i[8];return s[0]=a*g+o*b+l*y,s[3]=a*m+o*v+l*M,s[6]=a*d+o*x+l*T,s[1]=c*g+u*b+h*y,s[4]=c*m+u*v+h*M,s[7]=c*d+u*x+h*T,s[2]=f*g+p*b+_*y,s[5]=f*m+p*v+_*M,s[8]=f*d+p*x+_*T,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-n*s*u+n*o*l+i*s*c-i*a*l}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=u*a-o*c,f=o*l-u*s,p=c*s-a*l,_=t*h+n*f+i*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return e[0]=h*g,e[1]=(i*c-u*n)*g,e[2]=(o*n-i*a)*g,e[3]=f*g,e[4]=(u*t-i*l)*g,e[5]=(i*s-o*t)*g,e[6]=p*g,e[7]=(n*l-c*t)*g,e[8]=(a*t-n*s)*g,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){const l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-i*c,i*l,-i*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Ko.makeScale(e,t)),this}rotate(e){return this.premultiply(Ko.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ko.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Ko=new rt;function Ah(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function pa(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Dp(){const r=pa("canvas");return r.style.display="block",r}const Mu={};function ta(r){r in Mu||(Mu[r]=!0,console.warn(r))}const Tu=new rt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Au=new rt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),wa={[Kt]:{transfer:wo,primaries:Eo,toReference:r=>r,fromReference:r=>r},[Ut]:{transfer:Rt,primaries:Eo,toReference:r=>r.convertSRGBToLinear(),fromReference:r=>r.convertLinearToSRGB()},[Io]:{transfer:wo,primaries:So,toReference:r=>r.applyMatrix3(Au),fromReference:r=>r.applyMatrix3(Tu)},[gc]:{transfer:Rt,primaries:So,toReference:r=>r.convertSRGBToLinear().applyMatrix3(Au),fromReference:r=>r.applyMatrix3(Tu).convertLinearToSRGB()}},Pp=new Set([Kt,Io]),pt={enabled:!0,_workingColorSpace:Kt,get legacyMode(){return console.warn("THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150."),!this.enabled},set legacyMode(r){console.warn("THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150."),this.enabled=!r},get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(r){if(!Pp.has(r))throw new Error(`Unsupported working color space, "${r}".`);this._workingColorSpace=r},convert:function(r,e,t){if(this.enabled===!1||e===t||!e||!t)return r;const n=wa[e].toReference,i=wa[t].fromReference;return i(n(r))},fromWorkingColorSpace:function(r,e){return this.convert(r,this._workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this._workingColorSpace)},getPrimaries:function(r){return wa[r].primaries},getTransfer:function(r){return r===$n?wo:wa[r].transfer}};function ds(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Zo(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Or;class Lh{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Or===void 0&&(Or=pa("canvas")),Or.width=e.width,Or.height=e.height;const n=Or.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Or}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=pa("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=ds(s[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ds(t[n]/255)*255):t[n]=ds(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Ip=0;class Rh{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ip++}),this.uuid=oi(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(Jo(i[a].image)):s.push(Jo(i[a]))}else s=Jo(i);n.url=s}return t||(e.images[this.uuid]=n),n}}function Jo(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Lh.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Np=0;class hn extends Ar{constructor(e=hn.DEFAULT_IMAGE,t=hn.DEFAULT_MAPPING,n=Yn,i=Yn,s=Rn,a=Mr,o=fn,l=yi,c=hn.DEFAULT_ANISOTROPY,u=$n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=oi(),this.name="",this.source=new Rh(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Fe(0,0),this.repeat=new Fe(1,1),this.center=new Fe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new rt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof u=="string"?this.colorSpace=u:(ta("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=u===wr?Ut:$n),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==mh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case tr:e.x=e.x-Math.floor(e.x);break;case Yn:e.x=e.x<0?0:1;break;case yo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case tr:e.y=e.y-Math.floor(e.y);break;case Yn:e.y=e.y<0?0:1;break;case yo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return ta("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ut?wr:Sh}set encoding(e){ta("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===wr?Ut:$n}}hn.DEFAULT_IMAGE=null;hn.DEFAULT_MAPPING=mh;hn.DEFAULT_ANISOTROPY=1;class mt{constructor(e=0,t=0,n=0,i=1){mt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s;const l=e.elements,c=l[0],u=l[4],h=l[8],f=l[1],p=l[5],_=l[9],g=l[2],m=l[6],d=l[10];if(Math.abs(u-f)<.01&&Math.abs(h-g)<.01&&Math.abs(_-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+g)<.1&&Math.abs(_+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const v=(c+1)/2,x=(p+1)/2,y=(d+1)/2,M=(u+f)/4,T=(h+g)/4,N=(_+m)/4;return v>x&&v>y?v<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(v),i=M/n,s=T/n):x>y?x<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(x),n=M/i,s=N/i):y<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(y),n=T/s,i=N/s),this.set(n,i,s,t),this}let b=Math.sqrt((m-_)*(m-_)+(h-g)*(h-g)+(f-u)*(f-u));return Math.abs(b)<.001&&(b=1),this.x=(m-_)/b,this.y=(h-g)/b,this.z=(f-u)/b,this.w=Math.acos((c+p+d-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Fp extends Ar{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new mt(0,0,e,t),this.scissorTest=!1,this.viewport=new mt(0,0,e,t);const i={width:e,height:t,depth:1};n.encoding!==void 0&&(ta("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===wr?Ut:$n),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Rn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new hn(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Rh(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class nr extends Fp{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Ch extends hn{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Op extends hn{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=Yn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Si{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let l=n[i+0],c=n[i+1],u=n[i+2],h=n[i+3];const f=s[a+0],p=s[a+1],_=s[a+2],g=s[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=f,e[t+1]=p,e[t+2]=_,e[t+3]=g;return}if(h!==g||l!==f||c!==p||u!==_){let m=1-o;const d=l*f+c*p+u*_+h*g,b=d>=0?1:-1,v=1-d*d;if(v>Number.EPSILON){const y=Math.sqrt(v),M=Math.atan2(y,d*b);m=Math.sin(m*M)/y,o=Math.sin(o*M)/y}const x=o*b;if(l=l*m+f*x,c=c*m+p*x,u=u*m+_*x,h=h*m+g*x,m===1-o){const y=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=y,c*=y,u*=y,h*=y}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,s,a){const o=n[i],l=n[i+1],c=n[i+2],u=n[i+3],h=s[a],f=s[a+1],p=s[a+2],_=s[a+3];return e[t]=o*_+u*h+l*p-c*f,e[t+1]=l*_+u*f+c*h-o*p,e[t+2]=c*_+u*p+o*f-l*h,e[t+3]=u*_-o*h-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t){const n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(i/2),h=o(s/2),f=l(n/2),p=l(i/2),_=l(s/2);switch(a){case"XYZ":this._x=f*u*h+c*p*_,this._y=c*p*h-f*u*_,this._z=c*u*_+f*p*h,this._w=c*u*h-f*p*_;break;case"YXZ":this._x=f*u*h+c*p*_,this._y=c*p*h-f*u*_,this._z=c*u*_-f*p*h,this._w=c*u*h+f*p*_;break;case"ZXY":this._x=f*u*h-c*p*_,this._y=c*p*h+f*u*_,this._z=c*u*_+f*p*h,this._w=c*u*h-f*p*_;break;case"ZYX":this._x=f*u*h-c*p*_,this._y=c*p*h+f*u*_,this._z=c*u*_-f*p*h,this._w=c*u*h+f*p*_;break;case"YZX":this._x=f*u*h+c*p*_,this._y=c*p*h+f*u*_,this._z=c*u*_-f*p*h,this._w=c*u*h-f*p*_;break;case"XZY":this._x=f*u*h-c*p*_,this._y=c*p*h-f*u*_,this._z=c*u*_+f*p*h,this._w=c*u*h+f*p*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t!==!1&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],h=t[10],f=n+o+h;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(u-l)*p,this._y=(s-c)*p,this._z=(a-i)*p}else if(n>o&&n>h){const p=2*Math.sqrt(1+n-o-h);this._w=(u-l)/p,this._x=.25*p,this._y=(i+a)/p,this._z=(s+c)/p}else if(o>h){const p=2*Math.sqrt(1+o-n-h);this._w=(s-c)/p,this._x=(i+a)/p,this._y=.25*p,this._z=(l+u)/p}else{const p=2*Math.sqrt(1+h-n-o);this._w=(a-i)/p,this._x=(s+c)/p,this._y=(l+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(an(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+a*o+i*c-s*l,this._y=i*u+a*l+s*o-n*c,this._z=s*u+a*c+n*l-i*o,this._w=a*u-n*o-i*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,s=this._z,a=this._w;let o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*i+t*this._y,this._z=p*s+t*this._z,this.normalize(),this._onChangeCallback(),this}const c=Math.sqrt(l),u=Math.atan2(c,o),h=Math.sin((1-t)*u)/c,f=Math.sin(t*u)/c;return this._w=a*h+this._w*f,this._x=n*h+this._x*f,this._y=i*h+this._y*f,this._z=s*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),i=2*Math.PI*Math.random(),s=2*Math.PI*Math.random();return this.set(t*Math.cos(i),n*Math.sin(s),n*Math.cos(s),t*Math.sin(i))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class C{constructor(e=0,t=0,n=0){C.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Lu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Lu.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*i-o*n),u=2*(o*t-s*i),h=2*(s*n-a*t);return this.x=t+l*c+a*h-o*u,this.y=n+l*u+o*c-s*h,this.z=i+l*h+s*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=i*l-s*o,this.y=s*a-n*l,this.z=n*o-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Qo.copy(this).projectOnVector(e),this.sub(Qo)}reflect(e){return this.sub(Qo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(an(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Qo=new C,Lu=new Si;class Zt{constructor(e=new C(1/0,1/0,1/0),t=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ti.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ti.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=ti.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,ti):ti.fromBufferAttribute(s,a),ti.applyMatrix4(e.matrixWorld),this.expandByPoint(ti);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ea.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ea.copy(n.boundingBox)),Ea.applyMatrix4(e.matrixWorld),this.union(Ea)}const i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ti),ti.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ns),Sa.subVectors(this.max,Ns),Ur.subVectors(e.a,Ns),Br.subVectors(e.b,Ns),zr.subVectors(e.c,Ns),Hi.subVectors(Br,Ur),Gi.subVectors(zr,Br),ar.subVectors(Ur,zr);let t=[0,-Hi.z,Hi.y,0,-Gi.z,Gi.y,0,-ar.z,ar.y,Hi.z,0,-Hi.x,Gi.z,0,-Gi.x,ar.z,0,-ar.x,-Hi.y,Hi.x,0,-Gi.y,Gi.x,0,-ar.y,ar.x,0];return!el(t,Ur,Br,zr,Sa)||(t=[1,0,0,0,1,0,0,0,1],!el(t,Ur,Br,zr,Sa))?!1:(Ma.crossVectors(Hi,Gi),t=[Ma.x,Ma.y,Ma.z],el(t,Ur,Br,zr,Sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ti).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ti).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Li),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Li=[new C,new C,new C,new C,new C,new C,new C,new C],ti=new C,Ea=new Zt,Ur=new C,Br=new C,zr=new C,Hi=new C,Gi=new C,ar=new C,Ns=new C,Sa=new C,Ma=new C,or=new C;function el(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){or.fromArray(r,s);const o=i.x*Math.abs(or.x)+i.y*Math.abs(or.y)+i.z*Math.abs(or.z),l=e.dot(or),c=t.dot(or),u=n.dot(or);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}const Up=new Zt,Fs=new C,tl=new C;class hi{constructor(e=new C,t=-1){this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Up.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Fs.subVectors(e,this.center);const t=Fs.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Fs,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(tl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Fs.copy(e.center).add(tl)),this.expandByPoint(Fs.copy(e.center).sub(tl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Ri=new C,nl=new C,Ta=new C,Wi=new C,il=new C,Aa=new C,rl=new C;class va{constructor(e=new C,t=new C(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ri)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Ri.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ri.copy(this.origin).addScaledVector(this.direction,t),Ri.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){nl.copy(e).add(t).multiplyScalar(.5),Ta.copy(t).sub(e).normalize(),Wi.copy(this.origin).sub(nl);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Ta),o=Wi.dot(this.direction),l=-Wi.dot(Ta),c=Wi.lengthSq(),u=Math.abs(1-a*a);let h,f,p,_;if(u>0)if(h=a*l-o,f=a*o-l,_=s*u,h>=0)if(f>=-_)if(f<=_){const g=1/u;h*=g,f*=g,p=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=s,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f=-s,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f<=-_?(h=Math.max(0,-(-a*s+o)),f=h>0?-s:Math.min(Math.max(-s,-l),s),p=-h*h+f*(f+2*l)+c):f<=_?(h=0,f=Math.min(Math.max(-s,-l),s),p=f*(f+2*l)+c):(h=Math.max(0,-(a*s+o)),f=h>0?s:Math.min(Math.max(-s,-l),s),p=-h*h+f*(f+2*l)+c);else f=a>0?-s:s,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(nl).addScaledVector(Ta,f),p}intersectSphere(e,t){Ri.subVectors(e.center,this.origin);const n=Ri.dot(this.direction),i=Ri.dot(Ri)-n*n,s=e.radius*e.radius;if(i>s)return null;const a=Math.sqrt(s-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,i=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,i=(e.min.x-f.x)*c),u>=0?(s=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(s=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),h>=0?(o=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Ri)!==null}intersectTriangle(e,t,n,i,s){il.subVectors(t,e),Aa.subVectors(n,e),rl.crossVectors(il,Aa);let a=this.direction.dot(rl),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Wi.subVectors(this.origin,e);const l=o*this.direction.dot(Aa.crossVectors(Wi,Aa));if(l<0)return null;const c=o*this.direction.dot(il.cross(Wi));if(c<0||l+c>a)return null;const u=-o*Wi.dot(rl);return u<0?null:this.at(u/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ne{constructor(e,t,n,i,s,a,o,l,c,u,h,f,p,_,g,m){Ne.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,l,c,u,h,f,p,_,g,m)}set(e,t,n,i,s,a,o,l,c,u,h,f,p,_,g,m){const d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=i,d[1]=s,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=u,d[10]=h,d[14]=f,d[3]=p,d[7]=_,d[11]=g,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ne().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/kr.setFromMatrixColumn(e,0).length(),s=1/kr.setFromMatrixColumn(e,1).length(),a=1/kr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),u=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const f=a*u,p=a*h,_=o*u,g=o*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=p+_*c,t[5]=f-g*c,t[9]=-o*l,t[2]=g-f*c,t[6]=_+p*c,t[10]=a*l}else if(e.order==="YXZ"){const f=l*u,p=l*h,_=c*u,g=c*h;t[0]=f+g*o,t[4]=_*o-p,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=p*o-_,t[6]=g+f*o,t[10]=a*l}else if(e.order==="ZXY"){const f=l*u,p=l*h,_=c*u,g=c*h;t[0]=f-g*o,t[4]=-a*h,t[8]=_+p*o,t[1]=p+_*o,t[5]=a*u,t[9]=g-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const f=a*u,p=a*h,_=o*u,g=o*h;t[0]=l*u,t[4]=_*c-p,t[8]=f*c+g,t[1]=l*h,t[5]=g*c+f,t[9]=p*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const f=a*l,p=a*c,_=o*l,g=o*c;t[0]=l*u,t[4]=g-f*h,t[8]=_*h+p,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=p*h+_,t[10]=f-g*h}else if(e.order==="XZY"){const f=a*l,p=a*c,_=o*l,g=o*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=f*h+g,t[5]=a*u,t[9]=p*h-_,t[2]=_*h-p,t[6]=o*u,t[10]=g*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Bp,e,zp)}lookAt(e,t,n){const i=this.elements;return Nn.subVectors(e,t),Nn.lengthSq()===0&&(Nn.z=1),Nn.normalize(),Xi.crossVectors(n,Nn),Xi.lengthSq()===0&&(Math.abs(n.z)===1?Nn.x+=1e-4:Nn.z+=1e-4,Nn.normalize(),Xi.crossVectors(n,Nn)),Xi.normalize(),La.crossVectors(Nn,Xi),i[0]=Xi.x,i[4]=La.x,i[8]=Nn.x,i[1]=Xi.y,i[5]=La.y,i[9]=Nn.y,i[2]=Xi.z,i[6]=La.z,i[10]=Nn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],h=n[5],f=n[9],p=n[13],_=n[2],g=n[6],m=n[10],d=n[14],b=n[3],v=n[7],x=n[11],y=n[15],M=i[0],T=i[4],N=i[8],w=i[12],A=i[1],k=i[5],U=i[9],W=i[13],I=i[2],H=i[6],Z=i[10],J=i[14],ce=i[3],ie=i[7],se=i[11],me=i[15];return s[0]=a*M+o*A+l*I+c*ce,s[4]=a*T+o*k+l*H+c*ie,s[8]=a*N+o*U+l*Z+c*se,s[12]=a*w+o*W+l*J+c*me,s[1]=u*M+h*A+f*I+p*ce,s[5]=u*T+h*k+f*H+p*ie,s[9]=u*N+h*U+f*Z+p*se,s[13]=u*w+h*W+f*J+p*me,s[2]=_*M+g*A+m*I+d*ce,s[6]=_*T+g*k+m*H+d*ie,s[10]=_*N+g*U+m*Z+d*se,s[14]=_*w+g*W+m*J+d*me,s[3]=b*M+v*A+x*I+y*ce,s[7]=b*T+v*k+x*H+y*ie,s[11]=b*N+v*U+x*Z+y*se,s[15]=b*w+v*W+x*J+y*me,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],h=e[6],f=e[10],p=e[14],_=e[3],g=e[7],m=e[11],d=e[15];return _*(+s*l*h-i*c*h-s*o*f+n*c*f+i*o*p-n*l*p)+g*(+t*l*p-t*c*f+s*a*f-i*a*p+i*c*u-s*l*u)+m*(+t*c*h-t*o*p-s*a*h+n*a*p+s*o*u-n*c*u)+d*(-i*o*u-t*l*h+t*o*f+i*a*h-n*a*f+n*l*u)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=e[9],f=e[10],p=e[11],_=e[12],g=e[13],m=e[14],d=e[15],b=h*m*c-g*f*c+g*l*p-o*m*p-h*l*d+o*f*d,v=_*f*c-u*m*c-_*l*p+a*m*p+u*l*d-a*f*d,x=u*g*c-_*h*c+_*o*p-a*g*p-u*o*d+a*h*d,y=_*h*l-u*g*l-_*o*f+a*g*f+u*o*m-a*h*m,M=t*b+n*v+i*x+s*y;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/M;return e[0]=b*T,e[1]=(g*f*s-h*m*s-g*i*p+n*m*p+h*i*d-n*f*d)*T,e[2]=(o*m*s-g*l*s+g*i*c-n*m*c-o*i*d+n*l*d)*T,e[3]=(h*l*s-o*f*s-h*i*c+n*f*c+o*i*p-n*l*p)*T,e[4]=v*T,e[5]=(u*m*s-_*f*s+_*i*p-t*m*p-u*i*d+t*f*d)*T,e[6]=(_*l*s-a*m*s-_*i*c+t*m*c+a*i*d-t*l*d)*T,e[7]=(a*f*s-u*l*s+u*i*c-t*f*c-a*i*p+t*l*p)*T,e[8]=x*T,e[9]=(_*h*s-u*g*s-_*n*p+t*g*p+u*n*d-t*h*d)*T,e[10]=(a*g*s-_*o*s+_*n*c-t*g*c-a*n*d+t*o*d)*T,e[11]=(u*o*s-a*h*s-u*n*c+t*h*c+a*n*p-t*o*p)*T,e[12]=y*T,e[13]=(u*g*i-_*h*i+_*n*f-t*g*f-u*n*m+t*h*m)*T,e[14]=(_*o*i-a*g*i-_*n*l+t*g*l+a*n*m-t*o*m)*T,e[15]=(a*h*i-u*o*i+u*n*l-t*h*l-a*n*f+t*o*f)*T,this}scale(e){const t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,u=s*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,u*o+n,u*l-i*a,0,c*l-i*o,u*l+i*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,u=a+a,h=o+o,f=s*c,p=s*u,_=s*h,g=a*u,m=a*h,d=o*h,b=l*c,v=l*u,x=l*h,y=n.x,M=n.y,T=n.z;return i[0]=(1-(g+d))*y,i[1]=(p+x)*y,i[2]=(_-v)*y,i[3]=0,i[4]=(p-x)*M,i[5]=(1-(f+d))*M,i[6]=(m+b)*M,i[7]=0,i[8]=(_+v)*T,i[9]=(m-b)*T,i[10]=(1-(f+g))*T,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let s=kr.set(i[0],i[1],i[2]).length();const a=kr.set(i[4],i[5],i[6]).length(),o=kr.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],ni.copy(this);const c=1/s,u=1/a,h=1/o;return ni.elements[0]*=c,ni.elements[1]*=c,ni.elements[2]*=c,ni.elements[4]*=u,ni.elements[5]*=u,ni.elements[6]*=u,ni.elements[8]*=h,ni.elements[9]*=h,ni.elements[10]*=h,t.setFromRotationMatrix(ni),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=Oi){const l=this.elements,c=2*s/(t-e),u=2*s/(n-i),h=(t+e)/(t-e),f=(n+i)/(n-i);let p,_;if(o===Oi)p=-(a+s)/(a-s),_=-2*a*s/(a-s);else if(o===Mo)p=-a/(a-s),_=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=Oi){const l=this.elements,c=1/(t-e),u=1/(n-i),h=1/(a-s),f=(t+e)*c,p=(n+i)*u;let _,g;if(o===Oi)_=(a+s)*h,g=-2*h;else if(o===Mo)_=s*h,g=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*u,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const kr=new C,ni=new Ne,Bp=new C(0,0,0),zp=new C(1,1,1),Xi=new C,La=new C,Nn=new C,Ru=new Ne,Cu=new Si;class No{constructor(e=0,t=0,n=0,i=No.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,s=i[0],a=i[4],o=i[8],l=i[1],c=i[5],u=i[9],h=i[2],f=i[6],p=i[10];switch(t){case"XYZ":this._y=Math.asin(an(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-an(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(an(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-an(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(an(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-an(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ru.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ru,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Cu.setFromEuler(this),this.setFromQuaternion(Cu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}No.DEFAULT_ORDER="XYZ";class Dh{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let kp=0;const Du=new C,Vr=new Si,Ci=new Ne,Ra=new C,Os=new C,Vp=new C,Hp=new Si,Pu=new C(1,0,0),Iu=new C(0,1,0),Nu=new C(0,0,1),Gp={type:"added"},Wp={type:"removed"};class Vt extends Ar{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=oi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Vt.DEFAULT_UP.clone();const e=new C,t=new No,n=new Si,i=new C(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ne},normalMatrix:{value:new rt}}),this.matrix=new Ne,this.matrixWorld=new Ne,this.matrixAutoUpdate=Vt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Vt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Dh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.multiply(Vr),this}rotateOnWorldAxis(e,t){return Vr.setFromAxisAngle(e,t),this.quaternion.premultiply(Vr),this}rotateX(e){return this.rotateOnAxis(Pu,e)}rotateY(e){return this.rotateOnAxis(Iu,e)}rotateZ(e){return this.rotateOnAxis(Nu,e)}translateOnAxis(e,t){return Du.copy(e).applyQuaternion(this.quaternion),this.position.add(Du.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Pu,e)}translateY(e){return this.translateOnAxis(Iu,e)}translateZ(e){return this.translateOnAxis(Nu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ra.copy(e):Ra.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(Os,Ra,this.up):Ci.lookAt(Ra,Os,this.up),this.quaternion.setFromRotationMatrix(Ci),i&&(Ci.extractRotation(i.matrixWorld),Vr.setFromRotationMatrix(Ci),this.quaternion.premultiply(Vr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(Gp)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Wp)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ci.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ci),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,e,Vp),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Os,Hp,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++){const s=t[n];(s.matrixWorldAutoUpdate===!0||e===!0)&&s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const i=this.children;for(let s=0,a=i.length;s<a;s++){const o=i[s];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];s(e.shapes,h)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];i.animations.push(s(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=i,n;function a(o){const l=[];for(const c in o){const u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}Vt.DEFAULT_UP=new C(0,1,0);Vt.DEFAULT_MATRIX_AUTO_UPDATE=!0;Vt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ii=new C,Di=new C,sl=new C,Pi=new C,Hr=new C,Gr=new C,Fu=new C,al=new C,ol=new C,ll=new C;let Ca=!1;class gn{constructor(e=new C,t=new C,n=new C){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),ii.subVectors(e,t),i.cross(ii);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){ii.subVectors(i,t),Di.subVectors(n,t),sl.subVectors(e,t);const a=ii.dot(ii),o=ii.dot(Di),l=ii.dot(sl),c=Di.dot(Di),u=Di.dot(sl),h=a*c-o*o;if(h===0)return s.set(-2,-1,-1);const f=1/h,p=(c*l-o*u)*f,_=(a*u-o*l)*f;return s.set(1-p-_,_,p)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Pi),Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getUV(e,t,n,i,s,a,o,l){return Ca===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ca=!0),this.getInterpolation(e,t,n,i,s,a,o,l)}static getInterpolation(e,t,n,i,s,a,o,l){return this.getBarycoord(e,t,n,i,Pi),l.setScalar(0),l.addScaledVector(s,Pi.x),l.addScaledVector(a,Pi.y),l.addScaledVector(o,Pi.z),l}static isFrontFacing(e,t,n,i){return ii.subVectors(n,t),Di.subVectors(e,t),ii.cross(Di).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ii.subVectors(this.c,this.b),Di.subVectors(this.a,this.b),ii.cross(Di).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return gn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return gn.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,i,s){return Ca===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ca=!0),gn.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}getInterpolation(e,t,n,i,s){return gn.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return gn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return gn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,s=this.c;let a,o;Hr.subVectors(i,n),Gr.subVectors(s,n),al.subVectors(e,n);const l=Hr.dot(al),c=Gr.dot(al);if(l<=0&&c<=0)return t.copy(n);ol.subVectors(e,i);const u=Hr.dot(ol),h=Gr.dot(ol);if(u>=0&&h<=u)return t.copy(i);const f=l*h-u*c;if(f<=0&&l>=0&&u<=0)return a=l/(l-u),t.copy(n).addScaledVector(Hr,a);ll.subVectors(e,s);const p=Hr.dot(ll),_=Gr.dot(ll);if(_>=0&&p<=_)return t.copy(s);const g=p*c-l*_;if(g<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(n).addScaledVector(Gr,o);const m=u*_-p*h;if(m<=0&&h-u>=0&&p-_>=0)return Fu.subVectors(s,i),o=(h-u)/(h-u+(p-_)),t.copy(i).addScaledVector(Fu,o);const d=1/(m+g+f);return a=g*d,o=f*d,t.copy(n).addScaledVector(Hr,a).addScaledVector(Gr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Ph={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},qi={h:0,s:0,l:0},Da={h:0,s:0,l:0};function cl(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}class Ye{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ut){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,pt.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=pt.workingColorSpace){return this.r=e,this.g=t,this.b=n,pt.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=pt.workingColorSpace){if(e=vc(e,1),t=an(t,0,1),n=an(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=cl(a,s,e+1/3),this.g=cl(a,s,e),this.b=cl(a,s,e-1/3)}return pt.toWorkingColorSpace(this,i),this}setStyle(e,t=Ut){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ut){const n=Ph[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ds(e.r),this.g=ds(e.g),this.b=ds(e.b),this}copyLinearToSRGB(e){return this.r=Zo(e.r),this.g=Zo(e.g),this.b=Zo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ut){return pt.fromWorkingColorSpace(_n.copy(this),e),Math.round(an(_n.r*255,0,255))*65536+Math.round(an(_n.g*255,0,255))*256+Math.round(an(_n.b*255,0,255))}getHexString(e=Ut){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=pt.workingColorSpace){pt.fromWorkingColorSpace(_n.copy(this),t);const n=_n.r,i=_n.g,s=_n.b,a=Math.max(n,i,s),o=Math.min(n,i,s);let l,c;const u=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case n:l=(i-s)/h+(i<s?6:0);break;case i:l=(s-n)/h+2;break;case s:l=(n-i)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=pt.workingColorSpace){return pt.fromWorkingColorSpace(_n.copy(this),t),e.r=_n.r,e.g=_n.g,e.b=_n.b,e}getStyle(e=Ut){pt.fromWorkingColorSpace(_n.copy(this),e);const t=_n.r,n=_n.g,i=_n.b;return e!==Ut?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(qi),this.setHSL(qi.h+e,qi.s+t,qi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(qi),e.getHSL(Da);const n=ea(qi.h,Da.h,t),i=ea(qi.s,Da.s,t),s=ea(qi.l,Da.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const _n=new Ye;Ye.NAMES=Ph;let Xp=0;class li extends Ar{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xp++}),this.uuid=oi(),this.name="",this.type="Material",this.blending=hs,this.side=ui,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vl,this.blendDst=Hl,this.blendEquation=_r,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ye(0,0,0),this.blendAlpha=0,this.depthFunc=bo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=wu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fr,this.stencilZFail=Fr,this.stencilZPass=Fr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==hs&&(n.blending=this.blending),this.side!==ui&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vl&&(n.blendSrc=this.blendSrc),this.blendDst!==Hl&&(n.blendDst=this.blendDst),this.blendEquation!==_r&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==bo&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==wu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Fr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Fr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Fr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const a=[];for(const o in s){const l=s[o];delete l.metadata,a.push(l)}return a}if(t){const s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Zi extends li{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ye(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=pc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const jt=new C,Pa=new Fe;class $t{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=jl,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=En,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn('THREE.BufferAttribute: "updateRange" is deprecated and removed in r169. Use "addUpdateRange()" instead.'),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Pa.fromBufferAttribute(this,t),Pa.applyMatrix3(e),this.setXY(t,Pa.x,Pa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix3(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyMatrix4(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.applyNormalMatrix(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)jt.fromBufferAttribute(this,t),jt.transformDirection(e),this.setXYZ(t,jt.x,jt.y,jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=xi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Et(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=xi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=xi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=xi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=xi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array),i=Et(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array),i=Et(i,this.array),s=Et(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==jl&&(e.usage=this.usage),e}}class Ih extends $t{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Nh extends $t{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class ci extends $t{constructor(e,t,n){super(new Float32Array(e),t,n)}}let qp=0;const Gn=new Ne,ul=new Vt,Wr=new C,Fn=new Zt,Us=new Zt,nn=new C;class Tn extends Ar{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qp++}),this.uuid=oi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ah(e)?Nh:Ih)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new rt().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Gn.makeRotationFromQuaternion(e),this.applyMatrix4(Gn),this}rotateX(e){return Gn.makeRotationX(e),this.applyMatrix4(Gn),this}rotateY(e){return Gn.makeRotationY(e),this.applyMatrix4(Gn),this}rotateZ(e){return Gn.makeRotationZ(e),this.applyMatrix4(Gn),this}translate(e,t,n){return Gn.makeTranslation(e,t,n),this.applyMatrix4(Gn),this}scale(e,t,n){return Gn.makeScale(e,t,n),this.applyMatrix4(Gn),this}lookAt(e){return ul.lookAt(e),ul.updateMatrix(),this.applyMatrix4(ul.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Wr).negate(),this.translate(Wr.x,Wr.y,Wr.z),this}setFromPoints(e){const t=[];for(let n=0,i=e.length;n<i;n++){const s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new ci(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zt);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const s=t[n];Fn.setFromBufferAttribute(s),this.morphTargetsRelative?(nn.addVectors(this.boundingBox.min,Fn.min),this.boundingBox.expandByPoint(nn),nn.addVectors(this.boundingBox.max,Fn.max),this.boundingBox.expandByPoint(nn)):(this.boundingBox.expandByPoint(Fn.min),this.boundingBox.expandByPoint(Fn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new C,1/0);return}if(e){const n=this.boundingSphere.center;if(Fn.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];Us.setFromBufferAttribute(o),this.morphTargetsRelative?(nn.addVectors(Fn.min,Us.min),Fn.expandByPoint(nn),nn.addVectors(Fn.max,Us.max),Fn.expandByPoint(nn)):(Fn.expandByPoint(Us.min),Fn.expandByPoint(Us.max))}Fn.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)nn.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(nn));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)nn.fromBufferAttribute(o,c),l&&(Wr.fromBufferAttribute(e,c),nn.add(Wr)),i=Math.max(i,n.distanceToSquared(nn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.array,i=t.position.array,s=t.normal.array,a=t.uv.array,o=i.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new $t(new Float32Array(4*o),4));const l=this.getAttribute("tangent").array,c=[],u=[];for(let A=0;A<o;A++)c[A]=new C,u[A]=new C;const h=new C,f=new C,p=new C,_=new Fe,g=new Fe,m=new Fe,d=new C,b=new C;function v(A,k,U){h.fromArray(i,A*3),f.fromArray(i,k*3),p.fromArray(i,U*3),_.fromArray(a,A*2),g.fromArray(a,k*2),m.fromArray(a,U*2),f.sub(h),p.sub(h),g.sub(_),m.sub(_);const W=1/(g.x*m.y-m.x*g.y);isFinite(W)&&(d.copy(f).multiplyScalar(m.y).addScaledVector(p,-g.y).multiplyScalar(W),b.copy(p).multiplyScalar(g.x).addScaledVector(f,-m.x).multiplyScalar(W),c[A].add(d),c[k].add(d),c[U].add(d),u[A].add(b),u[k].add(b),u[U].add(b))}let x=this.groups;x.length===0&&(x=[{start:0,count:n.length}]);for(let A=0,k=x.length;A<k;++A){const U=x[A],W=U.start,I=U.count;for(let H=W,Z=W+I;H<Z;H+=3)v(n[H+0],n[H+1],n[H+2])}const y=new C,M=new C,T=new C,N=new C;function w(A){T.fromArray(s,A*3),N.copy(T);const k=c[A];y.copy(k),y.sub(T.multiplyScalar(T.dot(k))).normalize(),M.crossVectors(N,k);const W=M.dot(u[A])<0?-1:1;l[A*4]=y.x,l[A*4+1]=y.y,l[A*4+2]=y.z,l[A*4+3]=W}for(let A=0,k=x.length;A<k;++A){const U=x[A],W=U.start,I=U.count;for(let H=W,Z=W+I;H<Z;H+=3)w(n[H+0]),w(n[H+1]),w(n[H+2])}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new $t(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);const i=new C,s=new C,a=new C,o=new C,l=new C,c=new C,u=new C,h=new C;if(e)for(let f=0,p=e.count;f<p;f+=3){const _=e.getX(f+0),g=e.getX(f+1),m=e.getX(f+2);i.fromBufferAttribute(t,_),s.fromBufferAttribute(t,g),a.fromBufferAttribute(t,m),u.subVectors(a,s),h.subVectors(i,s),u.cross(h),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),o.add(u),l.add(u),c.add(u),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)i.fromBufferAttribute(t,f+0),s.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,s),h.subVectors(i,s),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)nn.fromBufferAttribute(e,t),nn.normalize(),e.setXYZ(t,nn.x,nn.y,nn.z)}toNonIndexed(){function e(o,l){const c=o.array,u=o.itemSize,h=o.normalized,f=new c.constructor(l.length*u);let p=0,_=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?p=l[g]*o.data.stride+o.offset:p=l[g]*u;for(let d=0;d<u;d++)f[_++]=c[p++]}return new $t(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Tn,n=this.index.array,i=this.attributes;for(const o in i){const l=i[o],c=e(l,n);t.setAttribute(o,c)}const s=this.morphAttributes;for(const o in s){const l=[],c=s[o];for(let u=0,h=c.length;u<h;u++){const f=c[u],p=e(f,n);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const i={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,f=c.length;h<f;h++){const p=c[h];u.push(p.toJSON(e.data))}u.length>0&&(i[l]=u,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const c in i){const u=i[c];this.setAttribute(c,u.clone(t))}const s=e.morphAttributes;for(const c in s){const u=[],h=s[c];for(let f=0,p=h.length;f<p;f++)u.push(h[f].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,u=a.length;c<u;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ou=new Ne,lr=new va,Ia=new hi,Uu=new C,Xr=new C,qr=new C,jr=new C,fl=new C,Na=new C,Fa=new Fe,Oa=new Fe,Ua=new Fe,Bu=new C,zu=new C,ku=new C,Ba=new C,za=new C;class Sn extends Vt{constructor(e=new Tn,t=new Zi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const o=this.morphTargetInfluences;if(s&&o){Na.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const u=o[l],h=s[l];u!==0&&(fl.fromBufferAttribute(h,e),a?Na.addScaledVector(fl,u):Na.addScaledVector(fl.sub(t),u))}t.add(Na)}return t}raycast(e,t){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ia.copy(n.boundingSphere),Ia.applyMatrix4(s),lr.copy(e.ray).recast(e.near),!(Ia.containsPoint(lr.origin)===!1&&(lr.intersectSphere(Ia,Uu)===null||lr.origin.distanceToSquared(Uu)>(e.far-e.near)**2))&&(Ou.copy(s).invert(),lr.copy(e.ray).applyMatrix4(Ou),!(n.boundingBox!==null&&lr.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,lr)))}_computeIntersections(e,t,n){let i;const s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,h=s.attributes.normal,f=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,g=f.length;_<g;_++){const m=f[_],d=a[m.materialIndex],b=Math.max(m.start,p.start),v=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let x=b,y=v;x<y;x+=3){const M=o.getX(x),T=o.getX(x+1),N=o.getX(x+2);i=ka(this,d,e,n,c,u,h,M,T,N),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const _=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let m=_,d=g;m<d;m+=3){const b=o.getX(m),v=o.getX(m+1),x=o.getX(m+2);i=ka(this,a,e,n,c,u,h,b,v,x),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,g=f.length;_<g;_++){const m=f[_],d=a[m.materialIndex],b=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=b,y=v;x<y;x+=3){const M=x,T=x+1,N=x+2;i=ka(this,d,e,n,c,u,h,M,T,N),i&&(i.faceIndex=Math.floor(x/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const _=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);for(let m=_,d=g;m<d;m+=3){const b=m,v=m+1,x=m+2;i=ka(this,a,e,n,c,u,h,b,v,x),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function jp(r,e,t,n,i,s,a,o){let l;if(e.side===Mn?l=n.intersectTriangle(a,s,i,!0,o):l=n.intersectTriangle(i,s,a,e.side===ui,o),l===null)return null;za.copy(o),za.applyMatrix4(r.matrixWorld);const c=t.ray.origin.distanceTo(za);return c<t.near||c>t.far?null:{distance:c,point:za.clone(),object:r}}function ka(r,e,t,n,i,s,a,o,l,c){r.getVertexPosition(o,Xr),r.getVertexPosition(l,qr),r.getVertexPosition(c,jr);const u=jp(r,e,t,n,Xr,qr,jr,Ba);if(u){i&&(Fa.fromBufferAttribute(i,o),Oa.fromBufferAttribute(i,l),Ua.fromBufferAttribute(i,c),u.uv=gn.getInterpolation(Ba,Xr,qr,jr,Fa,Oa,Ua,new Fe)),s&&(Fa.fromBufferAttribute(s,o),Oa.fromBufferAttribute(s,l),Ua.fromBufferAttribute(s,c),u.uv1=gn.getInterpolation(Ba,Xr,qr,jr,Fa,Oa,Ua,new Fe),u.uv2=u.uv1),a&&(Bu.fromBufferAttribute(a,o),zu.fromBufferAttribute(a,l),ku.fromBufferAttribute(a,c),u.normal=gn.getInterpolation(Ba,Xr,qr,jr,Bu,zu,ku,new C),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:l,c,normal:new C,materialIndex:0};gn.getNormal(Xr,qr,jr,h.normal),u.face=h}return u}class ba extends Tn{constructor(e=1,t=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};const o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);const l=[],c=[],u=[],h=[];let f=0,p=0;_("z","y","x",-1,-1,n,t,e,a,s,0),_("z","y","x",1,-1,n,t,-e,a,s,1),_("x","z","y",1,1,e,n,t,i,a,2),_("x","z","y",1,-1,e,n,-t,i,a,3),_("x","y","z",1,-1,e,t,n,i,s,4),_("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(l),this.setAttribute("position",new ci(c,3)),this.setAttribute("normal",new ci(u,3)),this.setAttribute("uv",new ci(h,2));function _(g,m,d,b,v,x,y,M,T,N,w){const A=x/T,k=y/N,U=x/2,W=y/2,I=M/2,H=T+1,Z=N+1;let J=0,ce=0;const ie=new C;for(let se=0;se<Z;se++){const me=se*k-W;for(let ve=0;ve<H;ve++){const Q=ve*A-U;ie[g]=Q*b,ie[m]=me*v,ie[d]=I,c.push(ie.x,ie.y,ie.z),ie[g]=0,ie[m]=0,ie[d]=M>0?1:-1,u.push(ie.x,ie.y,ie.z),h.push(ve/T),h.push(1-se/N),J+=1}}for(let se=0;se<N;se++)for(let me=0;me<T;me++){const ve=f+me+H*se,Q=f+me+H*(se+1),ae=f+(me+1)+H*(se+1),we=f+(me+1)+H*se;l.push(ve,Q,we),l.push(Q,ae,we),ce+=6}o.addGroup(p,ce,w),p+=ce,f+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ba(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ys(r){const e={};for(const t in r){e[t]={};for(const n in r[t]){const i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function xn(r){const e={};for(let t=0;t<r.length;t++){const n=ys(r[t]);for(const i in n)e[i]=n[i]}return e}function Yp(r){const e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function Fh(r){return r.getRenderTarget()===null?r.outputColorSpace:pt.workingColorSpace}const pr={clone:ys,merge:xn};var $p=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Kp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class wi extends li{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=$p,this.fragmentShader=Kp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ys(e.uniforms),this.uniformsGroups=Yp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Oh extends Vt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ne,this.projectionMatrix=new Ne,this.projectionMatrixInverse=new Ne,this.coordinateSystem=Oi}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class yn extends Oh{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=xs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Qs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return xs*2*Math.atan(Math.tan(Qs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Qs*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*i/l,t-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Yr=-90,$r=1;class Zp extends Vt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new yn(Yr,$r,e,t);i.layers=this.layers,this.add(i);const s=new yn(Yr,$r,e,t);s.layers=this.layers,this.add(s);const a=new yn(Yr,$r,e,t);a.layers=this.layers,this.add(a);const o=new yn(Yr,$r,e,t);o.layers=this.layers,this.add(o);const l=new yn(Yr,$r,e,t);l.layers=this.layers,this.add(l);const c=new yn(Yr,$r,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,s,a,o,l]=t;for(const c of t)this.remove(c);if(e===Oi)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Mo)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,l,c,u]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,l),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,i),e.render(t,u),e.setRenderTarget(h,f,p),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Uh extends hn{constructor(e,t,n,i,s,a,o,l,c,u){e=e!==void 0?e:[],t=t!==void 0?t:_s,super(e,t,n,i,s,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Jp extends nr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];t.encoding!==void 0&&(ta("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===wr?Ut:$n),this.texture=new Uh(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Rn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new ba(5,5,5),s=new wi({name:"CubemapFromEquirect",uniforms:ys(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Mn,blending:Qi});s.uniforms.tEquirect.value=t;const a=new Sn(i,s),o=t.minFilter;return t.minFilter===Mr&&(t.minFilter=Rn),new Zp(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(s)}}const hl=new C,Qp=new C,em=new rt;class bi{constructor(e=new C(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=hl.subVectors(n,t).cross(Qp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(hl),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||em.getNormalMatrix(e),i=this.coplanarPoint(hl).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const cr=new hi,Va=new C;class bc{constructor(e=new bi,t=new bi,n=new bi,i=new bi,s=new bi,a=new bi){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Oi){const n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],l=i[3],c=i[4],u=i[5],h=i[6],f=i[7],p=i[8],_=i[9],g=i[10],m=i[11],d=i[12],b=i[13],v=i[14],x=i[15];if(n[0].setComponents(l-s,f-c,m-p,x-d).normalize(),n[1].setComponents(l+s,f+c,m+p,x+d).normalize(),n[2].setComponents(l+a,f+u,m+_,x+b).normalize(),n[3].setComponents(l-a,f-u,m-_,x-b).normalize(),n[4].setComponents(l-o,f-h,m-g,x-v).normalize(),t===Oi)n[5].setComponents(l+o,f+h,m+g,x+v).normalize();else if(t===Mo)n[5].setComponents(o,h,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),cr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),cr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(cr)}intersectsSprite(e){return cr.center.set(0,0,0),cr.radius=.7071067811865476,cr.applyMatrix4(e.matrixWorld),this.intersectsSphere(cr)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(Va.x=i.normal.x>0?e.max.x:e.min.x,Va.y=i.normal.y>0?e.max.y:e.min.y,Va.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Va)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Bh(){let r=null,e=!1,t=null,n=null;function i(s,a){t(s,a),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function tm(r,e){const t=e.isWebGL2,n=new WeakMap;function i(c,u){const h=c.array,f=c.usage,p=h.byteLength,_=r.createBuffer();r.bindBuffer(u,_),r.bufferData(u,h,f),c.onUploadCallback();let g;if(h instanceof Float32Array)g=r.FLOAT;else if(h instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(t)g=r.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=r.SHORT;else if(h instanceof Uint32Array)g=r.UNSIGNED_INT;else if(h instanceof Int32Array)g=r.INT;else if(h instanceof Int8Array)g=r.BYTE;else if(h instanceof Uint8Array)g=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:_,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:p}}function s(c,u,h){const f=u.array,p=u._updateRange,_=u.updateRanges;if(r.bindBuffer(h,c),p.count===-1&&_.length===0&&r.bufferSubData(h,0,f),_.length!==0){for(let g=0,m=_.length;g<m;g++){const d=_[g];t?r.bufferSubData(h,d.start*f.BYTES_PER_ELEMENT,f,d.start,d.count):r.bufferSubData(h,d.start*f.BYTES_PER_ELEMENT,f.subarray(d.start,d.start+d.count))}u.clearUpdateRanges()}p.count!==-1&&(t?r.bufferSubData(h,p.offset*f.BYTES_PER_ELEMENT,f,p.offset,p.count):r.bufferSubData(h,p.offset*f.BYTES_PER_ELEMENT,f.subarray(p.offset,p.offset+p.count)),p.count=-1),u.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const u=n.get(c);u&&(r.deleteBuffer(u.buffer),n.delete(c))}function l(c,u){if(c.isGLBufferAttribute){const f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);const h=n.get(c);if(h===void 0)n.set(c,i(c,u));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");s(h.buffer,c,u),h.version=c.version}}return{get:a,remove:o,update:l}}class Fo extends Tn{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const s=e/2,a=t/2,o=Math.floor(n),l=Math.floor(i),c=o+1,u=l+1,h=e/o,f=t/l,p=[],_=[],g=[],m=[];for(let d=0;d<u;d++){const b=d*f-a;for(let v=0;v<c;v++){const x=v*h-s;_.push(x,-b,0),g.push(0,0,1),m.push(v/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let b=0;b<o;b++){const v=b+c*d,x=b+c*(d+1),y=b+1+c*(d+1),M=b+1+c*d;p.push(v,x,M),p.push(x,y,M)}this.setIndex(p),this.setAttribute("position",new ci(_,3)),this.setAttribute("normal",new ci(g,3)),this.setAttribute("uv",new ci(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Fo(e.width,e.height,e.widthSegments,e.heightSegments)}}var nm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,im=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,rm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,sm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,am=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,om=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,lm=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,cm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,um=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,fm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,hm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,dm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,pm=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,mm=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,_m=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,gm=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,vm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,xm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ym=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,wm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Em=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Sm=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Mm=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Tm=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_v0 0.339
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_v1 0.276
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_v4 0.046
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_v5 0.016
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_v6 0.0038
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Am=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Lm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Rm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Cm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Dm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Pm="gl_FragColor = linearToOutputTexel( gl_FragColor );",Im=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,Nm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Fm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Om=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Um=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Bm=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,zm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,km=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Vm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Gm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Wm=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Xm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,qm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jm=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ym=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,$m=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Km=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Zm=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Jm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Qm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,e_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,t_=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,n_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,i_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,r_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,s_=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,a_=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,o_=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,l_=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,c_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,u_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,f_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,h_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,d_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,p_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,m_=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,__=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,g_=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,v_=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,b_=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,x_=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,y_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,w_=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E_=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,S_=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,M_=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,T_=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,A_=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,L_=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,R_=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,C_=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,D_=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,P_=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,I_=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,N_=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,F_=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,O_=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,U_=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,B_=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,z_=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,k_=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,V_=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,H_=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,G_=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,W_=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,X_=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,q_=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,j_=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Y_=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,$_=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,K_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Z_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,J_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Q_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,eg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const tg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ng=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ig=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ag=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,og=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,lg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,cg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ug=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,hg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,_g=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,xg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,wg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Eg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Tg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ag=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Lg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Cg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ig=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ng=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,nt={alphahash_fragment:nm,alphahash_pars_fragment:im,alphamap_fragment:rm,alphamap_pars_fragment:sm,alphatest_fragment:am,alphatest_pars_fragment:om,aomap_fragment:lm,aomap_pars_fragment:cm,batching_pars_vertex:um,batching_vertex:fm,begin_vertex:hm,beginnormal_vertex:dm,bsdfs:pm,iridescence_fragment:mm,bumpmap_pars_fragment:_m,clipping_planes_fragment:gm,clipping_planes_pars_fragment:vm,clipping_planes_pars_vertex:bm,clipping_planes_vertex:xm,color_fragment:ym,color_pars_fragment:wm,color_pars_vertex:Em,color_vertex:Sm,common:Mm,cube_uv_reflection_fragment:Tm,defaultnormal_vertex:Am,displacementmap_pars_vertex:Lm,displacementmap_vertex:Rm,emissivemap_fragment:Cm,emissivemap_pars_fragment:Dm,colorspace_fragment:Pm,colorspace_pars_fragment:Im,envmap_fragment:Nm,envmap_common_pars_fragment:Fm,envmap_pars_fragment:Om,envmap_pars_vertex:Um,envmap_physical_pars_fragment:$m,envmap_vertex:Bm,fog_vertex:zm,fog_pars_vertex:km,fog_fragment:Vm,fog_pars_fragment:Hm,gradientmap_pars_fragment:Gm,lightmap_fragment:Wm,lightmap_pars_fragment:Xm,lights_lambert_fragment:qm,lights_lambert_pars_fragment:jm,lights_pars_begin:Ym,lights_toon_fragment:Km,lights_toon_pars_fragment:Zm,lights_phong_fragment:Jm,lights_phong_pars_fragment:Qm,lights_physical_fragment:e_,lights_physical_pars_fragment:t_,lights_fragment_begin:n_,lights_fragment_maps:i_,lights_fragment_end:r_,logdepthbuf_fragment:s_,logdepthbuf_pars_fragment:a_,logdepthbuf_pars_vertex:o_,logdepthbuf_vertex:l_,map_fragment:c_,map_pars_fragment:u_,map_particle_fragment:f_,map_particle_pars_fragment:h_,metalnessmap_fragment:d_,metalnessmap_pars_fragment:p_,morphcolor_vertex:m_,morphnormal_vertex:__,morphtarget_pars_vertex:g_,morphtarget_vertex:v_,normal_fragment_begin:b_,normal_fragment_maps:x_,normal_pars_fragment:y_,normal_pars_vertex:w_,normal_vertex:E_,normalmap_pars_fragment:S_,clearcoat_normal_fragment_begin:M_,clearcoat_normal_fragment_maps:T_,clearcoat_pars_fragment:A_,iridescence_pars_fragment:L_,opaque_fragment:R_,packing:C_,premultiplied_alpha_fragment:D_,project_vertex:P_,dithering_fragment:I_,dithering_pars_fragment:N_,roughnessmap_fragment:F_,roughnessmap_pars_fragment:O_,shadowmap_pars_fragment:U_,shadowmap_pars_vertex:B_,shadowmap_vertex:z_,shadowmask_pars_fragment:k_,skinbase_vertex:V_,skinning_pars_vertex:H_,skinning_vertex:G_,skinnormal_vertex:W_,specularmap_fragment:X_,specularmap_pars_fragment:q_,tonemapping_fragment:j_,tonemapping_pars_fragment:Y_,transmission_fragment:$_,transmission_pars_fragment:K_,uv_pars_fragment:Z_,uv_pars_vertex:J_,uv_vertex:Q_,worldpos_vertex:eg,background_vert:tg,background_frag:ng,backgroundCube_vert:ig,backgroundCube_frag:rg,cube_vert:sg,cube_frag:ag,depth_vert:og,depth_frag:lg,distanceRGBA_vert:cg,distanceRGBA_frag:ug,equirect_vert:fg,equirect_frag:hg,linedashed_vert:dg,linedashed_frag:pg,meshbasic_vert:mg,meshbasic_frag:_g,meshlambert_vert:gg,meshlambert_frag:vg,meshmatcap_vert:bg,meshmatcap_frag:xg,meshnormal_vert:yg,meshnormal_frag:wg,meshphong_vert:Eg,meshphong_frag:Sg,meshphysical_vert:Mg,meshphysical_frag:Tg,meshtoon_vert:Ag,meshtoon_frag:Lg,points_vert:Rg,points_frag:Cg,shadow_vert:Dg,shadow_frag:Pg,sprite_vert:Ig,sprite_frag:Ng},be={common:{diffuse:{value:new Ye(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new rt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new rt},normalScale:{value:new Fe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ye(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ye(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0},uvTransform:{value:new rt}},sprite:{diffuse:{value:new Ye(16777215)},opacity:{value:1},center:{value:new Fe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new rt},alphaMap:{value:null},alphaMapTransform:{value:new rt},alphaTest:{value:0}}},On={basic:{uniforms:xn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.fog]),vertexShader:nt.meshbasic_vert,fragmentShader:nt.meshbasic_frag},lambert:{uniforms:xn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Ye(0)}}]),vertexShader:nt.meshlambert_vert,fragmentShader:nt.meshlambert_frag},phong:{uniforms:xn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Ye(0)},specular:{value:new Ye(1118481)},shininess:{value:30}}]),vertexShader:nt.meshphong_vert,fragmentShader:nt.meshphong_frag},standard:{uniforms:xn([be.common,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.roughnessmap,be.metalnessmap,be.fog,be.lights,{emissive:{value:new Ye(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag},toon:{uniforms:xn([be.common,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.gradientmap,be.fog,be.lights,{emissive:{value:new Ye(0)}}]),vertexShader:nt.meshtoon_vert,fragmentShader:nt.meshtoon_frag},matcap:{uniforms:xn([be.common,be.bumpmap,be.normalmap,be.displacementmap,be.fog,{matcap:{value:null}}]),vertexShader:nt.meshmatcap_vert,fragmentShader:nt.meshmatcap_frag},points:{uniforms:xn([be.points,be.fog]),vertexShader:nt.points_vert,fragmentShader:nt.points_frag},dashed:{uniforms:xn([be.common,be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:nt.linedashed_vert,fragmentShader:nt.linedashed_frag},depth:{uniforms:xn([be.common,be.displacementmap]),vertexShader:nt.depth_vert,fragmentShader:nt.depth_frag},normal:{uniforms:xn([be.common,be.bumpmap,be.normalmap,be.displacementmap,{opacity:{value:1}}]),vertexShader:nt.meshnormal_vert,fragmentShader:nt.meshnormal_frag},sprite:{uniforms:xn([be.sprite,be.fog]),vertexShader:nt.sprite_vert,fragmentShader:nt.sprite_frag},background:{uniforms:{uvTransform:{value:new rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:nt.background_vert,fragmentShader:nt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:nt.backgroundCube_vert,fragmentShader:nt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:nt.cube_vert,fragmentShader:nt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:nt.equirect_vert,fragmentShader:nt.equirect_frag},distanceRGBA:{uniforms:xn([be.common,be.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:nt.distanceRGBA_vert,fragmentShader:nt.distanceRGBA_frag},shadow:{uniforms:xn([be.lights,be.fog,{color:{value:new Ye(0)},opacity:{value:1}}]),vertexShader:nt.shadow_vert,fragmentShader:nt.shadow_frag}};On.physical={uniforms:xn([On.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new rt},clearcoatNormalScale:{value:new Fe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new rt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new rt},sheen:{value:0},sheenColor:{value:new Ye(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new rt},transmissionSamplerSize:{value:new Fe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new rt},attenuationDistance:{value:0},attenuationColor:{value:new Ye(0)},specularColor:{value:new Ye(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new rt},anisotropyVector:{value:new Fe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new rt}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag};const Ha={r:0,b:0,g:0};function Fg(r,e,t,n,i,s,a){const o=new Ye(0);let l=s===!0?0:1,c,u,h=null,f=0,p=null;function _(m,d){let b=!1,v=d.isScene===!0?d.background:null;v&&v.isTexture&&(v=(d.backgroundBlurriness>0?t:e).get(v)),v===null?g(o,l):v&&v.isColor&&(g(v,1),b=!0);const x=r.xr.getEnvironmentBlendMode();x==="additive"?n.buffers.color.setClear(0,0,0,1,a):x==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(r.autoClear||b)&&r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil),v&&(v.isCubeTexture||v.mapping===Co)?(u===void 0&&(u=new Sn(new ba(1,1,1),new wi({name:"BackgroundCubeMaterial",uniforms:ys(On.backgroundCube.uniforms),vertexShader:On.backgroundCube.vertexShader,fragmentShader:On.backgroundCube.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(y,M,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),u.material.uniforms.envMap.value=v,u.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=d.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,u.material.toneMapped=pt.getTransfer(v.colorSpace)!==Rt,(h!==v||f!==v.version||p!==r.toneMapping)&&(u.material.needsUpdate=!0,h=v,f=v.version,p=r.toneMapping),u.layers.enableAll(),m.unshift(u,u.geometry,u.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new Sn(new Fo(2,2),new wi({name:"BackgroundMaterial",uniforms:ys(On.background.uniforms),vertexShader:On.background.vertexShader,fragmentShader:On.background.fragmentShader,side:ui,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,c.material.toneMapped=pt.getTransfer(v.colorSpace)!==Rt,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||f!==v.version||p!==r.toneMapping)&&(c.material.needsUpdate=!0,h=v,f=v.version,p=r.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null))}function g(m,d){m.getRGB(Ha,Fh(r)),n.buffers.color.setClear(Ha.r,Ha.g,Ha.b,d,a)}return{getClearColor:function(){return o},setClearColor:function(m,d=1){o.set(m),l=d,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,g(o,l)},render:_}}function Og(r,e,t,n){const i=r.getParameter(r.MAX_VERTEX_ATTRIBS),s=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||s!==null,o={},l=m(null);let c=l,u=!1;function h(I,H,Z,J,ce){let ie=!1;if(a){const se=g(J,Z,H);c!==se&&(c=se,p(c.object)),ie=d(I,J,Z,ce),ie&&b(I,J,Z,ce)}else{const se=H.wireframe===!0;(c.geometry!==J.id||c.program!==Z.id||c.wireframe!==se)&&(c.geometry=J.id,c.program=Z.id,c.wireframe=se,ie=!0)}ce!==null&&t.update(ce,r.ELEMENT_ARRAY_BUFFER),(ie||u)&&(u=!1,N(I,H,Z,J),ce!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(ce).buffer))}function f(){return n.isWebGL2?r.createVertexArray():s.createVertexArrayOES()}function p(I){return n.isWebGL2?r.bindVertexArray(I):s.bindVertexArrayOES(I)}function _(I){return n.isWebGL2?r.deleteVertexArray(I):s.deleteVertexArrayOES(I)}function g(I,H,Z){const J=Z.wireframe===!0;let ce=o[I.id];ce===void 0&&(ce={},o[I.id]=ce);let ie=ce[H.id];ie===void 0&&(ie={},ce[H.id]=ie);let se=ie[J];return se===void 0&&(se=m(f()),ie[J]=se),se}function m(I){const H=[],Z=[],J=[];for(let ce=0;ce<i;ce++)H[ce]=0,Z[ce]=0,J[ce]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:H,enabledAttributes:Z,attributeDivisors:J,object:I,attributes:{},index:null}}function d(I,H,Z,J){const ce=c.attributes,ie=H.attributes;let se=0;const me=Z.getAttributes();for(const ve in me)if(me[ve].location>=0){const ae=ce[ve];let we=ie[ve];if(we===void 0&&(ve==="instanceMatrix"&&I.instanceMatrix&&(we=I.instanceMatrix),ve==="instanceColor"&&I.instanceColor&&(we=I.instanceColor)),ae===void 0||ae.attribute!==we||we&&ae.data!==we.data)return!0;se++}return c.attributesNum!==se||c.index!==J}function b(I,H,Z,J){const ce={},ie=H.attributes;let se=0;const me=Z.getAttributes();for(const ve in me)if(me[ve].location>=0){let ae=ie[ve];ae===void 0&&(ve==="instanceMatrix"&&I.instanceMatrix&&(ae=I.instanceMatrix),ve==="instanceColor"&&I.instanceColor&&(ae=I.instanceColor));const we={};we.attribute=ae,ae&&ae.data&&(we.data=ae.data),ce[ve]=we,se++}c.attributes=ce,c.attributesNum=se,c.index=J}function v(){const I=c.newAttributes;for(let H=0,Z=I.length;H<Z;H++)I[H]=0}function x(I){y(I,0)}function y(I,H){const Z=c.newAttributes,J=c.enabledAttributes,ce=c.attributeDivisors;Z[I]=1,J[I]===0&&(r.enableVertexAttribArray(I),J[I]=1),ce[I]!==H&&((n.isWebGL2?r:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](I,H),ce[I]=H)}function M(){const I=c.newAttributes,H=c.enabledAttributes;for(let Z=0,J=H.length;Z<J;Z++)H[Z]!==I[Z]&&(r.disableVertexAttribArray(Z),H[Z]=0)}function T(I,H,Z,J,ce,ie,se){se===!0?r.vertexAttribIPointer(I,H,Z,ce,ie):r.vertexAttribPointer(I,H,Z,J,ce,ie)}function N(I,H,Z,J){if(n.isWebGL2===!1&&(I.isInstancedMesh||J.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;v();const ce=J.attributes,ie=Z.getAttributes(),se=H.defaultAttributeValues;for(const me in ie){const ve=ie[me];if(ve.location>=0){let Q=ce[me];if(Q===void 0&&(me==="instanceMatrix"&&I.instanceMatrix&&(Q=I.instanceMatrix),me==="instanceColor"&&I.instanceColor&&(Q=I.instanceColor)),Q!==void 0){const ae=Q.normalized,we=Q.itemSize,Pe=t.get(Q);if(Pe===void 0)continue;const _e=Pe.buffer,qe=Pe.type,We=Pe.bytesPerElement,Ue=n.isWebGL2===!0&&(qe===r.INT||qe===r.UNSIGNED_INT||Q.gpuType===Js);if(Q.isInterleavedBufferAttribute){const $e=Q.data,X=$e.stride,Dt=Q.offset;if($e.isInstancedInterleavedBuffer){for(let Ce=0;Ce<ve.locationSize;Ce++)y(ve.location+Ce,$e.meshPerAttribute);I.isInstancedMesh!==!0&&J._maxInstanceCount===void 0&&(J._maxInstanceCount=$e.meshPerAttribute*$e.count)}else for(let Ce=0;Ce<ve.locationSize;Ce++)x(ve.location+Ce);r.bindBuffer(r.ARRAY_BUFFER,_e);for(let Ce=0;Ce<ve.locationSize;Ce++)T(ve.location+Ce,we/ve.locationSize,qe,ae,X*We,(Dt+we/ve.locationSize*Ce)*We,Ue)}else{if(Q.isInstancedBufferAttribute){for(let $e=0;$e<ve.locationSize;$e++)y(ve.location+$e,Q.meshPerAttribute);I.isInstancedMesh!==!0&&J._maxInstanceCount===void 0&&(J._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let $e=0;$e<ve.locationSize;$e++)x(ve.location+$e);r.bindBuffer(r.ARRAY_BUFFER,_e);for(let $e=0;$e<ve.locationSize;$e++)T(ve.location+$e,we/ve.locationSize,qe,ae,we*We,we/ve.locationSize*$e*We,Ue)}}else if(se!==void 0){const ae=se[me];if(ae!==void 0)switch(ae.length){case 2:r.vertexAttrib2fv(ve.location,ae);break;case 3:r.vertexAttrib3fv(ve.location,ae);break;case 4:r.vertexAttrib4fv(ve.location,ae);break;default:r.vertexAttrib1fv(ve.location,ae)}}}}M()}function w(){U();for(const I in o){const H=o[I];for(const Z in H){const J=H[Z];for(const ce in J)_(J[ce].object),delete J[ce];delete H[Z]}delete o[I]}}function A(I){if(o[I.id]===void 0)return;const H=o[I.id];for(const Z in H){const J=H[Z];for(const ce in J)_(J[ce].object),delete J[ce];delete H[Z]}delete o[I.id]}function k(I){for(const H in o){const Z=o[H];if(Z[I.id]===void 0)continue;const J=Z[I.id];for(const ce in J)_(J[ce].object),delete J[ce];delete Z[I.id]}}function U(){W(),u=!0,c!==l&&(c=l,p(c.object))}function W(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:h,reset:U,resetDefaultState:W,dispose:w,releaseStatesOfGeometry:A,releaseStatesOfProgram:k,initAttributes:v,enableAttribute:x,disableUnusedAttributes:M}}function Ug(r,e,t,n){const i=n.isWebGL2;let s;function a(u){s=u}function o(u,h){r.drawArrays(s,u,h),t.update(h,s,1)}function l(u,h,f){if(f===0)return;let p,_;if(i)p=r,_="drawArraysInstanced";else if(p=e.get("ANGLE_instanced_arrays"),_="drawArraysInstancedANGLE",p===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[_](s,u,h,f),t.update(h,s,f)}function c(u,h,f){if(f===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let _=0;_<f;_++)this.render(u[_],h[_]);else{p.multiDrawArraysWEBGL(s,u,0,h,0,f);let _=0;for(let g=0;g<f;g++)_+=h[g];t.update(_,s,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function Bg(r,e,t){let n;function i(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){const T=e.get("EXT_texture_filter_anisotropic");n=r.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function s(T){if(T==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const a=typeof WebGL2RenderingContext<"u"&&r.constructor.name==="WebGL2RenderingContext";let o=t.precision!==void 0?t.precision:"highp";const l=s(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);const c=a||e.has("WEBGL_draw_buffers"),u=t.logarithmicDepthBuffer===!0,h=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),f=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=r.getParameter(r.MAX_TEXTURE_SIZE),_=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),g=r.getParameter(r.MAX_VERTEX_ATTRIBS),m=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),d=r.getParameter(r.MAX_VARYING_VECTORS),b=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),v=f>0,x=a||e.has("OES_texture_float"),y=v&&x,M=a?r.getParameter(r.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:i,getMaxPrecision:s,precision:o,logarithmicDepthBuffer:u,maxTextures:h,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:_,maxAttributes:g,maxVertexUniforms:m,maxVaryings:d,maxFragmentUniforms:b,vertexTextures:v,floatFragmentTextures:x,floatVertexTextures:y,maxSamples:M}}function zg(r){const e=this;let t=null,n=0,i=!1,s=!1;const a=new bi,o=new rt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){const p=h.length!==0||f||n!==0||i;return i=f,n=h.length,p},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,f){t=u(h,f,0)},this.setState=function(h,f,p){const _=h.clippingPlanes,g=h.clipIntersection,m=h.clipShadows,d=r.get(h);if(!i||_===null||_.length===0||s&&!m)s?u(null):c();else{const b=s?0:n,v=b*4;let x=d.clippingState||null;l.value=x,x=u(_,f,v,p);for(let y=0;y!==v;++y)x[y]=t[y];d.clippingState=x,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,f,p,_){const g=h!==null?h.length:0;let m=null;if(g!==0){if(m=l.value,_!==!0||m===null){const d=p+g*4,b=f.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<d)&&(m=new Float32Array(d));for(let v=0,x=p;v!==g;++v,x+=4)a.copy(h[v]).applyMatrix4(b,o),a.normal.toArray(m,x),m[x+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function kg(r){let e=new WeakMap;function t(a,o){return o===xo?a.mapping=_s:o===Gl&&(a.mapping=gs),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===xo||o===Gl)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Jp(l.height/2);return c.fromEquirectangularTexture(r,a),e.set(a,c),a.addEventListener("dispose",i),t(c.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}class xa extends Oh{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-e,a=n+e,o=i+t,l=i-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const cs=4,Vu=[.125,.215,.35,.446,.526,.582],gr=20,dl=new xa,Hu=new Ye;let pl=null,ml=0,_l=0;const mr=(1+Math.sqrt(5))/2,Kr=1/mr,Gu=[new C(1,1,1),new C(-1,1,1),new C(1,1,-1),new C(-1,1,-1),new C(0,mr,Kr),new C(0,mr,-Kr),new C(Kr,0,mr),new C(-Kr,0,mr),new C(mr,Kr,0),new C(-mr,Kr,0)];class Wu{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){pl=this._renderer.getRenderTarget(),ml=this._renderer.getActiveCubeFace(),_l=this._renderer.getActiveMipmapLevel(),this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ju(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=qu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(pl,ml,_l),e.scissorTest=!1,Ga(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===_s||e.mapping===gs?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),pl=this._renderer.getRenderTarget(),ml=this._renderer.getActiveCubeFace(),_l=this._renderer.getActiveMipmapLevel();const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Rn,minFilter:Rn,generateMipmaps:!1,type:fa,format:fn,colorSpace:Kt,depthBuffer:!1},i=Xu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Xu(e,t,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Vg(s)),this._blurMaterial=Hg(s,e,t)}return i}_compileMaterial(e){const t=new Sn(this._lodPlanes[0],e);this._renderer.compile(t,dl)}_sceneToCubeUV(e,t,n,i){const o=new yn(90,1,t,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(Hu),u.toneMapping=er,u.autoClear=!1;const p=new Zi({name:"PMREM.Background",side:Mn,depthWrite:!1,depthTest:!1}),_=new Sn(new ba,p);let g=!1;const m=e.background;m?m.isColor&&(p.color.copy(m),e.background=null,g=!0):(p.color.copy(Hu),g=!0);for(let d=0;d<6;d++){const b=d%3;b===0?(o.up.set(0,l[d],0),o.lookAt(c[d],0,0)):b===1?(o.up.set(0,0,l[d]),o.lookAt(0,c[d],0)):(o.up.set(0,l[d],0),o.lookAt(0,0,c[d]));const v=this._cubeSize;Ga(i,b*v,d>2?v:0,v,v),u.setRenderTarget(i),g&&u.render(_,o),u.render(e,o)}_.geometry.dispose(),_.material.dispose(),u.toneMapping=f,u.autoClear=h,e.background=m}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===_s||e.mapping===gs;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=ju()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=qu());const s=i?this._cubemapMaterial:this._equirectMaterial,a=new Sn(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;const l=this._cubeSize;Ga(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,dl)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let i=1;i<this._lodPlanes.length;i++){const s=Math.sqrt(this._sigmas[i]*this._sigmas[i]-this._sigmas[i-1]*this._sigmas[i-1]),a=Gu[(i-1)%Gu.length];this._blur(e,i-1,i,s,a)}t.autoClear=n}_blur(e,t,n,i,s){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",s),this._halfBlur(a,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,h=new Sn(this._lodPlanes[i],c),f=c.uniforms,p=this._sizeLods[n]-1,_=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*gr-1),g=s/_,m=isFinite(s)?1+Math.floor(u*g):gr;m>gr&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${gr}`);const d=[];let b=0;for(let T=0;T<gr;++T){const N=T/g,w=Math.exp(-N*N/2);d.push(w),T===0?b+=w:T<m&&(b+=2*w)}for(let T=0;T<d.length;T++)d[T]=d[T]/b;f.envMap.value=e.texture,f.samples.value=m,f.weights.value=d,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:v}=this;f.dTheta.value=_,f.mipInt.value=v-n;const x=this._sizeLods[i],y=3*x*(i>v-cs?i-v+cs:0),M=4*(this._cubeSize-x);Ga(t,y,M,3*x,2*x),l.setRenderTarget(t),l.render(h,dl)}}function Vg(r){const e=[],t=[],n=[];let i=r;const s=r-cs+1+Vu.length;for(let a=0;a<s;a++){const o=Math.pow(2,i);t.push(o);let l=1/o;a>r-cs?l=Vu[a-r+cs-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),u=-c,h=1+c,f=[u,u,h,u,h,h,u,u,h,h,u,h],p=6,_=6,g=3,m=2,d=1,b=new Float32Array(g*_*p),v=new Float32Array(m*_*p),x=new Float32Array(d*_*p);for(let M=0;M<p;M++){const T=M%3*2/3-1,N=M>2?0:-1,w=[T,N,0,T+2/3,N,0,T+2/3,N+1,0,T,N,0,T+2/3,N+1,0,T,N+1,0];b.set(w,g*_*M),v.set(f,m*_*M);const A=[M,M,M,M,M,M];x.set(A,d*_*M)}const y=new Tn;y.setAttribute("position",new $t(b,g)),y.setAttribute("uv",new $t(v,m)),y.setAttribute("faceIndex",new $t(x,d)),e.push(y),i>cs&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Xu(r,e,t){const n=new nr(r,e,t);return n.texture.mapping=Co,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ga(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function Hg(r,e,t){const n=new Float32Array(gr),i=new C(0,1,0);return new wi({name:"SphericalGaussianBlur",defines:{n:gr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:xc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function qu(){return new wi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:xc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function ju(){return new wi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:xc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Qi,depthTest:!1,depthWrite:!1})}function xc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Gg(r){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===xo||l===Gl,u=l===_s||l===gs;if(c||u)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let h=e.get(o);return t===null&&(t=new Wu(r)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),e.set(o,h),h.texture}else{if(e.has(o))return e.get(o).texture;{const h=o.image;if(c&&h&&h.height>0||u&&h&&i(h)){t===null&&(t=new Wu(r));const f=c?t.fromEquirectangular(o):t.fromCubemap(o);return e.set(o,f),o.addEventListener("dispose",s),f.texture}else return null}}}return o}function i(o){let l=0;const c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function s(o){const l=o.target;l.removeEventListener("dispose",s);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Wg(r){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?t("EXT_color_buffer_float"):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){const i=t(n);return i===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Xg(r,e,t,n){const i={},s=new WeakMap;function a(h){const f=h.target;f.index!==null&&e.remove(f.index);for(const _ in f.attributes)e.remove(f.attributes[_]);for(const _ in f.morphAttributes){const g=f.morphAttributes[_];for(let m=0,d=g.length;m<d;m++)e.remove(g[m])}f.removeEventListener("dispose",a),delete i[f.id];const p=s.get(f);p&&(e.remove(p),s.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return i[f.id]===!0||(f.addEventListener("dispose",a),i[f.id]=!0,t.memory.geometries++),f}function l(h){const f=h.attributes;for(const _ in f)e.update(f[_],r.ARRAY_BUFFER);const p=h.morphAttributes;for(const _ in p){const g=p[_];for(let m=0,d=g.length;m<d;m++)e.update(g[m],r.ARRAY_BUFFER)}}function c(h){const f=[],p=h.index,_=h.attributes.position;let g=0;if(p!==null){const b=p.array;g=p.version;for(let v=0,x=b.length;v<x;v+=3){const y=b[v+0],M=b[v+1],T=b[v+2];f.push(y,M,M,T,T,y)}}else if(_!==void 0){const b=_.array;g=_.version;for(let v=0,x=b.length/3-1;v<x;v+=3){const y=v+0,M=v+1,T=v+2;f.push(y,M,M,T,T,y)}}else return;const m=new(Ah(f)?Nh:Ih)(f,1);m.version=g;const d=s.get(h);d&&e.remove(d),s.set(h,m)}function u(h){const f=s.get(h);if(f){const p=h.index;p!==null&&f.version<p.version&&c(h)}else c(h);return s.get(h)}return{get:o,update:l,getWireframeAttribute:u}}function qg(r,e,t,n){const i=n.isWebGL2;let s;function a(p){s=p}let o,l;function c(p){o=p.type,l=p.bytesPerElement}function u(p,_){r.drawElements(s,_,o,p*l),t.update(_,s,1)}function h(p,_,g){if(g===0)return;let m,d;if(i)m=r,d="drawElementsInstanced";else if(m=e.get("ANGLE_instanced_arrays"),d="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[d](s,_,o,p*l,g),t.update(_,s,g)}function f(p,_,g){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<g;d++)this.render(p[d]/l,_[d]);else{m.multiDrawElementsWEBGL(s,_,0,o,p,0,g);let d=0;for(let b=0;b<g;b++)d+=_[b];t.update(d,s,1)}}this.setMode=a,this.setIndex=c,this.render=u,this.renderInstances=h,this.renderMultiDraw=f}function jg(r){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case r.TRIANGLES:t.triangles+=o*(s/3);break;case r.LINES:t.lines+=o*(s/2);break;case r.LINE_STRIP:t.lines+=o*(s-1);break;case r.LINE_LOOP:t.lines+=o*s;break;case r.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Yg(r,e){return r[0]-e[0]}function $g(r,e){return Math.abs(e[1])-Math.abs(r[1])}function Kg(r,e,t){const n={},i=new Float32Array(8),s=new WeakMap,a=new mt,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,u,h){const f=c.morphTargetInfluences;if(e.isWebGL2===!0){const _=u.morphAttributes.position||u.morphAttributes.normal||u.morphAttributes.color,g=_!==void 0?_.length:0;let m=s.get(u);if(m===void 0||m.count!==g){let H=function(){W.dispose(),s.delete(u),u.removeEventListener("dispose",H)};var p=H;m!==void 0&&m.texture.dispose();const v=u.morphAttributes.position!==void 0,x=u.morphAttributes.normal!==void 0,y=u.morphAttributes.color!==void 0,M=u.morphAttributes.position||[],T=u.morphAttributes.normal||[],N=u.morphAttributes.color||[];let w=0;v===!0&&(w=1),x===!0&&(w=2),y===!0&&(w=3);let A=u.attributes.position.count*w,k=1;A>e.maxTextureSize&&(k=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);const U=new Float32Array(A*k*4*g),W=new Ch(U,A,k,g);W.type=En,W.needsUpdate=!0;const I=w*4;for(let Z=0;Z<g;Z++){const J=M[Z],ce=T[Z],ie=N[Z],se=A*k*4*Z;for(let me=0;me<J.count;me++){const ve=me*I;v===!0&&(a.fromBufferAttribute(J,me),U[se+ve+0]=a.x,U[se+ve+1]=a.y,U[se+ve+2]=a.z,U[se+ve+3]=0),x===!0&&(a.fromBufferAttribute(ce,me),U[se+ve+4]=a.x,U[se+ve+5]=a.y,U[se+ve+6]=a.z,U[se+ve+7]=0),y===!0&&(a.fromBufferAttribute(ie,me),U[se+ve+8]=a.x,U[se+ve+9]=a.y,U[se+ve+10]=a.z,U[se+ve+11]=ie.itemSize===4?a.w:1)}}m={count:g,texture:W,size:new Fe(A,k)},s.set(u,m),u.addEventListener("dispose",H)}let d=0;for(let v=0;v<f.length;v++)d+=f[v];const b=u.morphTargetsRelative?1:1-d;h.getUniforms().setValue(r,"morphTargetBaseInfluence",b),h.getUniforms().setValue(r,"morphTargetInfluences",f),h.getUniforms().setValue(r,"morphTargetsTexture",m.texture,t),h.getUniforms().setValue(r,"morphTargetsTextureSize",m.size)}else{const _=f===void 0?0:f.length;let g=n[u.id];if(g===void 0||g.length!==_){g=[];for(let x=0;x<_;x++)g[x]=[x,0];n[u.id]=g}for(let x=0;x<_;x++){const y=g[x];y[0]=x,y[1]=f[x]}g.sort($g);for(let x=0;x<8;x++)x<_&&g[x][1]?(o[x][0]=g[x][0],o[x][1]=g[x][1]):(o[x][0]=Number.MAX_SAFE_INTEGER,o[x][1]=0);o.sort(Yg);const m=u.morphAttributes.position,d=u.morphAttributes.normal;let b=0;for(let x=0;x<8;x++){const y=o[x],M=y[0],T=y[1];M!==Number.MAX_SAFE_INTEGER&&T?(m&&u.getAttribute("morphTarget"+x)!==m[M]&&u.setAttribute("morphTarget"+x,m[M]),d&&u.getAttribute("morphNormal"+x)!==d[M]&&u.setAttribute("morphNormal"+x,d[M]),i[x]=T,b+=T):(m&&u.hasAttribute("morphTarget"+x)===!0&&u.deleteAttribute("morphTarget"+x),d&&u.hasAttribute("morphNormal"+x)===!0&&u.deleteAttribute("morphNormal"+x),i[x]=0)}const v=u.morphTargetsRelative?1:1-b;h.getUniforms().setValue(r,"morphTargetBaseInfluence",v),h.getUniforms().setValue(r,"morphTargetInfluences",i)}}return{update:l}}function Zg(r,e,t,n){let i=new WeakMap;function s(l){const c=n.render.frame,u=l.geometry,h=e.get(l,u);if(i.get(h)!==c&&(e.update(h),i.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),i.get(l)!==c&&(t.update(l.instanceMatrix,r.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,r.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;i.get(f)!==c&&(f.update(),i.set(f,c))}return h}function a(){i=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:s,dispose:a}}class zh extends hn{constructor(e,t,n,i,s,a,o,l,c,u){if(u=u!==void 0?u:yr,u!==yr&&u!==vs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===yr&&(n=Bn),n===void 0&&u===vs&&(n=xr),super(null,i,s,a,o,l,u,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Ot,this.minFilter=l!==void 0?l:Ot,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const kh=new hn,Vh=new zh(1,1);Vh.compareFunction=Mh;const Hh=new Ch,Gh=new Op,Wh=new Uh,Yu=[],$u=[],Ku=new Float32Array(16),Zu=new Float32Array(9),Ju=new Float32Array(4);function Ts(r,e,t){const n=r[0];if(n<=0||n>0)return r;const i=e*t;let s=Yu[i];if(s===void 0&&(s=new Float32Array(i),Yu[i]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function Jt(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function Qt(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function Oo(r,e){let t=$u[e];t===void 0&&(t=new Int32Array(e),$u[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Jg(r,e){const t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Qg(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Jt(t,e))return;r.uniform2fv(this.addr,e),Qt(t,e)}}function ev(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Jt(t,e))return;r.uniform3fv(this.addr,e),Qt(t,e)}}function tv(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Jt(t,e))return;r.uniform4fv(this.addr,e),Qt(t,e)}}function nv(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(Jt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),Qt(t,e)}else{if(Jt(t,n))return;Ju.set(n),r.uniformMatrix2fv(this.addr,!1,Ju),Qt(t,n)}}function iv(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(Jt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),Qt(t,e)}else{if(Jt(t,n))return;Zu.set(n),r.uniformMatrix3fv(this.addr,!1,Zu),Qt(t,n)}}function rv(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(Jt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),Qt(t,e)}else{if(Jt(t,n))return;Ku.set(n),r.uniformMatrix4fv(this.addr,!1,Ku),Qt(t,n)}}function sv(r,e){const t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function av(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Jt(t,e))return;r.uniform2iv(this.addr,e),Qt(t,e)}}function ov(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Jt(t,e))return;r.uniform3iv(this.addr,e),Qt(t,e)}}function lv(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Jt(t,e))return;r.uniform4iv(this.addr,e),Qt(t,e)}}function cv(r,e){const t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function uv(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Jt(t,e))return;r.uniform2uiv(this.addr,e),Qt(t,e)}}function fv(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Jt(t,e))return;r.uniform3uiv(this.addr,e),Qt(t,e)}}function hv(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Jt(t,e))return;r.uniform4uiv(this.addr,e),Qt(t,e)}}function dv(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);const s=this.type===r.SAMPLER_2D_SHADOW?Vh:kh;t.setTexture2D(e||s,i)}function pv(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Gh,i)}function mv(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||Wh,i)}function _v(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Hh,i)}function gv(r){switch(r){case 5126:return Jg;case 35664:return Qg;case 35665:return ev;case 35666:return tv;case 35674:return nv;case 35675:return iv;case 35676:return rv;case 5124:case 35670:return sv;case 35667:case 35671:return av;case 35668:case 35672:return ov;case 35669:case 35673:return lv;case 5125:return cv;case 36294:return uv;case 36295:return fv;case 36296:return hv;case 35678:case 36198:case 36298:case 36306:case 35682:return dv;case 35679:case 36299:case 36307:return pv;case 35680:case 36300:case 36308:case 36293:return mv;case 36289:case 36303:case 36311:case 36292:return _v}}function vv(r,e){r.uniform1fv(this.addr,e)}function bv(r,e){const t=Ts(e,this.size,2);r.uniform2fv(this.addr,t)}function xv(r,e){const t=Ts(e,this.size,3);r.uniform3fv(this.addr,t)}function yv(r,e){const t=Ts(e,this.size,4);r.uniform4fv(this.addr,t)}function wv(r,e){const t=Ts(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function Ev(r,e){const t=Ts(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function Sv(r,e){const t=Ts(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function Mv(r,e){r.uniform1iv(this.addr,e)}function Tv(r,e){r.uniform2iv(this.addr,e)}function Av(r,e){r.uniform3iv(this.addr,e)}function Lv(r,e){r.uniform4iv(this.addr,e)}function Rv(r,e){r.uniform1uiv(this.addr,e)}function Cv(r,e){r.uniform2uiv(this.addr,e)}function Dv(r,e){r.uniform3uiv(this.addr,e)}function Pv(r,e){r.uniform4uiv(this.addr,e)}function Iv(r,e,t){const n=this.cache,i=e.length,s=Oo(t,i);Jt(n,s)||(r.uniform1iv(this.addr,s),Qt(n,s));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||kh,s[a])}function Nv(r,e,t){const n=this.cache,i=e.length,s=Oo(t,i);Jt(n,s)||(r.uniform1iv(this.addr,s),Qt(n,s));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||Gh,s[a])}function Fv(r,e,t){const n=this.cache,i=e.length,s=Oo(t,i);Jt(n,s)||(r.uniform1iv(this.addr,s),Qt(n,s));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||Wh,s[a])}function Ov(r,e,t){const n=this.cache,i=e.length,s=Oo(t,i);Jt(n,s)||(r.uniform1iv(this.addr,s),Qt(n,s));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||Hh,s[a])}function Uv(r){switch(r){case 5126:return vv;case 35664:return bv;case 35665:return xv;case 35666:return yv;case 35674:return wv;case 35675:return Ev;case 35676:return Sv;case 5124:case 35670:return Mv;case 35667:case 35671:return Tv;case 35668:case 35672:return Av;case 35669:case 35673:return Lv;case 5125:return Rv;case 36294:return Cv;case 36295:return Dv;case 36296:return Pv;case 35678:case 36198:case 36298:case 36306:case 35682:return Iv;case 35679:case 36299:case 36307:return Nv;case 35680:case 36300:case 36308:case 36293:return Fv;case 36289:case 36303:case 36311:case 36292:return Ov}}class Bv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=gv(t.type)}}class zv{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Uv(t.type)}}class kv{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let s=0,a=i.length;s!==a;++s){const o=i[s];o.setValue(e,t[o.id],n)}}}const gl=/(\w+)(\])?(\[|\.)?/g;function Qu(r,e){r.seq.push(e),r.map[e.id]=e}function Vv(r,e,t){const n=r.name,i=n.length;for(gl.lastIndex=0;;){const s=gl.exec(n),a=gl.lastIndex;let o=s[1];const l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Qu(t,c===void 0?new Bv(o,r,e):new zv(o,r,e));break}else{let h=t.map[o];h===void 0&&(h=new kv(o),Qu(t,h)),t=h}}}class vo{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=e.getActiveUniform(t,i),a=e.getUniformLocation(t,s.name);Vv(s,a,this)}}setValue(e,t,n,i){const s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,a=t.length;s!==a;++s){const o=t[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,s=e.length;i!==s;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function ef(r,e,t){const n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}const Hv=37297;let Gv=0;function Wv(r,e){const t=r.split(`
`),n=[],i=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=i;a<s;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function Xv(r){const e=pt.getPrimaries(pt.workingColorSpace),t=pt.getPrimaries(r);let n;switch(e===t?n="":e===So&&t===Eo?n="LinearDisplayP3ToLinearSRGB":e===Eo&&t===So&&(n="LinearSRGBToLinearDisplayP3"),r){case Kt:case Io:return[n,"LinearTransferOETF"];case Ut:case gc:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",r),[n,"LinearTransferOETF"]}}function tf(r,e,t){const n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";const s=/ERROR: 0:(\d+)/.exec(i);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+Wv(r.getShaderSource(e),a)}else return i}function qv(r,e){const t=Xv(e);return`vec4 ${r}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function jv(r,e){let t;switch(e){case $d:t="Linear";break;case Kd:t="Reinhard";break;case Zd:t="OptimizedCineon";break;case Jd:t="ACESFilmic";break;case Qd:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Yv(r){return[r.extensionDerivatives||r.envMapCubeUVHeight||r.bumpMap||r.normalMapTangentSpace||r.clearcoatNormalMap||r.flatShading||r.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(r.extensionFragDepth||r.logarithmicDepthBuffer)&&r.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",r.extensionDrawBuffers&&r.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(r.extensionShaderTextureLOD||r.envMap||r.transmission)&&r.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter($s).join(`
`)}function $v(r){const e=[];for(const t in r){const n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Kv(r,e){const t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=r.getActiveAttrib(e,i),a=s.name;let o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:r.getAttribLocation(e,a),locationSize:o}}return t}function $s(r){return r!==""}function nf(r,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function rf(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Zv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Kl(r){return r.replace(Zv,Qv)}const Jv=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Qv(r,e){let t=nt[e];if(t===void 0){const n=Jv.get(e);if(n!==void 0)t=nt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Kl(t)}const e0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function sf(r){return r.replace(e0,t0)}function t0(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function af(r){let e="precision "+r.precision+` float;
precision `+r.precision+" int;";return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function n0(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===dh?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===ph?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===Ni&&(e="SHADOWMAP_TYPE_VSM"),e}function i0(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case _s:case gs:e="ENVMAP_TYPE_CUBE";break;case Co:e="ENVMAP_TYPE_CUBE_UV";break}return e}function r0(r){let e="ENVMAP_MODE_REFLECTION";if(r.envMap)switch(r.envMapMode){case gs:e="ENVMAP_MODE_REFRACTION";break}return e}function s0(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case pc:e="ENVMAP_BLENDING_MULTIPLY";break;case jd:e="ENVMAP_BLENDING_MIX";break;case Yd:e="ENVMAP_BLENDING_ADD";break}return e}function a0(r){const e=r.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function o0(r,e,t,n){const i=r.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=n0(t),c=i0(t),u=r0(t),h=s0(t),f=a0(t),p=t.isWebGL2?"":Yv(t),_=$v(s),g=i.createProgram();let m,d,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter($s).join(`
`),m.length>0&&(m+=`
`),d=[p,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter($s).join(`
`),d.length>0&&(d+=`
`)):(m=[af(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($s).join(`
`),d=[p,af(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==er?"#define TONE_MAPPING":"",t.toneMapping!==er?nt.tonemapping_pars_fragment:"",t.toneMapping!==er?jv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",nt.colorspace_pars_fragment,qv("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter($s).join(`
`)),a=Kl(a),a=nf(a,t),a=rf(a,t),o=Kl(o),o=nf(o,t),o=rf(o,t),a=sf(a),o=sf(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=["precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===Eu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Eu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const v=b+m+a,x=b+d+o,y=ef(i,i.VERTEX_SHADER,v),M=ef(i,i.FRAGMENT_SHADER,x);i.attachShader(g,y),i.attachShader(g,M),t.index0AttributeName!==void 0?i.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(g,0,"position"),i.linkProgram(g);function T(k){if(r.debug.checkShaderErrors){const U=i.getProgramInfoLog(g).trim(),W=i.getShaderInfoLog(y).trim(),I=i.getShaderInfoLog(M).trim();let H=!0,Z=!0;if(i.getProgramParameter(g,i.LINK_STATUS)===!1)if(H=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,g,y,M);else{const J=tf(i,y,"vertex"),ce=tf(i,M,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(g,i.VALIDATE_STATUS)+`

Program Info Log: `+U+`
`+J+`
`+ce)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(W===""||I==="")&&(Z=!1);Z&&(k.diagnostics={runnable:H,programLog:U,vertexShader:{log:W,prefix:m},fragmentShader:{log:I,prefix:d}})}i.deleteShader(y),i.deleteShader(M),N=new vo(i,g),w=Kv(i,g)}let N;this.getUniforms=function(){return N===void 0&&T(this),N};let w;this.getAttributes=function(){return w===void 0&&T(this),w};let A=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=i.getProgramParameter(g,Hv)),A},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Gv++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=y,this.fragmentShader=M,this}let l0=0;class c0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new u0(e),t.set(e,n)),n}}class u0{constructor(e){this.id=l0++,this.code=e,this.usedTimes=0}}function f0(r,e,t,n,i,s,a){const o=new Dh,l=new c0,c=[],u=i.isWebGL2,h=i.logarithmicDepthBuffer,f=i.vertexTextures;let p=i.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(w){return w===0?"uv":`uv${w}`}function m(w,A,k,U,W){const I=U.fog,H=W.geometry,Z=w.isMeshStandardMaterial?U.environment:null,J=(w.isMeshStandardMaterial?t:e).get(w.envMap||Z),ce=J&&J.mapping===Co?J.image.height:null,ie=_[w.type];w.precision!==null&&(p=i.getMaxPrecision(w.precision),p!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",p,"instead."));const se=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,me=se!==void 0?se.length:0;let ve=0;H.morphAttributes.position!==void 0&&(ve=1),H.morphAttributes.normal!==void 0&&(ve=2),H.morphAttributes.color!==void 0&&(ve=3);let Q,ae,we,Pe;if(ie){const Wt=On[ie];Q=Wt.vertexShader,ae=Wt.fragmentShader}else Q=w.vertexShader,ae=w.fragmentShader,l.update(w),we=l.getVertexShaderID(w),Pe=l.getFragmentShaderID(w);const _e=r.getRenderTarget(),qe=W.isInstancedMesh===!0,We=W.isBatchedMesh===!0,Ue=!!w.map,$e=!!w.matcap,X=!!J,Dt=!!w.aoMap,Ce=!!w.lightMap,Ke=!!w.bumpMap,ke=!!w.normalMap,_t=!!w.displacementMap,Ze=!!w.emissiveMap,Ve=!!w.metalnessMap,st=!!w.roughnessMap,Lt=w.anisotropy>0,Pt=w.clearcoat>0,P=w.iridescence>0,E=w.sheen>0,q=w.transmission>0,le=Lt&&!!w.anisotropyMap,re=Pt&&!!w.clearcoatMap,he=Pt&&!!w.clearcoatNormalMap,Me=Pt&&!!w.clearcoatRoughnessMap,pe=P&&!!w.iridescenceMap,xe=P&&!!w.iridescenceThicknessMap,F=E&&!!w.sheenColorMap,de=E&&!!w.sheenRoughnessMap,ne=!!w.specularMap,Be=!!w.specularColorMap,Le=!!w.specularIntensityMap,De=q&&!!w.transmissionMap,Se=q&&!!w.thicknessMap,ye=!!w.gradientMap,Ge=!!w.alphaMap,O=w.alphaTest>0,ge=!!w.alphaHash,oe=!!w.extensions,ee=!!H.attributes.uv1,fe=!!H.attributes.uv2,Re=!!H.attributes.uv3;let tt=er;return w.toneMapped&&(_e===null||_e.isXRRenderTarget===!0)&&(tt=r.toneMapping),{isWebGL2:u,shaderID:ie,shaderType:w.type,shaderName:w.name,vertexShader:Q,fragmentShader:ae,defines:w.defines,customVertexShaderID:we,customFragmentShaderID:Pe,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:p,batching:We,instancing:qe,instancingColor:qe&&W.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:_e===null?r.outputColorSpace:_e.isXRRenderTarget===!0?_e.texture.colorSpace:Kt,map:Ue,matcap:$e,envMap:X,envMapMode:X&&J.mapping,envMapCubeUVHeight:ce,aoMap:Dt,lightMap:Ce,bumpMap:Ke,normalMap:ke,displacementMap:f&&_t,emissiveMap:Ze,normalMapObjectSpace:ke&&w.normalMapType===cp,normalMapTangentSpace:ke&&w.normalMapType===_c,metalnessMap:Ve,roughnessMap:st,anisotropy:Lt,anisotropyMap:le,clearcoat:Pt,clearcoatMap:re,clearcoatNormalMap:he,clearcoatRoughnessMap:Me,iridescence:P,iridescenceMap:pe,iridescenceThicknessMap:xe,sheen:E,sheenColorMap:F,sheenRoughnessMap:de,specularMap:ne,specularColorMap:Be,specularIntensityMap:Le,transmission:q,transmissionMap:De,thicknessMap:Se,gradientMap:ye,opaque:w.transparent===!1&&w.blending===hs,alphaMap:Ge,alphaTest:O,alphaHash:ge,combine:w.combine,mapUv:Ue&&g(w.map.channel),aoMapUv:Dt&&g(w.aoMap.channel),lightMapUv:Ce&&g(w.lightMap.channel),bumpMapUv:Ke&&g(w.bumpMap.channel),normalMapUv:ke&&g(w.normalMap.channel),displacementMapUv:_t&&g(w.displacementMap.channel),emissiveMapUv:Ze&&g(w.emissiveMap.channel),metalnessMapUv:Ve&&g(w.metalnessMap.channel),roughnessMapUv:st&&g(w.roughnessMap.channel),anisotropyMapUv:le&&g(w.anisotropyMap.channel),clearcoatMapUv:re&&g(w.clearcoatMap.channel),clearcoatNormalMapUv:he&&g(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Me&&g(w.clearcoatRoughnessMap.channel),iridescenceMapUv:pe&&g(w.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&g(w.iridescenceThicknessMap.channel),sheenColorMapUv:F&&g(w.sheenColorMap.channel),sheenRoughnessMapUv:de&&g(w.sheenRoughnessMap.channel),specularMapUv:ne&&g(w.specularMap.channel),specularColorMapUv:Be&&g(w.specularColorMap.channel),specularIntensityMapUv:Le&&g(w.specularIntensityMap.channel),transmissionMapUv:De&&g(w.transmissionMap.channel),thicknessMapUv:Se&&g(w.thicknessMap.channel),alphaMapUv:Ge&&g(w.alphaMap.channel),vertexTangents:!!H.attributes.tangent&&(ke||Lt),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!H.attributes.color&&H.attributes.color.itemSize===4,vertexUv1s:ee,vertexUv2s:fe,vertexUv3s:Re,pointsUvs:W.isPoints===!0&&!!H.attributes.uv&&(Ue||Ge),fog:!!I,useFog:w.fog===!0,fogExp2:I&&I.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:W.isSkinnedMesh===!0,morphTargets:H.morphAttributes.position!==void 0,morphNormals:H.morphAttributes.normal!==void 0,morphColors:H.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:ve,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:w.dithering,shadowMapEnabled:r.shadowMap.enabled&&k.length>0,shadowMapType:r.shadowMap.type,toneMapping:tt,useLegacyLights:r._useLegacyLights,decodeVideoTexture:Ue&&w.map.isVideoTexture===!0&&pt.getTransfer(w.map.colorSpace)===Rt,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===jn,flipSided:w.side===Mn,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionDerivatives:oe&&w.extensions.derivatives===!0,extensionFragDepth:oe&&w.extensions.fragDepth===!0,extensionDrawBuffers:oe&&w.extensions.drawBuffers===!0,extensionShaderTextureLOD:oe&&w.extensions.shaderTextureLOD===!0,rendererExtensionFragDepth:u||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:u||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:u||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()}}function d(w){const A=[];if(w.shaderID?A.push(w.shaderID):(A.push(w.customVertexShaderID),A.push(w.customFragmentShaderID)),w.defines!==void 0)for(const k in w.defines)A.push(k),A.push(w.defines[k]);return w.isRawShaderMaterial===!1&&(b(A,w),v(A,w),A.push(r.outputColorSpace)),A.push(w.customProgramCacheKey),A.join()}function b(w,A){w.push(A.precision),w.push(A.outputColorSpace),w.push(A.envMapMode),w.push(A.envMapCubeUVHeight),w.push(A.mapUv),w.push(A.alphaMapUv),w.push(A.lightMapUv),w.push(A.aoMapUv),w.push(A.bumpMapUv),w.push(A.normalMapUv),w.push(A.displacementMapUv),w.push(A.emissiveMapUv),w.push(A.metalnessMapUv),w.push(A.roughnessMapUv),w.push(A.anisotropyMapUv),w.push(A.clearcoatMapUv),w.push(A.clearcoatNormalMapUv),w.push(A.clearcoatRoughnessMapUv),w.push(A.iridescenceMapUv),w.push(A.iridescenceThicknessMapUv),w.push(A.sheenColorMapUv),w.push(A.sheenRoughnessMapUv),w.push(A.specularMapUv),w.push(A.specularColorMapUv),w.push(A.specularIntensityMapUv),w.push(A.transmissionMapUv),w.push(A.thicknessMapUv),w.push(A.combine),w.push(A.fogExp2),w.push(A.sizeAttenuation),w.push(A.morphTargetsCount),w.push(A.morphAttributeCount),w.push(A.numDirLights),w.push(A.numPointLights),w.push(A.numSpotLights),w.push(A.numSpotLightMaps),w.push(A.numHemiLights),w.push(A.numRectAreaLights),w.push(A.numDirLightShadows),w.push(A.numPointLightShadows),w.push(A.numSpotLightShadows),w.push(A.numSpotLightShadowsWithMaps),w.push(A.numLightProbes),w.push(A.shadowMapType),w.push(A.toneMapping),w.push(A.numClippingPlanes),w.push(A.numClipIntersection),w.push(A.depthPacking)}function v(w,A){o.disableAll(),A.isWebGL2&&o.enable(0),A.supportsVertexTextures&&o.enable(1),A.instancing&&o.enable(2),A.instancingColor&&o.enable(3),A.matcap&&o.enable(4),A.envMap&&o.enable(5),A.normalMapObjectSpace&&o.enable(6),A.normalMapTangentSpace&&o.enable(7),A.clearcoat&&o.enable(8),A.iridescence&&o.enable(9),A.alphaTest&&o.enable(10),A.vertexColors&&o.enable(11),A.vertexAlphas&&o.enable(12),A.vertexUv1s&&o.enable(13),A.vertexUv2s&&o.enable(14),A.vertexUv3s&&o.enable(15),A.vertexTangents&&o.enable(16),A.anisotropy&&o.enable(17),A.alphaHash&&o.enable(18),A.batching&&o.enable(19),w.push(o.mask),o.disableAll(),A.fog&&o.enable(0),A.useFog&&o.enable(1),A.flatShading&&o.enable(2),A.logarithmicDepthBuffer&&o.enable(3),A.skinning&&o.enable(4),A.morphTargets&&o.enable(5),A.morphNormals&&o.enable(6),A.morphColors&&o.enable(7),A.premultipliedAlpha&&o.enable(8),A.shadowMapEnabled&&o.enable(9),A.useLegacyLights&&o.enable(10),A.doubleSided&&o.enable(11),A.flipSided&&o.enable(12),A.useDepthPacking&&o.enable(13),A.dithering&&o.enable(14),A.transmission&&o.enable(15),A.sheen&&o.enable(16),A.opaque&&o.enable(17),A.pointsUvs&&o.enable(18),A.decodeVideoTexture&&o.enable(19),w.push(o.mask)}function x(w){const A=_[w.type];let k;if(A){const U=On[A];k=pr.clone(U.uniforms)}else k=w.uniforms;return k}function y(w,A){let k;for(let U=0,W=c.length;U<W;U++){const I=c[U];if(I.cacheKey===A){k=I,++k.usedTimes;break}}return k===void 0&&(k=new o0(r,A,w,s),c.push(k)),k}function M(w){if(--w.usedTimes===0){const A=c.indexOf(w);c[A]=c[c.length-1],c.pop(),w.destroy()}}function T(w){l.remove(w)}function N(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:x,acquireProgram:y,releaseProgram:M,releaseShaderCache:T,programs:c,dispose:N}}function h0(){let r=new WeakMap;function e(s){let a=r.get(s);return a===void 0&&(a={},r.set(s,a)),a}function t(s){r.delete(s)}function n(s,a,o){r.get(s)[a]=o}function i(){r=new WeakMap}return{get:e,remove:t,update:n,dispose:i}}function d0(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function of(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function lf(){const r=[];let e=0;const t=[],n=[],i=[];function s(){e=0,t.length=0,n.length=0,i.length=0}function a(h,f,p,_,g,m){let d=r[e];return d===void 0?(d={id:h.id,object:h,geometry:f,material:p,groupOrder:_,renderOrder:h.renderOrder,z:g,group:m},r[e]=d):(d.id=h.id,d.object=h,d.geometry=f,d.material=p,d.groupOrder=_,d.renderOrder=h.renderOrder,d.z=g,d.group=m),e++,d}function o(h,f,p,_,g,m){const d=a(h,f,p,_,g,m);p.transmission>0?n.push(d):p.transparent===!0?i.push(d):t.push(d)}function l(h,f,p,_,g,m){const d=a(h,f,p,_,g,m);p.transmission>0?n.unshift(d):p.transparent===!0?i.unshift(d):t.unshift(d)}function c(h,f){t.length>1&&t.sort(h||d0),n.length>1&&n.sort(f||of),i.length>1&&i.sort(f||of)}function u(){for(let h=e,f=r.length;h<f;h++){const p=r[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:s,push:o,unshift:l,finish:u,sort:c}}function p0(){let r=new WeakMap;function e(n,i){const s=r.get(n);let a;return s===void 0?(a=new lf,r.set(n,[a])):i>=s.length?(a=new lf,s.push(a)):a=s[i],a}function t(){r=new WeakMap}return{get:e,dispose:t}}function m0(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new C,color:new Ye};break;case"SpotLight":t={position:new C,direction:new C,color:new Ye,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new C,color:new Ye,distance:0,decay:0};break;case"HemisphereLight":t={direction:new C,skyColor:new Ye,groundColor:new Ye};break;case"RectAreaLight":t={color:new Ye,position:new C,halfWidth:new C,halfHeight:new C};break}return r[e.id]=t,t}}}function _0(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Fe,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}let g0=0;function v0(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function b0(r,e){const t=new m0,n=_0(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let u=0;u<9;u++)i.probe.push(new C);const s=new C,a=new Ne,o=new Ne;function l(u,h){let f=0,p=0,_=0;for(let U=0;U<9;U++)i.probe[U].set(0,0,0);let g=0,m=0,d=0,b=0,v=0,x=0,y=0,M=0,T=0,N=0,w=0;u.sort(v0);const A=h===!0?Math.PI:1;for(let U=0,W=u.length;U<W;U++){const I=u[U],H=I.color,Z=I.intensity,J=I.distance,ce=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)f+=H.r*Z*A,p+=H.g*Z*A,_+=H.b*Z*A;else if(I.isLightProbe){for(let ie=0;ie<9;ie++)i.probe[ie].addScaledVector(I.sh.coefficients[ie],Z);w++}else if(I.isDirectionalLight){const ie=t.get(I);if(ie.color.copy(I.color).multiplyScalar(I.intensity*A),I.castShadow){const se=I.shadow,me=n.get(I);me.shadowBias=se.bias,me.shadowNormalBias=se.normalBias,me.shadowRadius=se.radius,me.shadowMapSize=se.mapSize,i.directionalShadow[g]=me,i.directionalShadowMap[g]=ce,i.directionalShadowMatrix[g]=I.shadow.matrix,x++}i.directional[g]=ie,g++}else if(I.isSpotLight){const ie=t.get(I);ie.position.setFromMatrixPosition(I.matrixWorld),ie.color.copy(H).multiplyScalar(Z*A),ie.distance=J,ie.coneCos=Math.cos(I.angle),ie.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),ie.decay=I.decay,i.spot[d]=ie;const se=I.shadow;if(I.map&&(i.spotLightMap[T]=I.map,T++,se.updateMatrices(I),I.castShadow&&N++),i.spotLightMatrix[d]=se.matrix,I.castShadow){const me=n.get(I);me.shadowBias=se.bias,me.shadowNormalBias=se.normalBias,me.shadowRadius=se.radius,me.shadowMapSize=se.mapSize,i.spotShadow[d]=me,i.spotShadowMap[d]=ce,M++}d++}else if(I.isRectAreaLight){const ie=t.get(I);ie.color.copy(H).multiplyScalar(Z),ie.halfWidth.set(I.width*.5,0,0),ie.halfHeight.set(0,I.height*.5,0),i.rectArea[b]=ie,b++}else if(I.isPointLight){const ie=t.get(I);if(ie.color.copy(I.color).multiplyScalar(I.intensity*A),ie.distance=I.distance,ie.decay=I.decay,I.castShadow){const se=I.shadow,me=n.get(I);me.shadowBias=se.bias,me.shadowNormalBias=se.normalBias,me.shadowRadius=se.radius,me.shadowMapSize=se.mapSize,me.shadowCameraNear=se.camera.near,me.shadowCameraFar=se.camera.far,i.pointShadow[m]=me,i.pointShadowMap[m]=ce,i.pointShadowMatrix[m]=I.shadow.matrix,y++}i.point[m]=ie,m++}else if(I.isHemisphereLight){const ie=t.get(I);ie.skyColor.copy(I.color).multiplyScalar(Z*A),ie.groundColor.copy(I.groundColor).multiplyScalar(Z*A),i.hemi[v]=ie,v++}}b>0&&(e.isWebGL2||r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=be.LTC_FLOAT_1,i.rectAreaLTC2=be.LTC_FLOAT_2):r.has("OES_texture_half_float_linear")===!0?(i.rectAreaLTC1=be.LTC_HALF_1,i.rectAreaLTC2=be.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),i.ambient[0]=f,i.ambient[1]=p,i.ambient[2]=_;const k=i.hash;(k.directionalLength!==g||k.pointLength!==m||k.spotLength!==d||k.rectAreaLength!==b||k.hemiLength!==v||k.numDirectionalShadows!==x||k.numPointShadows!==y||k.numSpotShadows!==M||k.numSpotMaps!==T||k.numLightProbes!==w)&&(i.directional.length=g,i.spot.length=d,i.rectArea.length=b,i.point.length=m,i.hemi.length=v,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=M+T-N,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=N,i.numLightProbes=w,k.directionalLength=g,k.pointLength=m,k.spotLength=d,k.rectAreaLength=b,k.hemiLength=v,k.numDirectionalShadows=x,k.numPointShadows=y,k.numSpotShadows=M,k.numSpotMaps=T,k.numLightProbes=w,i.version=g0++)}function c(u,h){let f=0,p=0,_=0,g=0,m=0;const d=h.matrixWorldInverse;for(let b=0,v=u.length;b<v;b++){const x=u[b];if(x.isDirectionalLight){const y=i.directional[f];y.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(d),f++}else if(x.isSpotLight){const y=i.spot[_];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(d),y.direction.setFromMatrixPosition(x.matrixWorld),s.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(d),_++}else if(x.isRectAreaLight){const y=i.rectArea[g];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(d),o.identity(),a.copy(x.matrixWorld),a.premultiply(d),o.extractRotation(a),y.halfWidth.set(x.width*.5,0,0),y.halfHeight.set(0,x.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),g++}else if(x.isPointLight){const y=i.point[p];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(d),p++}else if(x.isHemisphereLight){const y=i.hemi[m];y.direction.setFromMatrixPosition(x.matrixWorld),y.direction.transformDirection(d),m++}}}return{setup:l,setupView:c,state:i}}function cf(r,e){const t=new b0(r,e),n=[],i=[];function s(){n.length=0,i.length=0}function a(h){n.push(h)}function o(h){i.push(h)}function l(h){t.setup(n,h)}function c(h){t.setupView(n,h)}return{init:s,state:{lightsArray:n,shadowsArray:i,lights:t},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function x0(r,e){let t=new WeakMap;function n(s,a=0){const o=t.get(s);let l;return o===void 0?(l=new cf(r,e),t.set(s,[l])):a>=o.length?(l=new cf(r,e),o.push(l)):l=o[a],l}function i(){t=new WeakMap}return{get:n,dispose:i}}class y0 extends li{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=op,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class w0 extends li{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const E0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,S0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function M0(r,e,t){let n=new bc;const i=new Fe,s=new Fe,a=new mt,o=new y0({depthPacking:lp}),l=new w0,c={},u=t.maxTextureSize,h={[ui]:Mn,[Mn]:ui,[jn]:jn},f=new wi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Fe},radius:{value:4}},vertexShader:E0,fragmentShader:S0}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const _=new Tn;_.setAttribute("position",new $t(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new Sn(_,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=dh;let d=this.type;this.render=function(y,M,T){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||y.length===0)return;const N=r.getRenderTarget(),w=r.getActiveCubeFace(),A=r.getActiveMipmapLevel(),k=r.state;k.setBlending(Qi),k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);const U=d!==Ni&&this.type===Ni,W=d===Ni&&this.type!==Ni;for(let I=0,H=y.length;I<H;I++){const Z=y[I],J=Z.shadow;if(J===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(J.autoUpdate===!1&&J.needsUpdate===!1)continue;i.copy(J.mapSize);const ce=J.getFrameExtents();if(i.multiply(ce),s.copy(J.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(s.x=Math.floor(u/ce.x),i.x=s.x*ce.x,J.mapSize.x=s.x),i.y>u&&(s.y=Math.floor(u/ce.y),i.y=s.y*ce.y,J.mapSize.y=s.y)),J.map===null||U===!0||W===!0){const se=this.type!==Ni?{minFilter:Ot,magFilter:Ot}:{};J.map!==null&&J.map.dispose(),J.map=new nr(i.x,i.y,se),J.map.texture.name=Z.name+".shadowMap",J.camera.updateProjectionMatrix()}r.setRenderTarget(J.map),r.clear();const ie=J.getViewportCount();for(let se=0;se<ie;se++){const me=J.getViewport(se);a.set(s.x*me.x,s.y*me.y,s.x*me.z,s.y*me.w),k.viewport(a),J.updateMatrices(Z,se),n=J.getFrustum(),x(M,T,J.camera,Z,this.type)}J.isPointLightShadow!==!0&&this.type===Ni&&b(J,T),J.needsUpdate=!1}d=this.type,m.needsUpdate=!1,r.setRenderTarget(N,w,A)};function b(y,M){const T=e.update(g);f.defines.VSM_SAMPLES!==y.blurSamples&&(f.defines.VSM_SAMPLES=y.blurSamples,p.defines.VSM_SAMPLES=y.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),y.mapPass===null&&(y.mapPass=new nr(i.x,i.y)),f.uniforms.shadow_pass.value=y.map.texture,f.uniforms.resolution.value=y.mapSize,f.uniforms.radius.value=y.radius,r.setRenderTarget(y.mapPass),r.clear(),r.renderBufferDirect(M,null,T,f,g,null),p.uniforms.shadow_pass.value=y.mapPass.texture,p.uniforms.resolution.value=y.mapSize,p.uniforms.radius.value=y.radius,r.setRenderTarget(y.map),r.clear(),r.renderBufferDirect(M,null,T,p,g,null)}function v(y,M,T,N){let w=null;const A=T.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(A!==void 0)w=A;else if(w=T.isPointLight===!0?l:o,r.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0){const k=w.uuid,U=M.uuid;let W=c[k];W===void 0&&(W={},c[k]=W);let I=W[U];I===void 0&&(I=w.clone(),W[U]=I),w=I}if(w.visible=M.visible,w.wireframe=M.wireframe,N===Ni?w.side=M.shadowSide!==null?M.shadowSide:M.side:w.side=M.shadowSide!==null?M.shadowSide:h[M.side],w.alphaMap=M.alphaMap,w.alphaTest=M.alphaTest,w.map=M.map,w.clipShadows=M.clipShadows,w.clippingPlanes=M.clippingPlanes,w.clipIntersection=M.clipIntersection,w.displacementMap=M.displacementMap,w.displacementScale=M.displacementScale,w.displacementBias=M.displacementBias,w.wireframeLinewidth=M.wireframeLinewidth,w.linewidth=M.linewidth,T.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const k=r.properties.get(w);k.light=T}return w}function x(y,M,T,N,w){if(y.visible===!1)return;if(y.layers.test(M.layers)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&w===Ni)&&(!y.frustumCulled||n.intersectsObject(y))){y.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,y.matrixWorld);const U=e.update(y),W=y.material;if(Array.isArray(W)){const I=U.groups;for(let H=0,Z=I.length;H<Z;H++){const J=I[H],ce=W[J.materialIndex];if(ce&&ce.visible){const ie=v(y,ce,N,w);y.onBeforeShadow(r,y,M,T,U,ie,J),r.renderBufferDirect(T,null,U,ie,y,J),y.onAfterShadow(r,y,M,T,U,ie,J)}}}else if(W.visible){const I=v(y,W,N,w);y.onBeforeShadow(r,y,M,T,U,I,null),r.renderBufferDirect(T,null,U,I,y,null),y.onAfterShadow(r,y,M,T,U,I,null)}}const k=y.children;for(let U=0,W=k.length;U<W;U++)x(k[U],M,T,N,w)}}function T0(r,e,t){const n=t.isWebGL2;function i(){let O=!1;const ge=new mt;let oe=null;const ee=new mt(0,0,0,0);return{setMask:function(fe){oe!==fe&&!O&&(r.colorMask(fe,fe,fe,fe),oe=fe)},setLocked:function(fe){O=fe},setClear:function(fe,Re,tt,gt,Wt){Wt===!0&&(fe*=gt,Re*=gt,tt*=gt),ge.set(fe,Re,tt,gt),ee.equals(ge)===!1&&(r.clearColor(fe,Re,tt,gt),ee.copy(ge))},reset:function(){O=!1,oe=null,ee.set(-1,0,0,0)}}}function s(){let O=!1,ge=null,oe=null,ee=null;return{setTest:function(fe){fe?We(r.DEPTH_TEST):Ue(r.DEPTH_TEST)},setMask:function(fe){ge!==fe&&!O&&(r.depthMask(fe),ge=fe)},setFunc:function(fe){if(oe!==fe){switch(fe){case kd:r.depthFunc(r.NEVER);break;case Vd:r.depthFunc(r.ALWAYS);break;case Hd:r.depthFunc(r.LESS);break;case bo:r.depthFunc(r.LEQUAL);break;case Gd:r.depthFunc(r.EQUAL);break;case Wd:r.depthFunc(r.GEQUAL);break;case Xd:r.depthFunc(r.GREATER);break;case qd:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}oe=fe}},setLocked:function(fe){O=fe},setClear:function(fe){ee!==fe&&(r.clearDepth(fe),ee=fe)},reset:function(){O=!1,ge=null,oe=null,ee=null}}}function a(){let O=!1,ge=null,oe=null,ee=null,fe=null,Re=null,tt=null,gt=null,Wt=null;return{setTest:function(ft){O||(ft?We(r.STENCIL_TEST):Ue(r.STENCIL_TEST))},setMask:function(ft){ge!==ft&&!O&&(r.stencilMask(ft),ge=ft)},setFunc:function(ft,ht,Ln){(oe!==ft||ee!==ht||fe!==Ln)&&(r.stencilFunc(ft,ht,Ln),oe=ft,ee=ht,fe=Ln)},setOp:function(ft,ht,Ln){(Re!==ft||tt!==ht||gt!==Ln)&&(r.stencilOp(ft,ht,Ln),Re=ft,tt=ht,gt=Ln)},setLocked:function(ft){O=ft},setClear:function(ft){Wt!==ft&&(r.clearStencil(ft),Wt=ft)},reset:function(){O=!1,ge=null,oe=null,ee=null,fe=null,Re=null,tt=null,gt=null,Wt=null}}}const o=new i,l=new s,c=new a,u=new WeakMap,h=new WeakMap;let f={},p={},_=new WeakMap,g=[],m=null,d=!1,b=null,v=null,x=null,y=null,M=null,T=null,N=null,w=new Ye(0,0,0),A=0,k=!1,U=null,W=null,I=null,H=null,Z=null;const J=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let ce=!1,ie=0;const se=r.getParameter(r.VERSION);se.indexOf("WebGL")!==-1?(ie=parseFloat(/^WebGL (\d)/.exec(se)[1]),ce=ie>=1):se.indexOf("OpenGL ES")!==-1&&(ie=parseFloat(/^OpenGL ES (\d)/.exec(se)[1]),ce=ie>=2);let me=null,ve={};const Q=r.getParameter(r.SCISSOR_BOX),ae=r.getParameter(r.VIEWPORT),we=new mt().fromArray(Q),Pe=new mt().fromArray(ae);function _e(O,ge,oe,ee){const fe=new Uint8Array(4),Re=r.createTexture();r.bindTexture(O,Re),r.texParameteri(O,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(O,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let tt=0;tt<oe;tt++)n&&(O===r.TEXTURE_3D||O===r.TEXTURE_2D_ARRAY)?r.texImage3D(ge,0,r.RGBA,1,1,ee,0,r.RGBA,r.UNSIGNED_BYTE,fe):r.texImage2D(ge+tt,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,fe);return Re}const qe={};qe[r.TEXTURE_2D]=_e(r.TEXTURE_2D,r.TEXTURE_2D,1),qe[r.TEXTURE_CUBE_MAP]=_e(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(qe[r.TEXTURE_2D_ARRAY]=_e(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),qe[r.TEXTURE_3D]=_e(r.TEXTURE_3D,r.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),We(r.DEPTH_TEST),l.setFunc(bo),Ze(!1),Ve(Vc),We(r.CULL_FACE),ke(Qi);function We(O){f[O]!==!0&&(r.enable(O),f[O]=!0)}function Ue(O){f[O]!==!1&&(r.disable(O),f[O]=!1)}function $e(O,ge){return p[O]!==ge?(r.bindFramebuffer(O,ge),p[O]=ge,n&&(O===r.DRAW_FRAMEBUFFER&&(p[r.FRAMEBUFFER]=ge),O===r.FRAMEBUFFER&&(p[r.DRAW_FRAMEBUFFER]=ge)),!0):!1}function X(O,ge){let oe=g,ee=!1;if(O)if(oe=_.get(ge),oe===void 0&&(oe=[],_.set(ge,oe)),O.isWebGLMultipleRenderTargets){const fe=O.texture;if(oe.length!==fe.length||oe[0]!==r.COLOR_ATTACHMENT0){for(let Re=0,tt=fe.length;Re<tt;Re++)oe[Re]=r.COLOR_ATTACHMENT0+Re;oe.length=fe.length,ee=!0}}else oe[0]!==r.COLOR_ATTACHMENT0&&(oe[0]=r.COLOR_ATTACHMENT0,ee=!0);else oe[0]!==r.BACK&&(oe[0]=r.BACK,ee=!0);ee&&(t.isWebGL2?r.drawBuffers(oe):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(oe))}function Dt(O){return m!==O?(r.useProgram(O),m=O,!0):!1}const Ce={[_r]:r.FUNC_ADD,[Md]:r.FUNC_SUBTRACT,[Td]:r.FUNC_REVERSE_SUBTRACT};if(n)Ce[Xc]=r.MIN,Ce[qc]=r.MAX;else{const O=e.get("EXT_blend_minmax");O!==null&&(Ce[Xc]=O.MIN_EXT,Ce[qc]=O.MAX_EXT)}const Ke={[Ad]:r.ZERO,[Ld]:r.ONE,[Rd]:r.SRC_COLOR,[Vl]:r.SRC_ALPHA,[Fd]:r.SRC_ALPHA_SATURATE,[Id]:r.DST_COLOR,[Dd]:r.DST_ALPHA,[Cd]:r.ONE_MINUS_SRC_COLOR,[Hl]:r.ONE_MINUS_SRC_ALPHA,[Nd]:r.ONE_MINUS_DST_COLOR,[Pd]:r.ONE_MINUS_DST_ALPHA,[Od]:r.CONSTANT_COLOR,[Ud]:r.ONE_MINUS_CONSTANT_COLOR,[Bd]:r.CONSTANT_ALPHA,[zd]:r.ONE_MINUS_CONSTANT_ALPHA};function ke(O,ge,oe,ee,fe,Re,tt,gt,Wt,ft){if(O===Qi){d===!0&&(Ue(r.BLEND),d=!1);return}if(d===!1&&(We(r.BLEND),d=!0),O!==Sd){if(O!==b||ft!==k){if((v!==_r||M!==_r)&&(r.blendEquation(r.FUNC_ADD),v=_r,M=_r),ft)switch(O){case hs:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Hc:r.blendFunc(r.ONE,r.ONE);break;case Gc:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Wc:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case hs:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Hc:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case Gc:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Wc:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}x=null,y=null,T=null,N=null,w.set(0,0,0),A=0,b=O,k=ft}return}fe=fe||ge,Re=Re||oe,tt=tt||ee,(ge!==v||fe!==M)&&(r.blendEquationSeparate(Ce[ge],Ce[fe]),v=ge,M=fe),(oe!==x||ee!==y||Re!==T||tt!==N)&&(r.blendFuncSeparate(Ke[oe],Ke[ee],Ke[Re],Ke[tt]),x=oe,y=ee,T=Re,N=tt),(gt.equals(w)===!1||Wt!==A)&&(r.blendColor(gt.r,gt.g,gt.b,Wt),w.copy(gt),A=Wt),b=O,k=!1}function _t(O,ge){O.side===jn?Ue(r.CULL_FACE):We(r.CULL_FACE);let oe=O.side===Mn;ge&&(oe=!oe),Ze(oe),O.blending===hs&&O.transparent===!1?ke(Qi):ke(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),l.setFunc(O.depthFunc),l.setTest(O.depthTest),l.setMask(O.depthWrite),o.setMask(O.colorWrite);const ee=O.stencilWrite;c.setTest(ee),ee&&(c.setMask(O.stencilWriteMask),c.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),c.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Lt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?We(r.SAMPLE_ALPHA_TO_COVERAGE):Ue(r.SAMPLE_ALPHA_TO_COVERAGE)}function Ze(O){U!==O&&(O?r.frontFace(r.CW):r.frontFace(r.CCW),U=O)}function Ve(O){O!==wd?(We(r.CULL_FACE),O!==W&&(O===Vc?r.cullFace(r.BACK):O===Ed?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Ue(r.CULL_FACE),W=O}function st(O){O!==I&&(ce&&r.lineWidth(O),I=O)}function Lt(O,ge,oe){O?(We(r.POLYGON_OFFSET_FILL),(H!==ge||Z!==oe)&&(r.polygonOffset(ge,oe),H=ge,Z=oe)):Ue(r.POLYGON_OFFSET_FILL)}function Pt(O){O?We(r.SCISSOR_TEST):Ue(r.SCISSOR_TEST)}function P(O){O===void 0&&(O=r.TEXTURE0+J-1),me!==O&&(r.activeTexture(O),me=O)}function E(O,ge,oe){oe===void 0&&(me===null?oe=r.TEXTURE0+J-1:oe=me);let ee=ve[oe];ee===void 0&&(ee={type:void 0,texture:void 0},ve[oe]=ee),(ee.type!==O||ee.texture!==ge)&&(me!==oe&&(r.activeTexture(oe),me=oe),r.bindTexture(O,ge||qe[O]),ee.type=O,ee.texture=ge)}function q(){const O=ve[me];O!==void 0&&O.type!==void 0&&(r.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function le(){try{r.compressedTexImage2D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function re(){try{r.compressedTexImage3D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function he(){try{r.texSubImage2D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Me(){try{r.texSubImage3D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function pe(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function xe(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function F(){try{r.texStorage2D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function de(){try{r.texStorage3D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ne(){try{r.texImage2D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Be(){try{r.texImage3D.apply(r,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Le(O){we.equals(O)===!1&&(r.scissor(O.x,O.y,O.z,O.w),we.copy(O))}function De(O){Pe.equals(O)===!1&&(r.viewport(O.x,O.y,O.z,O.w),Pe.copy(O))}function Se(O,ge){let oe=h.get(ge);oe===void 0&&(oe=new WeakMap,h.set(ge,oe));let ee=oe.get(O);ee===void 0&&(ee=r.getUniformBlockIndex(ge,O.name),oe.set(O,ee))}function ye(O,ge){const ee=h.get(ge).get(O);u.get(ge)!==ee&&(r.uniformBlockBinding(ge,ee,O.__bindingPointIndex),u.set(ge,ee))}function Ge(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),n===!0&&(r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null)),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),f={},me=null,ve={},p={},_=new WeakMap,g=[],m=null,d=!1,b=null,v=null,x=null,y=null,M=null,T=null,N=null,w=new Ye(0,0,0),A=0,k=!1,U=null,W=null,I=null,H=null,Z=null,we.set(0,0,r.canvas.width,r.canvas.height),Pe.set(0,0,r.canvas.width,r.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:We,disable:Ue,bindFramebuffer:$e,drawBuffers:X,useProgram:Dt,setBlending:ke,setMaterial:_t,setFlipSided:Ze,setCullFace:Ve,setLineWidth:st,setPolygonOffset:Lt,setScissorTest:Pt,activeTexture:P,bindTexture:E,unbindTexture:q,compressedTexImage2D:le,compressedTexImage3D:re,texImage2D:ne,texImage3D:Be,updateUBOMapping:Se,uniformBlockBinding:ye,texStorage2D:F,texStorage3D:de,texSubImage2D:he,texSubImage3D:Me,compressedTexSubImage2D:pe,compressedTexSubImage3D:xe,scissor:Le,viewport:De,reset:Ge}}function A0(r,e,t,n,i,s,a){const o=i.isWebGL2,l=i.maxTextures,c=i.maxCubemapSize,u=i.maxTextureSize,h=i.maxSamples,f=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,p=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),_=new WeakMap;let g;const m=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function b(P,E){return d?new OffscreenCanvas(P,E):pa("canvas")}function v(P,E,q,le){let re=1;if((P.width>le||P.height>le)&&(re=le/Math.max(P.width,P.height)),re<1||E===!0)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap){const he=E?To:Math.floor,Me=he(re*P.width),pe=he(re*P.height);g===void 0&&(g=b(Me,pe));const xe=q?b(Me,pe):g;return xe.width=Me,xe.height=pe,xe.getContext("2d").drawImage(P,0,0,Me,pe),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+P.width+"x"+P.height+") to ("+Me+"x"+pe+")."),xe}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+P.width+"x"+P.height+")."),P;return P}function x(P){return $l(P.width)&&$l(P.height)}function y(P){return o?!1:P.wrapS!==Yn||P.wrapT!==Yn||P.minFilter!==Ot&&P.minFilter!==Rn}function M(P,E){return P.generateMipmaps&&E&&P.minFilter!==Ot&&P.minFilter!==Rn}function T(P){r.generateMipmap(P)}function N(P,E,q,le,re=!1){if(o===!1)return E;if(P!==null){if(r[P]!==void 0)return r[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let he=E;if(E===r.RED&&(q===r.FLOAT&&(he=r.R32F),q===r.HALF_FLOAT&&(he=r.R16F),q===r.UNSIGNED_BYTE&&(he=r.R8)),E===r.RED_INTEGER&&(q===r.UNSIGNED_BYTE&&(he=r.R8UI),q===r.UNSIGNED_SHORT&&(he=r.R16UI),q===r.UNSIGNED_INT&&(he=r.R32UI),q===r.BYTE&&(he=r.R8I),q===r.SHORT&&(he=r.R16I),q===r.INT&&(he=r.R32I)),E===r.RG&&(q===r.FLOAT&&(he=r.RG32F),q===r.HALF_FLOAT&&(he=r.RG16F),q===r.UNSIGNED_BYTE&&(he=r.RG8)),E===r.RGBA){const Me=re?wo:pt.getTransfer(le);q===r.FLOAT&&(he=r.RGBA32F),q===r.HALF_FLOAT&&(he=r.RGBA16F),q===r.UNSIGNED_BYTE&&(he=Me===Rt?r.SRGB8_ALPHA8:r.RGBA8),q===r.UNSIGNED_SHORT_4_4_4_4&&(he=r.RGBA4),q===r.UNSIGNED_SHORT_5_5_5_1&&(he=r.RGB5_A1)}return(he===r.R16F||he===r.R32F||he===r.RG16F||he===r.RG32F||he===r.RGBA16F||he===r.RGBA32F)&&e.get("EXT_color_buffer_float"),he}function w(P,E,q){return M(P,q)===!0||P.isFramebufferTexture&&P.minFilter!==Ot&&P.minFilter!==Rn?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function A(P){return P===Ot||P===Wl||P===go?r.NEAREST:r.LINEAR}function k(P){const E=P.target;E.removeEventListener("dispose",k),W(E),E.isVideoTexture&&_.delete(E)}function U(P){const E=P.target;E.removeEventListener("dispose",U),H(E)}function W(P){const E=n.get(P);if(E.__webglInit===void 0)return;const q=P.source,le=m.get(q);if(le){const re=le[E.__cacheKey];re.usedTimes--,re.usedTimes===0&&I(P),Object.keys(le).length===0&&m.delete(q)}n.remove(P)}function I(P){const E=n.get(P);r.deleteTexture(E.__webglTexture);const q=P.source,le=m.get(q);delete le[E.__cacheKey],a.memory.textures--}function H(P){const E=P.texture,q=n.get(P),le=n.get(E);if(le.__webglTexture!==void 0&&(r.deleteTexture(le.__webglTexture),a.memory.textures--),P.depthTexture&&P.depthTexture.dispose(),P.isWebGLCubeRenderTarget)for(let re=0;re<6;re++){if(Array.isArray(q.__webglFramebuffer[re]))for(let he=0;he<q.__webglFramebuffer[re].length;he++)r.deleteFramebuffer(q.__webglFramebuffer[re][he]);else r.deleteFramebuffer(q.__webglFramebuffer[re]);q.__webglDepthbuffer&&r.deleteRenderbuffer(q.__webglDepthbuffer[re])}else{if(Array.isArray(q.__webglFramebuffer))for(let re=0;re<q.__webglFramebuffer.length;re++)r.deleteFramebuffer(q.__webglFramebuffer[re]);else r.deleteFramebuffer(q.__webglFramebuffer);if(q.__webglDepthbuffer&&r.deleteRenderbuffer(q.__webglDepthbuffer),q.__webglMultisampledFramebuffer&&r.deleteFramebuffer(q.__webglMultisampledFramebuffer),q.__webglColorRenderbuffer)for(let re=0;re<q.__webglColorRenderbuffer.length;re++)q.__webglColorRenderbuffer[re]&&r.deleteRenderbuffer(q.__webglColorRenderbuffer[re]);q.__webglDepthRenderbuffer&&r.deleteRenderbuffer(q.__webglDepthRenderbuffer)}if(P.isWebGLMultipleRenderTargets)for(let re=0,he=E.length;re<he;re++){const Me=n.get(E[re]);Me.__webglTexture&&(r.deleteTexture(Me.__webglTexture),a.memory.textures--),n.remove(E[re])}n.remove(E),n.remove(P)}let Z=0;function J(){Z=0}function ce(){const P=Z;return P>=l&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+l),Z+=1,P}function ie(P){const E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function se(P,E){const q=n.get(P);if(P.isVideoTexture&&Lt(P),P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){const le=P.image;if(le===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{We(q,P,E);return}}t.bindTexture(r.TEXTURE_2D,q.__webglTexture,r.TEXTURE0+E)}function me(P,E){const q=n.get(P);if(P.version>0&&q.__version!==P.version){We(q,P,E);return}t.bindTexture(r.TEXTURE_2D_ARRAY,q.__webglTexture,r.TEXTURE0+E)}function ve(P,E){const q=n.get(P);if(P.version>0&&q.__version!==P.version){We(q,P,E);return}t.bindTexture(r.TEXTURE_3D,q.__webglTexture,r.TEXTURE0+E)}function Q(P,E){const q=n.get(P);if(P.version>0&&q.__version!==P.version){Ue(q,P,E);return}t.bindTexture(r.TEXTURE_CUBE_MAP,q.__webglTexture,r.TEXTURE0+E)}const ae={[tr]:r.REPEAT,[Yn]:r.CLAMP_TO_EDGE,[yo]:r.MIRRORED_REPEAT},we={[Ot]:r.NEAREST,[Wl]:r.NEAREST_MIPMAP_NEAREST,[go]:r.NEAREST_MIPMAP_LINEAR,[Rn]:r.LINEAR,[_h]:r.LINEAR_MIPMAP_NEAREST,[Mr]:r.LINEAR_MIPMAP_LINEAR},Pe={[up]:r.NEVER,[_p]:r.ALWAYS,[fp]:r.LESS,[Mh]:r.LEQUAL,[hp]:r.EQUAL,[mp]:r.GEQUAL,[dp]:r.GREATER,[pp]:r.NOTEQUAL};function _e(P,E,q){if(q?(r.texParameteri(P,r.TEXTURE_WRAP_S,ae[E.wrapS]),r.texParameteri(P,r.TEXTURE_WRAP_T,ae[E.wrapT]),(P===r.TEXTURE_3D||P===r.TEXTURE_2D_ARRAY)&&r.texParameteri(P,r.TEXTURE_WRAP_R,ae[E.wrapR]),r.texParameteri(P,r.TEXTURE_MAG_FILTER,we[E.magFilter]),r.texParameteri(P,r.TEXTURE_MIN_FILTER,we[E.minFilter])):(r.texParameteri(P,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(P,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),(P===r.TEXTURE_3D||P===r.TEXTURE_2D_ARRAY)&&r.texParameteri(P,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE),(E.wrapS!==Yn||E.wrapT!==Yn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),r.texParameteri(P,r.TEXTURE_MAG_FILTER,A(E.magFilter)),r.texParameteri(P,r.TEXTURE_MIN_FILTER,A(E.minFilter)),E.minFilter!==Ot&&E.minFilter!==Rn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),E.compareFunction&&(r.texParameteri(P,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(P,r.TEXTURE_COMPARE_FUNC,Pe[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const le=e.get("EXT_texture_filter_anisotropic");if(E.magFilter===Ot||E.minFilter!==go&&E.minFilter!==Mr||E.type===En&&e.has("OES_texture_float_linear")===!1||o===!1&&E.type===fa&&e.has("OES_texture_half_float_linear")===!1)return;(E.anisotropy>1||n.get(E).__currentAnisotropy)&&(r.texParameterf(P,le.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy)}}function qe(P,E){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",k));const le=E.source;let re=m.get(le);re===void 0&&(re={},m.set(le,re));const he=ie(E);if(he!==P.__cacheKey){re[he]===void 0&&(re[he]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,q=!0),re[he].usedTimes++;const Me=re[P.__cacheKey];Me!==void 0&&(re[P.__cacheKey].usedTimes--,Me.usedTimes===0&&I(E)),P.__cacheKey=he,P.__webglTexture=re[he].texture}return q}function We(P,E,q){let le=r.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(le=r.TEXTURE_2D_ARRAY),E.isData3DTexture&&(le=r.TEXTURE_3D);const re=qe(P,E),he=E.source;t.bindTexture(le,P.__webglTexture,r.TEXTURE0+q);const Me=n.get(he);if(he.version!==Me.__version||re===!0){t.activeTexture(r.TEXTURE0+q);const pe=pt.getPrimaries(pt.workingColorSpace),xe=E.colorSpace===$n?null:pt.getPrimaries(E.colorSpace),F=E.colorSpace===$n||pe===xe?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,E.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,E.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,F);const de=y(E)&&x(E.image)===!1;let ne=v(E.image,de,!1,u);ne=Pt(E,ne);const Be=x(ne)||o,Le=s.convert(E.format,E.colorSpace);let De=s.convert(E.type),Se=N(E.internalFormat,Le,De,E.colorSpace,E.isVideoTexture);_e(le,E,Be);let ye;const Ge=E.mipmaps,O=o&&E.isVideoTexture!==!0&&Se!==wh,ge=Me.__version===void 0||re===!0,oe=w(E,ne,Be);if(E.isDepthTexture)Se=r.DEPTH_COMPONENT,o?E.type===En?Se=r.DEPTH_COMPONENT32F:E.type===Bn?Se=r.DEPTH_COMPONENT24:E.type===xr?Se=r.DEPTH24_STENCIL8:Se=r.DEPTH_COMPONENT16:E.type===En&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),E.format===yr&&Se===r.DEPTH_COMPONENT&&E.type!==Do&&E.type!==Bn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),E.type=Bn,De=s.convert(E.type)),E.format===vs&&Se===r.DEPTH_COMPONENT&&(Se=r.DEPTH_STENCIL,E.type!==xr&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),E.type=xr,De=s.convert(E.type))),ge&&(O?t.texStorage2D(r.TEXTURE_2D,1,Se,ne.width,ne.height):t.texImage2D(r.TEXTURE_2D,0,Se,ne.width,ne.height,0,Le,De,null));else if(E.isDataTexture)if(Ge.length>0&&Be){O&&ge&&t.texStorage2D(r.TEXTURE_2D,oe,Se,Ge[0].width,Ge[0].height);for(let ee=0,fe=Ge.length;ee<fe;ee++)ye=Ge[ee],O?t.texSubImage2D(r.TEXTURE_2D,ee,0,0,ye.width,ye.height,Le,De,ye.data):t.texImage2D(r.TEXTURE_2D,ee,Se,ye.width,ye.height,0,Le,De,ye.data);E.generateMipmaps=!1}else O?(ge&&t.texStorage2D(r.TEXTURE_2D,oe,Se,ne.width,ne.height),t.texSubImage2D(r.TEXTURE_2D,0,0,0,ne.width,ne.height,Le,De,ne.data)):t.texImage2D(r.TEXTURE_2D,0,Se,ne.width,ne.height,0,Le,De,ne.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){O&&ge&&t.texStorage3D(r.TEXTURE_2D_ARRAY,oe,Se,Ge[0].width,Ge[0].height,ne.depth);for(let ee=0,fe=Ge.length;ee<fe;ee++)ye=Ge[ee],E.format!==fn?Le!==null?O?t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,ee,0,0,0,ye.width,ye.height,ne.depth,Le,ye.data,0,0):t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,ee,Se,ye.width,ye.height,ne.depth,0,ye.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?t.texSubImage3D(r.TEXTURE_2D_ARRAY,ee,0,0,0,ye.width,ye.height,ne.depth,Le,De,ye.data):t.texImage3D(r.TEXTURE_2D_ARRAY,ee,Se,ye.width,ye.height,ne.depth,0,Le,De,ye.data)}else{O&&ge&&t.texStorage2D(r.TEXTURE_2D,oe,Se,Ge[0].width,Ge[0].height);for(let ee=0,fe=Ge.length;ee<fe;ee++)ye=Ge[ee],E.format!==fn?Le!==null?O?t.compressedTexSubImage2D(r.TEXTURE_2D,ee,0,0,ye.width,ye.height,Le,ye.data):t.compressedTexImage2D(r.TEXTURE_2D,ee,Se,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):O?t.texSubImage2D(r.TEXTURE_2D,ee,0,0,ye.width,ye.height,Le,De,ye.data):t.texImage2D(r.TEXTURE_2D,ee,Se,ye.width,ye.height,0,Le,De,ye.data)}else if(E.isDataArrayTexture)O?(ge&&t.texStorage3D(r.TEXTURE_2D_ARRAY,oe,Se,ne.width,ne.height,ne.depth),t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,Le,De,ne.data)):t.texImage3D(r.TEXTURE_2D_ARRAY,0,Se,ne.width,ne.height,ne.depth,0,Le,De,ne.data);else if(E.isData3DTexture)O?(ge&&t.texStorage3D(r.TEXTURE_3D,oe,Se,ne.width,ne.height,ne.depth),t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,Le,De,ne.data)):t.texImage3D(r.TEXTURE_3D,0,Se,ne.width,ne.height,ne.depth,0,Le,De,ne.data);else if(E.isFramebufferTexture){if(ge)if(O)t.texStorage2D(r.TEXTURE_2D,oe,Se,ne.width,ne.height);else{let ee=ne.width,fe=ne.height;for(let Re=0;Re<oe;Re++)t.texImage2D(r.TEXTURE_2D,Re,Se,ee,fe,0,Le,De,null),ee>>=1,fe>>=1}}else if(Ge.length>0&&Be){O&&ge&&t.texStorage2D(r.TEXTURE_2D,oe,Se,Ge[0].width,Ge[0].height);for(let ee=0,fe=Ge.length;ee<fe;ee++)ye=Ge[ee],O?t.texSubImage2D(r.TEXTURE_2D,ee,0,0,Le,De,ye):t.texImage2D(r.TEXTURE_2D,ee,Se,Le,De,ye);E.generateMipmaps=!1}else O?(ge&&t.texStorage2D(r.TEXTURE_2D,oe,Se,ne.width,ne.height),t.texSubImage2D(r.TEXTURE_2D,0,0,0,Le,De,ne)):t.texImage2D(r.TEXTURE_2D,0,Se,Le,De,ne);M(E,Be)&&T(le),Me.__version=he.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function Ue(P,E,q){if(E.image.length!==6)return;const le=qe(P,E),re=E.source;t.bindTexture(r.TEXTURE_CUBE_MAP,P.__webglTexture,r.TEXTURE0+q);const he=n.get(re);if(re.version!==he.__version||le===!0){t.activeTexture(r.TEXTURE0+q);const Me=pt.getPrimaries(pt.workingColorSpace),pe=E.colorSpace===$n?null:pt.getPrimaries(E.colorSpace),xe=E.colorSpace===$n||Me===pe?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,E.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,E.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);const F=E.isCompressedTexture||E.image[0].isCompressedTexture,de=E.image[0]&&E.image[0].isDataTexture,ne=[];for(let ee=0;ee<6;ee++)!F&&!de?ne[ee]=v(E.image[ee],!1,!0,c):ne[ee]=de?E.image[ee].image:E.image[ee],ne[ee]=Pt(E,ne[ee]);const Be=ne[0],Le=x(Be)||o,De=s.convert(E.format,E.colorSpace),Se=s.convert(E.type),ye=N(E.internalFormat,De,Se,E.colorSpace),Ge=o&&E.isVideoTexture!==!0,O=he.__version===void 0||le===!0;let ge=w(E,Be,Le);_e(r.TEXTURE_CUBE_MAP,E,Le);let oe;if(F){Ge&&O&&t.texStorage2D(r.TEXTURE_CUBE_MAP,ge,ye,Be.width,Be.height);for(let ee=0;ee<6;ee++){oe=ne[ee].mipmaps;for(let fe=0;fe<oe.length;fe++){const Re=oe[fe];E.format!==fn?De!==null?Ge?t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe,0,0,Re.width,Re.height,De,Re.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe,ye,Re.width,Re.height,0,Re.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ge?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe,0,0,Re.width,Re.height,De,Se,Re.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe,ye,Re.width,Re.height,0,De,Se,Re.data)}}}else{oe=E.mipmaps,Ge&&O&&(oe.length>0&&ge++,t.texStorage2D(r.TEXTURE_CUBE_MAP,ge,ye,ne[0].width,ne[0].height));for(let ee=0;ee<6;ee++)if(de){Ge?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,ne[ee].width,ne[ee].height,De,Se,ne[ee].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,ye,ne[ee].width,ne[ee].height,0,De,Se,ne[ee].data);for(let fe=0;fe<oe.length;fe++){const tt=oe[fe].image[ee].image;Ge?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe+1,0,0,tt.width,tt.height,De,Se,tt.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe+1,ye,tt.width,tt.height,0,De,Se,tt.data)}}else{Ge?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,0,0,De,Se,ne[ee]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0,ye,De,Se,ne[ee]);for(let fe=0;fe<oe.length;fe++){const Re=oe[fe];Ge?t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe+1,0,0,De,Se,Re.image[ee]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+ee,fe+1,ye,De,Se,Re.image[ee])}}}M(E,Le)&&T(r.TEXTURE_CUBE_MAP),he.__version=re.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function $e(P,E,q,le,re,he){const Me=s.convert(q.format,q.colorSpace),pe=s.convert(q.type),xe=N(q.internalFormat,Me,pe,q.colorSpace);if(!n.get(E).__hasExternalTextures){const de=Math.max(1,E.width>>he),ne=Math.max(1,E.height>>he);re===r.TEXTURE_3D||re===r.TEXTURE_2D_ARRAY?t.texImage3D(re,he,xe,de,ne,E.depth,0,Me,pe,null):t.texImage2D(re,he,xe,de,ne,0,Me,pe,null)}t.bindFramebuffer(r.FRAMEBUFFER,P),st(E)?f.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,le,re,n.get(q).__webglTexture,0,Ve(E)):(re===r.TEXTURE_2D||re>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,le,re,n.get(q).__webglTexture,he),t.bindFramebuffer(r.FRAMEBUFFER,null)}function X(P,E,q){if(r.bindRenderbuffer(r.RENDERBUFFER,P),E.depthBuffer&&!E.stencilBuffer){let le=o===!0?r.DEPTH_COMPONENT24:r.DEPTH_COMPONENT16;if(q||st(E)){const re=E.depthTexture;re&&re.isDepthTexture&&(re.type===En?le=r.DEPTH_COMPONENT32F:re.type===Bn&&(le=r.DEPTH_COMPONENT24));const he=Ve(E);st(E)?f.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,he,le,E.width,E.height):r.renderbufferStorageMultisample(r.RENDERBUFFER,he,le,E.width,E.height)}else r.renderbufferStorage(r.RENDERBUFFER,le,E.width,E.height);r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,P)}else if(E.depthBuffer&&E.stencilBuffer){const le=Ve(E);q&&st(E)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,le,r.DEPTH24_STENCIL8,E.width,E.height):st(E)?f.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,le,r.DEPTH24_STENCIL8,E.width,E.height):r.renderbufferStorage(r.RENDERBUFFER,r.DEPTH_STENCIL,E.width,E.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.RENDERBUFFER,P)}else{const le=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let re=0;re<le.length;re++){const he=le[re],Me=s.convert(he.format,he.colorSpace),pe=s.convert(he.type),xe=N(he.internalFormat,Me,pe,he.colorSpace),F=Ve(E);q&&st(E)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,F,xe,E.width,E.height):st(E)?f.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,F,xe,E.width,E.height):r.renderbufferStorage(r.RENDERBUFFER,xe,E.width,E.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function Dt(P,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(E.depthTexture).__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),se(E.depthTexture,0);const le=n.get(E.depthTexture).__webglTexture,re=Ve(E);if(E.depthTexture.format===yr)st(E)?f.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,le,0,re):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,le,0);else if(E.depthTexture.format===vs)st(E)?f.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,le,0,re):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,le,0);else throw new Error("Unknown depthTexture format")}function Ce(P){const E=n.get(P),q=P.isWebGLCubeRenderTarget===!0;if(P.depthTexture&&!E.__autoAllocateDepthBuffer){if(q)throw new Error("target.depthTexture not supported in Cube render targets");Dt(E.__webglFramebuffer,P)}else if(q){E.__webglDepthbuffer=[];for(let le=0;le<6;le++)t.bindFramebuffer(r.FRAMEBUFFER,E.__webglFramebuffer[le]),E.__webglDepthbuffer[le]=r.createRenderbuffer(),X(E.__webglDepthbuffer[le],P,!1)}else t.bindFramebuffer(r.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer=r.createRenderbuffer(),X(E.__webglDepthbuffer,P,!1);t.bindFramebuffer(r.FRAMEBUFFER,null)}function Ke(P,E,q){const le=n.get(P);E!==void 0&&$e(le.__webglFramebuffer,P,P.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),q!==void 0&&Ce(P)}function ke(P){const E=P.texture,q=n.get(P),le=n.get(E);P.addEventListener("dispose",U),P.isWebGLMultipleRenderTargets!==!0&&(le.__webglTexture===void 0&&(le.__webglTexture=r.createTexture()),le.__version=E.version,a.memory.textures++);const re=P.isWebGLCubeRenderTarget===!0,he=P.isWebGLMultipleRenderTargets===!0,Me=x(P)||o;if(re){q.__webglFramebuffer=[];for(let pe=0;pe<6;pe++)if(o&&E.mipmaps&&E.mipmaps.length>0){q.__webglFramebuffer[pe]=[];for(let xe=0;xe<E.mipmaps.length;xe++)q.__webglFramebuffer[pe][xe]=r.createFramebuffer()}else q.__webglFramebuffer[pe]=r.createFramebuffer()}else{if(o&&E.mipmaps&&E.mipmaps.length>0){q.__webglFramebuffer=[];for(let pe=0;pe<E.mipmaps.length;pe++)q.__webglFramebuffer[pe]=r.createFramebuffer()}else q.__webglFramebuffer=r.createFramebuffer();if(he)if(i.drawBuffers){const pe=P.texture;for(let xe=0,F=pe.length;xe<F;xe++){const de=n.get(pe[xe]);de.__webglTexture===void 0&&(de.__webglTexture=r.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&P.samples>0&&st(P)===!1){const pe=he?E:[E];q.__webglMultisampledFramebuffer=r.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let xe=0;xe<pe.length;xe++){const F=pe[xe];q.__webglColorRenderbuffer[xe]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,q.__webglColorRenderbuffer[xe]);const de=s.convert(F.format,F.colorSpace),ne=s.convert(F.type),Be=N(F.internalFormat,de,ne,F.colorSpace,P.isXRRenderTarget===!0),Le=Ve(P);r.renderbufferStorageMultisample(r.RENDERBUFFER,Le,Be,P.width,P.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+xe,r.RENDERBUFFER,q.__webglColorRenderbuffer[xe])}r.bindRenderbuffer(r.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=r.createRenderbuffer(),X(q.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(re){t.bindTexture(r.TEXTURE_CUBE_MAP,le.__webglTexture),_e(r.TEXTURE_CUBE_MAP,E,Me);for(let pe=0;pe<6;pe++)if(o&&E.mipmaps&&E.mipmaps.length>0)for(let xe=0;xe<E.mipmaps.length;xe++)$e(q.__webglFramebuffer[pe][xe],P,E,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+pe,xe);else $e(q.__webglFramebuffer[pe],P,E,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0);M(E,Me)&&T(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(he){const pe=P.texture;for(let xe=0,F=pe.length;xe<F;xe++){const de=pe[xe],ne=n.get(de);t.bindTexture(r.TEXTURE_2D,ne.__webglTexture),_e(r.TEXTURE_2D,de,Me),$e(q.__webglFramebuffer,P,de,r.COLOR_ATTACHMENT0+xe,r.TEXTURE_2D,0),M(de,Me)&&T(r.TEXTURE_2D)}t.unbindTexture()}else{let pe=r.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(o?pe=P.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(pe,le.__webglTexture),_e(pe,E,Me),o&&E.mipmaps&&E.mipmaps.length>0)for(let xe=0;xe<E.mipmaps.length;xe++)$e(q.__webglFramebuffer[xe],P,E,r.COLOR_ATTACHMENT0,pe,xe);else $e(q.__webglFramebuffer,P,E,r.COLOR_ATTACHMENT0,pe,0);M(E,Me)&&T(pe),t.unbindTexture()}P.depthBuffer&&Ce(P)}function _t(P){const E=x(P)||o,q=P.isWebGLMultipleRenderTargets===!0?P.texture:[P.texture];for(let le=0,re=q.length;le<re;le++){const he=q[le];if(M(he,E)){const Me=P.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:r.TEXTURE_2D,pe=n.get(he).__webglTexture;t.bindTexture(Me,pe),T(Me),t.unbindTexture()}}}function Ze(P){if(o&&P.samples>0&&st(P)===!1){const E=P.isWebGLMultipleRenderTargets?P.texture:[P.texture],q=P.width,le=P.height;let re=r.COLOR_BUFFER_BIT;const he=[],Me=P.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,pe=n.get(P),xe=P.isWebGLMultipleRenderTargets===!0;if(xe)for(let F=0;F<E.length;F++)t.bindFramebuffer(r.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+F,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,pe.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+F,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let F=0;F<E.length;F++){he.push(r.COLOR_ATTACHMENT0+F),P.depthBuffer&&he.push(Me);const de=pe.__ignoreDepthValues!==void 0?pe.__ignoreDepthValues:!1;if(de===!1&&(P.depthBuffer&&(re|=r.DEPTH_BUFFER_BIT),P.stencilBuffer&&(re|=r.STENCIL_BUFFER_BIT)),xe&&r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,pe.__webglColorRenderbuffer[F]),de===!0&&(r.invalidateFramebuffer(r.READ_FRAMEBUFFER,[Me]),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[Me])),xe){const ne=n.get(E[F]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,ne,0)}r.blitFramebuffer(0,0,q,le,0,0,q,le,re,r.NEAREST),p&&r.invalidateFramebuffer(r.READ_FRAMEBUFFER,he)}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),xe)for(let F=0;F<E.length;F++){t.bindFramebuffer(r.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+F,r.RENDERBUFFER,pe.__webglColorRenderbuffer[F]);const de=n.get(E[F]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,pe.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+F,r.TEXTURE_2D,de,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}}function Ve(P){return Math.min(h,P.samples)}function st(P){const E=n.get(P);return o&&P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Lt(P){const E=a.render.frame;_.get(P)!==E&&(_.set(P,E),P.update())}function Pt(P,E){const q=P.colorSpace,le=P.format,re=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||P.format===Yl||q!==Kt&&q!==$n&&(pt.getTransfer(q)===Rt?o===!1?e.has("EXT_sRGB")===!0&&le===fn?(P.format=Yl,P.minFilter=Rn,P.generateMipmaps=!1):E=Lh.sRGBToLinear(E):(le!==fn||re!==yi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",q)),E}this.allocateTextureUnit=ce,this.resetTextureUnits=J,this.setTexture2D=se,this.setTexture2DArray=me,this.setTexture3D=ve,this.setTextureCube=Q,this.rebindTextures=Ke,this.setupRenderTarget=ke,this.updateRenderTargetMipmap=_t,this.updateMultisampleRenderTarget=Ze,this.setupDepthRenderbuffer=Ce,this.setupFrameBufferTexture=$e,this.useMultisampledRTT=st}function L0(r,e,t){const n=t.isWebGL2;function i(s,a=$n){let o;const l=pt.getTransfer(a);if(s===yi)return r.UNSIGNED_BYTE;if(s===vh)return r.UNSIGNED_SHORT_4_4_4_4;if(s===bh)return r.UNSIGNED_SHORT_5_5_5_1;if(s===Xl)return r.BYTE;if(s===gh)return r.SHORT;if(s===Do)return r.UNSIGNED_SHORT;if(s===Js)return r.INT;if(s===Bn)return r.UNSIGNED_INT;if(s===En)return r.FLOAT;if(s===fa)return n?r.HALF_FLOAT:(o=e.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(s===tp)return r.ALPHA;if(s===fn)return r.RGBA;if(s===np)return r.LUMINANCE;if(s===ip)return r.LUMINANCE_ALPHA;if(s===yr)return r.DEPTH_COMPONENT;if(s===vs)return r.DEPTH_STENCIL;if(s===Yl)return o=e.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(s===xh)return r.RED;if(s===mc)return r.RED_INTEGER;if(s===yh)return r.RG;if(s===Po)return r.RG_INTEGER;if(s===ha)return r.RGBA_INTEGER;if(s===Wo||s===Xo||s===qo||s===jo)if(l===Rt)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(s===Wo)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(s===Xo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(s===qo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(s===jo)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(s===Wo)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(s===Xo)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(s===qo)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(s===jo)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(s===Yc||s===$c||s===Kc||s===Zc)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(s===Yc)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(s===$c)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(s===Kc)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(s===Zc)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(s===wh)return o=e.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(s===Jc||s===Qc)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(s===Jc)return l===Rt?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(s===Qc)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(s===eu||s===tu||s===nu||s===iu||s===ru||s===su||s===au||s===ou||s===lu||s===cu||s===uu||s===fu||s===hu||s===du)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(s===eu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(s===tu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(s===nu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(s===iu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(s===ru)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(s===su)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(s===au)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(s===ou)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(s===lu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(s===cu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(s===uu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(s===fu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(s===hu)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(s===du)return l===Rt?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(s===Yo||s===pu||s===mu)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(s===Yo)return l===Rt?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(s===pu)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(s===mu)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(s===rp||s===_u||s===gu||s===vu)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(s===Yo)return o.COMPRESSED_RED_RGTC1_EXT;if(s===_u)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(s===gu)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(s===vu)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return s===xr?n?r.UNSIGNED_INT_24_8:(o=e.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):r[s]!==void 0?r[s]:null}return{convert:i}}class R0 extends yn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class vr extends Vt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const C0={type:"move"};class vl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const g of e.hand.values()){const m=t.getJointPose(g,n),d=this._getHandJoint(c,g);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=u.position.distanceTo(h.position),p=.02,_=.005;c.inputState.pinching&&f>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(C0)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new vr;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class D0 extends Ar{constructor(e,t){super();const n=this;let i=null,s=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,f=null,p=null,_=null;const g=t.getContextAttributes();let m=null,d=null;const b=[],v=[],x=new Fe;let y=null;const M=new yn;M.layers.enable(1),M.viewport=new mt;const T=new yn;T.layers.enable(2),T.viewport=new mt;const N=[M,T],w=new R0;w.layers.enable(1),w.layers.enable(2);let A=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let ae=b[Q];return ae===void 0&&(ae=new vl,b[Q]=ae),ae.getTargetRaySpace()},this.getControllerGrip=function(Q){let ae=b[Q];return ae===void 0&&(ae=new vl,b[Q]=ae),ae.getGripSpace()},this.getHand=function(Q){let ae=b[Q];return ae===void 0&&(ae=new vl,b[Q]=ae),ae.getHandSpace()};function U(Q){const ae=v.indexOf(Q.inputSource);if(ae===-1)return;const we=b[ae];we!==void 0&&(we.update(Q.inputSource,Q.frame,c||a),we.dispatchEvent({type:Q.type,data:Q.inputSource}))}function W(){i.removeEventListener("select",U),i.removeEventListener("selectstart",U),i.removeEventListener("selectend",U),i.removeEventListener("squeeze",U),i.removeEventListener("squeezestart",U),i.removeEventListener("squeezeend",U),i.removeEventListener("end",W),i.removeEventListener("inputsourceschange",I);for(let Q=0;Q<b.length;Q++){const ae=v[Q];ae!==null&&(v[Q]=null,b[Q].disconnect(ae))}A=null,k=null,e.setRenderTarget(m),p=null,f=null,h=null,i=null,d=null,ve.stop(),n.isPresenting=!1,e.setPixelRatio(y),e.setSize(x.width,x.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){s=Q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){o=Q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h},this.getFrame=function(){return _},this.getSession=function(){return i},this.setSession=async function(Q){if(i=Q,i!==null){if(m=e.getRenderTarget(),i.addEventListener("select",U),i.addEventListener("selectstart",U),i.addEventListener("selectend",U),i.addEventListener("squeeze",U),i.addEventListener("squeezestart",U),i.addEventListener("squeezeend",U),i.addEventListener("end",W),i.addEventListener("inputsourceschange",I),g.xrCompatible!==!0&&await t.makeXRCompatible(),y=e.getPixelRatio(),e.getSize(x),i.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const ae={antialias:i.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(i,t,ae),i.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),d=new nr(p.framebufferWidth,p.framebufferHeight,{format:fn,type:yi,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil})}else{let ae=null,we=null,Pe=null;g.depth&&(Pe=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ae=g.stencil?vs:yr,we=g.stencil?xr:Bn);const _e={colorFormat:t.RGBA8,depthFormat:Pe,scaleFactor:s};h=new XRWebGLBinding(i,t),f=h.createProjectionLayer(_e),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),d=new nr(f.textureWidth,f.textureHeight,{format:fn,type:yi,depthTexture:new zh(f.textureWidth,f.textureHeight,we,void 0,void 0,void 0,void 0,void 0,void 0,ae),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0});const qe=e.properties.get(d);qe.__ignoreDepthValues=f.ignoreDepthValues}d.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),ve.setContext(i),ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function I(Q){for(let ae=0;ae<Q.removed.length;ae++){const we=Q.removed[ae],Pe=v.indexOf(we);Pe>=0&&(v[Pe]=null,b[Pe].disconnect(we))}for(let ae=0;ae<Q.added.length;ae++){const we=Q.added[ae];let Pe=v.indexOf(we);if(Pe===-1){for(let qe=0;qe<b.length;qe++)if(qe>=v.length){v.push(we),Pe=qe;break}else if(v[qe]===null){v[qe]=we,Pe=qe;break}if(Pe===-1)break}const _e=b[Pe];_e&&_e.connect(we)}}const H=new C,Z=new C;function J(Q,ae,we){H.setFromMatrixPosition(ae.matrixWorld),Z.setFromMatrixPosition(we.matrixWorld);const Pe=H.distanceTo(Z),_e=ae.projectionMatrix.elements,qe=we.projectionMatrix.elements,We=_e[14]/(_e[10]-1),Ue=_e[14]/(_e[10]+1),$e=(_e[9]+1)/_e[5],X=(_e[9]-1)/_e[5],Dt=(_e[8]-1)/_e[0],Ce=(qe[8]+1)/qe[0],Ke=We*Dt,ke=We*Ce,_t=Pe/(-Dt+Ce),Ze=_t*-Dt;ae.matrixWorld.decompose(Q.position,Q.quaternion,Q.scale),Q.translateX(Ze),Q.translateZ(_t),Q.matrixWorld.compose(Q.position,Q.quaternion,Q.scale),Q.matrixWorldInverse.copy(Q.matrixWorld).invert();const Ve=We+_t,st=Ue+_t,Lt=Ke-Ze,Pt=ke+(Pe-Ze),P=$e*Ue/st*Ve,E=X*Ue/st*Ve;Q.projectionMatrix.makePerspective(Lt,Pt,P,E,Ve,st),Q.projectionMatrixInverse.copy(Q.projectionMatrix).invert()}function ce(Q,ae){ae===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(ae.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(i===null)return;w.near=T.near=M.near=Q.near,w.far=T.far=M.far=Q.far,(A!==w.near||k!==w.far)&&(i.updateRenderState({depthNear:w.near,depthFar:w.far}),A=w.near,k=w.far);const ae=Q.parent,we=w.cameras;ce(w,ae);for(let Pe=0;Pe<we.length;Pe++)ce(we[Pe],ae);we.length===2?J(w,M,T):w.projectionMatrix.copy(M.projectionMatrix),ie(Q,w,ae)};function ie(Q,ae,we){we===null?Q.matrix.copy(ae.matrixWorld):(Q.matrix.copy(we.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(ae.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(ae.projectionMatrix),Q.projectionMatrixInverse.copy(ae.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=xs*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return w},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(Q){l=Q,f!==null&&(f.fixedFoveation=Q),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Q)};let se=null;function me(Q,ae){if(u=ae.getViewerPose(c||a),_=ae,u!==null){const we=u.views;p!==null&&(e.setRenderTargetFramebuffer(d,p.framebuffer),e.setRenderTarget(d));let Pe=!1;we.length!==w.cameras.length&&(w.cameras.length=0,Pe=!0);for(let _e=0;_e<we.length;_e++){const qe=we[_e];let We=null;if(p!==null)We=p.getViewport(qe);else{const $e=h.getViewSubImage(f,qe);We=$e.viewport,_e===0&&(e.setRenderTargetTextures(d,$e.colorTexture,f.ignoreDepthValues?void 0:$e.depthStencilTexture),e.setRenderTarget(d))}let Ue=N[_e];Ue===void 0&&(Ue=new yn,Ue.layers.enable(_e),Ue.viewport=new mt,N[_e]=Ue),Ue.matrix.fromArray(qe.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(qe.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(We.x,We.y,We.width,We.height),_e===0&&(w.matrix.copy(Ue.matrix),w.matrix.decompose(w.position,w.quaternion,w.scale)),Pe===!0&&w.cameras.push(Ue)}}for(let we=0;we<b.length;we++){const Pe=v[we],_e=b[we];Pe!==null&&_e!==void 0&&_e.update(Pe,ae,c||a)}se&&se(Q,ae),ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ae}),_=null}const ve=new Bh;ve.setAnimationLoop(me),this.setAnimationLoop=function(Q){se=Q},this.dispose=function(){}}}function P0(r,e){function t(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,Fh(r)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function i(m,d,b,v,x){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(m,d):d.isMeshToonMaterial?(s(m,d),h(m,d)):d.isMeshPhongMaterial?(s(m,d),u(m,d)):d.isMeshStandardMaterial?(s(m,d),f(m,d),d.isMeshPhysicalMaterial&&p(m,d,x)):d.isMeshMatcapMaterial?(s(m,d),_(m,d)):d.isMeshDepthMaterial?s(m,d):d.isMeshDistanceMaterial?(s(m,d),g(m,d)):d.isMeshNormalMaterial?s(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,b,v):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,t(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Mn&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,t(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Mn&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,t(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,t(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const b=e.get(d).envMap;if(b&&(m.envMap.value=b,m.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap){m.lightMap.value=d.lightMap;const v=r._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=d.lightMapIntensity*v,t(d.lightMap,m.lightMapTransform)}d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,b,v){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*b,m.scale.value=v*.5,d.map&&(m.map.value=d.map,t(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,t(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,t(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function u(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function h(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function f(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,m.roughnessMapTransform)),e.get(d).envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,b){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Mn&&m.clearcoatNormalScale.value.negate())),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,d){d.matcap&&(m.matcap.value=d.matcap)}function g(m,d){const b=e.get(d).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function I0(r,e,t,n){let i={},s={},a=[];const o=t.isWebGL2?r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(b,v){const x=v.program;n.uniformBlockBinding(b,x)}function c(b,v){let x=i[b.id];x===void 0&&(_(b),x=u(b),i[b.id]=x,b.addEventListener("dispose",m));const y=v.program;n.updateUBOMapping(b,y);const M=e.render.frame;s[b.id]!==M&&(f(b),s[b.id]=M)}function u(b){const v=h();b.__bindingPointIndex=v;const x=r.createBuffer(),y=b.__size,M=b.usage;return r.bindBuffer(r.UNIFORM_BUFFER,x),r.bufferData(r.UNIFORM_BUFFER,y,M),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,v,x),x}function h(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(b){const v=i[b.id],x=b.uniforms,y=b.__cache;r.bindBuffer(r.UNIFORM_BUFFER,v);for(let M=0,T=x.length;M<T;M++){const N=x[M];if(p(N,M,y)===!0){const w=N.__offset,A=Array.isArray(N.value)?N.value:[N.value];let k=0;for(let U=0;U<A.length;U++){const W=A[U],I=g(W);typeof W=="number"?(N.__data[0]=W,r.bufferSubData(r.UNIFORM_BUFFER,w+k,N.__data)):W.isMatrix3?(N.__data[0]=W.elements[0],N.__data[1]=W.elements[1],N.__data[2]=W.elements[2],N.__data[3]=W.elements[0],N.__data[4]=W.elements[3],N.__data[5]=W.elements[4],N.__data[6]=W.elements[5],N.__data[7]=W.elements[0],N.__data[8]=W.elements[6],N.__data[9]=W.elements[7],N.__data[10]=W.elements[8],N.__data[11]=W.elements[0]):(W.toArray(N.__data,k),k+=I.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,w,N.__data)}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function p(b,v,x){const y=b.value;if(x[v]===void 0){if(typeof y=="number")x[v]=y;else{const M=Array.isArray(y)?y:[y],T=[];for(let N=0;N<M.length;N++)T.push(M[N].clone());x[v]=T}return!0}else if(typeof y=="number"){if(x[v]!==y)return x[v]=y,!0}else{const M=Array.isArray(x[v])?x[v]:[x[v]],T=Array.isArray(y)?y:[y];for(let N=0;N<M.length;N++){const w=M[N];if(w.equals(T[N])===!1)return w.copy(T[N]),!0}}return!1}function _(b){const v=b.uniforms;let x=0;const y=16;let M=0;for(let T=0,N=v.length;T<N;T++){const w=v[T],A={boundary:0,storage:0},k=Array.isArray(w.value)?w.value:[w.value];for(let U=0,W=k.length;U<W;U++){const I=k[U],H=g(I);A.boundary+=H.boundary,A.storage+=H.storage}if(w.__data=new Float32Array(A.storage/Float32Array.BYTES_PER_ELEMENT),w.__offset=x,T>0){M=x%y;const U=y-M;M!==0&&U-A.boundary<0&&(x+=y-M,w.__offset=x)}x+=A.storage}return M=x%y,M>0&&(x+=y-M),b.__size=x,b.__cache={},this}function g(b){const v={boundary:0,storage:0};return typeof b=="number"?(v.boundary=4,v.storage=4):b.isVector2?(v.boundary=8,v.storage=8):b.isVector3||b.isColor?(v.boundary=16,v.storage=12):b.isVector4?(v.boundary=16,v.storage=16):b.isMatrix3?(v.boundary=48,v.storage=48):b.isMatrix4?(v.boundary=64,v.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),v}function m(b){const v=b.target;v.removeEventListener("dispose",m);const x=a.indexOf(v.__bindingPointIndex);a.splice(x,1),r.deleteBuffer(i[v.id]),delete i[v.id],delete s[v.id]}function d(){for(const b in i)r.deleteBuffer(i[b]);a=[],i={},s={}}return{bind:l,update:c,dispose:d}}class Xh{constructor(e={}){const{canvas:t=Dp(),context:n=null,depth:i=!0,stencil:s=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1}=e;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;const p=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const d=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ut,this._useLegacyLights=!1,this.toneMapping=er,this.toneMappingExposure=1;const v=this;let x=!1,y=0,M=0,T=null,N=-1,w=null;const A=new mt,k=new mt;let U=null;const W=new Ye(0);let I=0,H=t.width,Z=t.height,J=1,ce=null,ie=null;const se=new mt(0,0,H,Z),me=new mt(0,0,H,Z);let ve=!1;const Q=new bc;let ae=!1,we=!1,Pe=null;const _e=new Ne,qe=new Fe,We=new C,Ue={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function $e(){return T===null?J:1}let X=n;function Dt(L,V){for(let j=0;j<L.length;j++){const K=L[j],Y=t.getContext(K,V);if(Y!==null)return Y}return null}try{const L={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${dc}`),t.addEventListener("webglcontextlost",Ge,!1),t.addEventListener("webglcontextrestored",O,!1),t.addEventListener("webglcontextcreationerror",ge,!1),X===null){const V=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&V.shift(),X=Dt(V,L),X===null)throw Dt(V)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&X instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),X.getShaderPrecisionFormat===void 0&&(X.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}let Ce,Ke,ke,_t,Ze,Ve,st,Lt,Pt,P,E,q,le,re,he,Me,pe,xe,F,de,ne,Be,Le,De;function Se(){Ce=new Wg(X),Ke=new Bg(X,Ce,e),Ce.init(Ke),Be=new L0(X,Ce,Ke),ke=new T0(X,Ce,Ke),_t=new jg(X),Ze=new h0,Ve=new A0(X,Ce,ke,Ze,Ke,Be,_t),st=new kg(v),Lt=new Gg(v),Pt=new tm(X,Ke),Le=new Og(X,Ce,Pt,Ke),P=new Xg(X,Pt,_t,Le),E=new Zg(X,P,Pt,_t),F=new Kg(X,Ke,Ve),Me=new zg(Ze),q=new f0(v,st,Lt,Ce,Ke,Le,Me),le=new P0(v,Ze),re=new p0,he=new x0(Ce,Ke),xe=new Fg(v,st,Lt,ke,E,f,l),pe=new M0(v,E,Ke),De=new I0(X,_t,Ke,ke),de=new Ug(X,Ce,_t,Ke),ne=new qg(X,Ce,_t,Ke),_t.programs=q.programs,v.capabilities=Ke,v.extensions=Ce,v.properties=Ze,v.renderLists=re,v.shadowMap=pe,v.state=ke,v.info=_t}Se();const ye=new D0(v,X);this.xr=ye,this.getContext=function(){return X},this.getContextAttributes=function(){return X.getContextAttributes()},this.forceContextLoss=function(){const L=Ce.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){const L=Ce.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(L){L!==void 0&&(J=L,this.setSize(H,Z,!1))},this.getSize=function(L){return L.set(H,Z)},this.setSize=function(L,V,j=!0){if(ye.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=L,Z=V,t.width=Math.floor(L*J),t.height=Math.floor(V*J),j===!0&&(t.style.width=L+"px",t.style.height=V+"px"),this.setViewport(0,0,L,V)},this.getDrawingBufferSize=function(L){return L.set(H*J,Z*J).floor()},this.setDrawingBufferSize=function(L,V,j){H=L,Z=V,J=j,t.width=Math.floor(L*j),t.height=Math.floor(V*j),this.setViewport(0,0,L,V)},this.getCurrentViewport=function(L){return L.copy(A)},this.getViewport=function(L){return L.copy(se)},this.setViewport=function(L,V,j,K){L.isVector4?se.set(L.x,L.y,L.z,L.w):se.set(L,V,j,K),ke.viewport(A.copy(se).multiplyScalar(J).floor())},this.getScissor=function(L){return L.copy(me)},this.setScissor=function(L,V,j,K){L.isVector4?me.set(L.x,L.y,L.z,L.w):me.set(L,V,j,K),ke.scissor(k.copy(me).multiplyScalar(J).floor())},this.getScissorTest=function(){return ve},this.setScissorTest=function(L){ke.setScissorTest(ve=L)},this.setOpaqueSort=function(L){ce=L},this.setTransparentSort=function(L){ie=L},this.getClearColor=function(L){return L.copy(xe.getClearColor())},this.setClearColor=function(){xe.setClearColor.apply(xe,arguments)},this.getClearAlpha=function(){return xe.getClearAlpha()},this.setClearAlpha=function(){xe.setClearAlpha.apply(xe,arguments)},this.clear=function(L=!0,V=!0,j=!0){let K=0;if(L){let Y=!1;if(T!==null){const Ee=T.texture.format;Y=Ee===ha||Ee===Po||Ee===mc}if(Y){const Ee=T.texture.type,Ie=Ee===yi||Ee===Bn||Ee===Do||Ee===xr||Ee===vh||Ee===bh,He=xe.getClearColor(),Xe=xe.getClearAlpha(),et=He.r,je=He.g,Je=He.b;Ie?(p[0]=et,p[1]=je,p[2]=Je,p[3]=Xe,X.clearBufferuiv(X.COLOR,0,p)):(_[0]=et,_[1]=je,_[2]=Je,_[3]=Xe,X.clearBufferiv(X.COLOR,0,_))}else K|=X.COLOR_BUFFER_BIT}V&&(K|=X.DEPTH_BUFFER_BIT),j&&(K|=X.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),X.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Ge,!1),t.removeEventListener("webglcontextrestored",O,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),re.dispose(),he.dispose(),Ze.dispose(),st.dispose(),Lt.dispose(),E.dispose(),Le.dispose(),De.dispose(),q.dispose(),ye.dispose(),ye.removeEventListener("sessionstart",Wt),ye.removeEventListener("sessionend",ft),Pe&&(Pe.dispose(),Pe=null),ht.stop()};function Ge(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),x=!0}function O(){console.log("THREE.WebGLRenderer: Context Restored."),x=!1;const L=_t.autoReset,V=pe.enabled,j=pe.autoUpdate,K=pe.needsUpdate,Y=pe.type;Se(),_t.autoReset=L,pe.enabled=V,pe.autoUpdate=j,pe.needsUpdate=K,pe.type=Y}function ge(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function oe(L){const V=L.target;V.removeEventListener("dispose",oe),ee(V)}function ee(L){fe(L),Ze.remove(L)}function fe(L){const V=Ze.get(L).programs;V!==void 0&&(V.forEach(function(j){q.releaseProgram(j)}),L.isShaderMaterial&&q.releaseShaderCache(L))}this.renderBufferDirect=function(L,V,j,K,Y,Ee){V===null&&(V=Ue);const Ie=Y.isMesh&&Y.matrixWorld.determinant()<0,He=Qn(L,V,j,K,Y);ke.setMaterial(K,Ie);let Xe=j.index,et=1;if(K.wireframe===!0){if(Xe=P.getWireframeAttribute(j),Xe===void 0)return;et=2}const je=j.drawRange,Je=j.attributes.position;let xt=je.start*et,Xt=(je.start+je.count)*et;Ee!==null&&(xt=Math.max(xt,Ee.start*et),Xt=Math.min(Xt,(Ee.start+Ee.count)*et)),Xe!==null?(xt=Math.max(xt,0),Xt=Math.min(Xt,Xe.count)):Je!=null&&(xt=Math.max(xt,0),Xt=Math.min(Xt,Je.count));const Ht=Xt-xt;if(Ht<0||Ht===1/0)return;Le.setup(Y,K,He,j,Xe);let pn,at=de;if(Xe!==null&&(pn=Pt.get(Xe),at=ne,at.setIndex(pn)),Y.isMesh)K.wireframe===!0?(ke.setLineWidth(K.wireframeLinewidth*$e()),at.setMode(X.LINES)):at.setMode(X.TRIANGLES);else if(Y.isLine){let Qe=K.linewidth;Qe===void 0&&(Qe=1),ke.setLineWidth(Qe*$e()),Y.isLineSegments?at.setMode(X.LINES):Y.isLineLoop?at.setMode(X.LINE_LOOP):at.setMode(X.LINE_STRIP)}else Y.isPoints?at.setMode(X.POINTS):Y.isSprite&&at.setMode(X.TRIANGLES);if(Y.isBatchedMesh)at.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else if(Y.isInstancedMesh)at.renderInstances(xt,Ht,Y.count);else if(j.isInstancedBufferGeometry){const Qe=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,rr=Math.min(j.instanceCount,Qe);at.renderInstances(xt,Ht,rr)}else at.render(xt,Ht)};function Re(L,V,j){L.transparent===!0&&L.side===jn&&L.forceSinglePass===!1?(L.side=Mn,L.needsUpdate=!0,pi(L,V,j),L.side=ui,L.needsUpdate=!0,pi(L,V,j),L.side=jn):pi(L,V,j)}this.compile=function(L,V,j=null){j===null&&(j=L),m=he.get(j),m.init(),b.push(m),j.traverseVisible(function(Y){Y.isLight&&Y.layers.test(V.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),L!==j&&L.traverseVisible(function(Y){Y.isLight&&Y.layers.test(V.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),m.setupLights(v._useLegacyLights);const K=new Set;return L.traverse(function(Y){const Ee=Y.material;if(Ee)if(Array.isArray(Ee))for(let Ie=0;Ie<Ee.length;Ie++){const He=Ee[Ie];Re(He,j,Y),K.add(He)}else Re(Ee,j,Y),K.add(Ee)}),b.pop(),m=null,K},this.compileAsync=function(L,V,j=null){const K=this.compile(L,V,j);return new Promise(Y=>{function Ee(){if(K.forEach(function(Ie){Ze.get(Ie).currentProgram.isReady()&&K.delete(Ie)}),K.size===0){Y(L);return}setTimeout(Ee,10)}Ce.get("KHR_parallel_shader_compile")!==null?Ee():setTimeout(Ee,10)})};let tt=null;function gt(L){tt&&tt(L)}function Wt(){ht.stop()}function ft(){ht.start()}const ht=new Bh;ht.setAnimationLoop(gt),typeof self<"u"&&ht.setContext(self),this.setAnimationLoop=function(L){tt=L,ye.setAnimationLoop(L),L===null?ht.stop():ht.start()},ye.addEventListener("sessionstart",Wt),ye.addEventListener("sessionend",ft),this.render=function(L,V){if(V!==void 0&&V.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(x===!0)return;L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),V.parent===null&&V.matrixWorldAutoUpdate===!0&&V.updateMatrixWorld(),ye.enabled===!0&&ye.isPresenting===!0&&(ye.cameraAutoUpdate===!0&&ye.updateCamera(V),V=ye.getCamera()),L.isScene===!0&&L.onBeforeRender(v,L,V,T),m=he.get(L,b.length),m.init(),b.push(m),_e.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),Q.setFromProjectionMatrix(_e),we=this.localClippingEnabled,ae=Me.init(this.clippingPlanes,we),g=re.get(L,d.length),g.init(),d.push(g),Ln(L,V,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(ce,ie),this.info.render.frame++,ae===!0&&Me.beginShadows();const j=m.state.shadowsArray;if(pe.render(j,L,V),ae===!0&&Me.endShadows(),this.info.autoReset===!0&&this.info.reset(),xe.render(g,L),m.setupLights(v._useLegacyLights),V.isArrayCamera){const K=V.cameras;for(let Y=0,Ee=K.length;Y<Ee;Y++){const Ie=K[Y];di(g,L,Ie,Ie.viewport)}}else di(g,L,V);T!==null&&(Ve.updateMultisampleRenderTarget(T),Ve.updateRenderTargetMipmap(T)),L.isScene===!0&&L.onAfterRender(v,L,V),Le.resetDefaultState(),N=-1,w=null,b.pop(),b.length>0?m=b[b.length-1]:m=null,d.pop(),d.length>0?g=d[d.length-1]:g=null};function Ln(L,V,j,K){if(L.visible===!1)return;if(L.layers.test(V.layers)){if(L.isGroup)j=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(V);else if(L.isLight)m.pushLight(L),L.castShadow&&m.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||Q.intersectsSprite(L)){K&&We.setFromMatrixPosition(L.matrixWorld).applyMatrix4(_e);const Ie=E.update(L),He=L.material;He.visible&&g.push(L,Ie,He,j,We.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||Q.intersectsObject(L))){const Ie=E.update(L),He=L.material;if(K&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),We.copy(L.boundingSphere.center)):(Ie.boundingSphere===null&&Ie.computeBoundingSphere(),We.copy(Ie.boundingSphere.center)),We.applyMatrix4(L.matrixWorld).applyMatrix4(_e)),Array.isArray(He)){const Xe=Ie.groups;for(let et=0,je=Xe.length;et<je;et++){const Je=Xe[et],xt=He[Je.materialIndex];xt&&xt.visible&&g.push(L,Ie,xt,j,We.z,Je)}}else He.visible&&g.push(L,Ie,He,j,We.z,null)}}const Ee=L.children;for(let Ie=0,He=Ee.length;Ie<He;Ie++)Ln(Ee[Ie],V,j,K)}function di(L,V,j,K){const Y=L.opaque,Ee=L.transmissive,Ie=L.transparent;m.setupLightsView(j),ae===!0&&Me.setGlobalState(v.clippingPlanes,j),Ee.length>0&&dn(Y,Ee,V,j),K&&ke.viewport(A.copy(K)),Y.length>0&&ki(Y,V,j),Ee.length>0&&ki(Ee,V,j),Ie.length>0&&ki(Ie,V,j),ke.buffers.depth.setTest(!0),ke.buffers.depth.setMask(!0),ke.buffers.color.setMask(!0),ke.setPolygonOffset(!1)}function dn(L,V,j,K){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;const Ee=Ke.isWebGL2;Pe===null&&(Pe=new nr(1,1,{generateMipmaps:!0,type:Ce.has("EXT_color_buffer_half_float")?fa:yi,minFilter:Mr,samples:Ee?4:0})),v.getDrawingBufferSize(qe),Ee?Pe.setSize(qe.x,qe.y):Pe.setSize(To(qe.x),To(qe.y));const Ie=v.getRenderTarget();v.setRenderTarget(Pe),v.getClearColor(W),I=v.getClearAlpha(),I<1&&v.setClearColor(16777215,.5),v.clear();const He=v.toneMapping;v.toneMapping=er,ki(L,j,K),Ve.updateMultisampleRenderTarget(Pe),Ve.updateRenderTargetMipmap(Pe);let Xe=!1;for(let et=0,je=V.length;et<je;et++){const Je=V[et],xt=Je.object,Xt=Je.geometry,Ht=Je.material,pn=Je.group;if(Ht.side===jn&&xt.layers.test(K.layers)){const at=Ht.side;Ht.side=Mn,Ht.needsUpdate=!0,Lr(xt,j,K,Xt,Ht,pn),Ht.side=at,Ht.needsUpdate=!0,Xe=!0}}Xe===!0&&(Ve.updateMultisampleRenderTarget(Pe),Ve.updateRenderTargetMipmap(Pe)),v.setRenderTarget(Ie),v.setClearColor(W,I),v.toneMapping=He}function ki(L,V,j){const K=V.isScene===!0?V.overrideMaterial:null;for(let Y=0,Ee=L.length;Y<Ee;Y++){const Ie=L[Y],He=Ie.object,Xe=Ie.geometry,et=K===null?Ie.material:K,je=Ie.group;He.layers.test(j.layers)&&Lr(He,V,j,Xe,et,je)}}function Lr(L,V,j,K,Y,Ee){L.onBeforeRender(v,V,j,K,Y,Ee),L.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),Y.onBeforeRender(v,V,j,K,L,Ee),Y.transparent===!0&&Y.side===jn&&Y.forceSinglePass===!1?(Y.side=Mn,Y.needsUpdate=!0,v.renderBufferDirect(j,V,K,Y,L,Ee),Y.side=ui,Y.needsUpdate=!0,v.renderBufferDirect(j,V,K,Y,L,Ee),Y.side=jn):v.renderBufferDirect(j,V,K,Y,L,Ee),L.onAfterRender(v,V,j,K,Y,Ee)}function pi(L,V,j){V.isScene!==!0&&(V=Ue);const K=Ze.get(L),Y=m.state.lights,Ee=m.state.shadowsArray,Ie=Y.state.version,He=q.getParameters(L,Y.state,Ee,V,j),Xe=q.getProgramCacheKey(He);let et=K.programs;K.environment=L.isMeshStandardMaterial?V.environment:null,K.fog=V.fog,K.envMap=(L.isMeshStandardMaterial?Lt:st).get(L.envMap||K.environment),et===void 0&&(L.addEventListener("dispose",oe),et=new Map,K.programs=et);let je=et.get(Xe);if(je!==void 0){if(K.currentProgram===je&&K.lightsStateVersion===Ie)return Cr(L,He),je}else He.uniforms=q.getUniforms(L),L.onBuild(j,He,v),L.onBeforeCompile(He,v),je=q.acquireProgram(He,Xe),et.set(Xe,je),K.uniforms=He.uniforms;const Je=K.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(Je.clippingPlanes=Me.uniform),Cr(L,He),K.needsLights=Ds(L),K.lightsStateVersion=Ie,K.needsLights&&(Je.ambientLightColor.value=Y.state.ambient,Je.lightProbe.value=Y.state.probe,Je.directionalLights.value=Y.state.directional,Je.directionalLightShadows.value=Y.state.directionalShadow,Je.spotLights.value=Y.state.spot,Je.spotLightShadows.value=Y.state.spotShadow,Je.rectAreaLights.value=Y.state.rectArea,Je.ltc_1.value=Y.state.rectAreaLTC1,Je.ltc_2.value=Y.state.rectAreaLTC2,Je.pointLights.value=Y.state.point,Je.pointLightShadows.value=Y.state.pointShadow,Je.hemisphereLights.value=Y.state.hemi,Je.directionalShadowMap.value=Y.state.directionalShadowMap,Je.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Je.spotShadowMap.value=Y.state.spotShadowMap,Je.spotLightMatrix.value=Y.state.spotLightMatrix,Je.spotLightMap.value=Y.state.spotLightMap,Je.pointShadowMap.value=Y.state.pointShadowMap,Je.pointShadowMatrix.value=Y.state.pointShadowMatrix),K.currentProgram=je,K.uniformsList=null,je}function Rr(L){if(L.uniformsList===null){const V=L.currentProgram.getUniforms();L.uniformsList=vo.seqWithValue(V.seq,L.uniforms)}return L.uniformsList}function Cr(L,V){const j=Ze.get(L);j.outputColorSpace=V.outputColorSpace,j.batching=V.batching,j.instancing=V.instancing,j.instancingColor=V.instancingColor,j.skinning=V.skinning,j.morphTargets=V.morphTargets,j.morphNormals=V.morphNormals,j.morphColors=V.morphColors,j.morphTargetsCount=V.morphTargetsCount,j.numClippingPlanes=V.numClippingPlanes,j.numIntersection=V.numClipIntersection,j.vertexAlphas=V.vertexAlphas,j.vertexTangents=V.vertexTangents,j.toneMapping=V.toneMapping}function Qn(L,V,j,K,Y){V.isScene!==!0&&(V=Ue),Ve.resetTextureUnits();const Ee=V.fog,Ie=K.isMeshStandardMaterial?V.environment:null,He=T===null?v.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:Kt,Xe=(K.isMeshStandardMaterial?Lt:st).get(K.envMap||Ie),et=K.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,je=!!j.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Je=!!j.morphAttributes.position,xt=!!j.morphAttributes.normal,Xt=!!j.morphAttributes.color;let Ht=er;K.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Ht=v.toneMapping);const pn=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,at=pn!==void 0?pn.length:0,Qe=Ze.get(K),rr=m.state.lights;if(ae===!0&&(we===!0||L!==w)){const te=L===w&&K.id===N;Me.setState(K,L,te)}let yt=!1;K.version===Qe.__version?(Qe.needsLights&&Qe.lightsStateVersion!==rr.state.version||Qe.outputColorSpace!==He||Y.isBatchedMesh&&Qe.batching===!1||!Y.isBatchedMesh&&Qe.batching===!0||Y.isInstancedMesh&&Qe.instancing===!1||!Y.isInstancedMesh&&Qe.instancing===!0||Y.isSkinnedMesh&&Qe.skinning===!1||!Y.isSkinnedMesh&&Qe.skinning===!0||Y.isInstancedMesh&&Qe.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Qe.instancingColor===!1&&Y.instanceColor!==null||Qe.envMap!==Xe||K.fog===!0&&Qe.fog!==Ee||Qe.numClippingPlanes!==void 0&&(Qe.numClippingPlanes!==Me.numPlanes||Qe.numIntersection!==Me.numIntersection)||Qe.vertexAlphas!==et||Qe.vertexTangents!==je||Qe.morphTargets!==Je||Qe.morphNormals!==xt||Qe.morphColors!==Xt||Qe.toneMapping!==Ht||Ke.isWebGL2===!0&&Qe.morphTargetsCount!==at)&&(yt=!0):(yt=!0,Qe.__version=K.version);let Vn=Qe.currentProgram;yt===!0&&(Vn=pi(K,V,Y));let Dr=!1,en=!1,ln=!1;const qt=Vn.getUniforms(),S=Qe.uniforms;if(ke.useProgram(Vn.program)&&(Dr=!0,en=!0,ln=!0),K.id!==N&&(N=K.id,en=!0),Dr||w!==L){qt.setValue(X,"projectionMatrix",L.projectionMatrix),qt.setValue(X,"viewMatrix",L.matrixWorldInverse);const te=qt.map.cameraPosition;te!==void 0&&te.setValue(X,We.setFromMatrixPosition(L.matrixWorld)),Ke.logarithmicDepthBuffer&&qt.setValue(X,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&qt.setValue(X,"isOrthographic",L.isOrthographicCamera===!0),w!==L&&(w=L,en=!0,ln=!0)}if(Y.isSkinnedMesh){qt.setOptional(X,Y,"bindMatrix"),qt.setOptional(X,Y,"bindMatrixInverse");const te=Y.skeleton;te&&(Ke.floatVertexTextures?(te.boneTexture===null&&te.computeBoneTexture(),qt.setValue(X,"boneTexture",te.boneTexture,Ve)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}Y.isBatchedMesh&&(qt.setOptional(X,Y,"batchingTexture"),qt.setValue(X,"batchingTexture",Y._matricesTexture,Ve));const z=j.morphAttributes;if((z.position!==void 0||z.normal!==void 0||z.color!==void 0&&Ke.isWebGL2===!0)&&F.update(Y,j,Vn),(en||Qe.receiveShadow!==Y.receiveShadow)&&(Qe.receiveShadow=Y.receiveShadow,qt.setValue(X,"receiveShadow",Y.receiveShadow)),K.isMeshGouraudMaterial&&K.envMap!==null&&(S.envMap.value=Xe,S.flipEnvMap.value=Xe.isCubeTexture&&Xe.isRenderTargetTexture===!1?-1:1),en&&(qt.setValue(X,"toneMappingExposure",v.toneMappingExposure),Qe.needsLights&&Vi(S,ln),Ee&&K.fog===!0&&le.refreshFogUniforms(S,Ee),le.refreshMaterialUniforms(S,K,J,Z,Pe),vo.upload(X,Rr(Qe),S,Ve)),K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(vo.upload(X,Rr(Qe),S,Ve),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&qt.setValue(X,"center",Y.center),qt.setValue(X,"modelViewMatrix",Y.modelViewMatrix),qt.setValue(X,"normalMatrix",Y.normalMatrix),qt.setValue(X,"modelMatrix",Y.matrixWorld),K.isShaderMaterial||K.isRawShaderMaterial){const te=K.uniformsGroups;for(let G=0,ue=te.length;G<ue;G++)if(Ke.isWebGL2){const Oe=te[G];De.update(Oe,Vn),De.bind(Oe,Vn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Vn}function Vi(L,V){L.ambientLightColor.needsUpdate=V,L.lightProbe.needsUpdate=V,L.directionalLights.needsUpdate=V,L.directionalLightShadows.needsUpdate=V,L.pointLights.needsUpdate=V,L.pointLightShadows.needsUpdate=V,L.spotLights.needsUpdate=V,L.spotLightShadows.needsUpdate=V,L.rectAreaLights.needsUpdate=V,L.hemisphereLights.needsUpdate=V}function Ds(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return y},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(L,V,j){Ze.get(L.texture).__webglTexture=V,Ze.get(L.depthTexture).__webglTexture=j;const K=Ze.get(L);K.__hasExternalTextures=!0,K.__hasExternalTextures&&(K.__autoAllocateDepthBuffer=j===void 0,K.__autoAllocateDepthBuffer||Ce.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),K.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(L,V){const j=Ze.get(L);j.__webglFramebuffer=V,j.__useDefaultFramebuffer=V===void 0},this.setRenderTarget=function(L,V=0,j=0){T=L,y=V,M=j;let K=!0,Y=null,Ee=!1,Ie=!1;if(L){const Xe=Ze.get(L);Xe.__useDefaultFramebuffer!==void 0?(ke.bindFramebuffer(X.FRAMEBUFFER,null),K=!1):Xe.__webglFramebuffer===void 0?Ve.setupRenderTarget(L):Xe.__hasExternalTextures&&Ve.rebindTextures(L,Ze.get(L.texture).__webglTexture,Ze.get(L.depthTexture).__webglTexture);const et=L.texture;(et.isData3DTexture||et.isDataArrayTexture||et.isCompressedArrayTexture)&&(Ie=!0);const je=Ze.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(je[V])?Y=je[V][j]:Y=je[V],Ee=!0):Ke.isWebGL2&&L.samples>0&&Ve.useMultisampledRTT(L)===!1?Y=Ze.get(L).__webglMultisampledFramebuffer:Array.isArray(je)?Y=je[j]:Y=je,A.copy(L.viewport),k.copy(L.scissor),U=L.scissorTest}else A.copy(se).multiplyScalar(J).floor(),k.copy(me).multiplyScalar(J).floor(),U=ve;if(ke.bindFramebuffer(X.FRAMEBUFFER,Y)&&Ke.drawBuffers&&K&&ke.drawBuffers(L,Y),ke.viewport(A),ke.scissor(k),ke.setScissorTest(U),Ee){const Xe=Ze.get(L.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_CUBE_MAP_POSITIVE_X+V,Xe.__webglTexture,j)}else if(Ie){const Xe=Ze.get(L.texture),et=V||0;X.framebufferTextureLayer(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,Xe.__webglTexture,j||0,et)}N=-1},this.readRenderTargetPixels=function(L,V,j,K,Y,Ee,Ie){if(!(L&&L.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let He=Ze.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Ie!==void 0&&(He=He[Ie]),He){ke.bindFramebuffer(X.FRAMEBUFFER,He);try{const Xe=L.texture,et=Xe.format,je=Xe.type;if(et!==fn&&Be.convert(et)!==X.getParameter(X.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Je=je===fa&&(Ce.has("EXT_color_buffer_half_float")||Ke.isWebGL2&&Ce.has("EXT_color_buffer_float"));if(je!==yi&&Be.convert(je)!==X.getParameter(X.IMPLEMENTATION_COLOR_READ_TYPE)&&!(je===En&&(Ke.isWebGL2||Ce.has("OES_texture_float")||Ce.has("WEBGL_color_buffer_float")))&&!Je){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}V>=0&&V<=L.width-K&&j>=0&&j<=L.height-Y&&X.readPixels(V,j,K,Y,Be.convert(et),Be.convert(je),Ee)}finally{const Xe=T!==null?Ze.get(T).__webglFramebuffer:null;ke.bindFramebuffer(X.FRAMEBUFFER,Xe)}}},this.copyFramebufferToTexture=function(L,V,j=0){const K=Math.pow(2,-j),Y=Math.floor(V.image.width*K),Ee=Math.floor(V.image.height*K);Ve.setTexture2D(V,0),X.copyTexSubImage2D(X.TEXTURE_2D,j,0,0,L.x,L.y,Y,Ee),ke.unbindTexture()},this.copyTextureToTexture=function(L,V,j,K=0){const Y=V.image.width,Ee=V.image.height,Ie=Be.convert(j.format),He=Be.convert(j.type);Ve.setTexture2D(j,0),X.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,j.flipY),X.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,j.premultiplyAlpha),X.pixelStorei(X.UNPACK_ALIGNMENT,j.unpackAlignment),V.isDataTexture?X.texSubImage2D(X.TEXTURE_2D,K,L.x,L.y,Y,Ee,Ie,He,V.image.data):V.isCompressedTexture?X.compressedTexSubImage2D(X.TEXTURE_2D,K,L.x,L.y,V.mipmaps[0].width,V.mipmaps[0].height,Ie,V.mipmaps[0].data):X.texSubImage2D(X.TEXTURE_2D,K,L.x,L.y,Ie,He,V.image),K===0&&j.generateMipmaps&&X.generateMipmap(X.TEXTURE_2D),ke.unbindTexture()},this.copyTextureToTexture3D=function(L,V,j,K,Y=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const Ee=L.max.x-L.min.x+1,Ie=L.max.y-L.min.y+1,He=L.max.z-L.min.z+1,Xe=Be.convert(K.format),et=Be.convert(K.type);let je;if(K.isData3DTexture)Ve.setTexture3D(K,0),je=X.TEXTURE_3D;else if(K.isDataArrayTexture)Ve.setTexture2DArray(K,0),je=X.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}X.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,K.flipY),X.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,K.premultiplyAlpha),X.pixelStorei(X.UNPACK_ALIGNMENT,K.unpackAlignment);const Je=X.getParameter(X.UNPACK_ROW_LENGTH),xt=X.getParameter(X.UNPACK_IMAGE_HEIGHT),Xt=X.getParameter(X.UNPACK_SKIP_PIXELS),Ht=X.getParameter(X.UNPACK_SKIP_ROWS),pn=X.getParameter(X.UNPACK_SKIP_IMAGES),at=j.isCompressedTexture?j.mipmaps[0]:j.image;X.pixelStorei(X.UNPACK_ROW_LENGTH,at.width),X.pixelStorei(X.UNPACK_IMAGE_HEIGHT,at.height),X.pixelStorei(X.UNPACK_SKIP_PIXELS,L.min.x),X.pixelStorei(X.UNPACK_SKIP_ROWS,L.min.y),X.pixelStorei(X.UNPACK_SKIP_IMAGES,L.min.z),j.isDataTexture||j.isData3DTexture?X.texSubImage3D(je,Y,V.x,V.y,V.z,Ee,Ie,He,Xe,et,at.data):j.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),X.compressedTexSubImage3D(je,Y,V.x,V.y,V.z,Ee,Ie,He,Xe,at.data)):X.texSubImage3D(je,Y,V.x,V.y,V.z,Ee,Ie,He,Xe,et,at),X.pixelStorei(X.UNPACK_ROW_LENGTH,Je),X.pixelStorei(X.UNPACK_IMAGE_HEIGHT,xt),X.pixelStorei(X.UNPACK_SKIP_PIXELS,Xt),X.pixelStorei(X.UNPACK_SKIP_ROWS,Ht),X.pixelStorei(X.UNPACK_SKIP_IMAGES,pn),Y===0&&K.generateMipmaps&&X.generateMipmap(je),ke.unbindTexture()},this.initTexture=function(L){L.isCubeTexture?Ve.setTextureCube(L,0):L.isData3DTexture?Ve.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?Ve.setTexture2DArray(L,0):Ve.setTexture2D(L,0),ke.unbindTexture()},this.resetState=function(){y=0,M=0,T=null,ke.reset(),Le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Oi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===gc?"display-p3":"srgb",t.unpackColorSpace=pt.workingColorSpace===Io?"display-p3":"srgb"}get physicallyCorrectLights(){return console.warn("THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead."),!this.useLegacyLights}set physicallyCorrectLights(e){console.warn("THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead."),this.useLegacyLights=!e}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ut?wr:Sh}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===wr?Ut:Kt}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class N0 extends Xh{}N0.prototype.isWebGL1Renderer=!0;class F0 extends Vt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}}class O0{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=jl,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=oi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn('THREE.InterleavedBuffer: "updateRange" is deprecated and removed in r169. Use "addUpdateRange()" instead.'),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,s=this.stride;i<s;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=oi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=oi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const bn=new C;class yc{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)bn.fromBufferAttribute(this,t),bn.applyMatrix4(e),this.setXYZ(t,bn.x,bn.y,bn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)bn.fromBufferAttribute(this,t),bn.applyNormalMatrix(e),this.setXYZ(t,bn.x,bn.y,bn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)bn.fromBufferAttribute(this,t),bn.transformDirection(e),this.setXYZ(t,bn.x,bn.y,bn.z);return this}setX(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=xi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=xi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=xi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=xi(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array),i=Et(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Et(t,this.array),n=Et(n,this.array),i=Et(i,this.array),s=Et(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return new $t(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new yc(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[i+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}const uf=new C,ff=new mt,hf=new mt,U0=new C,df=new Ne,Wa=new C,bl=new hi,pf=new Ne,xl=new va;class B0 extends Sn{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=jc,this.bindMatrix=new Ne,this.bindMatrixInverse=new Ne,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){const e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Zt),this.boundingBox.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Wa),this.boundingBox.expandByPoint(Wa)}computeBoundingSphere(){const e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new hi),this.boundingSphere.makeEmpty();const t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Wa),this.boundingSphere.expandByPoint(Wa)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){const n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bl.copy(this.boundingSphere),bl.applyMatrix4(i),e.ray.intersectsSphere(bl)!==!1&&(pf.copy(i).invert(),xl.copy(e.ray).applyMatrix4(pf),!(this.boundingBox!==null&&xl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,xl)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){const e=new mt,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);const s=1/e.manhattanLength();s!==1/0?e.multiplyScalar(s):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===jc?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ep?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){const n=this.skeleton,i=this.geometry;ff.fromBufferAttribute(i.attributes.skinIndex,e),hf.fromBufferAttribute(i.attributes.skinWeight,e),uf.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let s=0;s<4;s++){const a=hf.getComponent(s);if(a!==0){const o=ff.getComponent(s);df.multiplyMatrices(n.bones[o].matrixWorld,n.boneInverses[o]),t.addScaledVector(U0.copy(uf).applyMatrix4(df),a)}}return t.applyMatrix4(this.bindMatrixInverse)}boneTransform(e,t){return console.warn("THREE.SkinnedMesh: .boneTransform() was renamed to .applyBoneTransform() in r151."),this.applyBoneTransform(e,t)}}class qh extends Vt{constructor(){super(),this.isBone=!0,this.type="Bone"}}class Ao extends hn{constructor(e=null,t=1,n=1,i,s,a,o,l,c=Ot,u=Ot,h,f){super(null,a,o,l,c,u,i,s,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}const mf=new Ne,z0=new Ne;class wc{constructor(e=[],t=[]){this.uuid=oi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){const e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ne)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){const n=new Ne;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){const n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){const e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let s=0,a=e.length;s<a;s++){const o=e[s]?e[s].matrixWorld:z0;mf.multiplyMatrices(o,t[s]),mf.toArray(n,s*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new wc(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);const t=new Float32Array(e*e*4);t.set(this.boneMatrices);const n=new Ao(t,e,e,fn,En);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){const i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){const s=e.bones[n];let a=t[s];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",s),a=new qh),this.bones.push(a),this.boneInverses.push(new Ne().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){const e={metadata:{version:4.6,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;const t=this.bones,n=this.boneInverses;for(let i=0,s=t.length;i<s;i++){const a=t[i];e.bones.push(a.uuid);const o=n[i];e.boneInverses.push(o.toArray())}return e}}class Zl extends $t{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Zr=new Ne,_f=new Ne,Xa=[],gf=new Zt,k0=new Ne,Bs=new Sn,zs=new hi;class V0 extends Sn{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Zl(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,k0)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Zt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Zr),gf.copy(e.boundingBox).applyMatrix4(Zr),this.boundingBox.union(gf)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new hi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Zr),zs.copy(e.boundingSphere).applyMatrix4(Zr),this.boundingSphere.union(zs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){const n=this.matrixWorld,i=this.count;if(Bs.geometry=this.geometry,Bs.material=this.material,Bs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),zs.copy(this.boundingSphere),zs.applyMatrix4(n),e.ray.intersectsSphere(zs)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Zr),_f.multiplyMatrices(n,Zr),Bs.matrixWorld=_f,Bs.raycast(e,Xa);for(let a=0,o=Xa.length;a<o;a++){const l=Xa[a];l.instanceId=s,l.object=this,t.push(l)}Xa.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Zl(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class jh extends li{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ye(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const vf=new C,bf=new C,xf=new Ne,yl=new va,qa=new hi;class Ec extends Vt{constructor(e=new Tn,t=new jh){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)vf.fromBufferAttribute(t,i-1),bf.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=vf.distanceTo(bf);e.setAttribute("lineDistance",new ci(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),qa.copy(n.boundingSphere),qa.applyMatrix4(i),qa.radius+=s,e.ray.intersectsSphere(qa)===!1)return;xf.copy(i).invert(),yl.copy(e.ray).applyMatrix4(xf);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=new C,u=new C,h=new C,f=new C,p=this.isLineSegments?2:1,_=n.index,m=n.attributes.position;if(_!==null){const d=Math.max(0,a.start),b=Math.min(_.count,a.start+a.count);for(let v=d,x=b-1;v<x;v+=p){const y=_.getX(v),M=_.getX(v+1);if(c.fromBufferAttribute(m,y),u.fromBufferAttribute(m,M),yl.distanceSqToSegment(c,u,f,h)>l)continue;f.applyMatrix4(this.matrixWorld);const N=e.ray.origin.distanceTo(f);N<e.near||N>e.far||t.push({distance:N,point:h.clone().applyMatrix4(this.matrixWorld),index:v,face:null,faceIndex:null,object:this})}}else{const d=Math.max(0,a.start),b=Math.min(m.count,a.start+a.count);for(let v=d,x=b-1;v<x;v+=p){if(c.fromBufferAttribute(m,v),u.fromBufferAttribute(m,v+1),yl.distanceSqToSegment(c,u,f,h)>l)continue;f.applyMatrix4(this.matrixWorld);const M=e.ray.origin.distanceTo(f);M<e.near||M>e.far||t.push({distance:M,point:h.clone().applyMatrix4(this.matrixWorld),index:v,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}const yf=new C,wf=new C;class H0 extends Ec{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)yf.fromBufferAttribute(t,i),wf.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+yf.distanceTo(wf);e.setAttribute("lineDistance",new ci(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class G0 extends Ec{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}}class Yh extends li{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ye(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const Ef=new Ne,Jl=new va,ja=new hi,Ya=new C;class W0 extends Vt{constructor(e=new Tn,t=new Yh){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ja.copy(n.boundingSphere),ja.applyMatrix4(i),ja.radius+=s,e.ray.intersectsSphere(ja)===!1)return;Ef.copy(i).invert(),Jl.copy(e.ray).applyMatrix4(Ef);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null){const f=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let _=f,g=p;_<g;_++){const m=c.getX(_);Ya.fromBufferAttribute(h,m),Sf(Ya,m,l,i,e,t,this)}}else{const f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let _=f,g=p;_<g;_++)Ya.fromBufferAttribute(h,_),Sf(Ya,_,l,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function Sf(r,e,t,n,i,s,a){const o=Jl.distanceSqToPoint(r);if(o<t){const l=new C;Jl.closestPointToPoint(r,l),l.applyMatrix4(n);const c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,object:a})}}class Uo extends li{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ye(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ye(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_c,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class zi extends Uo{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Fe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return an(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ye(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ye(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ye(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class X0 extends li{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ye(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ye(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_c,this.normalScale=new Fe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=pc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}function $a(r,e,t){return!r||!t&&r.constructor===e?r:typeof e.BYTES_PER_ELEMENT=="number"?new e(r):Array.prototype.slice.call(r)}function q0(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function j0(r){function e(i,s){return r[i]-r[s]}const t=r.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function Mf(r,e,t){const n=r.length,i=new r.constructor(n);for(let s=0,a=0;a!==n;++s){const o=t[s]*e;for(let l=0;l!==e;++l)i[a++]=r[o+l]}return i}function $h(r,e,t,n){let i=1,s=r[0];for(;s!==void 0&&s[n]===void 0;)s=r[i++];if(s===void 0)return;let a=s[n];if(a!==void 0)if(Array.isArray(a))do a=s[n],a!==void 0&&(e.push(s.time),t.push.apply(t,a)),s=r[i++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[n],a!==void 0&&(e.push(s.time),a.toArray(t,t.length)),s=r[i++];while(s!==void 0);else do a=s[n],a!==void 0&&(e.push(s.time),t.push(a)),s=r[i++];while(s!==void 0)}class ya{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){const t=this.parameterPositions;let n=this._cachedIndex,i=t[n],s=t[n-1];n:{e:{let a;t:{i:if(!(e<i)){for(let o=n+2;;){if(i===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=t[++n],e<i)break e}a=t.length;break t}if(!(e>=s)){const o=t[1];e<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=t[--n-1],e>=s)break e}a=n,n=0;break t}break n}for(;n<a;){const o=n+a>>>1;e<t[o]?a=o:n=o+1}if(i=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i;for(let a=0;a!==i;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}}class Y0 extends ya{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:bu,endingEnd:bu}}intervalChanged_(e,t,n){const i=this.parameterPositions;let s=e-2,a=e+1,o=i[s],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case xu:s=e,o=2*t-n;break;case yu:s=i.length-2,o=t+i[s]-i[s+1];break;default:s=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case xu:a=e,l=2*n-t;break;case yu:a=1,l=n+i[1]-i[0];break;default:a=e-1,l=t}const c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=s*u,this._offsetNext=a*u}interpolate_(e,t,n,i){const s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,_=(n-t)/(i-t),g=_*_,m=g*_,d=-f*m+2*f*g-f*_,b=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*_+1,v=(-1-p)*m+(1.5+p)*g+.5*_,x=p*m-p*g;for(let y=0;y!==o;++y)s[y]=d*a[u+y]+b*a[c+y]+v*a[l+y]+x*a[h+y];return s}}class $0 extends ya{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=(n-t)/(i-t),h=1-u;for(let f=0;f!==o;++f)s[f]=a[c+f]*h+a[l+f]*u;return s}}class K0 extends ya{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}}class Mi{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=$a(t,this.TimeBufferType),this.values=$a(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){const t=e.constructor;let n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:$a(e.times,Array),values:$a(e.values,Array)};const i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new K0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new $0(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Y0(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case da:t=this.InterpolantFactoryMethodDiscrete;break;case bs:t=this.InterpolantFactoryMethodLinear;break;case $o:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){const n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return da;case this.InterpolantFactoryMethodLinear:return bs;case this.InterpolantFactoryMethodSmooth:return $o}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e}return this}scale(e){if(e!==1){const t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e}return this}trim(e,t){const n=this.times,i=n.length;let s=0,a=i-1;for(;s!==i&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==i){s>=a&&(a=Math.max(a,1),s=a-1);const o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0;const t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);const n=this.times,i=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){const l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(i!==void 0&&q0(i))for(let o=0,l=i.length;o!==l;++o){const c=i[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){const e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===$o,s=e.length-1;let a=1;for(let o=1;o<s;++o){let l=!1;const c=e[o],u=e[o+1];if(c!==u&&(o!==1||c!==e[0]))if(i)l=!0;else{const h=o*n,f=h-n,p=h+n;for(let _=0;_!==n;++_){const g=t[h+_];if(g!==t[f+_]||g!==t[p+_]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];const h=o*n,f=a*n;for(let p=0;p!==n;++p)t[f+p]=t[h+p]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){const e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,i}}Mi.prototype.TimeBufferType=Float32Array;Mi.prototype.ValueBufferType=Float32Array;Mi.prototype.DefaultInterpolation=bs;class As extends Mi{}As.prototype.ValueTypeName="bool";As.prototype.ValueBufferType=Array;As.prototype.DefaultInterpolation=da;As.prototype.InterpolantFactoryMethodLinear=void 0;As.prototype.InterpolantFactoryMethodSmooth=void 0;class Kh extends Mi{}Kh.prototype.ValueTypeName="color";class ws extends Mi{}ws.prototype.ValueTypeName="number";class Z0 extends ya{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){const s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(i-t);let c=e*o;for(let u=c+o;c!==u;c+=4)Si.slerpFlat(s,0,a,c-o,a,c,l);return s}}class Tr extends Mi{InterpolantFactoryMethodLinear(e){return new Z0(this.times,this.values,this.getValueSize(),e)}}Tr.prototype.ValueTypeName="quaternion";Tr.prototype.DefaultInterpolation=bs;Tr.prototype.InterpolantFactoryMethodSmooth=void 0;class Ls extends Mi{}Ls.prototype.ValueTypeName="string";Ls.prototype.ValueBufferType=Array;Ls.prototype.DefaultInterpolation=da;Ls.prototype.InterpolantFactoryMethodLinear=void 0;Ls.prototype.InterpolantFactoryMethodSmooth=void 0;class Es extends Mi{}Es.prototype.ValueTypeName="vector";class J0{constructor(e,t=-1,n,i=sp){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=oi(),this.duration<0&&this.resetDuration()}static parse(e){const t=[],n=e.tracks,i=1/(e.fps||1);for(let a=0,o=n.length;a!==o;++a)t.push(eb(n[a]).scale(i));const s=new this(e.name,e.duration,t,e.blendMode);return s.uuid=e.uuid,s}static toJSON(e){const t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode};for(let s=0,a=n.length;s!==a;++s)t.push(Mi.toJSON(n[s]));return i}static CreateFromMorphTargetSequence(e,t,n,i){const s=t.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);const u=j0(l);l=Mf(l,1,u),c=Mf(c,1,u),!i&&l[0]===0&&(l.push(s),c.push(c[0])),a.push(new ws(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;if(!Array.isArray(e)){const i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){const i={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){const c=e[o],u=c.name.match(s);if(u&&u.length>1){const h=u[1];let f=i[h];f||(i[h]=f=[]),f.push(c)}}const a=[];for(const o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],t,n));return a}static parseAnimation(e,t){if(!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;const n=function(h,f,p,_,g){if(p.length!==0){const m=[],d=[];$h(p,m,d,_),m.length!==0&&g.push(new h(f,m,d))}},i=[],s=e.name||"default",a=e.fps||30,o=e.blendMode;let l=e.length||-1;const c=e.hierarchy||[];for(let h=0;h<c.length;h++){const f=c[h].keys;if(!(!f||f.length===0))if(f[0].morphTargets){const p={};let _;for(_=0;_<f.length;_++)if(f[_].morphTargets)for(let g=0;g<f[_].morphTargets.length;g++)p[f[_].morphTargets[g]]=-1;for(const g in p){const m=[],d=[];for(let b=0;b!==f[_].morphTargets.length;++b){const v=f[_];m.push(v.time),d.push(v.morphTarget===g?1:0)}i.push(new ws(".morphTargetInfluence["+g+"]",m,d))}l=p.length*a}else{const p=".bones["+t[h].name+"]";n(Es,p+".position",f,"pos",i),n(Tr,p+".quaternion",f,"rot",i),n(Es,p+".scale",f,"scl",i)}}return i.length===0?null:new this(s,l,i,o)}resetDuration(){const e=this.tracks;let t=0;for(let n=0,i=e.length;n!==i;++n){const s=this.tracks[n];t=Math.max(t,s.times[s.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){const e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());return new this.constructor(this.name,this.duration,e,this.blendMode)}toJSON(){return this.constructor.toJSON(this)}}function Q0(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ws;case"vector":case"vector2":case"vector3":case"vector4":return Es;case"color":return Kh;case"quaternion":return Tr;case"bool":case"boolean":return As;case"string":return Ls}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function eb(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");const e=Q0(r.type);if(r.times===void 0){const t=[],n=[];$h(r.keys,t,n,"value"),r.times=t,r.values=n}return e.parse!==void 0?e.parse(r):new e(r.name,r.times,r.values,r.interpolation)}const Ss={enabled:!1,files:{},add:function(r,e){this.enabled!==!1&&(this.files[r]=e)},get:function(r){if(this.enabled!==!1)return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};class tb{constructor(e,t,n){const i=this;let s=!1,a=0,o=0,l;const c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(u){o++,s===!1&&i.onStart!==void 0&&i.onStart(u,a,o),s=!0},this.itemEnd=function(u){a++,i.onProgress!==void 0&&i.onProgress(u,a,o),a===o&&(s=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(u){i.onError!==void 0&&i.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){const h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=c.length;h<f;h+=2){const p=c[h],_=c[h+1];if(p.global&&(p.lastIndex=0),p.test(u))return _}return null}}}const nb=new tb;class Rs{constructor(e){this.manager=e!==void 0?e:nb,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){const n=this;return new Promise(function(i,s){n.load(e,i,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}}Rs.DEFAULT_MATERIAL_NAME="__DEFAULT";const Ii={};class ib extends Error{constructor(e,t){super(e),this.response=t}}class Zh extends Rs{constructor(e){super(e)}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=Ss.get(e);if(s!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(s),this.manager.itemEnd(e)},0),s;if(Ii[e]!==void 0){Ii[e].push({onLoad:t,onProgress:n,onError:i});return}Ii[e]=[],Ii[e].push({onLoad:t,onProgress:n,onError:i});const a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;const u=Ii[e],h=c.body.getReader(),f=c.headers.get("Content-Length")||c.headers.get("X-File-Size"),p=f?parseInt(f):0,_=p!==0;let g=0;const m=new ReadableStream({start(d){b();function b(){h.read().then(({done:v,value:x})=>{if(v)d.close();else{g+=x.byteLength;const y=new ProgressEvent("progress",{lengthComputable:_,loaded:g,total:p});for(let M=0,T=u.length;M<T;M++){const N=u[M];N.onProgress&&N.onProgress(y)}d.enqueue(x),b()}})}}});return new Response(m)}else throw new ib(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return c.json();default:if(o===void 0)return c.text();{const h=/charset="?([^;"\s]*)"?/i.exec(o),f=h&&h[1]?h[1].toLowerCase():void 0,p=new TextDecoder(f);return c.arrayBuffer().then(_=>p.decode(_))}}}).then(c=>{Ss.add(e,c);const u=Ii[e];delete Ii[e];for(let h=0,f=u.length;h<f;h++){const p=u[h];p.onLoad&&p.onLoad(c)}}).catch(c=>{const u=Ii[e];if(u===void 0)throw this.manager.itemError(e),c;delete Ii[e];for(let h=0,f=u.length;h<f;h++){const p=u[h];p.onError&&p.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}}class rb extends Rs{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,a=Ss.get(e);if(a!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a;const o=pa("img");function l(){u(),Ss.add(e,this),t&&t(this),s.manager.itemEnd(e)}function c(h){u(),i&&i(h),s.manager.itemError(e),s.manager.itemEnd(e)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),s.manager.itemStart(e),o.src=e,o}}class Sc extends Rs{constructor(e){super(e)}load(e,t,n,i){const s=new hn,a=new rb(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){s.image=o,s.needsUpdate=!0,t!==void 0&&t(s)},n,i),s}}class Bo extends Vt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ye(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}const wl=new Ne,Tf=new C,Af=new C;class Mc{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Fe(512,512),this.map=null,this.mapPass=null,this.matrix=new Ne,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new bc,this._frameExtents=new Fe(1,1),this._viewportCount=1,this._viewports=[new mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Tf.setFromMatrixPosition(e.matrixWorld),t.position.copy(Tf),Af.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Af),t.updateMatrixWorld(),wl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(wl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(wl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class sb extends Mc{constructor(){super(new yn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){const t=this.camera,n=xs*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;(n!==t.fov||i!==t.aspect||s!==t.far)&&(t.fov=n,t.aspect=i,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class ab extends Bo{constructor(e,t,n=0,i=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Vt.DEFAULT_UP),this.updateMatrix(),this.target=new Vt,this.distance=n,this.angle=i,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new sb}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Lf=new Ne,ks=new C,El=new C;class ob extends Mc{constructor(){super(new yn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Fe(4,2),this._viewportCount=6,this._viewports=[new mt(2,1,1,1),new mt(0,1,1,1),new mt(3,1,1,1),new mt(1,1,1,1),new mt(3,0,1,1),new mt(1,0,1,1)],this._cubeDirections=[new C(1,0,0),new C(-1,0,0),new C(0,0,1),new C(0,0,-1),new C(0,1,0),new C(0,-1,0)],this._cubeUps=[new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,1,0),new C(0,0,1),new C(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),ks.setFromMatrixPosition(e.matrixWorld),n.position.copy(ks),El.copy(n.position),El.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(El),n.updateMatrixWorld(),i.makeTranslation(-ks.x,-ks.y,-ks.z),Lf.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Lf)}}class lb extends Bo{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new ob}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class cb extends Mc{constructor(){super(new xa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Jh extends Bo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Vt.DEFAULT_UP),this.updateMatrix(),this.target=new Vt,this.shadow=new cb}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class ub extends Bo{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class na{static decodeText(e){if(typeof TextDecoder<"u")return new TextDecoder().decode(e);let t="";for(let n=0,i=e.length;n<i;n++)t+=String.fromCharCode(e[n]);try{return decodeURIComponent(escape(t))}catch{return t}}static extractUrlBase(e){const t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}}class fb extends Rs{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"}}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);const s=this,a=Ss.get(e);if(a!==void 0)return s.manager.itemStart(e),setTimeout(function(){t&&t(a),s.manager.itemEnd(e)},0),a;const o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,fetch(e,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign(s.options,{colorSpaceConversion:"none"}))}).then(function(l){Ss.add(e,l),t&&t(l),s.manager.itemEnd(e)}).catch(function(l){i&&i(l),s.manager.itemError(e),s.manager.itemEnd(e)}),s.manager.itemStart(e)}}const Tc="\\[\\]\\.:\\/",hb=new RegExp("["+Tc+"]","g"),Ac="[^"+Tc+"]",db="[^"+Tc.replace("\\.","")+"]",pb=/((?:WC+[\/:])*)/.source.replace("WC",Ac),mb=/(WCOD+)?/.source.replace("WCOD",db),_b=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ac),gb=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ac),vb=new RegExp("^"+pb+mb+_b+gb+"$"),bb=["material","materials","bones","map"];class xb{constructor(e,t,n){const i=n||vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();const n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){const n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}}class vt{constructor(e,t,n){this.path=t,this.parsedPath=n||vt.parseTrackName(t),this.node=vt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new vt.Composite(e,t,n):new vt(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(hb,"")}static parseTrackName(e){const t=vb.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){const s=n.nodeName.substring(i+1);bb.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){const n=function(s){for(let a=0;a<s.length;a++){const o=s[a];if(o.name===t||o.uuid===t)return o;const l=n(o.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,n=t.objectName,i=t.propertyName;let s=t.propertyIndex;if(e||(e=vt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}const a=e[i];if(a===void 0){const c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}vt.Composite=xb;vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};vt.prototype.GetterByBindingType=[vt.prototype._getValue_direct,vt.prototype._getValue_array,vt.prototype._getValue_arrayElement,vt.prototype._getValue_toArray];vt.prototype.SetterByBindingTypeAndVersioning=[[vt.prototype._setValue_direct,vt.prototype._setValue_direct_setNeedsUpdate,vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_array,vt.prototype._setValue_array_setNeedsUpdate,vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_arrayElement,vt.prototype._setValue_arrayElement_setNeedsUpdate,vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_fromArray,vt.prototype._setValue_fromArray_setNeedsUpdate,vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Rf{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(an(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}const Cf=new C,Ka=new C;class Ui{constructor(e=new C,t=new C){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){Cf.subVectors(e,this.start),Ka.subVectors(this.end,this.start);const n=Ka.dot(Ka);let s=Ka.dot(Cf)/n;return t&&(s=an(s,0,1)),s}closestPointToPoint(e,t,n){const i=this.closestPointToPointParameter(e,t);return this.delta(n).multiplyScalar(i).add(this.start)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:dc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=dc);const Df={type:"change"},Sl={type:"start"},Pf={type:"end"},Za=new va,If=new bi,yb=Math.cos(70*Th.DEG2RAD);class wb extends Ar{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new C,this.cursor=new C,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ir.ROTATE,MIDDLE:Ir.DOLLY,RIGHT:Ir.PAN},this.touches={ONE:Nr.ROTATE,TWO:Nr.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(F){F.addEventListener("keydown",E),this._domElementKeyEvents=F},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",E),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(Df),n.update(),s=i.NONE},this.update=function(){const F=new C,de=new Si().setFromUnitVectors(e.up,new C(0,1,0)),ne=de.clone().invert(),Be=new C,Le=new Si,De=new C,Se=2*Math.PI;return function(Ge=null){const O=n.object.position;F.copy(O).sub(n.target),F.applyQuaternion(de),o.setFromVector3(F),n.autoRotate&&s===i.NONE&&k(w(Ge)),n.enableDamping?(o.theta+=l.theta*n.dampingFactor,o.phi+=l.phi*n.dampingFactor):(o.theta+=l.theta,o.phi+=l.phi);let ge=n.minAzimuthAngle,oe=n.maxAzimuthAngle;isFinite(ge)&&isFinite(oe)&&(ge<-Math.PI?ge+=Se:ge>Math.PI&&(ge-=Se),oe<-Math.PI?oe+=Se:oe>Math.PI&&(oe-=Se),ge<=oe?o.theta=Math.max(ge,Math.min(oe,o.theta)):o.theta=o.theta>(ge+oe)/2?Math.max(ge,o.theta):Math.min(oe,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(u,n.dampingFactor):n.target.add(u),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&M||n.object.isOrthographicCamera?o.radius=ie(o.radius):o.radius=ie(o.radius*c),F.setFromSpherical(o),F.applyQuaternion(ne),O.copy(n.target).add(F),n.object.lookAt(n.target),n.enableDamping===!0?(l.theta*=1-n.dampingFactor,l.phi*=1-n.dampingFactor,u.multiplyScalar(1-n.dampingFactor)):(l.set(0,0,0),u.set(0,0,0));let ee=!1;if(n.zoomToCursor&&M){let fe=null;if(n.object.isPerspectiveCamera){const Re=F.length();fe=ie(Re*c);const tt=Re-fe;n.object.position.addScaledVector(x,tt),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){const Re=new C(y.x,y.y,0);Re.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),ee=!0;const tt=new C(y.x,y.y,0);tt.unproject(n.object),n.object.position.sub(tt).add(Re),n.object.updateMatrixWorld(),fe=F.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;fe!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(fe).add(n.object.position):(Za.origin.copy(n.object.position),Za.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(Za.direction))<yb?e.lookAt(n.target):(If.setFromNormalAndCoplanarPoint(n.object.up,n.target),Za.intersectPlane(If,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),ee=!0);return c=1,M=!1,ee||Be.distanceToSquared(n.object.position)>a||8*(1-Le.dot(n.object.quaternion))>a||De.distanceToSquared(n.target)>0?(n.dispatchEvent(Df),Be.copy(n.object.position),Le.copy(n.object.quaternion),De.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",re),n.domElement.removeEventListener("pointerdown",Ze),n.domElement.removeEventListener("pointercancel",st),n.domElement.removeEventListener("wheel",P),n.domElement.removeEventListener("pointermove",Ve),n.domElement.removeEventListener("pointerup",st),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",E),n._domElementKeyEvents=null)};const n=this,i={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let s=i.NONE;const a=1e-6,o=new Rf,l=new Rf;let c=1;const u=new C,h=new Fe,f=new Fe,p=new Fe,_=new Fe,g=new Fe,m=new Fe,d=new Fe,b=new Fe,v=new Fe,x=new C,y=new Fe;let M=!1;const T=[],N={};function w(F){return F!==null?2*Math.PI/60*n.autoRotateSpeed*F:2*Math.PI/60/60*n.autoRotateSpeed}function A(){return Math.pow(.95,n.zoomSpeed)}function k(F){l.theta-=F}function U(F){l.phi-=F}const W=function(){const F=new C;return function(ne,Be){F.setFromMatrixColumn(Be,0),F.multiplyScalar(-ne),u.add(F)}}(),I=function(){const F=new C;return function(ne,Be){n.screenSpacePanning===!0?F.setFromMatrixColumn(Be,1):(F.setFromMatrixColumn(Be,0),F.crossVectors(n.object.up,F)),F.multiplyScalar(ne),u.add(F)}}(),H=function(){const F=new C;return function(ne,Be){const Le=n.domElement;if(n.object.isPerspectiveCamera){const De=n.object.position;F.copy(De).sub(n.target);let Se=F.length();Se*=Math.tan(n.object.fov/2*Math.PI/180),W(2*ne*Se/Le.clientHeight,n.object.matrix),I(2*Be*Se/Le.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(W(ne*(n.object.right-n.object.left)/n.object.zoom/Le.clientWidth,n.object.matrix),I(Be*(n.object.top-n.object.bottom)/n.object.zoom/Le.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function Z(F){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c/=F:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function J(F){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c*=F:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function ce(F){if(!n.zoomToCursor)return;M=!0;const de=n.domElement.getBoundingClientRect(),ne=F.clientX-de.left,Be=F.clientY-de.top,Le=de.width,De=de.height;y.x=ne/Le*2-1,y.y=-(Be/De)*2+1,x.set(y.x,y.y,1).unproject(n.object).sub(n.object.position).normalize()}function ie(F){return Math.max(n.minDistance,Math.min(n.maxDistance,F))}function se(F){h.set(F.clientX,F.clientY)}function me(F){ce(F),d.set(F.clientX,F.clientY)}function ve(F){_.set(F.clientX,F.clientY)}function Q(F){f.set(F.clientX,F.clientY),p.subVectors(f,h).multiplyScalar(n.rotateSpeed);const de=n.domElement;k(2*Math.PI*p.x/de.clientHeight),U(2*Math.PI*p.y/de.clientHeight),h.copy(f),n.update()}function ae(F){b.set(F.clientX,F.clientY),v.subVectors(b,d),v.y>0?Z(A()):v.y<0&&J(A()),d.copy(b),n.update()}function we(F){g.set(F.clientX,F.clientY),m.subVectors(g,_).multiplyScalar(n.panSpeed),H(m.x,m.y),_.copy(g),n.update()}function Pe(F){ce(F),F.deltaY<0?J(A()):F.deltaY>0&&Z(A()),n.update()}function _e(F){let de=!1;switch(F.code){case n.keys.UP:F.ctrlKey||F.metaKey||F.shiftKey?U(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(0,n.keyPanSpeed),de=!0;break;case n.keys.BOTTOM:F.ctrlKey||F.metaKey||F.shiftKey?U(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(0,-n.keyPanSpeed),de=!0;break;case n.keys.LEFT:F.ctrlKey||F.metaKey||F.shiftKey?k(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(n.keyPanSpeed,0),de=!0;break;case n.keys.RIGHT:F.ctrlKey||F.metaKey||F.shiftKey?k(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):H(-n.keyPanSpeed,0),de=!0;break}de&&(F.preventDefault(),n.update())}function qe(){if(T.length===1)h.set(T[0].pageX,T[0].pageY);else{const F=.5*(T[0].pageX+T[1].pageX),de=.5*(T[0].pageY+T[1].pageY);h.set(F,de)}}function We(){if(T.length===1)_.set(T[0].pageX,T[0].pageY);else{const F=.5*(T[0].pageX+T[1].pageX),de=.5*(T[0].pageY+T[1].pageY);_.set(F,de)}}function Ue(){const F=T[0].pageX-T[1].pageX,de=T[0].pageY-T[1].pageY,ne=Math.sqrt(F*F+de*de);d.set(0,ne)}function $e(){n.enableZoom&&Ue(),n.enablePan&&We()}function X(){n.enableZoom&&Ue(),n.enableRotate&&qe()}function Dt(F){if(T.length==1)f.set(F.pageX,F.pageY);else{const ne=xe(F),Be=.5*(F.pageX+ne.x),Le=.5*(F.pageY+ne.y);f.set(Be,Le)}p.subVectors(f,h).multiplyScalar(n.rotateSpeed);const de=n.domElement;k(2*Math.PI*p.x/de.clientHeight),U(2*Math.PI*p.y/de.clientHeight),h.copy(f)}function Ce(F){if(T.length===1)g.set(F.pageX,F.pageY);else{const de=xe(F),ne=.5*(F.pageX+de.x),Be=.5*(F.pageY+de.y);g.set(ne,Be)}m.subVectors(g,_).multiplyScalar(n.panSpeed),H(m.x,m.y),_.copy(g)}function Ke(F){const de=xe(F),ne=F.pageX-de.x,Be=F.pageY-de.y,Le=Math.sqrt(ne*ne+Be*Be);b.set(0,Le),v.set(0,Math.pow(b.y/d.y,n.zoomSpeed)),Z(v.y),d.copy(b)}function ke(F){n.enableZoom&&Ke(F),n.enablePan&&Ce(F)}function _t(F){n.enableZoom&&Ke(F),n.enableRotate&&Dt(F)}function Ze(F){n.enabled!==!1&&(T.length===0&&(n.domElement.setPointerCapture(F.pointerId),n.domElement.addEventListener("pointermove",Ve),n.domElement.addEventListener("pointerup",st)),he(F),F.pointerType==="touch"?q(F):Lt(F))}function Ve(F){n.enabled!==!1&&(F.pointerType==="touch"?le(F):Pt(F))}function st(F){Me(F),T.length===0&&(n.domElement.releasePointerCapture(F.pointerId),n.domElement.removeEventListener("pointermove",Ve),n.domElement.removeEventListener("pointerup",st)),n.dispatchEvent(Pf),s=i.NONE}function Lt(F){let de;switch(F.button){case 0:de=n.mouseButtons.LEFT;break;case 1:de=n.mouseButtons.MIDDLE;break;case 2:de=n.mouseButtons.RIGHT;break;default:de=-1}switch(de){case Ir.DOLLY:if(n.enableZoom===!1)return;me(F),s=i.DOLLY;break;case Ir.ROTATE:if(F.ctrlKey||F.metaKey||F.shiftKey){if(n.enablePan===!1)return;ve(F),s=i.PAN}else{if(n.enableRotate===!1)return;se(F),s=i.ROTATE}break;case Ir.PAN:if(F.ctrlKey||F.metaKey||F.shiftKey){if(n.enableRotate===!1)return;se(F),s=i.ROTATE}else{if(n.enablePan===!1)return;ve(F),s=i.PAN}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(Sl)}function Pt(F){switch(s){case i.ROTATE:if(n.enableRotate===!1)return;Q(F);break;case i.DOLLY:if(n.enableZoom===!1)return;ae(F);break;case i.PAN:if(n.enablePan===!1)return;we(F);break}}function P(F){n.enabled===!1||n.enableZoom===!1||s!==i.NONE||(F.preventDefault(),n.dispatchEvent(Sl),Pe(F),n.dispatchEvent(Pf))}function E(F){n.enabled===!1||n.enablePan===!1||_e(F)}function q(F){switch(pe(F),T.length){case 1:switch(n.touches.ONE){case Nr.ROTATE:if(n.enableRotate===!1)return;qe(),s=i.TOUCH_ROTATE;break;case Nr.PAN:if(n.enablePan===!1)return;We(),s=i.TOUCH_PAN;break;default:s=i.NONE}break;case 2:switch(n.touches.TWO){case Nr.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;$e(),s=i.TOUCH_DOLLY_PAN;break;case Nr.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;X(),s=i.TOUCH_DOLLY_ROTATE;break;default:s=i.NONE}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(Sl)}function le(F){switch(pe(F),s){case i.TOUCH_ROTATE:if(n.enableRotate===!1)return;Dt(F),n.update();break;case i.TOUCH_PAN:if(n.enablePan===!1)return;Ce(F),n.update();break;case i.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;ke(F),n.update();break;case i.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;_t(F),n.update();break;default:s=i.NONE}}function re(F){n.enabled!==!1&&F.preventDefault()}function he(F){T.push(F)}function Me(F){delete N[F.pointerId];for(let de=0;de<T.length;de++)if(T[de].pointerId==F.pointerId){T.splice(de,1);return}}function pe(F){let de=N[F.pointerId];de===void 0&&(de=new Fe,N[F.pointerId]=de),de.set(F.pageX,F.pageY)}function xe(F){const de=F.pointerId===T[0].pointerId?T[1]:T[0];return N[de.pointerId]}n.domElement.addEventListener("contextmenu",re),n.domElement.addEventListener("pointerdown",Ze),n.domElement.addEventListener("pointercancel",st),n.domElement.addEventListener("wheel",P,{passive:!1}),this.update()}}const Eb=new xa(-1,1,1,-1,0,1);class Sb extends Tn{constructor(){super(),this.setAttribute("position",new ci([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ci([0,2,0,0,2,0],2))}}const Mb=new Sb;class Nf{constructor(e){this._mesh=new Sn(Mb,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Eb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}function Ff(r,e){if(e===ap)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),r;if(e===ql||e===Eh){let t=r.getIndex();if(t===null){const a=[],o=r.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);r.setIndex(a),t=r.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),r}const n=t.count-2,i=[];if(e===ql)for(let a=1;a<=n;a++)i.push(t.getX(0)),i.push(t.getX(a)),i.push(t.getX(a+1));else for(let a=0;a<n;a++)a%2===0?(i.push(t.getX(a)),i.push(t.getX(a+1)),i.push(t.getX(a+2))):(i.push(t.getX(a+2)),i.push(t.getX(a+1)),i.push(t.getX(a)));i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const s=r.clone();return s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),r}class Tb extends Rs{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Db(t)}),this.register(function(t){return new kb(t)}),this.register(function(t){return new Vb(t)}),this.register(function(t){return new Hb(t)}),this.register(function(t){return new Ib(t)}),this.register(function(t){return new Nb(t)}),this.register(function(t){return new Fb(t)}),this.register(function(t){return new Ob(t)}),this.register(function(t){return new Cb(t)}),this.register(function(t){return new Ub(t)}),this.register(function(t){return new Pb(t)}),this.register(function(t){return new zb(t)}),this.register(function(t){return new Bb(t)}),this.register(function(t){return new Lb(t)}),this.register(function(t){return new Gb(t)}),this.register(function(t){return new Wb(t)})}load(e,t,n,i){const s=this;let a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){const c=na.extractUrlBase(e);a=na.resolveURL(c,this.path)}else a=na.extractUrlBase(e);this.manager.itemStart(e);const o=function(c){i?i(c):console.error(c),s.manager.itemError(e),s.manager.itemEnd(e)},l=new Zh(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{s.parse(c,a,function(u){t(u),s.manager.itemEnd(e)},o)}catch(u){o(u)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setDDSLoader(){throw new Error('THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".')}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let s;const a={},o={},l=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Qh){try{a[ot.KHR_BINARY_GLTF]=new Xb(e)}catch(h){i&&i(h);return}s=JSON.parse(a[ot.KHR_BINARY_GLTF].content)}else s=JSON.parse(l.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const c=new rx(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){const h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(s.extensionsUsed)for(let u=0;u<s.extensionsUsed.length;++u){const h=s.extensionsUsed[u],f=s.extensionsRequired||[];switch(h){case ot.KHR_MATERIALS_UNLIT:a[h]=new Rb;break;case ot.KHR_DRACO_MESH_COMPRESSION:a[h]=new qb(s,this.dracoLoader);break;case ot.KHR_TEXTURE_TRANSFORM:a[h]=new jb;break;case ot.KHR_MESH_QUANTIZATION:a[h]=new Yb;break;default:f.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(n,i)}parseAsync(e,t){const n=this;return new Promise(function(i,s){n.parse(e,t,i,s)})}}function Ab(){let r={};return{get:function(e){return r[e]},add:function(e,t){r[e]=t},remove:function(e){delete r[e]},removeAll:function(){r={}}}}const ot={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Lb{constructor(e){this.parser=e,this.name=ot.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){const s=t[n];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){const t=this.parser,n="light:"+e;let i=t.cache.get(n);if(i)return i;const s=t.json,l=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e];let c;const u=new Ye(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],Kt);const h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Jh(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new lb(u),c.distance=h;break;case"spot":c=new ab(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),c.decay=2,$i(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,n=this.parser,s=n.json.nodes[e],o=(s.extensions&&s.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return n._getNodeRef(t.cache,o,l)})}}class Rb{constructor(){this.name=ot.KHR_MATERIALS_UNLIT}getMaterialType(){return Zi}extendParams(e,t,n){const i=[];e.color=new Ye(1,1,1),e.opacity=1;const s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){const a=s.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],Kt),e.opacity=a[3]}s.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",s.baseColorTexture,Ut))}return Promise.all(i)}}class Cb{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=i.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}}class Db{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(s.push(n.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){const o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Fe(o,o)}return Promise.all(s)}}class Pb{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&s.push(n.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(s)}}class Ib{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_SHEEN}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[];t.sheenColor=new Ye(0,0,0),t.sheenRoughness=0,t.sheen=1;const a=i.extensions[this.name];if(a.sheenColorFactor!==void 0){const o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],Kt)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&s.push(n.assignTexture(t,"sheenColorMap",a.sheenColorTexture,Ut)),a.sheenRoughnessTexture!==void 0&&s.push(n.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(s)}}class Nb{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&s.push(n.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(s)}}class Fb{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_VOLUME}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&s.push(n.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;const o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Ye().setRGB(o[0],o[1],o[2],Kt),Promise.all(s)}}class Ob{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_IOR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const i=this.parser.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=i.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}}class Ub{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_SPECULAR}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&s.push(n.assignTexture(t,"specularIntensityMap",a.specularTexture));const o=a.specularColorFactor||[1,1,1];return t.specularColor=new Ye().setRGB(o[0],o[1],o[2],Kt),a.specularColorTexture!==void 0&&s.push(n.assignTexture(t,"specularColorMap",a.specularColorTexture,Ut)),Promise.all(s)}}class Bb{constructor(e){this.parser=e,this.name=ot.EXT_MATERIALS_BUMP}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&s.push(n.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(s)}}class zb{constructor(e){this.parser=e,this.name=ot.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const n=this.parser.json.materials[e];return!n.extensions||!n.extensions[this.name]?null:zi}extendMaterialParams(e,t){const n=this.parser,i=n.json.materials[e];if(!i.extensions||!i.extensions[this.name])return Promise.resolve();const s=[],a=i.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&s.push(n.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(s)}}class kb{constructor(e){this.parser=e,this.name=ot.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;const s=i.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,a)}}class Vb{constructor(e){this.parser=e,this.name=ot.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;const a=s.extensions[t],o=i.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class Hb{constructor(e){this.parser=e,this.name=ot.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){const t=this.name,n=this.parser,i=n.json,s=i.textures[e];if(!s.extensions||!s.extensions[t])return null;const a=s.extensions[t],o=i.images[a.source];let l=n.textureLoader;if(o.uri){const c=n.options.manager.getHandler(o.uri);c!==null&&(l=c)}return this.detectSupport().then(function(c){if(c)return n.loadTextureImage(e,a.source,l);if(i.extensionsRequired&&i.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return n.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class Gb{constructor(e){this.name=ot.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){const i=n.extensions[this.name],s=this.parser.getDependency("buffer",i.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(o){const l=i.byteOffset||0,c=i.byteLength||0,u=i.count,h=i.byteStride,f=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,f,i.mode,i.filter).then(function(p){return p.buffer}):a.ready.then(function(){const p=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(p),u,h,f,i.mode,i.filter),p})})}else return null}}class Wb{constructor(e){this.name=ot.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;const i=t.meshes[n.mesh];for(const c of i.primitives)if(c.mode!==Xn.TRIANGLES&&c.mode!==Xn.TRIANGLE_STRIP&&c.mode!==Xn.TRIANGLE_FAN&&c.mode!==void 0)return null;const a=n.extensions[this.name].attributes,o=[],l={};for(const c in a)o.push(this.parser.getDependency("accessor",a[c]).then(u=>(l[c]=u,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{const u=c.pop(),h=u.isGroup?u.children:[u],f=c[0].count,p=[];for(const _ of h){const g=new Ne,m=new C,d=new Si,b=new C(1,1,1),v=new V0(_.geometry,_.material,f);for(let x=0;x<f;x++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,x),l.ROTATION&&d.fromBufferAttribute(l.ROTATION,x),l.SCALE&&b.fromBufferAttribute(l.SCALE,x),v.setMatrixAt(x,g.compose(m,d,b));for(const x in l)if(x==="_COLOR_0"){const y=l[x];v.instanceColor=new Zl(y.array,y.itemSize,y.normalized)}else x!=="TRANSLATION"&&x!=="ROTATION"&&x!=="SCALE"&&_.geometry.setAttribute(x,l[x]);Vt.prototype.copy.call(v,_),this.parser.assignFinalMaterial(v),p.push(v)}return u.isGroup?(u.clear(),u.add(...p),u):p[0]}))}}const Qh="glTF",Vs=12,Of={JSON:1313821514,BIN:5130562};class Xb{constructor(e){this.name=ot.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Vs),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Qh)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const i=this.header.length-Vs,s=new DataView(e,Vs);let a=0;for(;a<i;){const o=s.getUint32(a,!0);a+=4;const l=s.getUint32(a,!0);if(a+=4,l===Of.JSON){const c=new Uint8Array(e,Vs+a,o);this.content=n.decode(c)}else if(l===Of.BIN){const c=Vs+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class qb{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ot.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const n=this.json,i=this.dracoLoader,s=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(const u in a){const h=Ql[u]||u.toLowerCase();o[h]=a[u]}for(const u in e.attributes){const h=Ql[u]||u.toLowerCase();if(a[u]!==void 0){const f=n.accessors[e.attributes[u]],p=ps[f.componentType];c[h]=p.name,l[h]=f.normalized===!0}}return t.getDependency("bufferView",s).then(function(u){return new Promise(function(h){i.decodeDracoFile(u,function(f){for(const p in f.attributes){const _=f.attributes[p],g=l[p];g!==void 0&&(_.normalized=g)}h(f)},o,c)})})}}class jb{constructor(){this.name=ot.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class Yb{constructor(){this.name=ot.KHR_MESH_QUANTIZATION}}class ed extends ya{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){const t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=e*i*3+i;for(let a=0;a!==i;a++)t[a]=n[s+a];return t}interpolate_(e,t,n,i){const s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,u=i-t,h=(n-t)/u,f=h*h,p=f*h,_=e*c,g=_-c,m=-2*p+3*f,d=p-f,b=1-m,v=d-f+h;for(let x=0;x!==o;x++){const y=a[g+x+o],M=a[g+x+l]*u,T=a[_+x+o],N=a[_+x]*u;s[x]=b*y+v*M+m*T+d*N}return s}}const $b=new Si;class Kb extends ed{interpolate_(e,t,n,i){const s=super.interpolate_(e,t,n,i);return $b.fromArray(s).normalize().toArray(s),s}}const Xn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ps={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Uf={9728:Ot,9729:Rn,9984:Wl,9985:_h,9986:go,9987:Mr},Bf={33071:Yn,33648:yo,10497:tr},Ml={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ql={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ji={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Zb={CUBICSPLINE:void 0,LINEAR:bs,STEP:da},Tl={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Jb(r){return r.DefaultMaterial===void 0&&(r.DefaultMaterial=new Uo({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ui})),r.DefaultMaterial}function ur(r,e,t){for(const n in t.extensions)r[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function $i(r,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(r.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Qb(r,e,t){let n=!1,i=!1,s=!1;for(let c=0,u=e.length;c<u;c++){const h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(i=!0),h.COLOR_0!==void 0&&(s=!0),n&&i&&s)break}if(!n&&!i&&!s)return Promise.resolve(r);const a=[],o=[],l=[];for(let c=0,u=e.length;c<u;c++){const h=e[c];if(n){const f=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):r.attributes.position;a.push(f)}if(i){const f=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):r.attributes.normal;o.push(f)}if(s){const f=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):r.attributes.color;l.push(f)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){const u=c[0],h=c[1],f=c[2];return n&&(r.morphAttributes.position=u),i&&(r.morphAttributes.normal=h),s&&(r.morphAttributes.color=f),r.morphTargetsRelative=!0,r})}function ex(r,e){if(r.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)r.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(r.morphTargetInfluences.length===t.length){r.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)r.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function tx(r){let e;const t=r.extensions&&r.extensions[ot.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+Al(t.attributes):e=r.indices+":"+Al(r.attributes)+":"+r.mode,r.targets!==void 0)for(let n=0,i=r.targets.length;n<i;n++)e+=":"+Al(r.targets[n]);return e}function Al(r){let e="";const t=Object.keys(r).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+r[t[n]]+";";return e}function ec(r){switch(r){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function nx(r){return r.search(/\.jpe?g($|\?)/i)>0||r.search(/^data\:image\/jpeg/)===0?"image/jpeg":r.search(/\.webp($|\?)/i)>0||r.search(/^data\:image\/webp/)===0?"image/webp":"image/png"}const ix=new Ne;class rx{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Ab,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=!1,s=-1;typeof navigator<"u"&&(n=/^((?!chrome|android).)*safari/i.test(navigator.userAgent)===!0,i=navigator.userAgent.indexOf("Firefox")>-1,s=i?navigator.userAgent.match(/Firefox\/([0-9]+)\./)[1]:-1),typeof createImageBitmap>"u"||n||i&&s<98?this.textureLoader=new Sc(this.options.manager):this.textureLoader=new fb(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Zh(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const n=this,i=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(a){const o={scene:a[0][i.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:i.asset,parser:n,userData:{}};return ur(s,o,i),$i(o,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){e(o)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,s=t.length;i<s;i++){const a=t[i].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let i=0,s=e.length;i<s;i++){const a=e[i];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(n[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;const i=n.clone(),s=(a,o)=>{const l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(const[c,u]of a.children.entries())s(u,o.children[c])};return s(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){const i=e(t[n]);if(i)return i}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const n=[];for(let i=0;i<t.length;i++){const s=e(t[i]);s&&n.push(s)}return n}getDependency(e,t){const n=e+":"+t;let i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":i=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){const n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(s,a){return n.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ot.KHR_BINARY_GLTF].body);const i=this.options;return new Promise(function(s,a){n.load(na.resolveURL(t.uri,i.path),s,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){const i=t.byteLength||0,s=t.byteOffset||0;return n.slice(s,s+i)})}loadAccessor(e){const t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){const a=Ml[i.type],o=ps[i.componentType],l=i.normalized===!0,c=new o(i.count*a);return Promise.resolve(new $t(c,a,l))}const s=[];return i.bufferView!==void 0?s.push(this.getDependency("bufferView",i.bufferView)):s.push(null),i.sparse!==void 0&&(s.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(s).then(function(a){const o=a[0],l=Ml[i.type],c=ps[i.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,f=i.byteOffset||0,p=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,_=i.normalized===!0;let g,m;if(p&&p!==h){const d=Math.floor(f/p),b="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+d+":"+i.count;let v=t.cache.get(b);v||(g=new c(o,d*p,i.count*p/u),v=new O0(g,p/u),t.cache.add(b,v)),m=new yc(v,l,f%p/u,_)}else o===null?g=new c(i.count*l):g=new c(o,f,i.count*l),m=new $t(g,l,_);if(i.sparse!==void 0){const d=Ml.SCALAR,b=ps[i.sparse.indices.componentType],v=i.sparse.indices.byteOffset||0,x=i.sparse.values.byteOffset||0,y=new b(a[1],v,i.sparse.count*d),M=new c(a[2],x,i.sparse.count*l);o!==null&&(m=new $t(m.array.slice(),m.itemSize,m.normalized));for(let T=0,N=y.length;T<N;T++){const w=y[T];if(m.setX(w,M[T*l]),l>=2&&m.setY(w,M[T*l+1]),l>=3&&m.setZ(w,M[T*l+2]),l>=4&&m.setW(w,M[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}}return m})}loadTexture(e){const t=this.json,n=this.options,s=t.textures[e].source,a=t.images[s];let o=this.textureLoader;if(a.uri){const l=n.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,s,o)}loadTextureImage(e,t,n){const i=this,s=this.json,a=s.textures[e],o=s.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];const c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=a.name||o.name||"",u.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(u.name=o.uri);const f=(s.samplers||{})[a.sampler]||{};return u.magFilter=Uf[f.magFilter]||Rn,u.minFilter=Uf[f.minFilter]||Mr,u.wrapS=Bf[f.wrapS]||tr,u.wrapT=Bf[f.wrapT]||tr,i.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){const n=this,i=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());const a=i.images[e],o=self.URL||self.webkitURL;let l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=n.getDependency("bufferView",a.bufferView).then(function(h){c=!0;const f=new Blob([h],{type:a.mimeType});return l=o.createObjectURL(f),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const u=Promise.resolve(l).then(function(h){return new Promise(function(f,p){let _=f;t.isImageBitmapLoader===!0&&(_=function(g){const m=new hn(g);m.needsUpdate=!0,f(m)}),t.load(na.resolveURL(h,s.path),_,void 0,p)})}).then(function(h){return c===!0&&o.revokeObjectURL(l),h.userData.mimeType=a.mimeType||nx(a.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=u,u}assignTexture(e,t,n,i){const s=this;return this.getDependency("texture",n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),s.extensions[ot.KHR_TEXTURE_TRANSFORM]){const o=n.extensions!==void 0?n.extensions[ot.KHR_TEXTURE_TRANSFORM]:void 0;if(o){const l=s.associations.get(a);a=s.extensions[ot.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),s.associations.set(a,l)}}return i!==void 0&&(a.colorSpace=i),e[t]=a,a})}assignFinalMaterial(e){const t=e.geometry;let n=e.material;const i=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){const o="PointsMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new Yh,li.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(o,l)),n=l}else if(e.isLine){const o="LineBasicMaterial:"+n.uuid;let l=this.cache.get(o);l||(l=new jh,li.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(o,l)),n=l}if(i||s||a){let o="ClonedMaterial:"+n.uuid+":";i&&(o+="derivative-tangents:"),s&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=n.clone(),s&&(l.vertexColors=!0),a&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Uo}loadMaterial(e){const t=this,n=this.json,i=this.extensions,s=n.materials[e];let a;const o={},l=s.extensions||{},c=[];if(l[ot.KHR_MATERIALS_UNLIT]){const h=i[ot.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(o,s,t))}else{const h=s.pbrMetallicRoughness||{};if(o.color=new Ye(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){const f=h.baseColorFactor;o.color.setRGB(f[0],f[1],f[2],Kt),o.opacity=f[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",h.baseColorTexture,Ut)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,o)})))}s.doubleSided===!0&&(o.side=jn);const u=s.alphaMode||Tl.OPAQUE;if(u===Tl.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,u===Tl.MASK&&(o.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&a!==Zi&&(c.push(t.assignTexture(o,"normalMap",s.normalTexture)),o.normalScale=new Fe(1,1),s.normalTexture.scale!==void 0)){const h=s.normalTexture.scale;o.normalScale.set(h,h)}if(s.occlusionTexture!==void 0&&a!==Zi&&(c.push(t.assignTexture(o,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&a!==Zi){const h=s.emissiveFactor;o.emissive=new Ye().setRGB(h[0],h[1],h[2],Kt)}return s.emissiveTexture!==void 0&&a!==Zi&&c.push(t.assignTexture(o,"emissiveMap",s.emissiveTexture,Ut)),Promise.all(c).then(function(){const h=new a(o);return s.name&&(h.name=s.name),$i(h,s),t.associations.set(h,{materials:e}),s.extensions&&ur(i,h,s),h})}createUniqueName(e){const t=vt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,n=this.extensions,i=this.primitiveCache;function s(o){return n[ot.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return zf(l,o,t)})}const a=[];for(let o=0,l=e.length;o<l;o++){const c=e[o],u=tx(c),h=i[u];if(h)a.push(h.promise);else{let f;c.extensions&&c.extensions[ot.KHR_DRACO_MESH_COMPRESSION]?f=s(c):f=zf(new Tn,c,t),i[u]={primitive:c,promise:f},a.push(f)}}return Promise.all(a)}loadMesh(e){const t=this,n=this.json,i=this.extensions,s=n.meshes[e],a=s.primitives,o=[];for(let l=0,c=a.length;l<c;l++){const u=a[l].material===void 0?Jb(this.cache):this.getDependency("material",a[l].material);o.push(u)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){const c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let p=0,_=u.length;p<_;p++){const g=u[p],m=a[p];let d;const b=c[p];if(m.mode===Xn.TRIANGLES||m.mode===Xn.TRIANGLE_STRIP||m.mode===Xn.TRIANGLE_FAN||m.mode===void 0)d=s.isSkinnedMesh===!0?new B0(g,b):new Sn(g,b),d.isSkinnedMesh===!0&&d.normalizeSkinWeights(),m.mode===Xn.TRIANGLE_STRIP?d.geometry=Ff(d.geometry,Eh):m.mode===Xn.TRIANGLE_FAN&&(d.geometry=Ff(d.geometry,ql));else if(m.mode===Xn.LINES)d=new H0(g,b);else if(m.mode===Xn.LINE_STRIP)d=new Ec(g,b);else if(m.mode===Xn.LINE_LOOP)d=new G0(g,b);else if(m.mode===Xn.POINTS)d=new W0(g,b);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(d.geometry.morphAttributes).length>0&&ex(d,s),d.name=t.createUniqueName(s.name||"mesh_"+e),$i(d,s),m.extensions&&ur(i,d,m),t.assignFinalMaterial(d),h.push(d)}for(let p=0,_=h.length;p<_;p++)t.associations.set(h[p],{meshes:e,primitives:p});if(h.length===1)return s.extensions&&ur(i,h[0],s),h[0];const f=new vr;s.extensions&&ur(i,f,s),t.associations.set(f,{meshes:e});for(let p=0,_=h.length;p<_;p++)f.add(h[p]);return f})}loadCamera(e){let t;const n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new yn(Th.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new xa(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),$i(t,n),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],n=[];for(let i=0,s=t.joints.length;i<s;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){const s=i.pop(),a=i,o=[],l=[];for(let c=0,u=a.length;c<u;c++){const h=a[c];if(h){o.push(h);const f=new Ne;s!==null&&f.fromArray(s.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new wc(o,l)})}loadAnimation(e){const t=this.json,n=this,i=t.animations[e],s=i.name?i.name:"animation_"+e,a=[],o=[],l=[],c=[],u=[];for(let h=0,f=i.channels.length;h<f;h++){const p=i.channels[h],_=i.samplers[p.sampler],g=p.target,m=g.node,d=i.parameters!==void 0?i.parameters[_.input]:_.input,b=i.parameters!==void 0?i.parameters[_.output]:_.output;g.node!==void 0&&(a.push(this.getDependency("node",m)),o.push(this.getDependency("accessor",d)),l.push(this.getDependency("accessor",b)),c.push(_),u.push(g))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){const f=h[0],p=h[1],_=h[2],g=h[3],m=h[4],d=[];for(let b=0,v=f.length;b<v;b++){const x=f[b],y=p[b],M=_[b],T=g[b],N=m[b];if(x===void 0)continue;x.updateMatrix&&x.updateMatrix();const w=n._createAnimationTracks(x,y,M,T,N);if(w)for(let A=0;A<w.length;A++)d.push(w[A])}return new J0(s,void 0,d)})}createNodeMesh(e){const t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(s){const a=n._getNodeRef(n.meshCache,i.mesh,s);return i.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=i.weights.length;l<c;l++)o.morphTargetInfluences[l]=i.weights[l]}),a})}loadNode(e){const t=this.json,n=this,i=t.nodes[e],s=n._loadNodeShallow(e),a=[],o=i.children||[];for(let c=0,u=o.length;c<u;c++)a.push(n.getDependency("node",o[c]));const l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([s,Promise.all(a),l]).then(function(c){const u=c[0],h=c[1],f=c[2];f!==null&&u.traverse(function(p){p.isSkinnedMesh&&p.bind(f,ix)});for(let p=0,_=h.length;p<_;p++)u.add(h[p]);return u})}_loadNodeShallow(e){const t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const s=t.nodes[e],a=s.name?i.createUniqueName(s.name):"",o=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),s.camera!==void 0&&o.push(i.getDependency("camera",s.camera).then(function(c){return i._getNodeRef(i.cameraCache,s.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let u;if(s.isBone===!0?u=new qh:c.length>1?u=new vr:c.length===1?u=c[0]:u=new Vt,u!==c[0])for(let h=0,f=c.length;h<f;h++)u.add(c[h]);if(s.name&&(u.userData.name=s.name,u.name=a),$i(u,s),s.extensions&&ur(n,u,s),s.matrix!==void 0){const h=new Ne;h.fromArray(s.matrix),u.applyMatrix4(h)}else s.translation!==void 0&&u.position.fromArray(s.translation),s.rotation!==void 0&&u.quaternion.fromArray(s.rotation),s.scale!==void 0&&u.scale.fromArray(s.scale);return i.associations.has(u)||i.associations.set(u,{}),i.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){const t=this.extensions,n=this.json.scenes[e],i=this,s=new vr;n.name&&(s.name=i.createUniqueName(n.name)),$i(s,n),n.extensions&&ur(t,s,n);const a=n.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(i.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let u=0,h=l.length;u<h;u++)s.add(l[u]);const c=u=>{const h=new Map;for(const[f,p]of i.associations)(f instanceof li||f instanceof hn)&&h.set(f,p);return u.traverse(f=>{const p=i.associations.get(f);p!=null&&h.set(f,p)}),h};return i.associations=c(s),s})}_createAnimationTracks(e,t,n,i,s){const a=[],o=e.name?e.name:e.uuid,l=[];ji[s.path]===ji.weights?e.traverse(function(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}):l.push(o);let c;switch(ji[s.path]){case ji.weights:c=ws;break;case ji.rotation:c=Tr;break;case ji.position:case ji.scale:c=Es;break;default:switch(n.itemSize){case 1:c=ws;break;case 2:case 3:default:c=Es;break}break}const u=i.interpolation!==void 0?Zb[i.interpolation]:bs,h=this._getArrayFromAccessor(n);for(let f=0,p=l.length;f<p;f++){const _=new c(l[f]+"."+ji[s.path],t.array,h,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),a.push(_)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const n=ec(t.constructor),i=new Float32Array(t.length);for(let s=0,a=t.length;s<a;s++)i[s]=t[s]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){const i=this instanceof Tr?Kb:ed;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function sx(r,e,t){const n=e.attributes,i=new Zt;if(n.POSITION!==void 0){const o=t.json.accessors[n.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(i.set(new C(l[0],l[1],l[2]),new C(c[0],c[1],c[2])),o.normalized){const u=ec(ps[o.componentType]);i.min.multiplyScalar(u),i.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const s=e.targets;if(s!==void 0){const o=new C,l=new C;for(let c=0,u=s.length;c<u;c++){const h=s[c];if(h.POSITION!==void 0){const f=t.json.accessors[h.POSITION],p=f.min,_=f.max;if(p!==void 0&&_!==void 0){if(l.setX(Math.max(Math.abs(p[0]),Math.abs(_[0]))),l.setY(Math.max(Math.abs(p[1]),Math.abs(_[1]))),l.setZ(Math.max(Math.abs(p[2]),Math.abs(_[2]))),f.normalized){const g=ec(ps[f.componentType]);l.multiplyScalar(g)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(o)}r.boundingBox=i;const a=new hi;i.getCenter(a.center),a.radius=i.min.distanceTo(i.max)/2,r.boundingSphere=a}function zf(r,e,t){const n=e.attributes,i=[];function s(a,o){return t.getDependency("accessor",a).then(function(l){r.setAttribute(o,l)})}for(const a in n){const o=Ql[a]||a.toLowerCase();o in r.attributes||i.push(s(n[a],o))}if(e.indices!==void 0&&!r.index){const a=t.getDependency("accessor",e.indices).then(function(o){r.setIndex(o)});i.push(a)}return pt.workingColorSpace!==Kt&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${pt.workingColorSpace}" not supported.`),$i(r,e),sx(r,e,t),Promise.all(i).then(function(){return e.targets!==void 0?Qb(r,e.targets,t):r})}var tc=typeof globalThis<"u"?globalThis:typeof window<"u"?window:typeof global<"u"?global:typeof self<"u"?self:{};function ax(r){return r&&r.__esModule&&Object.prototype.hasOwnProperty.call(r,"default")?r.default:r}var td={exports:{}};(function(r,e){(function(t,n){r.exports=n()})(tc,function(){var t=function(){function n(p){return a.appendChild(p.dom),p}function i(p){for(var _=0;_<a.children.length;_++)a.children[_].style.display=_===p?"block":"none";s=p}var s=0,a=document.createElement("div");a.style.cssText="position:fixed;top:0;left:0;cursor:pointer;opacity:0.9;z-index:10000",a.addEventListener("click",function(p){p.preventDefault(),i(++s%a.children.length)},!1);var o=(performance||Date).now(),l=o,c=0,u=n(new t.Panel("FPS","#0ff","#002")),h=n(new t.Panel("MS","#0f0","#020"));if(self.performance&&self.performance.memory)var f=n(new t.Panel("MB","#f08","#201"));return i(0),{REVISION:16,dom:a,addPanel:n,showPanel:i,begin:function(){o=(performance||Date).now()},end:function(){c++;var p=(performance||Date).now();if(h.update(p-o,200),p>l+1e3&&(u.update(1e3*c/(p-l),100),l=p,c=0,f)){var _=performance.memory;f.update(_.usedJSHeapSize/1048576,_.jsHeapSizeLimit/1048576)}return p},update:function(){o=this.end()},domElement:a,setMode:i}};return t.Panel=function(n,i,s){var a=1/0,o=0,l=Math.round,c=l(window.devicePixelRatio||1),u=80*c,h=48*c,f=3*c,p=2*c,_=3*c,g=15*c,m=74*c,d=30*c,b=document.createElement("canvas");b.width=u,b.height=h,b.style.cssText="width:80px;height:48px";var v=b.getContext("2d");return v.font="bold "+9*c+"px Helvetica,Arial,sans-serif",v.textBaseline="top",v.fillStyle=s,v.fillRect(0,0,u,h),v.fillStyle=i,v.fillText(n,f,p),v.fillRect(_,g,m,d),v.fillStyle=s,v.globalAlpha=.9,v.fillRect(_,g,m,d),{dom:b,update:function(x,y){a=Math.min(a,x),o=Math.max(o,x),v.fillStyle=s,v.globalAlpha=1,v.fillRect(0,0,u,g),v.fillStyle=i,v.fillText(l(x)+" "+n+" ("+l(a)+"-"+l(o)+")",f,p),v.drawImage(b,_+c,g,m-c,d,_,g,m-c,d),v.fillRect(_+m-c,g,c,d),v.fillStyle=s,v.globalAlpha=.9,v.fillRect(_+m-c,g,c,l((1-x/y)*d))}}},t})})(td);var ox=td.exports;const lx=ax(ox),nd=0,cx=1,id=2,kf=2,Ll=1.25,Vf=1,Er=6*4+4+4,zo=65535,ux=Math.pow(2,-24),Rl=Symbol("SKIP_GENERATION");function rd(r){return r.index?r.index.count:r.attributes.position.count}function Cs(r){return rd(r)/3}function sd(r,e=ArrayBuffer){return r>65535?new Uint32Array(new e(4*r)):new Uint16Array(new e(2*r))}function fx(r,e){if(!r.index){const t=r.attributes.position.count,n=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer,i=sd(t,n);r.setIndex(new $t(i,1));for(let s=0;s<t;s++)i[s]=s}}function ad(r){const e=Cs(r),t=r.drawRange,n=t.start/3,i=(t.start+t.count)/3,s=Math.max(0,n),a=Math.min(e,i)-s;return[{offset:Math.floor(s),count:Math.floor(a)}]}function od(r){if(!r.groups||!r.groups.length)return ad(r);const e=[],t=new Set,n=r.drawRange,i=n.start/3,s=(n.start+n.count)/3;for(const o of r.groups){const l=o.start/3,c=(o.start+o.count)/3;t.add(Math.max(i,l)),t.add(Math.min(s,c))}const a=Array.from(t.values()).sort((o,l)=>o-l);for(let o=0;o<a.length-1;o++){const l=a[o],c=a[o+1];e.push({offset:Math.floor(l),count:Math.floor(c-l)})}return e}function hx(r){if(r.groups.length===0)return!1;const e=Cs(r),t=od(r).sort((s,a)=>s.offset-a.offset),n=t[t.length-1];n.count=Math.min(e-n.offset,n.count);let i=0;return t.forEach(({count:s})=>i+=s),e!==i}function kt(r,e,t){return t.min.x=e[r],t.min.y=e[r+1],t.min.z=e[r+2],t.max.x=e[r+3],t.max.y=e[r+4],t.max.z=e[r+5],t}function dx(r){r[0]=r[1]=r[2]=1/0,r[3]=r[4]=r[5]=-1/0}function Hf(r){let e=-1,t=-1/0;for(let n=0;n<3;n++){const i=r[n+3]-r[n];i>t&&(t=i,e=n)}return e}function Gf(r,e){e.set(r)}function Wf(r,e,t){let n,i;for(let s=0;s<3;s++){const a=s+3;n=r[s],i=e[s],t[s]=n<i?n:i,n=r[a],i=e[a],t[a]=n>i?n:i}}function Ja(r,e,t){for(let n=0;n<3;n++){const i=e[r+2*n],s=e[r+2*n+1],a=i-s,o=i+s;a<t[n]&&(t[n]=a),o>t[n+3]&&(t[n+3]=o)}}function Hs(r){const e=r[3]-r[0],t=r[4]-r[1],n=r[5]-r[2];return 2*(e*t+t*n+n*e)}function Cl(r,e,t,n,i=null){let s=1/0,a=1/0,o=1/0,l=-1/0,c=-1/0,u=-1/0,h=1/0,f=1/0,p=1/0,_=-1/0,g=-1/0,m=-1/0;const d=i!==null;for(let b=e*6,v=(e+t)*6;b<v;b+=6){const x=r[b+0],y=r[b+1],M=x-y,T=x+y;M<s&&(s=M),T>l&&(l=T),d&&x<h&&(h=x),d&&x>_&&(_=x);const N=r[b+2],w=r[b+3],A=N-w,k=N+w;A<a&&(a=A),k>c&&(c=k),d&&N<f&&(f=N),d&&N>g&&(g=N);const U=r[b+4],W=r[b+5],I=U-W,H=U+W;I<o&&(o=I),H>u&&(u=H),d&&U<p&&(p=U),d&&U>m&&(m=U)}n[0]=s,n[1]=a,n[2]=o,n[3]=l,n[4]=c,n[5]=u,d&&(i[0]=h,i[1]=f,i[2]=p,i[3]=_,i[4]=g,i[5]=m)}function px(r,e,t,n){let i=1/0,s=1/0,a=1/0,o=-1/0,l=-1/0,c=-1/0;for(let u=e*6,h=(e+t)*6;u<h;u+=6){const f=r[u+0];f<i&&(i=f),f>o&&(o=f);const p=r[u+2];p<s&&(s=p),p>l&&(l=p);const _=r[u+4];_<a&&(a=_),_>c&&(c=_)}n[0]=i,n[1]=s,n[2]=a,n[3]=o,n[4]=l,n[5]=c}function mx(r,e){dx(e);const t=r.attributes.position,n=r.index?r.index.array:null,i=Cs(r),s=new Float32Array(i*6),a=t.normalized,o=t.array,l=t.offset||0;let c=3;t.isInterleavedBufferAttribute&&(c=t.data.stride);const u=["getX","getY","getZ"];for(let h=0;h<i;h++){const f=h*3,p=h*6;let _=f+0,g=f+1,m=f+2;n&&(_=n[_],g=n[g],m=n[m]),a||(_=_*c+l,g=g*c+l,m=m*c+l);for(let d=0;d<3;d++){let b,v,x;a?(b=t[u[d]](_),v=t[u[d]](g),x=t[u[d]](m)):(b=o[_+d],v=o[g+d],x=o[m+d]);let y=b;v<y&&(y=v),x<y&&(y=x);let M=b;v>M&&(M=v),x>M&&(M=x);const T=(M-y)/2,N=d*2;s[p+N+0]=y+T,s[p+N+1]=T+(Math.abs(y)+T)*ux,y<e[d]&&(e[d]=y),M>e[d+3]&&(e[d+3]=M)}}return s}const Fi=32,_x=(r,e)=>r.candidate-e.candidate,Yi=new Array(Fi).fill().map(()=>({count:0,bounds:new Float32Array(6),rightCacheBounds:new Float32Array(6),leftCacheBounds:new Float32Array(6),candidate:0})),Qa=new Float32Array(6);function gx(r,e,t,n,i,s){let a=-1,o=0;if(s===nd)a=Hf(e),a!==-1&&(o=(e[a]+e[a+3])/2);else if(s===cx)a=Hf(r),a!==-1&&(o=vx(t,n,i,a));else if(s===id){const l=Hs(r);let c=Ll*i;const u=n*6,h=(n+i)*6;for(let f=0;f<3;f++){const p=e[f],m=(e[f+3]-p)/Fi;if(i<Fi/4){const d=[...Yi];d.length=i;let b=0;for(let x=u;x<h;x+=6,b++){const y=d[b];y.candidate=t[x+2*f],y.count=0;const{bounds:M,leftCacheBounds:T,rightCacheBounds:N}=y;for(let w=0;w<3;w++)N[w]=1/0,N[w+3]=-1/0,T[w]=1/0,T[w+3]=-1/0,M[w]=1/0,M[w+3]=-1/0;Ja(x,t,M)}d.sort(_x);let v=i;for(let x=0;x<v;x++){const y=d[x];for(;x+1<v&&d[x+1].candidate===y.candidate;)d.splice(x+1,1),v--}for(let x=u;x<h;x+=6){const y=t[x+2*f];for(let M=0;M<v;M++){const T=d[M];y>=T.candidate?Ja(x,t,T.rightCacheBounds):(Ja(x,t,T.leftCacheBounds),T.count++)}}for(let x=0;x<v;x++){const y=d[x],M=y.count,T=i-y.count,N=y.leftCacheBounds,w=y.rightCacheBounds;let A=0;M!==0&&(A=Hs(N)/l);let k=0;T!==0&&(k=Hs(w)/l);const U=Vf+Ll*(A*M+k*T);U<c&&(a=f,c=U,o=y.candidate)}}else{for(let v=0;v<Fi;v++){const x=Yi[v];x.count=0,x.candidate=p+m+v*m;const y=x.bounds;for(let M=0;M<3;M++)y[M]=1/0,y[M+3]=-1/0}for(let v=u;v<h;v+=6){let M=~~((t[v+2*f]-p)/m);M>=Fi&&(M=Fi-1);const T=Yi[M];T.count++,Ja(v,t,T.bounds)}const d=Yi[Fi-1];Gf(d.bounds,d.rightCacheBounds);for(let v=Fi-2;v>=0;v--){const x=Yi[v],y=Yi[v+1];Wf(x.bounds,y.rightCacheBounds,x.rightCacheBounds)}let b=0;for(let v=0;v<Fi-1;v++){const x=Yi[v],y=x.count,M=x.bounds,N=Yi[v+1].rightCacheBounds;y!==0&&(b===0?Gf(M,Qa):Wf(M,Qa,Qa)),b+=y;let w=0,A=0;b!==0&&(w=Hs(Qa)/l);const k=i-b;k!==0&&(A=Hs(N)/l);const U=Vf+Ll*(w*b+A*k);U<c&&(a=f,c=U,o=x.candidate)}}}}else console.warn(`MeshBVH: Invalid build strategy value ${s} used.`);return{axis:a,pos:o}}function vx(r,e,t,n){let i=0;for(let s=e,a=e+t;s<a;s++)i+=r[s*6+n*2];return i/t}class eo{constructor(){}}function bx(r,e,t,n,i,s){let a=n,o=n+i-1;const l=s.pos,c=s.axis*2;for(;;){for(;a<=o&&t[a*6+c]<l;)a++;for(;a<=o&&t[o*6+c]>=l;)o--;if(a<o){for(let u=0;u<3;u++){let h=e[a*3+u];e[a*3+u]=e[o*3+u],e[o*3+u]=h}for(let u=0;u<6;u++){let h=t[a*6+u];t[a*6+u]=t[o*6+u],t[o*6+u]=h}a++,o--}else return a}}function xx(r,e,t,n,i,s){let a=n,o=n+i-1;const l=s.pos,c=s.axis*2;for(;;){for(;a<=o&&t[a*6+c]<l;)a++;for(;a<=o&&t[o*6+c]>=l;)o--;if(a<o){let u=r[a];r[a]=r[o],r[o]=u;for(let h=0;h<6;h++){let f=t[a*6+h];t[a*6+h]=t[o*6+h],t[o*6+h]=f}a++,o--}else return a}}function yx(r,e){const t=(r.index?r.index.count:r.attributes.position.count)/3,n=t>2**16,i=n?4:2,s=e?new SharedArrayBuffer(t*i):new ArrayBuffer(t*i),a=n?new Uint32Array(s):new Uint16Array(s);for(let o=0,l=a.length;o<l;o++)a[o]=o;return a}function wx(r,e){const t=r.geometry,n=t.index?t.index.array:null,i=e.maxDepth,s=e.verbose,a=e.maxLeafTris,o=e.strategy,l=e.onProgress,c=Cs(t),u=r._indirectBuffer;let h=!1;const f=new Float32Array(6),p=new Float32Array(6),_=mx(t,f),g=e.indirect?xx:bx,m=[],d=e.indirect?ad(t):od(t);if(d.length===1){const x=d[0],y=new eo;y.boundingData=f,px(_,x.offset,x.count,p),v(y,x.offset,x.count,p),m.push(y)}else for(let x of d){const y=new eo;y.boundingData=new Float32Array(6),Cl(_,x.offset,x.count,y.boundingData,p),v(y,x.offset,x.count,p),m.push(y)}return m;function b(x){l&&l(x/c)}function v(x,y,M,T=null,N=0){if(!h&&N>=i&&(h=!0,s&&(console.warn(`MeshBVH: Max depth of ${i} reached when generating BVH. Consider increasing maxDepth.`),console.warn(t))),M<=a||N>=i)return b(y+M),x.offset=y,x.count=M,x;const w=gx(x.boundingData,T,_,y,M,o);if(w.axis===-1)return b(y+M),x.offset=y,x.count=M,x;const A=g(u,n,_,y,M,w);if(A===y||A===y+M)b(y+M),x.offset=y,x.count=M;else{x.splitAxis=w.axis;const k=new eo,U=y,W=A-y;x.left=k,k.boundingData=new Float32Array(6),Cl(_,U,W,k.boundingData,p),v(k,U,W,p,N+1);const I=new eo,H=A,Z=M-W;x.right=I,I.boundingData=new Float32Array(6),Cl(_,H,Z,I.boundingData,p),v(I,H,Z,p,N+1)}return x}}function Ex(r,e){const t=r.geometry;e.indirect&&(r._indirectBuffer=yx(t,e.useSharedArrayBuffer),hx(t)&&!e.verbose&&console.warn('MeshBVH: Provided geometry contains groups that do not fully span the vertex contents while using the "indirect" option. BVH may incorrectly report intersections on unrendered portions of the geometry.')),r._indirectBuffer||fx(t,e);const n=wx(r,e);let i,s,a;const o=[],l=e.useSharedArrayBuffer?SharedArrayBuffer:ArrayBuffer;for(let h=0;h<n.length;h++){const f=n[h];let p=c(f);const _=new l(Er*p);i=new Float32Array(_),s=new Uint32Array(_),a=new Uint16Array(_),u(0,f),o.push(_)}r._roots=o;return;function c(h){return h.count?1:1+c(h.left)+c(h.right)}function u(h,f){const p=h/4,_=h/2,g=!!f.count,m=f.boundingData;for(let d=0;d<6;d++)i[p+d]=m[d];if(g){const d=f.offset,b=f.count;return s[p+6]=d,a[_+14]=b,a[_+15]=zo,h+Er}else{const d=f.left,b=f.right,v=f.splitAxis;let x;if(x=u(h+Er,d),x/4>Math.pow(2,32))throw new Error("MeshBVH: Cannot store child pointer greater than 32 bits.");return s[p+6]=x/4,x=u(x,b),s[p+7]=v,x}}}class Bi{constructor(){this.min=1/0,this.max=-1/0}setFromPointsField(e,t){let n=1/0,i=-1/0;for(let s=0,a=e.length;s<a;s++){const l=e[s][t];n=l<n?l:n,i=l>i?l:i}this.min=n,this.max=i}setFromPoints(e,t){let n=1/0,i=-1/0;for(let s=0,a=t.length;s<a;s++){const o=t[s],l=e.dot(o);n=l<n?l:n,i=l>i?l:i}this.min=n,this.max=i}isSeparated(e){return this.min>e.max||e.min>this.max}}Bi.prototype.setFromBox=function(){const r=new C;return function(t,n){const i=n.min,s=n.max;let a=1/0,o=-1/0;for(let l=0;l<=1;l++)for(let c=0;c<=1;c++)for(let u=0;u<=1;u++){r.x=i.x*l+s.x*(1-l),r.y=i.y*c+s.y*(1-c),r.z=i.z*u+s.z*(1-u);const h=t.dot(r);a=Math.min(h,a),o=Math.max(h,o)}this.min=a,this.max=o}}();const Sx=function(){const r=new C,e=new C,t=new C;return function(i,s,a){const o=i.start,l=r,c=s.start,u=e;t.subVectors(o,c),r.subVectors(i.end,i.start),e.subVectors(s.end,s.start);const h=t.dot(u),f=u.dot(l),p=u.dot(u),_=t.dot(l),m=l.dot(l)*p-f*f;let d,b;m!==0?d=(h*f-_*p)/m:d=0,b=(h+d*f)/p,a.x=d,a.y=b}}(),Lc=function(){const r=new Fe,e=new C,t=new C;return function(i,s,a,o){Sx(i,s,r);let l=r.x,c=r.y;if(l>=0&&l<=1&&c>=0&&c<=1){i.at(l,a),s.at(c,o);return}else if(l>=0&&l<=1){c<0?s.at(0,o):s.at(1,o),i.closestPointToPoint(o,!0,a);return}else if(c>=0&&c<=1){l<0?i.at(0,a):i.at(1,a),s.closestPointToPoint(a,!0,o);return}else{let u;l<0?u=i.start:u=i.end;let h;c<0?h=s.start:h=s.end;const f=e,p=t;if(i.closestPointToPoint(h,!0,e),s.closestPointToPoint(u,!0,t),f.distanceToSquared(h)<=p.distanceToSquared(u)){a.copy(f),o.copy(h);return}else{a.copy(u),o.copy(p);return}}}}(),Mx=function(){const r=new C,e=new C,t=new bi,n=new Ui;return function(s,a){const{radius:o,center:l}=s,{a:c,b:u,c:h}=a;if(n.start=c,n.end=u,n.closestPointToPoint(l,!0,r).distanceTo(l)<=o||(n.start=c,n.end=h,n.closestPointToPoint(l,!0,r).distanceTo(l)<=o)||(n.start=u,n.end=h,n.closestPointToPoint(l,!0,r).distanceTo(l)<=o))return!0;const g=a.getPlane(t);if(Math.abs(g.distanceToPoint(l))<=o){const d=g.projectPoint(l,e);if(a.containsPoint(d))return!0}return!1}}(),Tx=1e-15;function Dl(r){return Math.abs(r)<Tx}class fi extends gn{constructor(...e){super(...e),this.isExtendedTriangle=!0,this.satAxes=new Array(4).fill().map(()=>new C),this.satBounds=new Array(4).fill().map(()=>new Bi),this.points=[this.a,this.b,this.c],this.sphere=new hi,this.plane=new bi,this.needsUpdate=!0}intersectsSphere(e){return Mx(e,this)}update(){const e=this.a,t=this.b,n=this.c,i=this.points,s=this.satAxes,a=this.satBounds,o=s[0],l=a[0];this.getNormal(o),l.setFromPoints(o,i);const c=s[1],u=a[1];c.subVectors(e,t),u.setFromPoints(c,i);const h=s[2],f=a[2];h.subVectors(t,n),f.setFromPoints(h,i);const p=s[3],_=a[3];p.subVectors(n,e),_.setFromPoints(p,i),this.sphere.setFromPoints(this.points),this.plane.setFromNormalAndCoplanarPoint(o,e),this.needsUpdate=!1}}fi.prototype.closestPointToSegment=function(){const r=new C,e=new C,t=new Ui;return function(i,s=null,a=null){const{start:o,end:l}=i,c=this.points;let u,h=1/0;for(let f=0;f<3;f++){const p=(f+1)%3;t.start.copy(c[f]),t.end.copy(c[p]),Lc(t,i,r,e),u=r.distanceToSquared(e),u<h&&(h=u,s&&s.copy(r),a&&a.copy(e))}return this.closestPointToPoint(o,r),u=o.distanceToSquared(r),u<h&&(h=u,s&&s.copy(r),a&&a.copy(o)),this.closestPointToPoint(l,r),u=l.distanceToSquared(r),u<h&&(h=u,s&&s.copy(r),a&&a.copy(l)),Math.sqrt(h)}}();fi.prototype.intersectsTriangle=function(){const r=new fi,e=new Array(3),t=new Array(3),n=new Bi,i=new Bi,s=new C,a=new C,o=new C,l=new C,c=new C,u=new Ui,h=new Ui,f=new Ui,p=new C;function _(g,m,d){const b=g.points;let v=0,x=-1;for(let y=0;y<3;y++){const{start:M,end:T}=u;M.copy(b[y]),T.copy(b[(y+1)%3]),u.delta(a);const N=Dl(m.distanceToPoint(M));if(Dl(m.normal.dot(a))&&N){d.copy(u),v=2;break}const w=m.intersectLine(u,p);if(!w&&N&&p.copy(M),(w||N)&&!Dl(p.distanceTo(T))){if(v<=1)(v===1?d.start:d.end).copy(p),N&&(x=v);else if(v>=2){(x===1?d.start:d.end).copy(p),v=2;break}if(v++,v===2&&x===-1)break}}return v}return function(m,d=null,b=!1){this.needsUpdate&&this.update(),m.isExtendedTriangle?m.needsUpdate&&m.update():(r.copy(m),r.update(),m=r);const v=this.plane,x=m.plane;if(Math.abs(v.normal.dot(x.normal))>1-1e-10){const y=this.satBounds,M=this.satAxes;t[0]=m.a,t[1]=m.b,t[2]=m.c;for(let w=0;w<4;w++){const A=y[w],k=M[w];if(n.setFromPoints(k,t),A.isSeparated(n))return!1}const T=m.satBounds,N=m.satAxes;e[0]=this.a,e[1]=this.b,e[2]=this.c;for(let w=0;w<4;w++){const A=T[w],k=N[w];if(n.setFromPoints(k,e),A.isSeparated(n))return!1}for(let w=0;w<4;w++){const A=M[w];for(let k=0;k<4;k++){const U=N[k];if(s.crossVectors(A,U),n.setFromPoints(s,e),i.setFromPoints(s,t),n.isSeparated(i))return!1}}return d&&(b||console.warn("ExtendedTriangle.intersectsTriangle: Triangles are coplanar which does not support an output edge. Setting edge to 0, 0, 0."),d.start.set(0,0,0),d.end.set(0,0,0)),!0}else{const y=_(this,x,h);if(y===1&&m.containsPoint(h.end))return d&&(d.start.copy(h.end),d.end.copy(h.end)),!0;if(y!==2)return!1;const M=_(m,v,f);if(M===1&&this.containsPoint(f.end))return d&&(d.start.copy(f.end),d.end.copy(f.end)),!0;if(M!==2)return!1;if(h.delta(o),f.delta(l),o.dot(l)<0){let W=f.start;f.start=f.end,f.end=W}const T=h.start.dot(o),N=h.end.dot(o),w=f.start.dot(o),A=f.end.dot(o),k=N<w,U=T<A;return T!==A&&w!==N&&k===U?!1:(d&&(c.subVectors(h.start,f.start),c.dot(o)>0?d.start.copy(h.start):d.start.copy(f.start),c.subVectors(h.end,f.end),c.dot(o)<0?d.end.copy(h.end):d.end.copy(f.end)),!0)}}}();fi.prototype.distanceToPoint=function(){const r=new C;return function(t){return this.closestPointToPoint(t,r),t.distanceTo(r)}}();fi.prototype.distanceToTriangle=function(){const r=new C,e=new C,t=["a","b","c"],n=new Ui,i=new Ui;return function(a,o=null,l=null){const c=o||l?n:null;if(this.intersectsTriangle(a,c))return(o||l)&&(o&&c.getCenter(o),l&&c.getCenter(l)),0;let u=1/0;for(let h=0;h<3;h++){let f;const p=t[h],_=a[p];this.closestPointToPoint(_,r),f=_.distanceToSquared(r),f<u&&(u=f,o&&o.copy(r),l&&l.copy(_));const g=this[p];a.closestPointToPoint(g,r),f=g.distanceToSquared(r),f<u&&(u=f,o&&o.copy(g),l&&l.copy(r))}for(let h=0;h<3;h++){const f=t[h],p=t[(h+1)%3];n.set(this[f],this[p]);for(let _=0;_<3;_++){const g=t[_],m=t[(_+1)%3];i.set(a[g],a[m]),Lc(n,i,r,e);const d=r.distanceToSquared(e);d<u&&(u=d,o&&o.copy(r),l&&l.copy(e))}}return Math.sqrt(u)}}();class An{constructor(e,t,n){this.isOrientedBox=!0,this.min=new C,this.max=new C,this.matrix=new Ne,this.invMatrix=new Ne,this.points=new Array(8).fill().map(()=>new C),this.satAxes=new Array(3).fill().map(()=>new C),this.satBounds=new Array(3).fill().map(()=>new Bi),this.alignedSatBounds=new Array(3).fill().map(()=>new Bi),this.needsUpdate=!1,e&&this.min.copy(e),t&&this.max.copy(t),n&&this.matrix.copy(n)}set(e,t,n){this.min.copy(e),this.max.copy(t),this.matrix.copy(n),this.needsUpdate=!0}copy(e){this.min.copy(e.min),this.max.copy(e.max),this.matrix.copy(e.matrix),this.needsUpdate=!0}}An.prototype.update=function(){return function(){const e=this.matrix,t=this.min,n=this.max,i=this.points;for(let c=0;c<=1;c++)for(let u=0;u<=1;u++)for(let h=0;h<=1;h++){const f=1*c|2*u|4*h,p=i[f];p.x=c?n.x:t.x,p.y=u?n.y:t.y,p.z=h?n.z:t.z,p.applyMatrix4(e)}const s=this.satBounds,a=this.satAxes,o=i[0];for(let c=0;c<3;c++){const u=a[c],h=s[c],f=1<<c,p=i[f];u.subVectors(o,p),h.setFromPoints(u,i)}const l=this.alignedSatBounds;l[0].setFromPointsField(i,"x"),l[1].setFromPointsField(i,"y"),l[2].setFromPointsField(i,"z"),this.invMatrix.copy(this.matrix).invert(),this.needsUpdate=!1}}();An.prototype.intersectsBox=function(){const r=new Bi;return function(t){this.needsUpdate&&this.update();const n=t.min,i=t.max,s=this.satBounds,a=this.satAxes,o=this.alignedSatBounds;if(r.min=n.x,r.max=i.x,o[0].isSeparated(r)||(r.min=n.y,r.max=i.y,o[1].isSeparated(r))||(r.min=n.z,r.max=i.z,o[2].isSeparated(r)))return!1;for(let l=0;l<3;l++){const c=a[l],u=s[l];if(r.setFromBox(c,t),u.isSeparated(r))return!1}return!0}}();An.prototype.intersectsTriangle=function(){const r=new fi,e=new Array(3),t=new Bi,n=new Bi,i=new C;return function(a){this.needsUpdate&&this.update(),a.isExtendedTriangle?a.needsUpdate&&a.update():(r.copy(a),r.update(),a=r);const o=this.satBounds,l=this.satAxes;e[0]=a.a,e[1]=a.b,e[2]=a.c;for(let f=0;f<3;f++){const p=o[f],_=l[f];if(t.setFromPoints(_,e),p.isSeparated(t))return!1}const c=a.satBounds,u=a.satAxes,h=this.points;for(let f=0;f<3;f++){const p=c[f],_=u[f];if(t.setFromPoints(_,h),p.isSeparated(t))return!1}for(let f=0;f<3;f++){const p=l[f];for(let _=0;_<4;_++){const g=u[_];if(i.crossVectors(p,g),t.setFromPoints(i,e),n.setFromPoints(i,h),t.isSeparated(n))return!1}}return!0}}();An.prototype.closestPointToPoint=function(){return function(e,t){return this.needsUpdate&&this.update(),t.copy(e).applyMatrix4(this.invMatrix).clamp(this.min,this.max).applyMatrix4(this.matrix),t}}();An.prototype.distanceToPoint=function(){const r=new C;return function(t){return this.closestPointToPoint(t,r),t.distanceTo(r)}}();An.prototype.distanceToBox=function(){const r=["x","y","z"],e=new Array(12).fill().map(()=>new Ui),t=new Array(12).fill().map(()=>new Ui),n=new C,i=new C;return function(a,o=0,l=null,c=null){if(this.needsUpdate&&this.update(),this.intersectsBox(a))return(l||c)&&(a.getCenter(i),this.closestPointToPoint(i,n),a.closestPointToPoint(n,i),l&&l.copy(n),c&&c.copy(i)),0;const u=o*o,h=a.min,f=a.max,p=this.points;let _=1/0;for(let m=0;m<8;m++){const d=p[m];i.copy(d).clamp(h,f);const b=d.distanceToSquared(i);if(b<_&&(_=b,l&&l.copy(d),c&&c.copy(i),b<u))return Math.sqrt(b)}let g=0;for(let m=0;m<3;m++)for(let d=0;d<=1;d++)for(let b=0;b<=1;b++){const v=(m+1)%3,x=(m+2)%3,y=d<<v|b<<x,M=1<<m|d<<v|b<<x,T=p[y],N=p[M];e[g].set(T,N);const A=r[m],k=r[v],U=r[x],W=t[g],I=W.start,H=W.end;I[A]=h[A],I[k]=d?h[k]:f[k],I[U]=b?h[U]:f[k],H[A]=f[A],H[k]=d?h[k]:f[k],H[U]=b?h[U]:f[k],g++}for(let m=0;m<=1;m++)for(let d=0;d<=1;d++)for(let b=0;b<=1;b++){i.x=m?f.x:h.x,i.y=d?f.y:h.y,i.z=b?f.z:h.z,this.closestPointToPoint(i,n);const v=i.distanceToSquared(n);if(v<_&&(_=v,l&&l.copy(n),c&&c.copy(i),v<u))return Math.sqrt(v)}for(let m=0;m<12;m++){const d=e[m];for(let b=0;b<12;b++){const v=t[b];Lc(d,v,n,i);const x=n.distanceToSquared(i);if(x<_&&(_=x,l&&l.copy(n),c&&c.copy(i),x<u))return Math.sqrt(x)}}return Math.sqrt(_)}}();class Rc{constructor(e){this._getNewPrimitive=e,this._primitives=[]}getPrimitive(){const e=this._primitives;return e.length===0?this._getNewPrimitive():e.pop()}releasePrimitive(e){this._primitives.push(e)}}class Ax extends Rc{constructor(){super(()=>new fi)}}const Kn=new Ax;function Cn(r,e){return e[r+15]===65535}function Dn(r,e){return e[r+6]}function zn(r,e){return e[r+14]}function Zn(r){return r+8}function kn(r,e){return e[r+6]}function Cc(r,e){return e[r+7]}class Lx{constructor(){this.float32Array=null,this.uint16Array=null,this.uint32Array=null;const e=[];let t=null;this.setBuffer=n=>{t&&e.push(t),t=n,this.float32Array=new Float32Array(n),this.uint16Array=new Uint16Array(n),this.uint32Array=new Uint32Array(n)},this.clearBuffer=()=>{t=null,this.float32Array=null,this.uint16Array=null,this.uint32Array=null,e.length!==0&&this.setBuffer(e.pop())}}}const Ct=new Lx;let Ji,us;const Jr=[],to=new Rc(()=>new Zt);function Rx(r,e,t,n,i,s){Ji=to.getPrimitive(),us=to.getPrimitive(),Jr.push(Ji,us),Ct.setBuffer(r._roots[e]);const a=nc(0,r.geometry,t,n,i,s);Ct.clearBuffer(),to.releasePrimitive(Ji),to.releasePrimitive(us),Jr.pop(),Jr.pop();const o=Jr.length;return o>0&&(us=Jr[o-1],Ji=Jr[o-2]),a}function nc(r,e,t,n,i=null,s=0,a=0){const{float32Array:o,uint16Array:l,uint32Array:c}=Ct;let u=r*2;if(Cn(u,l)){const _=Dn(r,c),g=zn(u,l);return kt(r,o,Ji),n(_,g,!1,a,s+r,Ji)}else{let U=function(I){const{uint16Array:H,uint32Array:Z}=Ct;let J=I*2;for(;!Cn(J,H);)I=Zn(I),J=I*2;return Dn(I,Z)},W=function(I){const{uint16Array:H,uint32Array:Z}=Ct;let J=I*2;for(;!Cn(J,H);)I=kn(I,Z),J=I*2;return Dn(I,Z)+zn(J,H)};var f=U,p=W;const _=Zn(r),g=kn(r,c);let m=_,d=g,b,v,x,y;if(i&&(x=Ji,y=us,kt(m,o,x),kt(d,o,y),b=i(x),v=i(y),v<b)){m=g,d=_;const I=b;b=v,v=I,x=y}x||(x=Ji,kt(m,o,x));const M=Cn(m*2,l),T=t(x,M,b,a+1,s+m);let N;if(T===kf){const I=U(m),Z=W(m)-I;N=n(I,Z,!0,a+1,s+m,x)}else N=T&&nc(m,e,t,n,i,s,a+1);if(N)return!0;y=us,kt(d,o,y);const w=Cn(d*2,l),A=t(y,w,v,a+1,s+d);let k;if(A===kf){const I=U(d),Z=W(d)-I;k=n(I,Z,!0,a+1,s+d,y)}else k=A&&nc(d,e,t,n,i,s,a+1);return!!k}}const Gs=new C,Pl=new C;function Cx(r,e,t={},n=0,i=1/0){const s=n*n,a=i*i;let o=1/0,l=null;if(r.shapecast({boundsTraverseOrder:u=>(Gs.copy(e).clamp(u.min,u.max),Gs.distanceToSquared(e)),intersectsBounds:(u,h,f)=>f<o&&f<a,intersectsTriangle:(u,h)=>{u.closestPointToPoint(e,Gs);const f=e.distanceToSquared(Gs);return f<o&&(Pl.copy(Gs),o=f,l=h),f<s}}),o===1/0)return null;const c=Math.sqrt(o);return t.point?t.point.copy(Pl):t.point=Pl.clone(),t.distance=c,t.faceIndex=l,t}const Qr=new C,es=new C,ts=new C,no=new Fe,io=new Fe,ro=new Fe,Xf=new C,qf=new C,jf=new C,so=new C;function Dx(r,e,t,n,i,s){let a;return s===Mn?a=r.intersectTriangle(n,t,e,!0,i):a=r.intersectTriangle(e,t,n,s!==jn,i),a===null?null:{distance:r.origin.distanceTo(i),point:i.clone()}}function Px(r,e,t,n,i,s,a,o,l){Qr.fromBufferAttribute(e,s),es.fromBufferAttribute(e,a),ts.fromBufferAttribute(e,o);const c=Dx(r,Qr,es,ts,so,l);if(c){n&&(no.fromBufferAttribute(n,s),io.fromBufferAttribute(n,a),ro.fromBufferAttribute(n,o),c.uv=gn.getInterpolation(so,Qr,es,ts,no,io,ro,new Fe)),i&&(no.fromBufferAttribute(i,s),io.fromBufferAttribute(i,a),ro.fromBufferAttribute(i,o),c.uv1=gn.getInterpolation(so,Qr,es,ts,no,io,ro,new Fe)),t&&(Xf.fromBufferAttribute(t,s),qf.fromBufferAttribute(t,a),jf.fromBufferAttribute(t,o),c.normal=gn.getInterpolation(so,Qr,es,ts,Xf,qf,jf,new C),c.normal.dot(r.direction)>0&&c.normal.multiplyScalar(-1));const u={a:s,b:a,c:o,normal:new C,materialIndex:0};gn.getNormal(Qr,es,ts,u.normal),c.face=u,c.faceIndex=s}return c}function ko(r,e,t,n,i){const s=n*3;let a=s+0,o=s+1,l=s+2;const c=r.index;r.index&&(a=c.getX(a),o=c.getX(o),l=c.getX(l));const{position:u,normal:h,uv:f,uv1:p}=r.attributes,_=Px(t,u,h,f,p,a,o,l,e);return _?(_.faceIndex=n,i&&i.push(_),_):null}function Yt(r,e,t,n){const i=r.a,s=r.b,a=r.c;let o=e,l=e+1,c=e+2;t&&(o=t.getX(o),l=t.getX(l),c=t.getX(c)),i.x=n.getX(o),i.y=n.getY(o),i.z=n.getZ(o),s.x=n.getX(l),s.y=n.getY(l),s.z=n.getZ(l),a.x=n.getX(c),a.y=n.getY(c),a.z=n.getZ(c)}function Ix(r,e,t,n,i,s){const{geometry:a,_indirectBuffer:o}=r;for(let l=n,c=n+i;l<c;l++)ko(a,e,t,l,s)}function Nx(r,e,t,n,i){const{geometry:s,_indirectBuffer:a}=r;let o=1/0,l=null;for(let c=n,u=n+i;c<u;c++){let h;h=ko(s,e,t,c),h&&h.distance<o&&(l=h,o=h.distance)}return l}function Fx(r,e,t,n,i,s,a){const{geometry:o}=t,{index:l}=o,c=o.attributes.position;for(let u=r,h=e+r;u<h;u++){let f;if(f=u,Yt(a,f*3,l,c),a.needsUpdate=!0,n(a,f,i,s))return!0}return!1}function Ox(r,e=null){e&&Array.isArray(e)&&(e=new Set(e));const t=r.geometry,n=t.index?t.index.array:null,i=t.attributes.position;let s,a,o,l,c=0;const u=r._roots;for(let f=0,p=u.length;f<p;f++)s=u[f],a=new Uint32Array(s),o=new Uint16Array(s),l=new Float32Array(s),h(0,c),c+=s.byteLength;function h(f,p,_=!1){const g=f*2;if(o[g+15]===zo){const d=a[f+6],b=o[g+14];let v=1/0,x=1/0,y=1/0,M=-1/0,T=-1/0,N=-1/0;for(let w=3*d,A=3*(d+b);w<A;w++){let k=n[w];const U=i.getX(k),W=i.getY(k),I=i.getZ(k);U<v&&(v=U),U>M&&(M=U),W<x&&(x=W),W>T&&(T=W),I<y&&(y=I),I>N&&(N=I)}return l[f+0]!==v||l[f+1]!==x||l[f+2]!==y||l[f+3]!==M||l[f+4]!==T||l[f+5]!==N?(l[f+0]=v,l[f+1]=x,l[f+2]=y,l[f+3]=M,l[f+4]=T,l[f+5]=N,!0):!1}else{const d=f+8,b=a[f+6],v=d+p,x=b+p;let y=_,M=!1,T=!1;e?y||(M=e.has(v),T=e.has(x),y=!M&&!T):(M=!0,T=!0);const N=y||M,w=y||T;let A=!1;N&&(A=h(d,p,y));let k=!1;w&&(k=h(b,p,y));const U=A||k;if(U)for(let W=0;W<3;W++){const I=d+W,H=b+W,Z=l[I],J=l[I+3],ce=l[H],ie=l[H+3];l[f+W]=Z<ce?Z:ce,l[f+W+3]=J>ie?J:ie}return U}}}const Yf=new Zt;function ir(r,e,t,n){return kt(r,e,Yf),t.intersectBox(Yf,n)}function Ux(r,e,t,n,i,s){const{geometry:a,_indirectBuffer:o}=r;for(let l=n,c=n+i;l<c;l++){let u=o?o[l]:l;ko(a,e,t,u,s)}}function Bx(r,e,t,n,i){const{geometry:s,_indirectBuffer:a}=r;let o=1/0,l=null;for(let c=n,u=n+i;c<u;c++){let h;h=ko(s,e,t,a?a[c]:c),h&&h.distance<o&&(l=h,o=h.distance)}return l}function zx(r,e,t,n,i,s,a){const{geometry:o}=t,{index:l}=o,c=o.attributes.position;for(let u=r,h=e+r;u<h;u++){let f;if(f=t.resolveTriangleIndex(u),Yt(a,f*3,l,c),a.needsUpdate=!0,n(a,f,i,s))return!0}return!1}const $f=new C;function kx(r,e,t,n,i){Ct.setBuffer(r._roots[e]),ic(0,r,t,n,i),Ct.clearBuffer()}function ic(r,e,t,n,i){const{float32Array:s,uint16Array:a,uint32Array:o}=Ct,l=r*2;if(Cn(l,a)){const u=Dn(r,o),h=zn(l,a);Ix(e,t,n,u,h,i)}else{const u=Zn(r);ir(u,s,n,$f)&&ic(u,e,t,n,i);const h=kn(r,o);ir(h,s,n,$f)&&ic(h,e,t,n,i)}}const Kf=new C,Vx=["x","y","z"];function Hx(r,e,t,n){Ct.setBuffer(r._roots[e]);const i=rc(0,r,t,n);return Ct.clearBuffer(),i}function rc(r,e,t,n){const{float32Array:i,uint16Array:s,uint32Array:a}=Ct;let o=r*2;if(Cn(o,s)){const c=Dn(r,a),u=zn(o,s);return Nx(e,t,n,c,u)}else{const c=Cc(r,a),u=Vx[c],f=n.direction[u]>=0;let p,_;f?(p=Zn(r),_=kn(r,a)):(p=kn(r,a),_=Zn(r));const m=ir(p,i,n,Kf)?rc(p,e,t,n):null;if(m){const v=m.point[u];if(f?v<=i[_+c]:v>=i[_+c+3])return m}const b=ir(_,i,n,Kf)?rc(_,e,t,n):null;return m&&b?m.distance<=b.distance?m:b:m||b||null}}const ao=new Zt,ns=new fi,is=new fi,Ws=new Ne,Zf=new An,oo=new An;function Gx(r,e,t,n){Ct.setBuffer(r._roots[e]);const i=sc(0,r,t,n);return Ct.clearBuffer(),i}function sc(r,e,t,n,i=null){const{float32Array:s,uint16Array:a,uint32Array:o}=Ct;let l=r*2;if(i===null&&(t.boundingBox||t.computeBoundingBox(),Zf.set(t.boundingBox.min,t.boundingBox.max,n),i=Zf),Cn(l,a)){const u=e.geometry,h=u.index,f=u.attributes.position,p=t.index,_=t.attributes.position,g=Dn(r,o),m=zn(l,a);if(Ws.copy(n).invert(),t.boundsTree)return kt(r,s,oo),oo.matrix.copy(Ws),oo.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:b=>oo.intersectsBox(b),intersectsTriangle:b=>{b.a.applyMatrix4(n),b.b.applyMatrix4(n),b.c.applyMatrix4(n),b.needsUpdate=!0;for(let v=g*3,x=(m+g)*3;v<x;v+=3)if(Yt(is,v,h,f),is.needsUpdate=!0,b.intersectsTriangle(is))return!0;return!1}});for(let d=g*3,b=(m+g)*3;d<b;d+=3){Yt(ns,d,h,f),ns.a.applyMatrix4(Ws),ns.b.applyMatrix4(Ws),ns.c.applyMatrix4(Ws),ns.needsUpdate=!0;for(let v=0,x=p.count;v<x;v+=3)if(Yt(is,v,p,_),is.needsUpdate=!0,ns.intersectsTriangle(is))return!0}}else{const u=r+8,h=o[r+6];return kt(u,s,ao),!!(i.intersectsBox(ao)&&sc(u,e,t,n,i)||(kt(h,s,ao),i.intersectsBox(ao)&&sc(h,e,t,n,i)))}}const lo=new Ne,Il=new An,Xs=new An,Wx=new C,Xx=new C,qx=new C,jx=new C;function Yx(r,e,t,n={},i={},s=0,a=1/0){e.boundingBox||e.computeBoundingBox(),Il.set(e.boundingBox.min,e.boundingBox.max,t),Il.needsUpdate=!0;const o=r.geometry,l=o.attributes.position,c=o.index,u=e.attributes.position,h=e.index,f=Kn.getPrimitive(),p=Kn.getPrimitive();let _=Wx,g=Xx,m=null,d=null;i&&(m=qx,d=jx);let b=1/0,v=null,x=null;return lo.copy(t).invert(),Xs.matrix.copy(lo),r.shapecast({boundsTraverseOrder:y=>Il.distanceToBox(y),intersectsBounds:(y,M,T)=>T<b&&T<a?(M&&(Xs.min.copy(y.min),Xs.max.copy(y.max),Xs.needsUpdate=!0),!0):!1,intersectsRange:(y,M)=>{if(e.boundsTree)return e.boundsTree.shapecast({boundsTraverseOrder:N=>Xs.distanceToBox(N),intersectsBounds:(N,w,A)=>A<b&&A<a,intersectsRange:(N,w)=>{for(let A=N,k=N+w;A<k;A++){Yt(p,3*A,h,u),p.a.applyMatrix4(t),p.b.applyMatrix4(t),p.c.applyMatrix4(t),p.needsUpdate=!0;for(let U=y,W=y+M;U<W;U++){Yt(f,3*U,c,l),f.needsUpdate=!0;const I=f.distanceToTriangle(p,_,m);if(I<b&&(g.copy(_),d&&d.copy(m),b=I,v=U,x=A),I<s)return!0}}}});{const T=Cs(e);for(let N=0,w=T;N<w;N++){Yt(p,3*N,h,u),p.a.applyMatrix4(t),p.b.applyMatrix4(t),p.c.applyMatrix4(t),p.needsUpdate=!0;for(let A=y,k=y+M;A<k;A++){Yt(f,3*A,c,l),f.needsUpdate=!0;const U=f.distanceToTriangle(p,_,m);if(U<b&&(g.copy(_),d&&d.copy(m),b=U,v=A,x=N),U<s)return!0}}}}}),Kn.releasePrimitive(f),Kn.releasePrimitive(p),b===1/0?null:(n.point?n.point.copy(g):n.point=g.clone(),n.distance=b,n.faceIndex=v,i&&(i.point?i.point.copy(d):i.point=d.clone(),i.point.applyMatrix4(lo),g.applyMatrix4(lo),i.distance=g.sub(i.point).length(),i.faceIndex=x),n)}function $x(r,e=null){e&&Array.isArray(e)&&(e=new Set(e));const t=r.geometry,n=t.index?t.index.array:null,i=t.attributes.position;let s,a,o,l,c=0;const u=r._roots;for(let f=0,p=u.length;f<p;f++)s=u[f],a=new Uint32Array(s),o=new Uint16Array(s),l=new Float32Array(s),h(0,c),c+=s.byteLength;function h(f,p,_=!1){const g=f*2;if(o[g+15]===zo){const d=a[f+6],b=o[g+14];let v=1/0,x=1/0,y=1/0,M=-1/0,T=-1/0,N=-1/0;for(let w=d,A=d+b;w<A;w++){const k=3*r.resolveTriangleIndex(w);for(let U=0;U<3;U++){let W=k+U;W=n?n[W]:W;const I=i.getX(W),H=i.getY(W),Z=i.getZ(W);I<v&&(v=I),I>M&&(M=I),H<x&&(x=H),H>T&&(T=H),Z<y&&(y=Z),Z>N&&(N=Z)}}return l[f+0]!==v||l[f+1]!==x||l[f+2]!==y||l[f+3]!==M||l[f+4]!==T||l[f+5]!==N?(l[f+0]=v,l[f+1]=x,l[f+2]=y,l[f+3]=M,l[f+4]=T,l[f+5]=N,!0):!1}else{const d=f+8,b=a[f+6],v=d+p,x=b+p;let y=_,M=!1,T=!1;e?y||(M=e.has(v),T=e.has(x),y=!M&&!T):(M=!0,T=!0);const N=y||M,w=y||T;let A=!1;N&&(A=h(d,p,y));let k=!1;w&&(k=h(b,p,y));const U=A||k;if(U)for(let W=0;W<3;W++){const I=d+W,H=b+W,Z=l[I],J=l[I+3],ce=l[H],ie=l[H+3];l[f+W]=Z<ce?Z:ce,l[f+W+3]=J>ie?J:ie}return U}}}const Jf=new C;function Kx(r,e,t,n,i){Ct.setBuffer(r._roots[e]),ac(0,r,t,n,i),Ct.clearBuffer()}function ac(r,e,t,n,i){const{float32Array:s,uint16Array:a,uint32Array:o}=Ct,l=r*2;if(Cn(l,a)){const u=Dn(r,o),h=zn(l,a);Ux(e,t,n,u,h,i)}else{const u=Zn(r);ir(u,s,n,Jf)&&ac(u,e,t,n,i);const h=kn(r,o);ir(h,s,n,Jf)&&ac(h,e,t,n,i)}}const Qf=new C,Zx=["x","y","z"];function Jx(r,e,t,n){Ct.setBuffer(r._roots[e]);const i=oc(0,r,t,n);return Ct.clearBuffer(),i}function oc(r,e,t,n){const{float32Array:i,uint16Array:s,uint32Array:a}=Ct;let o=r*2;if(Cn(o,s)){const c=Dn(r,a),u=zn(o,s);return Bx(e,t,n,c,u)}else{const c=Cc(r,a),u=Zx[c],f=n.direction[u]>=0;let p,_;f?(p=Zn(r),_=kn(r,a)):(p=kn(r,a),_=Zn(r));const m=ir(p,i,n,Qf)?oc(p,e,t,n):null;if(m){const v=m.point[u];if(f?v<=i[_+c]:v>=i[_+c+3])return m}const b=ir(_,i,n,Qf)?oc(_,e,t,n):null;return m&&b?m.distance<=b.distance?m:b:m||b||null}}const co=new Zt,rs=new fi,ss=new fi,qs=new Ne,eh=new An,uo=new An;function Qx(r,e,t,n){Ct.setBuffer(r._roots[e]);const i=lc(0,r,t,n);return Ct.clearBuffer(),i}function lc(r,e,t,n,i=null){const{float32Array:s,uint16Array:a,uint32Array:o}=Ct;let l=r*2;if(i===null&&(t.boundingBox||t.computeBoundingBox(),eh.set(t.boundingBox.min,t.boundingBox.max,n),i=eh),Cn(l,a)){const u=e.geometry,h=u.index,f=u.attributes.position,p=t.index,_=t.attributes.position,g=Dn(r,o),m=zn(l,a);if(qs.copy(n).invert(),t.boundsTree)return kt(r,s,uo),uo.matrix.copy(qs),uo.needsUpdate=!0,t.boundsTree.shapecast({intersectsBounds:b=>uo.intersectsBox(b),intersectsTriangle:b=>{b.a.applyMatrix4(n),b.b.applyMatrix4(n),b.c.applyMatrix4(n),b.needsUpdate=!0;for(let v=g,x=m+g;v<x;v++)if(Yt(ss,3*e.resolveTriangleIndex(v),h,f),ss.needsUpdate=!0,b.intersectsTriangle(ss))return!0;return!1}});for(let d=g,b=m+g;d<b;d++){const v=e.resolveTriangleIndex(d);Yt(rs,3*v,h,f),rs.a.applyMatrix4(qs),rs.b.applyMatrix4(qs),rs.c.applyMatrix4(qs),rs.needsUpdate=!0;for(let x=0,y=p.count;x<y;x+=3)if(Yt(ss,x,p,_),ss.needsUpdate=!0,rs.intersectsTriangle(ss))return!0}}else{const u=r+8,h=o[r+6];return kt(u,s,co),!!(i.intersectsBox(co)&&lc(u,e,t,n,i)||(kt(h,s,co),i.intersectsBox(co)&&lc(h,e,t,n,i)))}}const fo=new Ne,Nl=new An,js=new An,ey=new C,ty=new C,ny=new C,iy=new C;function ry(r,e,t,n={},i={},s=0,a=1/0){e.boundingBox||e.computeBoundingBox(),Nl.set(e.boundingBox.min,e.boundingBox.max,t),Nl.needsUpdate=!0;const o=r.geometry,l=o.attributes.position,c=o.index,u=e.attributes.position,h=e.index,f=Kn.getPrimitive(),p=Kn.getPrimitive();let _=ey,g=ty,m=null,d=null;i&&(m=ny,d=iy);let b=1/0,v=null,x=null;return fo.copy(t).invert(),js.matrix.copy(fo),r.shapecast({boundsTraverseOrder:y=>Nl.distanceToBox(y),intersectsBounds:(y,M,T)=>T<b&&T<a?(M&&(js.min.copy(y.min),js.max.copy(y.max),js.needsUpdate=!0),!0):!1,intersectsRange:(y,M)=>{if(e.boundsTree){const T=e.boundsTree;return T.shapecast({boundsTraverseOrder:N=>js.distanceToBox(N),intersectsBounds:(N,w,A)=>A<b&&A<a,intersectsRange:(N,w)=>{for(let A=N,k=N+w;A<k;A++){const U=T.resolveTriangleIndex(A);Yt(p,3*U,h,u),p.a.applyMatrix4(t),p.b.applyMatrix4(t),p.c.applyMatrix4(t),p.needsUpdate=!0;for(let W=y,I=y+M;W<I;W++){const H=r.resolveTriangleIndex(W);Yt(f,3*H,c,l),f.needsUpdate=!0;const Z=f.distanceToTriangle(p,_,m);if(Z<b&&(g.copy(_),d&&d.copy(m),b=Z,v=W,x=A),Z<s)return!0}}}})}else{const T=Cs(e);for(let N=0,w=T;N<w;N++){Yt(p,3*N,h,u),p.a.applyMatrix4(t),p.b.applyMatrix4(t),p.c.applyMatrix4(t),p.needsUpdate=!0;for(let A=y,k=y+M;A<k;A++){const U=r.resolveTriangleIndex(A);Yt(f,3*U,c,l),f.needsUpdate=!0;const W=f.distanceToTriangle(p,_,m);if(W<b&&(g.copy(_),d&&d.copy(m),b=W,v=A,x=N),W<s)return!0}}}}}),Kn.releasePrimitive(f),Kn.releasePrimitive(p),b===1/0?null:(n.point?n.point.copy(g):n.point=g.clone(),n.distance=b,n.faceIndex=v,i&&(i.point?i.point.copy(d):i.point=d.clone(),i.point.applyMatrix4(fo),g.applyMatrix4(fo),i.distance=g.sub(i.point).length(),i.faceIndex=x),n)}function sy(){return typeof SharedArrayBuffer<"u"}const ia=new Ct.constructor,Lo=new Ct.constructor,Ki=new Rc(()=>new Zt),as=new Zt,os=new Zt,Fl=new Zt,Ol=new Zt;let Ul=!1;function ay(r,e,t,n){if(Ul)throw new Error("MeshBVH: Recursive calls to bvhcast not supported.");Ul=!0;const i=r._roots,s=e._roots;let a,o=0,l=0;const c=new Ne().copy(t).invert();for(let u=0,h=i.length;u<h;u++){ia.setBuffer(i[u]),l=0;const f=Ki.getPrimitive();kt(0,ia.float32Array,f),f.applyMatrix4(c);for(let p=0,_=s.length;p<_&&(Lo.setBuffer(s[u]),a=ri(0,0,t,c,n,o,l,0,0,f),Lo.clearBuffer(),l+=s[p].length,!a);p++);if(Ki.releasePrimitive(f),ia.clearBuffer(),o+=i[u].length,a)break}return Ul=!1,a}function ri(r,e,t,n,i,s=0,a=0,o=0,l=0,c=null,u=!1){let h,f;u?(h=Lo,f=ia):(h=ia,f=Lo);const p=h.float32Array,_=h.uint32Array,g=h.uint16Array,m=f.float32Array,d=f.uint32Array,b=f.uint16Array,v=r*2,x=e*2,y=Cn(v,g),M=Cn(x,b);let T=!1;if(M&&y)u?T=i(Dn(e,d),zn(e*2,b),Dn(r,_),zn(r*2,g),l,a+e,o,s+r):T=i(Dn(r,_),zn(r*2,g),Dn(e,d),zn(e*2,b),o,s+r,l,a+e);else if(M){const N=Ki.getPrimitive();kt(e,m,N),N.applyMatrix4(t);const w=Zn(r),A=kn(r,_);kt(w,p,as),kt(A,p,os);const k=N.intersectsBox(as),U=N.intersectsBox(os);T=k&&ri(e,w,n,t,i,a,s,l,o+1,N,!u)||U&&ri(e,A,n,t,i,a,s,l,o+1,N,!u),Ki.releasePrimitive(N)}else{const N=Zn(e),w=kn(e,d);kt(N,m,Fl),kt(w,m,Ol);const A=c.intersectsBox(Fl),k=c.intersectsBox(Ol);if(A&&k)T=ri(r,N,t,n,i,s,a,o,l+1,c,u)||ri(r,w,t,n,i,s,a,o,l+1,c,u);else if(A)if(y)T=ri(r,N,t,n,i,s,a,o,l+1,c,u);else{const U=Ki.getPrimitive();U.copy(Fl).applyMatrix4(t);const W=Zn(r),I=kn(r,_);kt(W,p,as),kt(I,p,os);const H=U.intersectsBox(as),Z=U.intersectsBox(os);T=H&&ri(N,W,n,t,i,a,s,l,o+1,U,!u)||Z&&ri(N,I,n,t,i,a,s,l,o+1,U,!u),Ki.releasePrimitive(U)}else if(k)if(y)T=ri(r,w,t,n,i,s,a,o,l+1,c,u);else{const U=Ki.getPrimitive();U.copy(Ol).applyMatrix4(t);const W=Zn(r),I=kn(r,_);kt(W,p,as),kt(I,p,os);const H=U.intersectsBox(as),Z=U.intersectsBox(os);T=H&&ri(w,W,n,t,i,a,s,l,o+1,U,!u)||Z&&ri(w,I,n,t,i,a,s,l,o+1,U,!u),Ki.releasePrimitive(U)}}return T}const ho=new An,th=new Zt;class Dc{static serialize(e,t={}){t={cloneBuffers:!0,...t};const n=e.geometry,i=e._roots,s=e._indirectBuffer,a=n.getIndex();let o;return t.cloneBuffers?o={roots:i.map(l=>l.slice()),index:a.array.slice(),indirectBuffer:s?s.slice():null}:o={roots:i,index:a.array,indirectBuffer:s},o}static deserialize(e,t,n={}){n={setIndex:!0,indirect:!!e.indirectBuffer,...n};const{index:i,roots:s,indirectBuffer:a}=e,o=new Dc(t,{...n,[Rl]:!0});if(o._roots=s,o._indirectBuffer=a||null,n.setIndex){const l=t.getIndex();if(l===null){const c=new $t(e.index,1,!1);t.setIndex(c)}else l.array!==i&&(l.array.set(i),l.needsUpdate=!0)}return o}get indirect(){return!!this._indirectBuffer}constructor(e,t={}){if(e.isBufferGeometry){if(e.index&&e.index.isInterleavedBufferAttribute)throw new Error("MeshBVH: InterleavedBufferAttribute is not supported for the index attribute.")}else throw new Error("MeshBVH: Only BufferGeometries are supported.");if(t=Object.assign({strategy:nd,maxDepth:40,maxLeafTris:10,verbose:!0,useSharedArrayBuffer:!1,setBoundingBox:!0,onProgress:null,indirect:!1,[Rl]:!1},t),t.useSharedArrayBuffer&&!sy())throw new Error("MeshBVH: SharedArrayBuffer is not available.");this.geometry=e,this._roots=null,this._indirectBuffer=null,t[Rl]||(Ex(this,t),!e.boundingBox&&t.setBoundingBox&&(e.boundingBox=this.getBoundingBox(new Zt)));const{_indirectBuffer:n}=this;this.resolveTriangleIndex=t.indirect?i=>n[i]:i=>i}refit(e=null){return(this.indirect?$x:Ox)(this,e)}traverse(e,t=0){const n=this._roots[t],i=new Uint32Array(n),s=new Uint16Array(n);a(0);function a(o,l=0){const c=o*2,u=s[c+15]===zo;if(u){const h=i[o+6],f=s[c+14];e(l,u,new Float32Array(n,o*4,6),h,f)}else{const h=o+Er/4,f=i[o+6],p=i[o+7];e(l,u,new Float32Array(n,o*4,6),p)||(a(h,l+1),a(f,l+1))}}}raycast(e,t=ui){const n=this._roots,i=this.geometry,s=[],a=t.isMaterial,o=Array.isArray(t),l=i.groups,c=a?t.side:t,u=this.indirect?Kx:kx;for(let h=0,f=n.length;h<f;h++){const p=o?t[l[h].materialIndex].side:c,_=s.length;if(u(this,h,p,e,s),o){const g=l[h].materialIndex;for(let m=_,d=s.length;m<d;m++)s[m].face.materialIndex=g}}return s}raycastFirst(e,t=ui){const n=this._roots,i=this.geometry,s=t.isMaterial,a=Array.isArray(t);let o=null;const l=i.groups,c=s?t.side:t,u=this.indirect?Jx:Hx;for(let h=0,f=n.length;h<f;h++){const p=a?t[l[h].materialIndex].side:c,_=u(this,h,p,e);_!=null&&(o==null||_.distance<o.distance)&&(o=_,a&&(_.face.materialIndex=l[h].materialIndex))}return o}intersectsGeometry(e,t){let n=!1;const i=this._roots,s=this.indirect?Qx:Gx;for(let a=0,o=i.length;a<o&&(n=s(this,a,e,t),!n);a++);return n}shapecast(e){const t=Kn.getPrimitive(),n=this.indirect?zx:Fx;let{boundsTraverseOrder:i,intersectsBounds:s,intersectsRange:a,intersectsTriangle:o}=e;if(a&&o){const h=a;a=(f,p,_,g,m)=>h(f,p,_,g,m)?!0:n(f,p,this,o,_,g,t)}else a||(o?a=(h,f,p,_)=>n(h,f,this,o,p,_,t):a=(h,f,p)=>p);let l=!1,c=0;const u=this._roots;for(let h=0,f=u.length;h<f;h++){const p=u[h];if(l=Rx(this,h,s,a,i,c),l)break;c+=p.byteLength}return Kn.releasePrimitive(t),l}bvhcast(e,t,n){let{intersectsRanges:i,intersectsTriangles:s}=n;const a=Kn.getPrimitive(),o=this.geometry.index,l=this.geometry.attributes.position,c=this.indirect?_=>{const g=this.resolveTriangleIndex(_);Yt(a,g*3,o,l)}:_=>{Yt(a,_*3,o,l)},u=Kn.getPrimitive(),h=e.geometry.index,f=e.geometry.attributes.position,p=e.indirect?_=>{const g=e.resolveTriangleIndex(_);Yt(u,g*3,h,f)}:_=>{Yt(u,_*3,h,f)};if(s){const _=(g,m,d,b,v,x,y,M)=>{for(let T=d,N=d+b;T<N;T++){p(T),u.a.applyMatrix4(t),u.b.applyMatrix4(t),u.c.applyMatrix4(t),u.needsUpdate=!0;for(let w=g,A=g+m;w<A;w++)if(c(w),a.needsUpdate=!0,s(a,u,w,T,v,x,y,M))return!0}return!1};if(i){const g=i;i=function(m,d,b,v,x,y,M,T){return g(m,d,b,v,x,y,M,T)?!0:_(m,d,b,v,x,y,M,T)}}else i=_}return ay(this,e,t,i)}intersectsBox(e,t){return ho.set(e.min,e.max,t),ho.needsUpdate=!0,this.shapecast({intersectsBounds:n=>ho.intersectsBox(n),intersectsTriangle:n=>ho.intersectsTriangle(n)})}intersectsSphere(e){return this.shapecast({intersectsBounds:t=>e.intersectsBox(t),intersectsTriangle:t=>t.intersectsSphere(e)})}closestPointToGeometry(e,t,n={},i={},s=0,a=1/0){return(this.indirect?ry:Yx)(this,e,t,n,i,s,a)}closestPointToPoint(e,t={},n=0,i=1/0){return Cx(this,e,t,n,i)}getBoundingBox(e){return e.makeEmpty(),this._roots.forEach(n=>{kt(0,new Float32Array(n),th),e.union(th)}),e}}function oy(r){switch(r){case 1:return"R";case 2:return"RG";case 3:return"RGBA";case 4:return"RGBA"}throw new Error}function ly(r){switch(r){case 1:return xh;case 2:return yh;case 3:return fn;case 4:return fn}}function nh(r){switch(r){case 1:return mc;case 2:return Po;case 3:return ha;case 4:return ha}}class ld extends Ao{constructor(){super(),this.minFilter=Ot,this.magFilter=Ot,this.generateMipmaps=!1,this.overrideItemSize=null,this._forcedType=null}updateFrom(e){const t=this.overrideItemSize,n=e.itemSize,i=e.count;if(t!==null){if(n*i%t!==0)throw new Error("VertexAttributeTexture: overrideItemSize must divide evenly into buffer length.");e.itemSize=t,e.count=i*n/t}const s=e.itemSize,a=e.count,o=e.normalized,l=e.array.constructor,c=l.BYTES_PER_ELEMENT;let u=this._forcedType,h=s;if(u===null)switch(l){case Float32Array:u=En;break;case Uint8Array:case Uint16Array:case Uint32Array:u=Bn;break;case Int8Array:case Int16Array:case Int32Array:u=Js;break}let f,p,_,g,m=oy(s);switch(u){case En:_=1,p=ly(s),o&&c===1?(g=l,m+="8",l===Uint8Array?f=yi:(f=Xl,m+="_SNORM")):(g=Float32Array,m+="32F",f=En);break;case Js:m+=c*8+"I",_=o?Math.pow(2,l.BYTES_PER_ELEMENT*8-1):1,p=nh(s),c===1?(g=Int8Array,f=Xl):c===2?(g=Int16Array,f=gh):(g=Int32Array,f=Js);break;case Bn:m+=c*8+"UI",_=o?Math.pow(2,l.BYTES_PER_ELEMENT*8-1):1,p=nh(s),c===1?(g=Uint8Array,f=yi):c===2?(g=Uint16Array,f=Do):(g=Uint32Array,f=Bn);break}h===3&&(p===fn||p===ha)&&(h=4);const d=Math.ceil(Math.sqrt(a)),b=h*d*d,v=new g(b),x=e.normalized;e.normalized=!1;for(let y=0;y<a;y++){const M=h*y;v[M]=e.getX(y)/_,s>=2&&(v[M+1]=e.getY(y)/_),s>=3&&(v[M+2]=e.getZ(y)/_,h===4&&(v[M+3]=1)),s>=4&&(v[M+3]=e.getW(y)/_)}e.normalized=x,this.internalFormat=m,this.format=p,this.type=f,this.image.width=d,this.image.height=d,this.image.data=v,this.needsUpdate=!0,this.dispose(),e.itemSize=n,e.count=i}}class cy extends ld{constructor(){super(),this._forcedType=Bn}}class Ks extends ld{constructor(){super(),this._forcedType=En}}class ih{constructor(){this.index=new cy,this.position=new Ks,this.bvhBounds=new Ao,this.bvhContents=new Ao,this._cachedIndexAttr=null,this.index.overrideItemSize=3}updateFrom(e){const{geometry:t}=e;if(fy(e,this.bvhBounds,this.bvhContents),this.position.updateFrom(t.attributes.position),e.indirect){const n=e._indirectBuffer;if(this._cachedIndexAttr===null||this._cachedIndexAttr.count!==n.length)if(t.index)this._cachedIndexAttr=t.index.clone();else{const i=sd(rd(t));this._cachedIndexAttr=new $t(i,1,!1)}uy(t,n,this._cachedIndexAttr),this.index.updateFrom(this._cachedIndexAttr)}else this.index.updateFrom(t.index)}dispose(){const{index:e,position:t,bvhBounds:n,bvhContents:i}=this;e&&e.dispose(),t&&t.dispose(),n&&n.dispose(),i&&i.dispose()}}function uy(r,e,t){const n=t.array,i=r.index?r.index.array:null;for(let s=0,a=e.length;s<a;s++){const o=3*s,l=3*e[s];for(let c=0;c<3;c++)n[o+c]=i?i[l+c]:l+c}}function fy(r,e,t){const n=r._roots;if(n.length!==1)throw new Error("MeshBVHUniformStruct: Multi-root BVHs not supported.");const i=n[0],s=new Uint16Array(i),a=new Uint32Array(i),o=new Float32Array(i),l=i.byteLength/Er,c=2*Math.ceil(Math.sqrt(l/2)),u=new Float32Array(4*c*c),h=Math.ceil(Math.sqrt(l)),f=new Uint32Array(2*h*h);for(let p=0;p<l;p++){const _=p*Er/4,g=_*2,m=_;for(let d=0;d<3;d++)u[8*p+0+d]=o[m+0+d],u[8*p+4+d]=o[m+3+d];if(Cn(g,s)){const d=zn(g,s),b=Dn(_,a),v=4294901760|d;f[p*2+0]=v,f[p*2+1]=b}else{const d=4*kn(_,a)/Er,b=Cc(_,a);f[p*2+0]=b,f[p*2+1]=d}}e.image.data=u,e.image.width=c,e.image.height=c,e.format=fn,e.type=En,e.internalFormat="RGBA32F",e.minFilter=Ot,e.magFilter=Ot,e.generateMipmaps=!1,e.needsUpdate=!0,e.dispose(),t.image.data=f,t.image.width=h,t.image.height=h,t.format=Po,t.type=Bn,t.internalFormat="RG32UI",t.minFilter=Ot,t.magFilter=Ot,t.generateMipmaps=!1,t.needsUpdate=!0,t.dispose()}const hy=`
#ifndef TRI_INTERSECT_EPSILON
#define TRI_INTERSECT_EPSILON 1e-5
#endif

#ifndef INFINITY
#define INFINITY 1e20
#endif

struct BVH {

	usampler2D index;
	sampler2D position;

	sampler2D bvhBounds;
	usampler2D bvhContents;

};
`,dy=`

// Utilities
uvec4 uTexelFetch1D( usampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

ivec4 iTexelFetch1D( isampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

vec4 texelFetch1D( sampler2D tex, uint index ) {

	uint width = uint( textureSize( tex, 0 ).x );
	uvec2 uv;
	uv.x = index % width;
	uv.y = index / width;

	return texelFetch( tex, ivec2( uv ), 0 );

}

vec4 textureSampleBarycoord( sampler2D tex, vec3 barycoord, uvec3 faceIndices ) {

	return
		barycoord.x * texelFetch1D( tex, faceIndices.x ) +
		barycoord.y * texelFetch1D( tex, faceIndices.y ) +
		barycoord.z * texelFetch1D( tex, faceIndices.z );

}

void ndcToCameraRay(
	vec2 coord, mat4 cameraWorld, mat4 invProjectionMatrix,
	out vec3 rayOrigin, out vec3 rayDirection
) {

	// get camera look direction and near plane for camera clipping
	vec4 lookDirection = cameraWorld * vec4( 0.0, 0.0, - 1.0, 0.0 );
	vec4 nearVector = invProjectionMatrix * vec4( 0.0, 0.0, - 1.0, 1.0 );
	float near = abs( nearVector.z / nearVector.w );

	// get the camera direction and position from camera matrices
	vec4 origin = cameraWorld * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec4 direction = invProjectionMatrix * vec4( coord, 0.5, 1.0 );
	direction /= direction.w;
	direction = cameraWorld * direction - origin;

	// slide the origin along the ray until it sits at the near clip plane position
	origin.xyz += direction.xyz * near / dot( direction, lookDirection );

	rayOrigin = origin.xyz;
	rayDirection = direction.xyz;

}

// Raycasting
float intersectsBounds( vec3 rayOrigin, vec3 rayDirection, vec3 boundsMin, vec3 boundsMax ) {

	// https://www.reddit.com/r/opengl/comments/8ntzz5/fast_glsl_ray_box_intersection/
	// https://tavianator.com/2011/ray_box.html
	vec3 invDir = 1.0 / rayDirection;

	// find intersection distances for each plane
	vec3 tMinPlane = invDir * ( boundsMin - rayOrigin );
	vec3 tMaxPlane = invDir * ( boundsMax - rayOrigin );

	// get the min and max distances from each intersection
	vec3 tMinHit = min( tMaxPlane, tMinPlane );
	vec3 tMaxHit = max( tMaxPlane, tMinPlane );

	// get the furthest hit distance
	vec2 t = max( tMinHit.xx, tMinHit.yz );
	float t0 = max( t.x, t.y );

	// get the minimum hit distance
	t = min( tMaxHit.xx, tMaxHit.yz );
	float t1 = min( t.x, t.y );

	// set distance to 0.0 if the ray starts inside the box
	float dist = max( t0, 0.0 );

	return t1 >= dist ? dist : INFINITY;

}

bool intersectsTriangle(
	vec3 rayOrigin, vec3 rayDirection, vec3 a, vec3 b, vec3 c,
	out vec3 barycoord, out vec3 norm, out float dist, out float side
) {

	// https://stackoverflow.com/questions/42740765/intersection-between-line-and-triangle-in-3d
	vec3 edge1 = b - a;
	vec3 edge2 = c - a;
	norm = cross( edge1, edge2 );

	float det = - dot( rayDirection, norm );
	float invdet = 1.0 / det;

	vec3 AO = rayOrigin - a;
	vec3 DAO = cross( AO, rayDirection );

	vec4 uvt;
	uvt.x = dot( edge2, DAO ) * invdet;
	uvt.y = - dot( edge1, DAO ) * invdet;
	uvt.z = dot( AO, norm ) * invdet;
	uvt.w = 1.0 - uvt.x - uvt.y;

	// set the hit information
	barycoord = uvt.wxy; // arranged in A, B, C order
	dist = uvt.z;
	side = sign( det );
	norm = side * normalize( norm );

	// add an epsilon to avoid misses between triangles
	uvt += vec4( TRI_INTERSECT_EPSILON );

	return all( greaterThanEqual( uvt, vec4( 0.0 ) ) );

}

bool intersectTriangles(
	BVH bvh, vec3 rayOrigin, vec3 rayDirection, uint offset, uint count,
	inout float minDistance, inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist
) {

	bool found = false;
	vec3 localBarycoord, localNormal;
	float localDist, localSide;
	for ( uint i = offset, l = offset + count; i < l; i ++ ) {

		uvec3 indices = uTexelFetch1D( bvh.index, i ).xyz;
		vec3 a = texelFetch1D( bvh.position, indices.x ).rgb;
		vec3 b = texelFetch1D( bvh.position, indices.y ).rgb;
		vec3 c = texelFetch1D( bvh.position, indices.z ).rgb;

		if (
			intersectsTriangle( rayOrigin, rayDirection, a, b, c, localBarycoord, localNormal, localDist, localSide )
			&& localDist < minDistance
		) {

			found = true;
			minDistance = localDist;

			faceIndices = uvec4( indices.xyz, i );
			faceNormal = localNormal;

			side = localSide;
			barycoord = localBarycoord;
			dist = localDist;

		}

	}

	return found;

}

float intersectsBVHNodeBounds( vec3 rayOrigin, vec3 rayDirection, BVH bvh, uint currNodeIndex ) {

	vec3 boundsMin = texelFetch1D( bvh.bvhBounds, currNodeIndex * 2u + 0u ).xyz;
	vec3 boundsMax = texelFetch1D( bvh.bvhBounds, currNodeIndex * 2u + 1u ).xyz;
	return intersectsBounds( rayOrigin, rayDirection, boundsMin, boundsMax );

}

bool bvhIntersectFirstHit(
	BVH bvh, vec3 rayOrigin, vec3 rayDirection,

	// output variables
	inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist
) {

	// stack needs to be twice as long as the deepest tree we expect because
	// we push both the left and right child onto the stack every traversal
	int ptr = 0;
	uint stack[ 60 ];
	stack[ 0 ] = 0u;

	float triangleDistance = 1e20;
	bool found = false;
	while ( ptr > - 1 && ptr < 60 ) {

		uint currNodeIndex = stack[ ptr ];
		ptr --;

		// check if we intersect the current bounds
		float boundsHitDistance = intersectsBVHNodeBounds( rayOrigin, rayDirection, bvh, currNodeIndex );
		if ( boundsHitDistance == INFINITY || boundsHitDistance > triangleDistance ) {

			continue;

		}

		uvec2 boundsInfo = uTexelFetch1D( bvh.bvhContents, currNodeIndex ).xy;
		bool isLeaf = bool( boundsInfo.x & 0xffff0000u );

		if ( isLeaf ) {

			uint count = boundsInfo.x & 0x0000ffffu;
			uint offset = boundsInfo.y;

			found = intersectTriangles(
				bvh, rayOrigin, rayDirection, offset, count, triangleDistance,
				faceIndices, faceNormal, barycoord, side, dist
			) || found;

		} else {

			uint leftIndex = currNodeIndex + 1u;
			uint splitAxis = boundsInfo.x & 0x0000ffffu;
			uint rightIndex = boundsInfo.y;

			bool leftToRight = rayDirection[ splitAxis ] >= 0.0;
			uint c1 = leftToRight ? leftIndex : rightIndex;
			uint c2 = leftToRight ? rightIndex : leftIndex;

			// set c2 in the stack so we traverse it later. We need to keep track of a pointer in
			// the stack while we traverse. The second pointer added is the one that will be
			// traversed first
			ptr ++;
			stack[ ptr ] = c2;

			ptr ++;
			stack[ ptr ] = c1;

		}

	}

	return found;

}
`,fr=new C,hr=new C,dr=new C,rh=new mt,po=new C,Bl=new C,sh=new mt,ah=new mt,mo=new Ne,oh=new Ne;function Ys(r,e){if(!r&&!e)return;const t=r.count===e.count,n=r.normalized===e.normalized,i=r.array.constructor===e.array.constructor,s=r.itemSize===e.itemSize;if(!t||!n||!i||!s)throw new Error}function Zs(r,e=null){const t=r.array.constructor,n=r.normalized,i=r.itemSize,s=e===null?r.count:e;return new $t(new t(i*s),i,n)}function cd(r,e,t=0){if(r.isInterleavedBufferAttribute){const n=r.itemSize;for(let i=0,s=r.count;i<s;i++){const a=i+t;e.setX(a,r.getX(i)),n>=2&&e.setY(a,r.getY(i)),n>=3&&e.setZ(a,r.getZ(i)),n>=4&&e.setW(a,r.getW(i))}}else{const n=e.array,i=n.constructor,s=n.BYTES_PER_ELEMENT*r.itemSize*t;new i(n.buffer,s,r.array.length).set(r.array)}}function py(r,e,t){const n=r.elements,i=e.elements;for(let s=0,a=i.length;s<a;s++)n[s]+=i[s]*t}function lh(r,e,t){const n=r.skeleton,i=r.geometry,s=n.bones,a=n.boneInverses;sh.fromBufferAttribute(i.attributes.skinIndex,e),ah.fromBufferAttribute(i.attributes.skinWeight,e),mo.elements.fill(0);for(let o=0;o<4;o++){const l=ah.getComponent(o);if(l!==0){const c=sh.getComponent(o);oh.multiplyMatrices(s[c].matrixWorld,a[c]),py(mo,oh,l)}}return mo.multiply(r.bindMatrix).premultiply(r.bindMatrixInverse),t.transformDirection(mo),t}function zl(r,e,t,n,i){po.set(0,0,0);for(let s=0,a=r.length;s<a;s++){const o=e[s],l=r[s];o!==0&&(Bl.fromBufferAttribute(l,n),t?po.addScaledVector(Bl,o):po.addScaledVector(Bl.sub(i),o))}i.add(po)}function my(r,e={useGroups:!1,updateIndex:!1,skipAttributes:[]},t=new Tn){const n=r[0].index!==null,{useGroups:i=!1,updateIndex:s=!1,skipAttributes:a=[]}=e,o=new Set(Object.keys(r[0].attributes)),l={};let c=0;t.clearGroups();for(let u=0;u<r.length;++u){const h=r[u];let f=0;if(n!==(h.index!==null))throw new Error("StaticGeometryGenerator: All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.");for(const p in h.attributes){if(!o.has(p))throw new Error('StaticGeometryGenerator: All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.');l[p]===void 0&&(l[p]=[]),l[p].push(h.attributes[p]),f++}if(f!==o.size)throw new Error("StaticGeometryGenerator: Make sure all geometries have the same number of attributes.");if(i){let p;if(n)p=h.index.count;else if(h.attributes.position!==void 0)p=h.attributes.position.count;else throw new Error("StaticGeometryGenerator: The geometry must have either an index or a position attribute");t.addGroup(c,p,u),c+=p}}if(n){let u=!1;if(!t.index){let h=0;for(let f=0;f<r.length;++f)h+=r[f].index.count;t.setIndex(new $t(new Uint32Array(h),1,!1)),u=!0}if(s||u){const h=t.index;let f=0,p=0;for(let _=0;_<r.length;++_){const g=r[_],m=g.index;if(a[_]!==!0)for(let d=0;d<m.count;++d)h.setX(f,m.getX(d)+p),f++;p+=g.attributes.position.count}}}for(const u in l){const h=l[u];if(!(u in t.attributes)){let _=0;for(const g in h)_+=h[g].count;t.setAttribute(u,Zs(l[u][0],_))}const f=t.attributes[u];let p=0;for(let _=0,g=h.length;_<g;_++){const m=h[_];a[_]!==!0&&cd(m,f,p),p+=m.count}}return t}function _y(r,e){if(r===null||e===null)return r===e;if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}class gy{constructor(e){this.matrixWorld=new Ne,this.geometryHash=null,this.boneMatrices=null,this.primitiveCount=-1,this.mesh=e,this.update()}update(){const e=this.mesh,t=e.geometry,n=e.skeleton,i=(t.index?t.index.count:t.attributes.position.count)/3;if(this.matrixWorld.copy(e.matrixWorld),this.geometryHash=t.attributes.position.version,this.primitiveCount=i,n){n.boneTexture||n.computeBoneTexture(),n.update();const s=n.boneMatrices;!this.boneMatrices||this.boneMatrices.length!==s.length?this.boneMatrices=s.slice():this.boneMatrices.set(s)}else this.boneMatrices=null}didChange(){const e=this.mesh,t=e.geometry,n=(t.index?t.index.count:t.attributes.position.count)/3;return!(this.matrixWorld.equals(e.matrixWorld)&&this.geometryHash===t.attributes.position.version&&_y(e.skeleton&&e.skeleton.boneMatrices||null,this.boneMatrices)&&this.primitiveCount===n)}}class vy{constructor(e){Array.isArray(e)||(e=[e]);const t=[];e.forEach(n=>{n.traverseVisible(i=>{i.isMesh&&t.push(i)})}),this.meshes=t,this.useGroups=!0,this.applyWorldTransforms=!0,this.attributes=["position","normal","color","tangent","uv","uv2"],this._intermediateGeometry=new Array(t.length).fill().map(()=>new Tn),this._diffMap=new WeakMap}getMaterials(){const e=[];return this.meshes.forEach(t=>{Array.isArray(t.material)?e.push(...t.material):e.push(t.material)}),e}generate(e=new Tn){let t=[];const{meshes:n,useGroups:i,_intermediateGeometry:s,_diffMap:a}=this;for(let o=0,l=n.length;o<l;o++){const c=n[o],u=s[o],h=a.get(c);!h||h.didChange(c)?(this._convertToStaticGeometry(c,u),t.push(!1),h?h.update():a.set(c,new gy(c))):t.push(!0)}my(s,{useGroups:i,skipAttributes:t},e);for(const o in e.attributes)e.attributes[o].needsUpdate=!0;return e}_convertToStaticGeometry(e,t=new Tn){const n=e.geometry,i=this.applyWorldTransforms,s=this.attributes.includes("normal"),a=this.attributes.includes("tangent"),o=n.attributes,l=t.attributes;t.index||(t.index=n.index),l.position||t.setAttribute("position",Zs(o.position)),s&&!l.normal&&o.normal&&t.setAttribute("normal",Zs(o.normal)),a&&!l.tangent&&o.tangent&&t.setAttribute("tangent",Zs(o.tangent)),Ys(n.index,t.index),Ys(o.position,l.position),s&&Ys(o.normal,l.normal),a&&Ys(o.tangent,l.tangent);const c=o.position,u=s?o.normal:null,h=a?o.tangent:null,f=n.morphAttributes.position,p=n.morphAttributes.normal,_=n.morphAttributes.tangent,g=n.morphTargetsRelative,m=e.morphTargetInfluences,d=new rt;d.getNormalMatrix(e.matrixWorld);for(let b=0,v=o.position.count;b<v;b++)fr.fromBufferAttribute(c,b),u&&hr.fromBufferAttribute(u,b),h&&(rh.fromBufferAttribute(h,b),dr.fromBufferAttribute(h,b)),m&&(f&&zl(f,m,g,b,fr),p&&zl(p,m,g,b,hr),_&&zl(_,m,g,b,dr)),e.isSkinnedMesh&&(e.applyBoneTransform(b,fr),u&&lh(e,b,hr),h&&lh(e,b,dr)),i&&fr.applyMatrix4(e.matrixWorld),l.position.setXYZ(b,fr.x,fr.y,fr.z),u&&(i&&hr.applyNormalMatrix(d),l.normal.setXYZ(b,hr.x,hr.y,hr.z)),h&&(i&&dr.transformDirection(e.matrixWorld),l.tangent.setXYZW(b,dr.x,dr.y,dr.z,rh.w));for(const b in this.attributes){const v=this.attributes[b];v==="position"||v==="tangent"||v==="normal"||!(v in o)||(l[v]||t.setAttribute(v,Zs(o[v])),Ys(o[v],l[v]),cd(o[v],l[v]))}return t}}/**
 * lil-gui
 * https://lil-gui.georgealways.com
 * @version 0.19.1
 * @author George Michael Brower
 * @license MIT
 */class Ei{constructor(e,t,n,i,s="div"){this.parent=e,this.object=t,this.property=n,this._disabled=!1,this._hidden=!1,this.initialValue=this.getValue(),this.domElement=document.createElement(s),this.domElement.classList.add("controller"),this.domElement.classList.add(i),this.$name=document.createElement("div"),this.$name.classList.add("name"),Ei.nextNameID=Ei.nextNameID||0,this.$name.id=`lil-gui-name-${++Ei.nextNameID}`,this.$widget=document.createElement("div"),this.$widget.classList.add("widget"),this.$disable=this.$widget,this.domElement.appendChild(this.$name),this.domElement.appendChild(this.$widget),this.domElement.addEventListener("keydown",a=>a.stopPropagation()),this.domElement.addEventListener("keyup",a=>a.stopPropagation()),this.parent.children.push(this),this.parent.controllers.push(this),this.parent.$children.appendChild(this.domElement),this._listenCallback=this._listenCallback.bind(this),this.name(n)}name(e){return this._name=e,this.$name.innerHTML=e,this}onChange(e){return this._onChange=e,this}_callOnChange(){this.parent._callOnChange(this),this._onChange!==void 0&&this._onChange.call(this,this.getValue()),this._changed=!0}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(){this._changed&&(this.parent._callOnFinishChange(this),this._onFinishChange!==void 0&&this._onFinishChange.call(this,this.getValue())),this._changed=!1}reset(){return this.setValue(this.initialValue),this._callOnFinishChange(),this}enable(e=!0){return this.disable(!e)}disable(e=!0){return e===this._disabled?this:(this._disabled=e,this.domElement.classList.toggle("disabled",e),this.$disable.toggleAttribute("disabled",e),this)}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?"none":"",this}hide(){return this.show(!1)}options(e){const t=this.parent.add(this.object,this.property,e);return t.name(this._name),this.destroy(),t}min(e){return this}max(e){return this}step(e){return this}decimals(e){return this}listen(e=!0){return this._listening=e,this._listenCallbackID!==void 0&&(cancelAnimationFrame(this._listenCallbackID),this._listenCallbackID=void 0),this._listening&&this._listenCallback(),this}_listenCallback(){this._listenCallbackID=requestAnimationFrame(this._listenCallback);const e=this.save();e!==this._listenPrevValue&&this.updateDisplay(),this._listenPrevValue=e}getValue(){return this.object[this.property]}setValue(e){return this.object[this.property]=e,this._callOnChange(),this.updateDisplay(),this}updateDisplay(){return this}load(e){return this.setValue(e),this._callOnFinishChange(),this}save(){return this.getValue()}destroy(){this.listen(!1),this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.controllers.splice(this.parent.controllers.indexOf(this),1),this.parent.$children.removeChild(this.domElement)}}class by extends Ei{constructor(e,t,n){super(e,t,n,"boolean","label"),this.$input=document.createElement("input"),this.$input.setAttribute("type","checkbox"),this.$input.setAttribute("aria-labelledby",this.$name.id),this.$widget.appendChild(this.$input),this.$input.addEventListener("change",()=>{this.setValue(this.$input.checked),this._callOnFinishChange()}),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.checked=this.getValue(),this}}function cc(r){let e,t;return(e=r.match(/(#|0x)?([a-f0-9]{6})/i))?t=e[2]:(e=r.match(/rgb\(\s*(\d*)\s*,\s*(\d*)\s*,\s*(\d*)\s*\)/))?t=parseInt(e[1]).toString(16).padStart(2,0)+parseInt(e[2]).toString(16).padStart(2,0)+parseInt(e[3]).toString(16).padStart(2,0):(e=r.match(/^#?([a-f0-9])([a-f0-9])([a-f0-9])$/i))&&(t=e[1]+e[1]+e[2]+e[2]+e[3]+e[3]),t?"#"+t:!1}const xy={isPrimitive:!0,match:r=>typeof r=="string",fromHexString:cc,toHexString:cc},ma={isPrimitive:!0,match:r=>typeof r=="number",fromHexString:r=>parseInt(r.substring(1),16),toHexString:r=>"#"+r.toString(16).padStart(6,0)},yy={isPrimitive:!1,match:r=>Array.isArray(r),fromHexString(r,e,t=1){const n=ma.fromHexString(r);e[0]=(n>>16&255)/255*t,e[1]=(n>>8&255)/255*t,e[2]=(n&255)/255*t},toHexString([r,e,t],n=1){n=255/n;const i=r*n<<16^e*n<<8^t*n<<0;return ma.toHexString(i)}},wy={isPrimitive:!1,match:r=>Object(r)===r,fromHexString(r,e,t=1){const n=ma.fromHexString(r);e.r=(n>>16&255)/255*t,e.g=(n>>8&255)/255*t,e.b=(n&255)/255*t},toHexString({r,g:e,b:t},n=1){n=255/n;const i=r*n<<16^e*n<<8^t*n<<0;return ma.toHexString(i)}},Ey=[xy,ma,yy,wy];function Sy(r){return Ey.find(e=>e.match(r))}class My extends Ei{constructor(e,t,n,i){super(e,t,n,"color"),this.$input=document.createElement("input"),this.$input.setAttribute("type","color"),this.$input.setAttribute("tabindex",-1),this.$input.setAttribute("aria-labelledby",this.$name.id),this.$text=document.createElement("input"),this.$text.setAttribute("type","text"),this.$text.setAttribute("spellcheck","false"),this.$text.setAttribute("aria-labelledby",this.$name.id),this.$display=document.createElement("div"),this.$display.classList.add("display"),this.$display.appendChild(this.$input),this.$widget.appendChild(this.$display),this.$widget.appendChild(this.$text),this._format=Sy(this.initialValue),this._rgbScale=i,this._initialValueHexString=this.save(),this._textFocused=!1,this.$input.addEventListener("input",()=>{this._setValueFromHexString(this.$input.value)}),this.$input.addEventListener("blur",()=>{this._callOnFinishChange()}),this.$text.addEventListener("input",()=>{const s=cc(this.$text.value);s&&this._setValueFromHexString(s)}),this.$text.addEventListener("focus",()=>{this._textFocused=!0,this.$text.select()}),this.$text.addEventListener("blur",()=>{this._textFocused=!1,this.updateDisplay(),this._callOnFinishChange()}),this.$disable=this.$text,this.updateDisplay()}reset(){return this._setValueFromHexString(this._initialValueHexString),this}_setValueFromHexString(e){if(this._format.isPrimitive){const t=this._format.fromHexString(e);this.setValue(t)}else this._format.fromHexString(e,this.getValue(),this._rgbScale),this._callOnChange(),this.updateDisplay()}save(){return this._format.toHexString(this.getValue(),this._rgbScale)}load(e){return this._setValueFromHexString(e),this._callOnFinishChange(),this}updateDisplay(){return this.$input.value=this._format.toHexString(this.getValue(),this._rgbScale),this._textFocused||(this.$text.value=this.$input.value.substring(1)),this.$display.style.backgroundColor=this.$input.value,this}}class kl extends Ei{constructor(e,t,n){super(e,t,n,"function"),this.$button=document.createElement("button"),this.$button.appendChild(this.$name),this.$widget.appendChild(this.$button),this.$button.addEventListener("click",i=>{i.preventDefault(),this.getValue().call(this.object),this._callOnChange()}),this.$button.addEventListener("touchstart",()=>{},{passive:!0}),this.$disable=this.$button}}class Ty extends Ei{constructor(e,t,n,i,s,a){super(e,t,n,"number"),this._initInput(),this.min(i),this.max(s);const o=a!==void 0;this.step(o?a:this._getImplicitStep(),o),this.updateDisplay()}decimals(e){return this._decimals=e,this.updateDisplay(),this}min(e){return this._min=e,this._onUpdateMinMax(),this}max(e){return this._max=e,this._onUpdateMinMax(),this}step(e,t=!0){return this._step=e,this._stepExplicit=t,this}updateDisplay(){const e=this.getValue();if(this._hasSlider){let t=(e-this._min)/(this._max-this._min);t=Math.max(0,Math.min(t,1)),this.$fill.style.width=t*100+"%"}return this._inputFocused||(this.$input.value=this._decimals===void 0?e:e.toFixed(this._decimals)),this}_initInput(){this.$input=document.createElement("input"),this.$input.setAttribute("type","text"),this.$input.setAttribute("aria-labelledby",this.$name.id),window.matchMedia("(pointer: coarse)").matches&&(this.$input.setAttribute("type","number"),this.$input.setAttribute("step","any")),this.$widget.appendChild(this.$input),this.$disable=this.$input;const t=()=>{let b=parseFloat(this.$input.value);isNaN(b)||(this._stepExplicit&&(b=this._snap(b)),this.setValue(this._clamp(b)))},n=b=>{const v=parseFloat(this.$input.value);isNaN(v)||(this._snapClampSetValue(v+b),this.$input.value=this.getValue())},i=b=>{b.key==="Enter"&&this.$input.blur(),b.code==="ArrowUp"&&(b.preventDefault(),n(this._step*this._arrowKeyMultiplier(b))),b.code==="ArrowDown"&&(b.preventDefault(),n(this._step*this._arrowKeyMultiplier(b)*-1))},s=b=>{this._inputFocused&&(b.preventDefault(),n(this._step*this._normalizeMouseWheel(b)))};let a=!1,o,l,c,u,h;const f=5,p=b=>{o=b.clientX,l=c=b.clientY,a=!0,u=this.getValue(),h=0,window.addEventListener("mousemove",_),window.addEventListener("mouseup",g)},_=b=>{if(a){const v=b.clientX-o,x=b.clientY-l;Math.abs(x)>f?(b.preventDefault(),this.$input.blur(),a=!1,this._setDraggingStyle(!0,"vertical")):Math.abs(v)>f&&g()}if(!a){const v=b.clientY-c;h-=v*this._step*this._arrowKeyMultiplier(b),u+h>this._max?h=this._max-u:u+h<this._min&&(h=this._min-u),this._snapClampSetValue(u+h)}c=b.clientY},g=()=>{this._setDraggingStyle(!1,"vertical"),this._callOnFinishChange(),window.removeEventListener("mousemove",_),window.removeEventListener("mouseup",g)},m=()=>{this._inputFocused=!0},d=()=>{this._inputFocused=!1,this.updateDisplay(),this._callOnFinishChange()};this.$input.addEventListener("input",t),this.$input.addEventListener("keydown",i),this.$input.addEventListener("wheel",s,{passive:!1}),this.$input.addEventListener("mousedown",p),this.$input.addEventListener("focus",m),this.$input.addEventListener("blur",d)}_initSlider(){this._hasSlider=!0,this.$slider=document.createElement("div"),this.$slider.classList.add("slider"),this.$fill=document.createElement("div"),this.$fill.classList.add("fill"),this.$slider.appendChild(this.$fill),this.$widget.insertBefore(this.$slider,this.$input),this.domElement.classList.add("hasSlider");const e=(d,b,v,x,y)=>(d-b)/(v-b)*(y-x)+x,t=d=>{const b=this.$slider.getBoundingClientRect();let v=e(d,b.left,b.right,this._min,this._max);this._snapClampSetValue(v)},n=d=>{this._setDraggingStyle(!0),t(d.clientX),window.addEventListener("mousemove",i),window.addEventListener("mouseup",s)},i=d=>{t(d.clientX)},s=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener("mousemove",i),window.removeEventListener("mouseup",s)};let a=!1,o,l;const c=d=>{d.preventDefault(),this._setDraggingStyle(!0),t(d.touches[0].clientX),a=!1},u=d=>{d.touches.length>1||(this._hasScrollBar?(o=d.touches[0].clientX,l=d.touches[0].clientY,a=!0):c(d),window.addEventListener("touchmove",h,{passive:!1}),window.addEventListener("touchend",f))},h=d=>{if(a){const b=d.touches[0].clientX-o,v=d.touches[0].clientY-l;Math.abs(b)>Math.abs(v)?c(d):(window.removeEventListener("touchmove",h),window.removeEventListener("touchend",f))}else d.preventDefault(),t(d.touches[0].clientX)},f=()=>{this._callOnFinishChange(),this._setDraggingStyle(!1),window.removeEventListener("touchmove",h),window.removeEventListener("touchend",f)},p=this._callOnFinishChange.bind(this),_=400;let g;const m=d=>{if(Math.abs(d.deltaX)<Math.abs(d.deltaY)&&this._hasScrollBar)return;d.preventDefault();const v=this._normalizeMouseWheel(d)*this._step;this._snapClampSetValue(this.getValue()+v),this.$input.value=this.getValue(),clearTimeout(g),g=setTimeout(p,_)};this.$slider.addEventListener("mousedown",n),this.$slider.addEventListener("touchstart",u,{passive:!1}),this.$slider.addEventListener("wheel",m,{passive:!1})}_setDraggingStyle(e,t="horizontal"){this.$slider&&this.$slider.classList.toggle("active",e),document.body.classList.toggle("lil-gui-dragging",e),document.body.classList.toggle(`lil-gui-${t}`,e)}_getImplicitStep(){return this._hasMin&&this._hasMax?(this._max-this._min)/1e3:.1}_onUpdateMinMax(){!this._hasSlider&&this._hasMin&&this._hasMax&&(this._stepExplicit||this.step(this._getImplicitStep(),!1),this._initSlider(),this.updateDisplay())}_normalizeMouseWheel(e){let{deltaX:t,deltaY:n}=e;return Math.floor(e.deltaY)!==e.deltaY&&e.wheelDelta&&(t=0,n=-e.wheelDelta/120,n*=this._stepExplicit?1:10),t+-n}_arrowKeyMultiplier(e){let t=this._stepExplicit?1:10;return e.shiftKey?t*=10:e.altKey&&(t/=10),t}_snap(e){const t=Math.round(e/this._step)*this._step;return parseFloat(t.toPrecision(15))}_clamp(e){return e<this._min&&(e=this._min),e>this._max&&(e=this._max),e}_snapClampSetValue(e){this.setValue(this._clamp(this._snap(e)))}get _hasScrollBar(){const e=this.parent.root.$children;return e.scrollHeight>e.clientHeight}get _hasMin(){return this._min!==void 0}get _hasMax(){return this._max!==void 0}}class Ay extends Ei{constructor(e,t,n,i){super(e,t,n,"option"),this.$select=document.createElement("select"),this.$select.setAttribute("aria-labelledby",this.$name.id),this.$display=document.createElement("div"),this.$display.classList.add("display"),this.$select.addEventListener("change",()=>{this.setValue(this._values[this.$select.selectedIndex]),this._callOnFinishChange()}),this.$select.addEventListener("focus",()=>{this.$display.classList.add("focus")}),this.$select.addEventListener("blur",()=>{this.$display.classList.remove("focus")}),this.$widget.appendChild(this.$select),this.$widget.appendChild(this.$display),this.$disable=this.$select,this.options(i)}options(e){return this._values=Array.isArray(e)?e:Object.values(e),this._names=Array.isArray(e)?e:Object.keys(e),this.$select.replaceChildren(),this._names.forEach(t=>{const n=document.createElement("option");n.innerHTML=t,this.$select.appendChild(n)}),this.updateDisplay(),this}updateDisplay(){const e=this.getValue(),t=this._values.indexOf(e);return this.$select.selectedIndex=t,this.$display.innerHTML=t===-1?e:this._names[t],this}}class Ly extends Ei{constructor(e,t,n){super(e,t,n,"string"),this.$input=document.createElement("input"),this.$input.setAttribute("type","text"),this.$input.setAttribute("aria-labelledby",this.$name.id),this.$input.addEventListener("input",()=>{this.setValue(this.$input.value)}),this.$input.addEventListener("keydown",i=>{i.code==="Enter"&&this.$input.blur()}),this.$input.addEventListener("blur",()=>{this._callOnFinishChange()}),this.$widget.appendChild(this.$input),this.$disable=this.$input,this.updateDisplay()}updateDisplay(){return this.$input.value=this.getValue(),this}}const Ry=`.lil-gui {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: 1;
  font-weight: normal;
  font-style: normal;
  text-align: left;
  color: var(--text-color);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  --background-color: #1f1f1f;
  --text-color: #ebebeb;
  --title-background-color: #111111;
  --title-text-color: #ebebeb;
  --widget-color: #424242;
  --hover-color: #4f4f4f;
  --focus-color: #595959;
  --number-color: #2cc9ff;
  --string-color: #a2db3c;
  --font-size: 11px;
  --input-font-size: 11px;
  --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
  --font-family-mono: Menlo, Monaco, Consolas, "Droid Sans Mono", monospace;
  --padding: 4px;
  --spacing: 4px;
  --widget-height: 20px;
  --title-height: calc(var(--widget-height) + var(--spacing) * 1.25);
  --name-width: 45%;
  --slider-knob-width: 2px;
  --slider-input-width: 27%;
  --color-input-width: 27%;
  --slider-input-min-width: 45px;
  --color-input-min-width: 45px;
  --folder-indent: 7px;
  --widget-padding: 0 0 0 3px;
  --widget-border-radius: 2px;
  --checkbox-size: calc(0.75 * var(--widget-height));
  --scrollbar-width: 5px;
}
.lil-gui, .lil-gui * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.lil-gui.root {
  width: var(--width, 245px);
  display: flex;
  flex-direction: column;
  background: var(--background-color);
}
.lil-gui.root > .title {
  background: var(--title-background-color);
  color: var(--title-text-color);
}
.lil-gui.root > .children {
  overflow-x: hidden;
  overflow-y: auto;
}
.lil-gui.root > .children::-webkit-scrollbar {
  width: var(--scrollbar-width);
  height: var(--scrollbar-width);
  background: var(--background-color);
}
.lil-gui.root > .children::-webkit-scrollbar-thumb {
  border-radius: var(--scrollbar-width);
  background: var(--focus-color);
}
@media (pointer: coarse) {
  .lil-gui.allow-touch-styles, .lil-gui.allow-touch-styles .lil-gui {
    --widget-height: 28px;
    --padding: 6px;
    --spacing: 6px;
    --font-size: 13px;
    --input-font-size: 16px;
    --folder-indent: 10px;
    --scrollbar-width: 7px;
    --slider-input-min-width: 50px;
    --color-input-min-width: 65px;
  }
}
.lil-gui.force-touch-styles, .lil-gui.force-touch-styles .lil-gui {
  --widget-height: 28px;
  --padding: 6px;
  --spacing: 6px;
  --font-size: 13px;
  --input-font-size: 16px;
  --folder-indent: 10px;
  --scrollbar-width: 7px;
  --slider-input-min-width: 50px;
  --color-input-min-width: 65px;
}
.lil-gui.autoPlace {
  max-height: 100%;
  position: fixed;
  top: 0;
  right: 15px;
  z-index: 1001;
}

.lil-gui .controller {
  display: flex;
  align-items: center;
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
}
.lil-gui .controller.disabled {
  opacity: 0.5;
}
.lil-gui .controller.disabled, .lil-gui .controller.disabled * {
  pointer-events: none !important;
}
.lil-gui .controller > .name {
  min-width: var(--name-width);
  flex-shrink: 0;
  white-space: pre;
  padding-right: var(--spacing);
  line-height: var(--widget-height);
}
.lil-gui .controller .widget {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--widget-height);
}
.lil-gui .controller.string input {
  color: var(--string-color);
}
.lil-gui .controller.boolean {
  cursor: pointer;
}
.lil-gui .controller.color .display {
  width: 100%;
  height: var(--widget-height);
  border-radius: var(--widget-border-radius);
  position: relative;
}
@media (hover: hover) {
  .lil-gui .controller.color .display:hover:before {
    content: " ";
    display: block;
    position: absolute;
    border-radius: var(--widget-border-radius);
    border: 1px solid #fff9;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
  }
}
.lil-gui .controller.color input[type=color] {
  opacity: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.lil-gui .controller.color input[type=text] {
  margin-left: var(--spacing);
  font-family: var(--font-family-mono);
  min-width: var(--color-input-min-width);
  width: var(--color-input-width);
  flex-shrink: 0;
}
.lil-gui .controller.option select {
  opacity: 0;
  position: absolute;
  width: 100%;
  max-width: 100%;
}
.lil-gui .controller.option .display {
  position: relative;
  pointer-events: none;
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  line-height: var(--widget-height);
  max-width: 100%;
  overflow: hidden;
  word-break: break-all;
  padding-left: 0.55em;
  padding-right: 1.75em;
  background: var(--widget-color);
}
@media (hover: hover) {
  .lil-gui .controller.option .display.focus {
    background: var(--focus-color);
  }
}
.lil-gui .controller.option .display.active {
  background: var(--focus-color);
}
.lil-gui .controller.option .display:after {
  font-family: "lil-gui";
  content: "↕";
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  padding-right: 0.375em;
}
.lil-gui .controller.option .widget,
.lil-gui .controller.option select {
  cursor: pointer;
}
@media (hover: hover) {
  .lil-gui .controller.option .widget:hover .display {
    background: var(--hover-color);
  }
}
.lil-gui .controller.number input {
  color: var(--number-color);
}
.lil-gui .controller.number.hasSlider input {
  margin-left: var(--spacing);
  width: var(--slider-input-width);
  min-width: var(--slider-input-min-width);
  flex-shrink: 0;
}
.lil-gui .controller.number .slider {
  width: 100%;
  height: var(--widget-height);
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  padding-right: var(--slider-knob-width);
  overflow: hidden;
  cursor: ew-resize;
  touch-action: pan-y;
}
@media (hover: hover) {
  .lil-gui .controller.number .slider:hover {
    background: var(--hover-color);
  }
}
.lil-gui .controller.number .slider.active {
  background: var(--focus-color);
}
.lil-gui .controller.number .slider.active .fill {
  opacity: 0.95;
}
.lil-gui .controller.number .fill {
  height: 100%;
  border-right: var(--slider-knob-width) solid var(--number-color);
  box-sizing: content-box;
}

.lil-gui-dragging .lil-gui {
  --hover-color: var(--widget-color);
}
.lil-gui-dragging * {
  cursor: ew-resize !important;
}

.lil-gui-dragging.lil-gui-vertical * {
  cursor: ns-resize !important;
}

.lil-gui .title {
  height: var(--title-height);
  line-height: calc(var(--title-height) - 4px);
  font-weight: 600;
  padding: 0 var(--padding);
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;
  outline: none;
  text-decoration-skip: objects;
}
.lil-gui .title:before {
  font-family: "lil-gui";
  content: "▾";
  padding-right: 2px;
  display: inline-block;
}
.lil-gui .title:active {
  background: var(--title-background-color);
  opacity: 0.75;
}
@media (hover: hover) {
  body:not(.lil-gui-dragging) .lil-gui .title:hover {
    background: var(--title-background-color);
    opacity: 0.85;
  }
  .lil-gui .title:focus {
    text-decoration: underline var(--focus-color);
  }
}
.lil-gui.root > .title:focus {
  text-decoration: none !important;
}
.lil-gui.closed > .title:before {
  content: "▸";
}
.lil-gui.closed > .children {
  transform: translateY(-7px);
  opacity: 0;
}
.lil-gui.closed:not(.transition) > .children {
  display: none;
}
.lil-gui.transition > .children {
  transition-duration: 300ms;
  transition-property: height, opacity, transform;
  transition-timing-function: cubic-bezier(0.2, 0.6, 0.35, 1);
  overflow: hidden;
  pointer-events: none;
}
.lil-gui .children:empty:before {
  content: "Empty";
  padding: 0 var(--padding);
  margin: var(--spacing) 0;
  display: block;
  height: var(--widget-height);
  font-style: italic;
  line-height: var(--widget-height);
  opacity: 0.5;
}
.lil-gui.root > .children > .lil-gui > .title {
  border: 0 solid var(--widget-color);
  border-width: 1px 0;
  transition: border-color 300ms;
}
.lil-gui.root > .children > .lil-gui.closed > .title {
  border-bottom-color: transparent;
}
.lil-gui + .controller {
  border-top: 1px solid var(--widget-color);
  margin-top: 0;
  padding-top: var(--spacing);
}
.lil-gui .lil-gui .lil-gui > .title {
  border: none;
}
.lil-gui .lil-gui .lil-gui > .children {
  border: none;
  margin-left: var(--folder-indent);
  border-left: 2px solid var(--widget-color);
}
.lil-gui .lil-gui .controller {
  border: none;
}

.lil-gui label, .lil-gui input, .lil-gui button {
  -webkit-tap-highlight-color: transparent;
}
.lil-gui input {
  border: 0;
  outline: none;
  font-family: var(--font-family);
  font-size: var(--input-font-size);
  border-radius: var(--widget-border-radius);
  height: var(--widget-height);
  background: var(--widget-color);
  color: var(--text-color);
  width: 100%;
}
@media (hover: hover) {
  .lil-gui input:hover {
    background: var(--hover-color);
  }
  .lil-gui input:active {
    background: var(--focus-color);
  }
}
.lil-gui input:disabled {
  opacity: 1;
}
.lil-gui input[type=text],
.lil-gui input[type=number] {
  padding: var(--widget-padding);
  -moz-appearance: textfield;
}
.lil-gui input[type=text]:focus,
.lil-gui input[type=number]:focus {
  background: var(--focus-color);
}
.lil-gui input[type=checkbox] {
  appearance: none;
  width: var(--checkbox-size);
  height: var(--checkbox-size);
  border-radius: var(--widget-border-radius);
  text-align: center;
  cursor: pointer;
}
.lil-gui input[type=checkbox]:checked:before {
  font-family: "lil-gui";
  content: "✓";
  font-size: var(--checkbox-size);
  line-height: var(--checkbox-size);
}
@media (hover: hover) {
  .lil-gui input[type=checkbox]:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button {
  outline: none;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: var(--font-size);
  color: var(--text-color);
  width: 100%;
  height: var(--widget-height);
  text-transform: none;
  background: var(--widget-color);
  border-radius: var(--widget-border-radius);
  border: none;
}
@media (hover: hover) {
  .lil-gui button:hover {
    background: var(--hover-color);
  }
  .lil-gui button:focus {
    box-shadow: inset 0 0 0 1px var(--focus-color);
  }
}
.lil-gui button:active {
  background: var(--focus-color);
}

@font-face {
  font-family: "lil-gui";
  src: url("data:application/font-woff;charset=utf-8;base64,d09GRgABAAAAAAUsAAsAAAAACJwAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABHU1VCAAABCAAAAH4AAADAImwmYE9TLzIAAAGIAAAAPwAAAGBKqH5SY21hcAAAAcgAAAD0AAACrukyyJBnbHlmAAACvAAAAF8AAACEIZpWH2hlYWQAAAMcAAAAJwAAADZfcj2zaGhlYQAAA0QAAAAYAAAAJAC5AHhobXR4AAADXAAAABAAAABMAZAAAGxvY2EAAANsAAAAFAAAACgCEgIybWF4cAAAA4AAAAAeAAAAIAEfABJuYW1lAAADoAAAASIAAAIK9SUU/XBvc3QAAATEAAAAZgAAAJCTcMc2eJxVjbEOgjAURU+hFRBK1dGRL+ALnAiToyMLEzFpnPz/eAshwSa97517c/MwwJmeB9kwPl+0cf5+uGPZXsqPu4nvZabcSZldZ6kfyWnomFY/eScKqZNWupKJO6kXN3K9uCVoL7iInPr1X5baXs3tjuMqCtzEuagm/AAlzQgPAAB4nGNgYRBlnMDAysDAYM/gBiT5oLQBAwuDJAMDEwMrMwNWEJDmmsJwgCFeXZghBcjlZMgFCzOiKOIFAB71Bb8AeJy1kjFuwkAQRZ+DwRAwBtNQRUGKQ8OdKCAWUhAgKLhIuAsVSpWz5Bbkj3dEgYiUIszqWdpZe+Z7/wB1oCYmIoboiwiLT2WjKl/jscrHfGg/pKdMkyklC5Zs2LEfHYpjcRoPzme9MWWmk3dWbK9ObkWkikOetJ554fWyoEsmdSlt+uR0pCJR34b6t/TVg1SY3sYvdf8vuiKrpyaDXDISiegp17p7579Gp3p++y7HPAiY9pmTibljrr85qSidtlg4+l25GLCaS8e6rRxNBmsnERunKbaOObRz7N72ju5vdAjYpBXHgJylOAVsMseDAPEP8LYoUHicY2BiAAEfhiAGJgZWBgZ7RnFRdnVJELCQlBSRlATJMoLV2DK4glSYs6ubq5vbKrJLSbGrgEmovDuDJVhe3VzcXFwNLCOILB/C4IuQ1xTn5FPilBTj5FPmBAB4WwoqAHicY2BkYGAA4sk1sR/j+W2+MnAzpDBgAyEMQUCSg4EJxAEAwUgFHgB4nGNgZGBgSGFggJMhDIwMqEAYAByHATJ4nGNgAIIUNEwmAABl3AGReJxjYAACIQYlBiMGJ3wQAEcQBEV4nGNgZGBgEGZgY2BiAAEQyQWEDAz/wXwGAAsPATIAAHicXdBNSsNAHAXwl35iA0UQXYnMShfS9GPZA7T7LgIu03SSpkwzYTIt1BN4Ak/gKTyAeCxfw39jZkjymzcvAwmAW/wgwHUEGDb36+jQQ3GXGot79L24jxCP4gHzF/EIr4jEIe7wxhOC3g2TMYy4Q7+Lu/SHuEd/ivt4wJd4wPxbPEKMX3GI5+DJFGaSn4qNzk8mcbKSR6xdXdhSzaOZJGtdapd4vVPbi6rP+cL7TGXOHtXKll4bY1Xl7EGnPtp7Xy2n00zyKLVHfkHBa4IcJ2oD3cgggWvt/V/FbDrUlEUJhTn/0azVWbNTNr0Ens8de1tceK9xZmfB1CPjOmPH4kitmvOubcNpmVTN3oFJyjzCvnmrwhJTzqzVj9jiSX911FjeAAB4nG3HMRKCMBBA0f0giiKi4DU8k0V2GWbIZDOh4PoWWvq6J5V8If9NVNQcaDhyouXMhY4rPTcG7jwYmXhKq8Wz+p762aNaeYXom2n3m2dLTVgsrCgFJ7OTmIkYbwIbC6vIB7WmFfAAAA==") format("woff");
}`;function Cy(r){const e=document.createElement("style");e.innerHTML=r;const t=document.querySelector("head link[rel=stylesheet], head style");t?document.head.insertBefore(e,t):document.head.appendChild(e)}let ch=!1;class Pc{constructor({parent:e,autoPlace:t=e===void 0,container:n,width:i,title:s="Controls",closeFolders:a=!1,injectStyles:o=!0,touchStyles:l=!0}={}){if(this.parent=e,this.root=e?e.root:this,this.children=[],this.controllers=[],this.folders=[],this._closed=!1,this._hidden=!1,this.domElement=document.createElement("div"),this.domElement.classList.add("lil-gui"),this.$title=document.createElement("div"),this.$title.classList.add("title"),this.$title.setAttribute("role","button"),this.$title.setAttribute("aria-expanded",!0),this.$title.setAttribute("tabindex",0),this.$title.addEventListener("click",()=>this.openAnimated(this._closed)),this.$title.addEventListener("keydown",c=>{(c.code==="Enter"||c.code==="Space")&&(c.preventDefault(),this.$title.click())}),this.$title.addEventListener("touchstart",()=>{},{passive:!0}),this.$children=document.createElement("div"),this.$children.classList.add("children"),this.domElement.appendChild(this.$title),this.domElement.appendChild(this.$children),this.title(s),this.parent){this.parent.children.push(this),this.parent.folders.push(this),this.parent.$children.appendChild(this.domElement);return}this.domElement.classList.add("root"),l&&this.domElement.classList.add("allow-touch-styles"),!ch&&o&&(Cy(Ry),ch=!0),n?n.appendChild(this.domElement):t&&(this.domElement.classList.add("autoPlace"),document.body.appendChild(this.domElement)),i&&this.domElement.style.setProperty("--width",i+"px"),this._closeFolders=a}add(e,t,n,i,s){if(Object(n)===n)return new Ay(this,e,t,n);const a=e[t];switch(typeof a){case"number":return new Ty(this,e,t,n,i,s);case"boolean":return new by(this,e,t);case"string":return new Ly(this,e,t);case"function":return new kl(this,e,t)}console.error(`gui.add failed
	property:`,t,`
	object:`,e,`
	value:`,a)}addColor(e,t,n=1){return new My(this,e,t,n)}addFolder(e){const t=new Pc({parent:this,title:e});return this.root._closeFolders&&t.close(),t}load(e,t=!0){return e.controllers&&this.controllers.forEach(n=>{n instanceof kl||n._name in e.controllers&&n.load(e.controllers[n._name])}),t&&e.folders&&this.folders.forEach(n=>{n._title in e.folders&&n.load(e.folders[n._title])}),this}save(e=!0){const t={controllers:{},folders:{}};return this.controllers.forEach(n=>{if(!(n instanceof kl)){if(n._name in t.controllers)throw new Error(`Cannot save GUI with duplicate property "${n._name}"`);t.controllers[n._name]=n.save()}}),e&&this.folders.forEach(n=>{if(n._title in t.folders)throw new Error(`Cannot save GUI with duplicate folder "${n._title}"`);t.folders[n._title]=n.save()}),t}open(e=!0){return this._setClosed(!e),this.$title.setAttribute("aria-expanded",!this._closed),this.domElement.classList.toggle("closed",this._closed),this}close(){return this.open(!1)}_setClosed(e){this._closed!==e&&(this._closed=e,this._callOnOpenClose(this))}show(e=!0){return this._hidden=!e,this.domElement.style.display=this._hidden?"none":"",this}hide(){return this.show(!1)}openAnimated(e=!0){return this._setClosed(!e),this.$title.setAttribute("aria-expanded",!this._closed),requestAnimationFrame(()=>{const t=this.$children.clientHeight;this.$children.style.height=t+"px",this.domElement.classList.add("transition");const n=s=>{s.target===this.$children&&(this.$children.style.height="",this.domElement.classList.remove("transition"),this.$children.removeEventListener("transitionend",n))};this.$children.addEventListener("transitionend",n);const i=e?this.$children.scrollHeight:0;this.domElement.classList.toggle("closed",!e),requestAnimationFrame(()=>{this.$children.style.height=i+"px"})}),this}title(e){return this._title=e,this.$title.innerHTML=e,this}reset(e=!0){return(e?this.controllersRecursive():this.controllers).forEach(n=>n.reset()),this}onChange(e){return this._onChange=e,this}_callOnChange(e){this.parent&&this.parent._callOnChange(e),this._onChange!==void 0&&this._onChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onFinishChange(e){return this._onFinishChange=e,this}_callOnFinishChange(e){this.parent&&this.parent._callOnFinishChange(e),this._onFinishChange!==void 0&&this._onFinishChange.call(this,{object:e.object,property:e.property,value:e.getValue(),controller:e})}onOpenClose(e){return this._onOpenClose=e,this}_callOnOpenClose(e){this.parent&&this.parent._callOnOpenClose(e),this._onOpenClose!==void 0&&this._onOpenClose.call(this,e)}destroy(){this.parent&&(this.parent.children.splice(this.parent.children.indexOf(this),1),this.parent.folders.splice(this.parent.folders.indexOf(this),1)),this.domElement.parentElement&&this.domElement.parentElement.removeChild(this.domElement),Array.from(this.children).forEach(e=>e.destroy())}controllersRecursive(){let e=Array.from(this.controllers);return this.folders.forEach(t=>{e=e.concat(t.controllersRecursive())}),e}foldersRecursive(){let e=Array.from(this.folders);return this.folders.forEach(t=>{e=e.concat(t.foldersRecursive())}),e}}const Dy=`
#include <envmap_common_pars_fragment>

//////////////////////////////////////////////////////
// camera uniforms
//////////////////////////////////////////////////////

uniform mat4 cameraWorldMatrix;
uniform mat4 invProjectionMatrix;
uniform mat4 invModelMatrix;
uniform vec2 resolution;

//////////////////////////////////////////////////////
// geometry uniforms
//////////////////////////////////////////////////////

uniform BVH bvh_surface;
uniform BVH bvh_props;

uniform sampler2D normalAttribute_surface;
uniform sampler2D normalAttribute_props;
uniform sampler2D tangentAttribute_surface;
uniform sampler2D tangentAttribute_props;
uniform bool has_normals_surface;
uniform bool has_tangents_surface;
uniform bool has_normals_props;
uniform bool has_tangents_props;

uniform sampler2D ground_texture;

//////////////////////////////////////////////////////
// renderer uniforms
//////////////////////////////////////////////////////

uniform float accumulation_weight;
uniform float samples;
uniform bool wireframe;
uniform vec3 neutral_color;
uniform bool smooth_normals;
uniform int bounces;
uniform int max_volume_steps;
uniform float firefly_clamp;

//////////////////////////////////////////////////////
// material uniforms
//////////////////////////////////////////////////////

uniform float base_weight;
uniform vec3  base_color;
uniform float base_diffuse_roughness;
uniform float base_metalness;

uniform float specular_weight;
uniform vec3  specular_color;
uniform float specular_roughness;
uniform float specular_anisotropy;
uniform float specular_ior;
uniform float specular_haze;
uniform float specular_haze_spread;
uniform float specular_retroreflectivity;

uniform float transmission_weight;
uniform vec3  transmission_color;
uniform float transmission_depth;
uniform vec3  transmission_scatter;
uniform float transmission_scatter_anisotropy;
uniform float transmission_dispersion_abbe_number;
uniform float transmission_dispersion_scale;

uniform float subsurface_weight;
uniform vec3  subsurface_color;
uniform float subsurface_radius;
uniform vec3  subsurface_radius_scale;
uniform float subsurface_anisotropy;

uniform float coat_weight;
uniform vec3  coat_color;
uniform float coat_roughness;
uniform float coat_anisotropy;
uniform float coat_ior;
uniform float coat_darkening;

uniform float fuzz_weight;
uniform vec3  fuzz_color;
uniform float fuzz_roughness;

uniform float thin_film_weight;
uniform float thin_film_thickness;
uniform float thin_film_ior;

uniform float emission_weight;
uniform float emission_luminance;
uniform vec3  emission_color;

uniform float geometry_opacity;
uniform bool geometry_thin_walled;

//////////////////////////////////////////////////////
// enabled uniforms
//////////////////////////////////////////////////////

uniform bool fuzz_enabled;
uniform bool coat_enabled;
uniform bool transmission_enabled;
uniform bool volume_enabled;
uniform bool dispersion_enabled;
uniform bool thin_film_enabled;

//////////////////////////////////////////////////////
// lighting uniforms
//////////////////////////////////////////////////////

uniform float skyPower;
uniform vec3 skyColor;

uniform float sunPower;
uniform float sunAngularSize;
uniform vec3 sunColor;
uniform vec3 sunDir;

//////////////////////////////////////////////////////
// UVs
//////////////////////////////////////////////////////
varying vec2 vUv;

//////////////////////////////////////////////////////
// useful constants
//////////////////////////////////////////////////////

const float PI                    = 3.141592653589793;
const float PI2                   = 6.283185307179586;
const float PI_HALF               = 1.5707963267948966;
const float RECIPROCAL_PI         = 0.3183098861837907;
const float RECIPROCAL_PI2        = 0.15915494309189535;

// tolerances
const float HUGE_DIST             = 1.0e20;
const float RAY_OFFSET            = 1.0e-4;
const float DENOM_TOLERANCE       = 1.0e-10;
const float RADIANCE_EPSILON      = 1.0e-12;
const float TRANSMITTANCE_EPSILON = 1.0e-4;
const float THROUGHPUT_EPSILON    = 1.0e-6;
const float PDF_EPSILON           = 1.0e-6;
const float IOR_EPSILON           = 1.0e-5;
const float FLT_EPSILON           = 1.1920929e-7;

// material indices
const int MATERIAL_PROPS   = 0;
const int MATERIAL_OPENPBR = 1;
const int MATERIAL_GROUND  = 2;

//////////////////////////////////////////////////////
// utils
//////////////////////////////////////////////////////

vec3 safe_normalize(in vec3 N)
{
    float l = length(N);
    return N/max(l, DENOM_TOLERANCE);
}

float maxComponent(in vec3 v)
{
    return max(v.x, max(v.y, v.z));
}

float minComponent(in vec3 v)
{
    return min(v.x, min(v.y, v.z));
}

float avgComponent(in vec3 v)
{
    return (v.x + v.y + v.z)/3.0;
}


#define sqr(x) ((x)*(x))

float cosTheta2( in vec3 w)  { return w.z*w.z; }
float cosTheta(  in vec3 w)  { return w.z; }
float sinTheta2( in vec3 w)  { return 1.0 - cosTheta2(w); }
float sinTheta(  in vec3 w)  { return sqrt(max(0.0, sinTheta2(w))); }
float tanTheta2(in vec3 nLocal) { float ct2 = cosTheta2(nLocal); return max(0.0, 1.0 - ct2) / max(ct2, DENOM_TOLERANCE); }
float tanTheta(in vec3 nLocal)  { return sqrt(max(0.0, tanTheta2(nLocal))); }
float cosPhi(in vec3 w) { float S = sinTheta(w); return (S == 0.0) ? 1.0 : clamp(w.x / S, -1.0, 1.0); }
float sinPhi(in vec3 w) { float S = sinTheta(w); return (S == 0.0) ? 1.0 : clamp(w.y / S, -1.0, 1.0); }

/////////////////////////////////////////////////////////////////////////
// Transform to/from local space basis (i.e. tangent space frame)
/////////////////////////////////////////////////////////////////////////

struct Basis
{
    // right-handed coordinate system
    vec3 nW; // aligned with the z-axis in local space
    vec3 tW; // aligned with the x-axis in local space
    vec3 bW; // aligned with the y-axis in local space
    vec3 baryCoord;
};

vec3 normalToTangent(in vec3 N)
{
    vec3 T;
    if (abs(N.z) < abs(N.x))
        T = vec3(N.z, 0.0, -N.x);
    else
        T = vec3(0.0, N.z, -N.y);
    T = safe_normalize(T);
    return T;
}

Basis makeBasis(in vec3 nW)
{
    Basis basis;
    basis.nW = safe_normalize(nW);
    basis.tW = normalToTangent(nW);
    basis.bW = cross(basis.nW, basis.tW);
    return basis;
}

Basis makeBasis(in vec3 nW, in vec3 tW, in vec3 baryCoord)
{
    Basis basis;
    basis.nW = safe_normalize(nW);
    basis.tW = safe_normalize(tW);
    basis.bW = cross(basis.nW, basis.tW);
    basis.baryCoord = baryCoord;
    return basis;
}

vec3 worldToLocal(in vec3 vWorld, in Basis basis)
{
    return vec3( dot(vWorld, basis.tW),
                 dot(vWorld, basis.bW),
                 dot(vWorld, basis.nW) );
}

vec3 localToWorld(in vec3 vLocal, in Basis basis)
{
    return basis.tW*vLocal.x + basis.bW*vLocal.y + basis.nW*vLocal.z;
}


/////////////////////////////////////////////////////////////////////////
// Transform to/from rotated basis, for anisotropy calculations
/////////////////////////////////////////////////////////////////////////

struct LocalFrameRotation
{
    mat2 M;
    mat2 Minv;
};

LocalFrameRotation getLocalFrameRotation(in float angle)
{
    LocalFrameRotation rotation;
    if (angle==0.0 || angle==PI2)
    {
        mat2 identity = mat2(1.0, 0.0, 0.0, 1.0);
        rotation.M    = identity;
        rotation.Minv = identity;
    }
    else
    {
        float cos_rot = cos(angle);
        float sin_rot = sin(angle);
        rotation.M    = mat2(cos_rot,  sin_rot, -sin_rot, cos_rot);
        rotation.Minv = mat2(cos_rot, -sin_rot,  sin_rot, cos_rot);
    }
    return rotation;
}

vec3 localToRotated(in vec3 vLocal, in LocalFrameRotation rotation)
{
    vec2 xy_rot = rotation.M * vLocal.xy;
    return vec3(xy_rot.x, xy_rot.y, vLocal.z);
}

vec3 rotatedToLocal(in vec3 vRotated, in LocalFrameRotation rotation)
{
    vec2 xy_local = rotation.Minv * vRotated.xy;
    return vec3(xy_local.x, xy_local.y, vRotated.z);
}

// V is assumed to be in local (+Z) space.
mat3 orthonormal_basis_ltc(vec3 V)
{
    float lenSqr = dot(V.xy, V.xy);
    vec3 X = lenSqr > 0.0 ? vec3(V.x, V.y, 0.0) * inversesqrt(lenSqr) : vec3(1, 0, 0);
    vec3 Y = vec3(-X.y, X.x, 0.0); // cross(N, X)
    return mat3(X, Y, vec3(0, 0, 1));
}

/////////////////////////////////////////////////////////////////////////
// Sampling formulae
/////////////////////////////////////////////////////////////////////////

// https://www.pcg-random.org/
uint pcg(uint v)
{
	uint state = v * 747796405u + 2891336453u;
	uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
	return (word >> 22u) ^ word;
}

void xorshift(inout uint seed)
{
    // https://en.wikipedia.org/wiki/Xorshift
    seed ^= seed << 13u;
    seed ^= seed >> 17u;
    seed ^= seed << 5u;
}

float rand(inout uint seed)
{
    seed = pcg(seed);
    const float uint_range = 1.0 / float(0xFFFFFFFFU);
    return float(seed - 1U) * uint_range;
}

// PDF for cosine-weighted sampling of hemisphere
float pdfHemisphereCosineWeighted(in vec3 wiL)
{
    if (wiL.z <= PDF_EPSILON) return PDF_EPSILON / PI;
    return wiL.z / PI;
}

// Do cosine-weighted sampling of hemisphere
vec3 sampleHemisphereCosineWeighted(inout uint rndSeed, inout float pdf)
{
    float r = sqrt(rand(rndSeed));
    float theta = 2.0 * PI * rand(rndSeed);
    float x = r * cos(theta);
    float y = r * sin(theta);
    float z = sqrt(max(0.0, 1.0 - x*x - y*y));
    pdf = max(PDF_EPSILON, abs(z) / PI);
    return vec3(x, y, z);
}

float powerHeuristic(const float a, const float b)
{
    return sqr(a) / max(DENOM_TOLERANCE, sqr(a) + sqr(b));
}

float sample_triangle_filter(float xi)
{
    // sample from triangle filter, returning result in [-1, 1]
    return xi < 0.5 ? sqrt(2.0*xi) - 1.0 : 1.0 - sqrt(2.0 - 2.0*xi);
}


/////////////////////////////////////////////////////////////////////////
// material calculations
/////////////////////////////////////////////////////////////////////////

const float ambient_ior = 1.0;

bool cutout(in int material, inout uint rndSeed)
{
    if (material != MATERIAL_OPENPBR)
        return false;
    if (!geometry_thin_walled || geometry_opacity==1.0)
        return false;
    float X = rand(rndSeed);
    if (X < 1.0 - geometry_opacity) return true;
    return false;
}

// mui     = magnitude of the cosine of the incident ray angle to the micronormal
// eta_ti  = ratio et/ei of the transmitted IOR (et) and incident IOR (ei)
float FresnelDielectricReflectance(in float mui, in float eta_ti)
{
    float c = mui;
    float mut2 = sqr(eta_ti) + sqr(c) - 1.0;
    if (mut2 <= 0.0) return 1.0;
    float g = sqrt(mut2);
    return 0.5 * sqr((g-c)/(g+c)) * (1.0 + sqr(((g+c)*c-1.0)/((g-c)*c+1.0)));
}

// PR #247 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/247):
// specular_weight (>= 0) modulates the Fresnel F0 linearly, without disturbing refraction (decoupled IOR)
float FresnelDielectricReflectanceModulated(in float mui, in float eta_ti)
{
    float etam1 = eta_ti - 1.0;
    float etam1sqr = sqr(etam1);
    if (etam1sqr < FLT_EPSILON) return 0.0;
    if (specular_weight != 1.0)
    {
        // Compute modified IOR ratio (modulates F0 by specular_weight)
        float F0 = etam1sqr / sqr(1.0+eta_ti);
        float epsilon = sign(etam1) * sqrt(clamp(specular_weight * F0, 0.0, 1.0));
        float eta_ti_prime = (1.0 + epsilon) / max(1.0 - epsilon, DENOM_TOLERANCE);

        if (eta_ti_prime >= 1.0) // (No TIR possible)
        {
            // Directly use modulated IOR
            return FresnelDielectricReflectance(mui, eta_ti_prime);
        }
        else
        {
            // TIR is possible - use Stokes reciprocity to maintain energy conservation
            // Check for TIR using the *unmodified* IOR (refraction direction unchanged)
            float mu2_t = 1.0 - (1.0 - sqr(mui))/sqr(eta_ti);
            if (mu2_t <= 0.0)
                return 1.0; // (TIR occurs)
            // Use "squeezed" Fresnel curve at the refracted angle with modulated IOR
            float mu_t = sqrt(mu2_t);
            return FresnelDielectricReflectance(mu_t, 1.0/eta_ti_prime);
        }
    }
    return FresnelDielectricReflectance(mui, eta_ti);
}

vec3 FresnelSchlick(vec3 F0, float mu)
{
    return F0 + pow(1.0 - mu, 5.0)*(vec3(1.0) - F0);
}

// PR #256 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/256):
// Clamp result to [0, 1] to prevent negative values from F82 tint
vec3 FresnelF82Tint(float mu, in vec3 F0, in vec3 F82tint)
{
    const float mu_bar = 1.0/7.0;
    const float denom = mu_bar * pow(1.0 - mu_bar, 6.0);
    vec3 Fschlick_bar = FresnelSchlick(F0, mu_bar);
    vec3 Fschlick     = FresnelSchlick(F0, mu);
    return clamp(Fschlick - mu * pow(1.0 - mu, 6.0) * (vec3(1.0) - F82tint) * Fschlick_bar / denom, vec3(0.0), vec3(1.0));
}

// Hemispherical (average) albedo of dielectric Fresnel factor
float E_F(float eta)
{
    return log((10893.0*eta - 1438.2)/(-774.4*sqr(eta) + 10212.0*eta + 1.0));
}

float DielectricFresnelAvg(float eta)
{
    if      (eta > 1.0) return E_F(eta);
    else if (eta < 1.0) return 1.0 - sqr(eta)*(1.0 - E_F(1.0/eta));
    else return 0.0;
}


/////////////////////////////////////////////////////////////////////////
// GGX Microfacet formulae
/////////////////////////////////////////////////////////////////////////

// m = the microfacet normal (in the local space where z = the macrosurface normal)
float ggx_ndf_eval(in vec3 m, in float alpha_x, in float alpha_y)
{
    // Evaluate the anisotropic GGX NDF
    float ax = max(alpha_x, DENOM_TOLERANCE);
    float ay = max(alpha_y, DENOM_TOLERANCE);
    float Ddenom = PI * ax * ay * sqr(sqr(m.x/ax) + sqr(m.y/ay) + sqr(m.z));
    return 1.0 / max(Ddenom, DENOM_TOLERANCE);
}

// GGX NDF sampling routine, as described in
//  "Sampling Visible GGX Normals with Spherical Caps", Dupuy et al., HPG 2023.
// NB, this assumes wiL is in the +z hemisphere, and returns a sampled micronormal in that hemisphere.
vec3 ggx_ndf_sample(in vec3 wiL, float alpha_x, float alpha_y, inout uint rndSeed)
{
    vec2 Xi = vec2(rand(rndSeed), rand(rndSeed));
    vec3 V = wiL;
    vec2 alpha = vec2(alpha_x, alpha_y);

    // Transform the view direction to the hemisphere configuration.
    V = normalize(vec3(V.xy * alpha, V.z));

    // Sample a spherical cap in (-V.z, 1].
    float phi = 2.0 * PI * Xi.x;
    float z = (1.0 - Xi.y) * (1.0 + V.z) - V.z;
    float sinTheta = sqrt(clamp(1.0 - z * z, 0.0, 1.0));
    float x = sinTheta * cos(phi);
    float y = sinTheta * sin(phi);
    vec3 c = vec3(x, y, z);

    // Compute the microfacet normal.
    vec3 H = c + V;

    // Transform the microfacet normal back to the ellipsoid configuration.
    H = normalize(vec3(H.xy * alpha, H.z));

    return H;
}

float ggx_lambda(in vec3 w, float alpha_x, float alpha_y)
{
    if (abs(w.z) < FLT_EPSILON) return 0.0;
    return (-1.0 + sqrt(1.0 + (sqr(alpha_x*w.x) + sqr(alpha_y*w.y))/sqr(w.z))) / 2.0;
}

float ggx_G1(in vec3 w, float alpha_x, float alpha_y)
{
    return 1.0 / (1.0 + ggx_lambda(w, alpha_x, alpha_y));
}

// Height-correlated form of GGX shadowing-masking function
float ggx_G2(in vec3 woL, in vec3 wiL, float alpha_x, float alpha_y)
{
    return 1.0 / (1.0 + ggx_lambda(woL, alpha_x, alpha_y) + ggx_lambda(wiL,  alpha_x, alpha_y));
}


/////////////////////////////////////////////////////////////////////////
// Volumetrics
/////////////////////////////////////////////////////////////////////////

// Describes the internal volume of bulk transmissive media
struct Volume
{
    vec3 extinction;    // units of inverse length
    vec3 albedo;        // dimensional, single-scattering albedo
    float anisotropy;   // phase function anisotropy in [-1, 1]
};

#ifdef VOLUME_ENABLED
vec3 samplePhaseFunction(in vec3 dW, float anisotropy, inout uint rndSeed)
{
    float U = rand(rndSeed);
    float V = rand(rndSeed);
    float g = anisotropy;
    float costheta;
    if (abs(g) < 1.0e-3)
        costheta = 1.0 - 2.0*U;
    else
        costheta = 1.0/(2.0*g) * (1.0 + g*g - ((1.0-g*g)*(1.0-g+2.0*g*U)));
    float sintheta = sqrt(max(0.0, 1.0-costheta*costheta));
    float phi = 2.0*PI*V;
    Basis basis = makeBasis(dW);
    return costheta*dW + sintheta*(cos(phi)*basis.tW + sin(phi)*basis.bW);
}
#endif

float wavelength_nm;

#ifdef TRANSMISSION_ENABLED
// Wavelength-dependent IOR according to Cauchy formula
float specular_ior_dispersive()
{
    const float lambda_C = 656.3;
    const float lambda_d = 587.6;
    const float lambda_F = 486.1;
    const float lambda_FC2 = 1.0 / (1.0/(lambda_F*lambda_F) - 1.0/(lambda_C*lambda_C));
    float Vd = transmission_dispersion_abbe_number / max(DENOM_TOLERANCE, transmission_dispersion_scale);
    float nd = specular_ior;
    float B = (nd - 1.0) * lambda_FC2 / max(DENOM_TOLERANCE, Vd);
    float A = nd - B/sqr(lambda_d);
    return A + B/sqr(wavelength_nm);
}
#endif // TRANSMISSION_ENABLED


/////////////////////////////////////////////////////////////////////////
// Color utils
/////////////////////////////////////////////////////////////////////////

float luminance_srgb(in vec3 C)
{
    return 0.2126*C.r + 0.7152*C.g + 0.0722*C.b;
}

#if defined(TRANSMISSION_ENABLED) || defined(THIN_FILM_ENABLED)
// Spectrum to XYZ approx function from Sloan: http://jcgt.org/published/0002/02/01/paper.pdf
// Inputs:  Wavelength in nanometers
float xFit_1931(float w)
{
    float t1 = (w-442.0)*((w<442.0)?0.0624:0.0374),
          t2 = (w-599.8)*((w<599.8)?0.0264:0.0323),
          t3 = (w-501.1)*((w<501.1)?0.0490:0.0382);
    return 0.362*exp(-0.5*t1*t1) + 1.056*exp(-0.5*t2*t2)- 0.065*exp(-0.5*t3*t3);
}
float yFit_1931(float w)
{
    float t1 = (w-568.8)*((w<568.8)?0.0213:0.0247),
          t2 = (w-530.9)*((w<530.9)?0.0613:0.0322);
    return 0.821*exp(-0.5*t1*t1) + 0.286*exp(-0.5*t2*t2);
}
float zFit_1931(float w)
{
    float t1 = (w-437.0)*((w<437.0)?0.0845:0.0278),
          t2 = (w-459.0)*((w<459.0)?0.0385:0.0725);
    return 1.217*exp(-0.5*t1*t1) + 0.681*exp(-0.5*t2*t2);
}

#define xyzFit_1931(w) vec3(xFit_1931(w), yFit_1931(w), zFit_1931(w))

vec3 xyzToRgb(vec3 XYZ)
{
	return XYZ * mat3( 3.240479, -1.537150, -0.498535,
	                  -0.969256 , 1.875991,  0.041556,
	                   0.055648, -0.204043,  1.057311);
}

// Spectral normalization constant: chosen so that E[xyzToRgb(xyzFit_1931(λ)) * SPECTRAL_NORM] ≈ (1,1,1)
// for uniform λ sampling over [360, 700] nm
const vec3 SPECTRAL_NORM = vec3(2.7, 3.3, 3.45);

#endif`,Py=`
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// "Fuzz"
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

#if defined(FUZZ_ENABLED)

// Gaussian fit to directional albedo table.
float zeltner_sheen_dir_albedo(float x, float y)
{
    float s = y*(0.0206607 + 1.58491*y)/(0.0379424 + y*(1.32227 + y));
    float m = y*(-0.193854 + y*(-1.14885 + y*(1.7932 - 0.95943*y*y)))/(0.046391 + y);
    float o = y*(0.000654023 + (-0.0207818 + 0.119681*y)*y)/(1.26264 + y*(-1.92021 + y));
    return exp(-0.5*sqr((x - m)/s))/(s*sqrt(2.0*PI)) + o;
}

// Rational fits to LTC matrix coefficients.
float zeltner_sheen_ltc_aInv(float x, float y)
{
    return (2.58126*x + 0.813703*y)*y/(1.0 + 0.310327*x*x + 2.60994*x*y);
}
float zeltner_sheen_ltc_bInv(float x, float y)
{
    return sqrt(1.0 - x)*(y - 1.0)*y*y*y/(0.0000254053 + 1.71228*x - 1.71506*x*y + 1.34174*y*y);
}

#endif // FUZZ_ENABLED

vec3 fuzz_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                        inout float pdf_woutputL)
{
#if defined(FUZZ_ENABLED)
    if (winputL.z < DENOM_TOLERANCE || woutputL.z < DENOM_TOLERANCE) return vec3(0.0);

    float NdotV = min(winputL.z, 1.0);
    float roughness = clamp(fuzz_roughness, 0.01, 1.0); // Clamp to the range of the original impl.
    mat3 toLTC = transpose(orthonormal_basis_ltc(winputL));
    vec3 w = toLTC * woutputL;

    // Transform w to original configuration (clamped cosine).
    //                 |aInv    0 bInv|
    // wo = M^-1 . w = |   0 aInv    0| . w
    //                 |   0    0    1|
    float aInv = zeltner_sheen_ltc_aInv(NdotV, roughness);
    float bInv = zeltner_sheen_ltc_bInv(NdotV, roughness);
    vec3 wo = vec3(aInv*w.x + bInv*w.z, aInv * w.y, w.z);
    float lenSqr = dot(wo, wo);

    // D(w) = Do(M^-1.w / ||M^-1.w||) . |M^-1| / ||M^-1.w||^3
    //      = Do(M^-1.w) . |M^-1| / ||M^-1.w||^4
    //      = Do(wo) . |M^-1| / dot(wo, wo)^2
    //      = Do(wo) . aInv^2 / dot(wo, wo)^2
    //      = Do(wo) . (aInv / dot(wo, wo))^2
    float jacobian = sqr(aInv / lenSqr);
    pdf_woutputL = max(wo.z, 0.0) * RECIPROCAL_PI * jacobian;
    float albedo = zeltner_sheen_dir_albedo(NdotV, roughness);
    float NdotL = max(abs(woutputL.z), FLT_EPSILON);
    return fuzz_color * albedo * pdf_woutputL / NdotL;
#else
    return vec3(0.0);
#endif // FUZZ_ENABLED
}

vec3 fuzz_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                      out vec3 woutputL, out float pdf_woutputL)
{
#ifdef FUZZ_ENABLED
    if (winputL.z < DENOM_TOLERANCE) return vec3(0.0);
    float NdotV = min(winputL.z, 1.0);
    float roughness = clamp(fuzz_roughness, 0.01, 1.0); // Clamp to the range of the original impl.
    float pdf_unused;
    vec3 wo = sampleHemisphereCosineWeighted(rndSeed, pdf_unused);

    // Transform wo from original configuration (clamped cosine).
    //              |1/aInv      0 -bInv/aInv|
    // w = M . wo = |     0 1/aInv          0| . wo
    //              |     0      0          1|
    float aInv = zeltner_sheen_ltc_aInv(NdotV, roughness);
    float bInv = zeltner_sheen_ltc_bInv(NdotV, roughness);
    vec3 w = vec3(wo.x/aInv - wo.z*bInv/aInv, wo.y / aInv, wo.z);
    float lenSqr = dot(w, w);
    w *= inversesqrt(lenSqr);

    // D(w) = Do(wo) . ||M.wo||^3 / |M|
    //      = Do(wo / ||M.wo||) . ||M.wo||^4 / |M|
    //      = Do(w) . ||M.wo||^4 / |M| (possible because M doesn't change z component)
    //      = Do(w) . dot(w, w)^2 * aInv^2
    //      = Do(w) . (aInv * dot(w, w))^2
    float jacobian = sqr(aInv * lenSqr);
    pdf_woutputL = max(w.z, 0.0) * RECIPROCAL_PI * jacobian;
    mat3 fromLTC = orthonormal_basis_ltc(winputL);
    woutputL = fromLTC * w;
    float albedo = zeltner_sheen_dir_albedo(NdotV, roughness);
    return fuzz_color * albedo * RECIPROCAL_PI * jacobian; // NdotL cancelled.
#else
    return vec3(0.0);
#endif // FUZZ_ENABLED
}

vec3 fuzz_brdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
#ifdef FUZZ_ENABLED
    return vec3(zeltner_sheen_dir_albedo(winputL.z, fuzz_roughness));
#else
    return vec3(0.0);
#endif // FUZZ_ENABLED
}
`,Iy=`
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// "Coat" dielectric microfacet BSDF
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

#ifdef COAT_ENABLED
void coat_ndf_roughnesses(out float alpha_x, out float alpha_y)
{
    float rsqr = sqr(coat_roughness);
    alpha_x = rsqr * sqrt(2.0/(1.0 + sqr(1.0 - coat_anisotropy)));
    alpha_y = (1.0 - coat_anisotropy) * alpha_x;
    // (Here opt to clamp to a mininum roughness, rather than deal with a special degenerate case for zero roughness)
    const float min_alpha = 1.0e-4;
    alpha_x = max(min_alpha, alpha_x);
    alpha_y = max(min_alpha, alpha_y);
}
#endif // COAT_ENABLED

vec3 coat_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                        inout float pdf_woutputL)
{
#ifdef COAT_ENABLED
    bool transmitted = woutputL.z * winputL.z < 0.0;
    if (transmitted)
        return vec3(0.0);

    // We assume that the local frame is setup so that the z direction points from the dielectric interior to the exterior.
    // Thus we can determine if the reflection is internal or external to the dielectric:
    vec3 beamOutgoingL = winputL;
    bool external_reflection = (beamOutgoingL.z > 0.0);

    // Compute IOR ratio at interface:
    //  eta_ti_refl = (IOR in hemi. opposite to reflection) / (IOR in hemi. of reflection)
    float n_exterior = 1.0;
    float n_interior = coat_ior;
    float eta_ti_refl = external_reflection ? n_interior/n_exterior : n_exterior/n_interior;
    if (abs(eta_ti_refl - 1.0) < IOR_EPSILON)
        return vec3(0.0); // degenerate case of index-matched interface, BRDF goes to zero

    // Compute the NDF roughnesses in the rotated frame
    float alpha_x, alpha_y;
    coat_ndf_roughnesses(alpha_x, alpha_y);

    // Compute the micronormal mR in the local frame, from the reflection half-vector
    vec3 mR = normalize(woutputL + winputL);

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));

    // Compute Fresnel factor for the dielectric reflection
    float F = FresnelDielectricReflectance(abs(dot(winputL, mR)), eta_ti_refl);

    // Thus compute PDF of woutputL sample
    float dwh_dwo = 1.0 / max(abs(4.0*dot(winputL, mR)), DENOM_TOLERANCE); // Jacobian of the half-direction mapping
    pdf_woutputL = DV * dwh_dwo;

    // Thus evaluate BRDF
    return vec3(F) * D * ggx_G2(winputL, woutputL, alpha_x, alpha_y) / max(4.0*abs(woutputL.z)*abs(winputL.z), DENOM_TOLERANCE);
#else
    return vec3(0.0);
#endif // COAT_ENABLED
}


vec3 coat_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                      out vec3 woutputL, out float pdf_woutputL)
{
#ifdef COAT_ENABLED
    // We assume that the local frame is setup so that the z direction points from the dielectric interior to the exterior.
    // Thus we can determine if the reflection is internal or external to the dielectric:
    vec3 beamOutgoingL = winputL;
    bool external_reflection = (beamOutgoingL.z > 0.0);

    // Compute IOR ratio at interface:
    //  eta_ti_refl = (IOR in hemi. opposite to reflection) / (IOR in hemi. of reflection)
    float n_exterior = 1.0;
    float n_interior = coat_ior;
    float eta_ti_refl = external_reflection ? n_interior/n_exterior : n_exterior/n_interior;
    if (abs(eta_ti_refl - 1.0) < IOR_EPSILON)
        return vec3(0.0); // degenerate limit case of index-matched interface, BRDF goes to zero

    // Compute the NDF roughnesses in the rotated frame
    float alpha_x, alpha_y;
    coat_ndf_roughnesses(alpha_x, alpha_y);

    // Sample local microfacet normal mR, according to Heitz "Sampling the GGX Distribution of Visible Normals"
    if (winputL.z <= 0.0)
        return vec3(0.0); // coat internal reflection ignored (not strictly physical)
    vec3 mR = ggx_ndf_sample(winputL, alpha_x, alpha_y, rndSeed);

    // Compute woutputL by reflecting winputL about mR
    woutputL = -winputL + 2.0*dot(winputL, mR)*mR;
    if (winputL.z * woutputL.z < FLT_EPSILON)
        return vec3(0.0); // no reflection if ray direction in wrong hemisphere (in absence of a multi-scatter approx. currently)

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);

    // Thus compute PDF of woutputL sample
    float dwh_dwo = 1.0 / max(abs(4.0*dot(winputL, mR)), DENOM_TOLERANCE); // Jacobian of the half-direction mapping
    pdf_woutputL = DV * dwh_dwo;

    // Compute Fresnel factor for the dielectric reflection
    float F = FresnelDielectricReflectance(abs(dot(winputL, mR)), eta_ti_refl);

    // Thus evaluate BRDF
    vec3 f = vec3(F) * D * G2 / max(4.0 * abs(woutputL.z) * abs(winputL.z), DENOM_TOLERANCE);
    return f;
#else
    return vec3(0.0);
#endif // // COAT_ENABLED
}


vec3 coat_brdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
#ifdef COAT_ENABLED
    // Estimate of the BRDF albedo, used to compute the discrete probability of selecting this lobe
    float n_exterior = 1.0;
    float n_interior = coat_ior;
    float eta = n_interior/n_exterior;
    if (abs(eta - 1.0) < IOR_EPSILON)
    {
        // degenerate case of index-matched interface, BRDF goes to zero
        return vec3(0.0);
    }

    // Approximate albedo via Monte-Carlo sampling:
    const int num_samples = 1;
    vec3 albedo = vec3(0.0);
    for (int n=0; n<num_samples; ++n)
    {
        vec3 woutputL;
        float pdf_woutputL;
        vec3 f = coat_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
        if (length(f) > RADIANCE_EPSILON)
            albedo += f * abs(woutputL.z) / max(PDF_EPSILON, pdf_woutputL);
    }
    albedo /= float(num_samples);
    return albedo;
#else
    return vec3(0.0);
#endif // COAT_ENABLED
}
`,Ny=`#ifdef THIN_FILM_ENABLED

//////////////////////////////////////////////////////////////////////////////
// Thin-film iridescence via Airy summation
//
// Reference: Kutz & Portsmouth, "Thin-Film Iridescence via Complex Arithmetic"
//
// Implements the 6-step Airy summation procedure using complex arithmetic
// throughout. The unified approach handles dielectric and conductor
// substrates identically, and naturally handles TIR via complex cosines.
//
// In the pathtracer: evaluates at a stochastically sampled hero wavelength.
//////////////////////////////////////////////////////////////////////////////

// Complex arithmetic (complex numbers as vec2(real, imag))
vec2 cx(float r, float i)              { return vec2(r, i); }
vec2 cx_mul(in vec2 a, in vec2 b)      { return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x); }
vec2 cx_conj(in vec2 z)                { return vec2(z.x, -z.y); }
float cx_abs2(in vec2 z)               { return z.x*z.x + z.y*z.y; }
vec2 cx_div(in vec2 a, in vec2 b)      { return cx_mul(a, cx_conj(b)) / max(cx_abs2(b), 1e-30); }
vec2 cx_exp(in vec2 z)                 { return exp(z.x) * vec2(cos(z.y), sin(z.y)); }

vec2 cx_sqrt(in vec2 z)
{
    float r = length(z);
    if (r < 1e-30) return vec2(0.0);
    float half_angle = 0.5 * atan(z.y, z.x);
    return sqrt(r) * vec2(cos(half_angle), sin(half_angle));
}


// From "Artist Friendly Metallic Fresnel" by Ole Gulbrandsen, JCGT 2014
void GulbrandsenMapping(in vec3 F0, in vec3 edgetint,
                        inout vec3 n, inout vec3 k)
{
   vec3 r = clamp(F0, 0.0, 0.99);
   vec3 g = edgetint;
   vec3 r_sqrt = sqrt(r);
   vec3 n_min = (vec3(1.0) -      r) / (vec3(1.0) +      r);
   vec3 n_max = (vec3(1.0) + r_sqrt) / (vec3(1.0) - r_sqrt);
   n = mix(n_max, n_min, g);
   vec3 k2 = (sqr(n + vec3(1.0)) * r - sqr(n - vec3(1.0))) / (vec3(1.0) - r);
   k2 = max(vec3(0), k2);
   k = sqrt(k2);
}


// Interpolate per-channel conductor IOR (n, k) to a single complex IOR at
// the hero wavelength, using CIE color matching functions for the weights.
vec2 conductor_ior_at_wavelength(in vec3 n_rgb, in vec3 k_rgb, float lambda)
{
    vec3 w = max(vec3(0.0), xyzToRgb(xyzFit_1931(lambda)));
    float ws = w.r + w.g + w.b;
    if (ws < 1e-10) return vec2(n_rgb.g, k_rgb.g); // fallback to green channel
    w /= ws;
    return vec2(dot(n_rgb, w), dot(k_rgb, w));
}


//////////////////////////////////////////////////////////////////////////////
// 6-step Airy summation (following the paper)
//////////////////////////////////////////////////////////////////////////////

// Step 1: Snell's law via complex arithmetic.
// Computes cos(theta_t) given cos(theta_i) and the IORs of both media.
// Branch selection: Im(n_t * cos_t) >= 0, ensuring correct decay in absorbing media.
vec2 cos_refracted(in vec2 cos_i, in vec2 n_i, in vec2 n_t)
{
    vec2 sin_i_sq = cx(1.0, 0.0) - cx_mul(cos_i, cos_i);
    vec2 ratio = cx_div(n_i, n_t);
    vec2 sin_t_sq = cx_mul(cx_mul(ratio, ratio), sin_i_sq);
    vec2 cos_t = cx_sqrt(cx(1.0, 0.0) - sin_t_sq);
    if (cx_mul(n_t, cos_t).y < 0.0) cos_t = -cos_t;
    return cos_t;
}

// Step 2: Complex Fresnel amplitude coefficients at an interface.
// Works identically for dielectric-dielectric and dielectric-conductor interfaces.
void fresnel_coeffs(in vec2 cos_i, in vec2 cos_t, in vec2 n_i, in vec2 n_t,
                    out vec2 r_s, out vec2 r_p, out vec2 t_s, out vec2 t_p)
{
    vec2 ni_ci = cx_mul(n_i, cos_i);
    vec2 nt_ct = cx_mul(n_t, cos_t);
    vec2 ni_ct = cx_mul(n_i, cos_t);
    vec2 nt_ci = cx_mul(n_t, cos_i);

    r_s = cx_div(ni_ci - nt_ct, ni_ci + nt_ct);
    t_s = cx_div(2.0 * ni_ci,   ni_ci + nt_ct);
    r_p = cx_div(nt_ci - ni_ct, nt_ci + ni_ct);
    t_p = cx_div(2.0 * ni_ci,   nt_ci + ni_ct);
}


// Thin-film power reflectance via the 6-step Airy summation.
//
// Parameters:
//   cos_1:  cos(theta_1), real, in (0, 1]
//   n_1:    IOR of ambient medium (real)
//   n_2:    IOR of thin film (real)
//   n_3:    IOR of substrate (complex: vec2(n, k))
//   d:      film thickness (nm)
//   lambda: vacuum wavelength (nm)
//
// Returns: unpolarized power reflectance R = (R_s + R_p) / 2
float thin_film_R(float cos_1, float n_1, float n_2, in vec2 n_3, float d, float lambda)
{
    vec2 cn1 = cx(n_1, 0.0);
    vec2 cn2 = cx(n_2, 0.0);

    // Step 1: Snell's law at both interfaces
    vec2 cos_2 = cos_refracted(cx(cos_1, 0.0), cn1, cn2);
    vec2 cos_3 = cos_refracted(cos_2, cn2, n_3);

    // Step 2: Fresnel coefficients at 1→2 and 2→3 interfaces
    vec2 r12_s, r12_p, t12_s, t12_p;
    fresnel_coeffs(cx(cos_1, 0.0), cos_2, cn1, cn2, r12_s, r12_p, t12_s, t12_p);

    vec2 r23_s, r23_p, t23_s, t23_p;
    fresnel_coeffs(cos_2, cos_3, cn2, n_3, r23_s, r23_p, t23_s, t23_p);

    // Step 3: Reciprocity for 2→1
    vec2 r21_s = -r12_s;
    vec2 r21_p = -r12_p;
    vec2 ratio = cx_div(cx_mul(cn2, cos_2), cx_mul(cn1, cx(cos_1, 0.0)));
    vec2 t21_s = cx_mul(t12_s, ratio);
    vec2 t21_p = cx_mul(t12_p, ratio);

    // Step 4: Round-trip phase shift inside the film
    //   delta = 4*pi * n_2 * d * cos_2 / lambda  (complex, since cos_2 may be complex)
    vec2 delta = (4.0 * PI * n_2 * d / lambda) * cos_2;
    vec2 phi = cx_exp(cx(-delta.y, delta.x));  // exp(i * delta)

    // Step 5: Airy summation
    //   r_tot = r12 + t12 * r23 * t21 * phi / (1 - r21 * r23 * phi)
    vec2 denom_s = cx(1.0, 0.0) - cx_mul(r21_s, cx_mul(r23_s, phi));
    vec2 numer_s = cx_mul(t12_s, cx_mul(r23_s, cx_mul(t21_s, phi)));
    vec2 r_s = r12_s + cx_div(numer_s, denom_s);

    vec2 denom_p = cx(1.0, 0.0) - cx_mul(r21_p, cx_mul(r23_p, phi));
    vec2 numer_p = cx_mul(t12_p, cx_mul(r23_p, cx_mul(t21_p, phi)));
    vec2 r_p = r12_p + cx_div(numer_p, denom_p);

    // Step 6: Power reflectance (unpolarized)
    float R = 0.5 * (cx_abs2(r_s) + cx_abs2(r_p));
    return clamp(R, 0.0, 1.0);
}


//////////////////////////////////////////////////////////////////////////////
// Wrappers for the OpenPBR material model
//////////////////////////////////////////////////////////////////////////////

vec3 FresnelThinFilmOverDielectric(float mui, float eta_fe)
{
    float n_external = thin_film_ior / eta_fe;
#ifdef TRANSMISSION_ENABLED
    float n_substrate = specular_ior_dispersive();
#else
    float n_substrate = specular_ior;
#endif
    float R = thin_film_R(mui, n_external, thin_film_ior,
                          cx(n_substrate, 0.0),
                          thin_film_thickness, wavelength_nm);
    return vec3(R);
}

vec3 FresnelThinFilmOverConductor(float mui, float eta_fe)
{
    float n_external = thin_film_ior / eta_fe;
    vec3 n_rgb, k_rgb;
    GulbrandsenMapping(base_weight * base_color, specular_color, n_rgb, k_rgb);
    vec2 nk = conductor_ior_at_wavelength(n_rgb, k_rgb, wavelength_nm);
    float R = thin_film_R(mui, n_external, thin_film_ior,
                          cx(nk.x, nk.y),
                          thin_film_thickness, wavelength_nm);
    return vec3(R);
}

#endif // THIN_FILM_ENABLED
`,Fy=`
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// "Metal" conductor microfacet BSDF
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////


vec3 metal_brdf_evaluate_impl(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                              inout float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE || woutputL.z < DENOM_TOLERANCE)
    {
        pdf_woutputL = PDF_EPSILON;
        return vec3(0.0);
    }
    // Compute the NDF roughnesses
    // (Note that the metal shares the same NDF as the dielectric/specular base)
    float alpha_x, alpha_y;
    specular_ndf_roughnesses(alpha_x, alpha_y);

    // Compute the micronormal mR in the local frame, from the reflection half-vector
    vec3 mR = normalize(woutputL + winputL);

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * max(0.0, dot(winputL, mR)) / max(DENOM_TOLERANCE, winputL.z);

    // Jacobian of the half-direction mapping
    float dwh_dwo = 1.0 / max(abs(4.0*dot(winputL, mR)), DENOM_TOLERANCE);

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);
    float DG2 = D * G2;

    // PR #254: blend core and haze lobes
#ifdef HAZE_ENABLED
    if (specular_haze > 0.0)
    {
        float alpha_hx, alpha_hy;
        specular_haze_ndf_roughnesses(alpha_hx, alpha_hy);
        float D_h = ggx_ndf_eval(mR, alpha_hx, alpha_hy);
        float DV_h = D_h * ggx_G1(winputL, alpha_hx, alpha_hy) * max(0.0, dot(winputL, mR)) / max(DENOM_TOLERANCE, winputL.z);
        DV = mix(DV, DV_h, specular_haze);
        float G2_h = ggx_G2(winputL, woutputL, alpha_hx, alpha_hy);
        DG2 = mix(DG2, D_h * G2_h, specular_haze);
    }
#endif

    pdf_woutputL = max(PDF_EPSILON, DV * dwh_dwo);

    // Compute Fresnel factor for the conductor reflection
    vec3 F;
    vec3 F_nofilm = FresnelF82Tint(abs(dot(winputL, mR)), base_weight * base_color, specular_color);
#ifdef THIN_FILM_ENABLED
    if (thin_film_weight > 0.0)
    {
        float eta_fe = mix(thin_film_ior/ambient_ior, thin_film_ior/coat_ior, coat_weight);
        vec3 F_film = FresnelThinFilmOverConductor(abs(dot(winputL, mR)), eta_fe);
        F = mix(F_nofilm, F_film, thin_film_weight);
    }
    else
#endif // THIN_FILM_ENABLED
        F = F_nofilm;

    // Thus evaluate BRDF
    return min(vec3(1.0), specular_weight*F) * DG2 / max(4.0*abs(woutputL.z)*abs(winputL.z), DENOM_TOLERANCE);
}


vec3 metal_brdf_sample_impl(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                            out vec3 woutputL, out float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE)
    {
        pdf_woutputL = PDF_EPSILON;
        return vec3(0.0);
    }

    // Compute the NDF roughnesses in the rotated frame
    // (Note that the metal shares the same NDF as the dielectric/specular base)
    float alpha_x, alpha_y;
    specular_ndf_roughnesses(alpha_x, alpha_y);

    // NDF sampling roughness (may differ from core when haze is active)
    float samp_ax = alpha_x, samp_ay = alpha_y;
#ifdef HAZE_ENABLED
    float alpha_hx = alpha_x, alpha_hy = alpha_y;
    if (specular_haze > 0.0)
    {
        specular_haze_ndf_roughnesses(alpha_hx, alpha_hy);
        if (rand(rndSeed) < specular_haze)
        {
            samp_ax = alpha_hx;
            samp_ay = alpha_hy;
        }
    }
#endif

    // Sample local microfacet normal mR, according to Heitz "Sampling the GGX Distribution of Visible Normals"
    vec3 mR = ggx_ndf_sample(winputL, samp_ax, samp_ay, rndSeed);

    // Compute woutputL by reflecting winputL about mR
    woutputL = -winputL + 2.0*dot(winputL, mR)*mR;
    if (winputL.z * woutputL.z < FLT_EPSILON)
        return vec3(0.0); // no reflection if ray direction in wrong hemisphere (in absence of a multi-scatter approx. currently)

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * max(0.0, dot(winputL, mR)) / max(DENOM_TOLERANCE, winputL.z);

    // Jacobian of the half-direction mapping
    float dwh_dwo = 1.0 / max(abs(4.0*dot(winputL, mR)), DENOM_TOLERANCE);

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);
    float DG2 = D * G2;

    // PR #254: blend core and haze lobes
#ifdef HAZE_ENABLED
    if (specular_haze > 0.0)
    {
        float D_h = ggx_ndf_eval(mR, alpha_hx, alpha_hy);
        float DV_h = D_h * ggx_G1(winputL, alpha_hx, alpha_hy) * max(0.0, dot(winputL, mR)) / max(DENOM_TOLERANCE, winputL.z);
        DV = mix(DV, DV_h, specular_haze);
        float G2_h = ggx_G2(winputL, woutputL, alpha_hx, alpha_hy);
        DG2 = mix(DG2, D_h * G2_h, specular_haze);
    }
#endif

    pdf_woutputL = max(PDF_EPSILON, DV * dwh_dwo);

    // Compute Fresnel factor for the conductor reflection
    vec3 F;
    vec3 F_nofilm = FresnelF82Tint(abs(dot(winputL, mR)), base_weight * base_color, specular_color);
#ifdef THIN_FILM_ENABLED
    float eta_fe = mix(thin_film_ior/ambient_ior, thin_film_ior/coat_ior, coat_weight);
    vec3 F_film = FresnelThinFilmOverConductor(abs(dot(winputL, mR)), eta_fe);
    F = mix(F_nofilm, F_film, thin_film_weight);
#else
    F = F_nofilm;
#endif // THIN_FILM_ENABLED

    // Thus evaluate BRDF
    return min(vec3(1.0), specular_weight*F) * DG2 / max(4.0*abs(woutputL.z)*abs(winputL.z), DENOM_TOLERANCE);
}


// PR #255 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/255): specular retroreflectivity
vec3 metal_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                         inout float pdf_woutputL)
{
    vec3 f = metal_brdf_evaluate_impl(pW, basis, winputL, woutputL, pdf_woutputL);
#ifdef RETRO_ENABLED
    if (specular_retroreflectivity > 0.0)
    {
        vec3 wi_retro = vec3(-winputL.x, -winputL.y, winputL.z);
        float pdf_retro;
        vec3 f_retro = metal_brdf_evaluate_impl(pW, basis, wi_retro, woutputL, pdf_retro);
        f = mix(f, f_retro, specular_retroreflectivity);
        pdf_woutputL = mix(pdf_woutputL, pdf_retro, specular_retroreflectivity);
    }
#endif
    return f;
}

vec3 metal_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                       out vec3 woutputL, out float pdf_woutputL)
{
#ifdef RETRO_ENABLED
    if (specular_retroreflectivity > 0.0)
    {
        vec3 wi_retro = vec3(-winputL.x, -winputL.y, winputL.z);
        if (rand(rndSeed) < specular_retroreflectivity)
        {
            // Sample the retro lobe, evaluate the standard lobe
            vec3 f_retro = metal_brdf_sample_impl(pW, basis, wi_retro, rndSeed, woutputL, pdf_woutputL);
            float pdf_std;
            vec3 f_std = metal_brdf_evaluate_impl(pW, basis, winputL, woutputL, pdf_std);
            pdf_woutputL = mix(pdf_std, pdf_woutputL, specular_retroreflectivity);
            return mix(f_std, f_retro, specular_retroreflectivity);
        }
        else
        {
            // Sample the standard lobe, evaluate the retro lobe
            vec3 f_std = metal_brdf_sample_impl(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
            float pdf_retro;
            vec3 f_retro = metal_brdf_evaluate_impl(pW, basis, wi_retro, woutputL, pdf_retro);
            pdf_woutputL = mix(pdf_woutputL, pdf_retro, specular_retroreflectivity);
            return mix(f_std, f_retro, specular_retroreflectivity);
        }
    }
#endif
    return metal_brdf_sample_impl(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
}


vec3 metal_brdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
    // Estimate of the BRDF albedo, used to compute the discrete probability of selecting this lobe
    if (winputL.z < DENOM_TOLERANCE) return vec3(0.0);

    // Approximate albedo via Monte-Carlo sampling:
    const int num_samples = 4;
    vec3 albedo = vec3(0.0);
    for (int n=0; n<num_samples; ++n)
    {
        vec3 woutputL;
        float pdf_woutputL;
        vec3 f = metal_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
        if (length(f) > RADIANCE_EPSILON)
            albedo += f * abs(woutputL.z) / max(PDF_EPSILON, pdf_woutputL);
    }
    albedo /= float(num_samples);
    return albedo;
}




`,Oy=`
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// "Specular" dielectric microfacet BRDF
//    - NB, the specular_color tint is applied in the uber-shader, since the albedo should not involve the tint
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

void specular_ndf_roughnesses(out float alpha_x, out float alpha_y)
{
    float rsqr = sqr(specular_roughness);
    alpha_x = rsqr * sqrt(2.0/(1.0 + sqr(1.0 - specular_anisotropy)));
    alpha_y = (1.0 - specular_anisotropy) * alpha_x;
    // (Here opt to clamp to a mininum roughness, rather than deal with a special degenerate case for zero roughness)
    const float min_alpha = 1.0e-4;
    alpha_x = max(min_alpha, alpha_x);
    alpha_y = max(min_alpha, alpha_y);
}

// PR #254 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/254): specular haze (dual-lobe NDF)
#ifdef HAZE_ENABLED
void specular_haze_ndf_roughnesses(out float alpha_x, out float alpha_y)
{
    float r_haze = mix(specular_roughness, 1.0, specular_haze_spread);
    float rsqr = sqr(r_haze);
    alpha_x = rsqr * sqrt(2.0/(1.0 + sqr(1.0 - specular_anisotropy)));
    alpha_y = (1.0 - specular_anisotropy) * alpha_x;
    const float min_alpha = 1.0e-4;
    alpha_x = max(min_alpha, alpha_x);
    alpha_y = max(min_alpha, alpha_y);
}
#endif

// Ratio of dielectric IOR to external IOR (approximate as a stochastic blend if coat partially present)
float eta_s()
{
#ifdef TRANSMISSION_ENABLED
    float n_s = specular_ior_dispersive();
#else
    float n_s = specular_ior;
#endif
    // Flip spec/coat IOR ratio if needed to keep it > 1, to correct for lack of refraction in coat]
    float eta_sc = n_s/coat_ior;
    if (eta_sc < 1.0)
        eta_sc = 1.0 / eta_sc;
    const float ambient_ior = 1.0;
    return mix(specular_ior/ambient_ior, eta_sc, coat_weight);
}

vec3 specular_brdf_evaluate_impl(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                                 inout float pdf_woutputL)
{
    bool transmitted = woutputL.z * winputL.z < 0.0;
    if (transmitted)
        return vec3(0.0);

    // We assume that the local frame is setup so that the z direction points from the dielectric interior to the exterior.
    // Thus we can determine if the reflection is internal or external to the dielectric:
    vec3 beamOutgoingL = winputL;
    bool external_reflection = (beamOutgoingL.z > 0.0);

    // Compute IOR ratio at interface:
    //  eta_ti_refl = (IOR in hemi. opposite to reflection) / (IOR in hemi. of reflection)
    float eta_ie = eta_s(); // n_interior / n_exterior
    float eta_ti_refl = external_reflection ? eta_ie : 1.0/eta_ie;
    if (abs(eta_ti_refl - 1.0) < IOR_EPSILON) // degenerate case of index-matched interface, BRDF goes to zero
        return vec3(0.0);

   // Compute the NDF roughnesses
    float alpha_x, alpha_y;
    specular_ndf_roughnesses(alpha_x, alpha_y);

    // Compute the micronormal mR in the local frame, from the reflection half-vector
    vec3 mR = normalize(woutputL + winputL);

    // Discard backfacing microfacets
    if (dot(mR, winputL) * winputL.z < 0.0 || dot(mR, woutputL) * woutputL.z < 0.0)
        return vec3(0.0);

    // Compute NDF
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * max(0.0, dot(winputL, mR)) / max(DENOM_TOLERANCE, winputL.z);

    // Jacobian of the half-direction mapping
    float dwh_dwo = 1.0 / max(abs(4.0*dot(winputL, mR)), DENOM_TOLERANCE);

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);
    float DG2 = D * G2;

    // PR #254: blend core and haze lobes
#ifdef HAZE_ENABLED
    if (specular_haze > 0.0)
    {
        float alpha_hx, alpha_hy;
        specular_haze_ndf_roughnesses(alpha_hx, alpha_hy);
        float D_h = ggx_ndf_eval(mR, alpha_hx, alpha_hy);
        float DV_h = D_h * ggx_G1(winputL, alpha_hx, alpha_hy) * max(0.0, dot(winputL, mR)) / max(DENOM_TOLERANCE, winputL.z);
        DV = mix(DV, DV_h, specular_haze);
        float G2_h = ggx_G2(winputL, woutputL, alpha_hx, alpha_hy);
        DG2 = mix(DG2, D_h * G2_h, specular_haze);
    }
#endif

    pdf_woutputL = DV * dwh_dwo;

    // Compute Fresnel factor for the dielectric reflection
    // PR #247 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/247): decoupled IOR via FresnelDielectricReflectanceModulated
    float F;
#ifdef THIN_FILM_ENABLED
    if (thin_film_weight > 0.0)
    {
        float eta_fe = mix(thin_film_ior/ambient_ior, thin_film_ior/coat_ior, coat_weight);
        float F_film = FresnelThinFilmOverDielectric(abs(dot(winputL, mR)), eta_fe).x;
        float F_nofilm = FresnelDielectricReflectanceModulated(abs(dot(winputL, mR)), eta_ti_refl);
        F = mix(F_nofilm, F_film, thin_film_weight);
    }
    else
#endif // THIN_FILM_ENABLED
        F = FresnelDielectricReflectanceModulated(abs(dot(winputL, mR)), eta_ti_refl);

    // Thus evaluate BRDF.
    float f = F * DG2 / max(4.0 * abs(woutputL.z) * abs(winputL.z), DENOM_TOLERANCE);
    return vec3(f);
}


vec3 specular_brdf_sample_impl(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                               out vec3 woutputL, out float pdf_woutputL)
{
    // We assume that the local frame is setup so that the z direction points from the dielectric interior to the exterior.
    // Thus we can determine if the reflection is internal or external to the dielectric:
    vec3 beamOutgoingL = winputL;
    bool external_reflection = (beamOutgoingL.z > 0.0);

    // Compute IOR ratio at interface:
    //  eta_ti_refl = (IOR in hemi. opposite to reflection) / (IOR in hemi. of reflection)
    float eta_ie = eta_s(); // n_interior / n_exterior
    float eta_ti_refl = external_reflection ? eta_ie : 1.0/eta_ie;
    if (abs(eta_ti_refl - 1.0) < IOR_EPSILON) // degenerate case of index-matched interface, BRDF goes to zero
        return vec3(0.0);

    // Compute the NDF roughnesses
    float alpha_x, alpha_y;
    specular_ndf_roughnesses(alpha_x, alpha_y);

    // NDF sampling roughness (may differ from core when haze is active)
    float samp_ax = alpha_x, samp_ay = alpha_y;
#ifdef HAZE_ENABLED
    float alpha_hx = alpha_x, alpha_hy = alpha_y;
    if (specular_haze > 0.0)
    {
        specular_haze_ndf_roughnesses(alpha_hx, alpha_hy);
        if (rand(rndSeed) < specular_haze)
        {
            samp_ax = alpha_hx;
            samp_ay = alpha_hy;
        }
    }
#endif

    // Sample local microfacet normal mR, according to Heitz "Sampling the GGX Distribution of Visible Normals"
    vec3 mR;
    if (winputL.z > 0.0)
        mR = ggx_ndf_sample(winputL, samp_ax, samp_ay, rndSeed);
    else
    {
        // GGX sampling in negative hemisphere
        vec3 winputL_reflected = winputL;
        winputL_reflected.z *= -1.0;
        mR = ggx_ndf_sample(winputL_reflected, samp_ax, samp_ay, rndSeed);
        mR.z *= -1.0;
    }

    // Compute woutputL by reflecting winputL about mR
    woutputL = -winputL + 2.0*dot(winputL, mR)*mR;
    if (winputL.z * woutputL.z < 0.0)
    {
        pdf_woutputL = 1.0;
        return vec3(0.0);
    }

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));

    // Jacobian of the half-direction mapping
    float dwh_dwo = 1.0 / max(abs(4.0*dot(winputL, mR)), DENOM_TOLERANCE);

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);
    float DG2 = D * G2;

    // PR #254: blend core and haze lobes
#ifdef HAZE_ENABLED
    if (specular_haze > 0.0)
    {
        float D_h = ggx_ndf_eval(mR, alpha_hx, alpha_hy);
        float DV_h = D_h * ggx_G1(winputL, alpha_hx, alpha_hy) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));
        DV = mix(DV, DV_h, specular_haze);
        float G2_h = ggx_G2(winputL, woutputL, alpha_hx, alpha_hy);
        DG2 = mix(DG2, D_h * G2_h, specular_haze);
    }
#endif

    pdf_woutputL = DV * dwh_dwo;

    // Compute Fresnel factor for the dielectric reflection
    float F;
#ifdef THIN_FILM_ENABLED
    if (thin_film_weight > 0.0)
    {
        float eta_fe = mix(thin_film_ior/ambient_ior, thin_film_ior/coat_ior, coat_weight);
        float F_film = FresnelThinFilmOverDielectric(abs(dot(winputL, mR)), eta_fe).x;
        float F_nofilm = FresnelDielectricReflectanceModulated(abs(dot(winputL, mR)), eta_ti_refl);
        F = mix(F_nofilm, F_film, thin_film_weight);
    }
    else
#endif // THIN_FILM_ENABLED
        F = FresnelDielectricReflectanceModulated(abs(dot(winputL, mR)), eta_ti_refl);

    // Thus evaluate BRDF.
    float f = F * DG2 / max(4.0 * abs(woutputL.z) * abs(winputL.z), DENOM_TOLERANCE);
    return vec3(f);
}


// PR #255 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/255): specular retroreflectivity
vec3 specular_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                            inout float pdf_woutputL)
{
    vec3 f = specular_brdf_evaluate_impl(pW, basis, winputL, woutputL, pdf_woutputL);
#ifdef RETRO_ENABLED
    if (specular_retroreflectivity > 0.0)
    {
        vec3 wi_retro = vec3(-winputL.x, -winputL.y, winputL.z);
        float pdf_retro;
        vec3 f_retro = specular_brdf_evaluate_impl(pW, basis, wi_retro, woutputL, pdf_retro);
        f = mix(f, f_retro, specular_retroreflectivity);
        pdf_woutputL = mix(pdf_woutputL, pdf_retro, specular_retroreflectivity);
    }
#endif
    return f;
}

vec3 specular_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                          out vec3 woutputL, out float pdf_woutputL)
{
#ifdef RETRO_ENABLED
    if (specular_retroreflectivity > 0.0)
    {
        vec3 wi_retro = vec3(-winputL.x, -winputL.y, winputL.z);
        if (rand(rndSeed) < specular_retroreflectivity)
        {
            // Sample the retro lobe, evaluate the standard lobe
            vec3 f_retro = specular_brdf_sample_impl(pW, basis, wi_retro, rndSeed, woutputL, pdf_woutputL);
            float pdf_std;
            vec3 f_std = specular_brdf_evaluate_impl(pW, basis, winputL, woutputL, pdf_std);
            pdf_woutputL = mix(pdf_std, pdf_woutputL, specular_retroreflectivity);
            return mix(f_std, f_retro, specular_retroreflectivity);
        }
        else
        {
            // Sample the standard lobe, evaluate the retro lobe
            vec3 f_std = specular_brdf_sample_impl(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
            float pdf_retro;
            vec3 f_retro = specular_brdf_evaluate_impl(pW, basis, wi_retro, woutputL, pdf_retro);
            pdf_woutputL = mix(pdf_woutputL, pdf_retro, specular_retroreflectivity);
            return mix(f_std, f_retro, specular_retroreflectivity);
        }
    }
#endif
    return specular_brdf_sample_impl(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
}


vec3 specular_brdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
    // Estimate of the BRDF albedo, used to compute the discrete probability of selecting this lobe
    float eta_ie = eta_s(); // n_interior / n_exterior
    if (abs(eta_ie - 1.0) < IOR_EPSILON)
    {
        // degenerate case of index-matched interface, BRDF goes to zero
        return vec3(0.0);
    }

    // Approximate albedo via Monte-Carlo sampling:
    const int num_samples = 4;
    vec3 albedo = vec3(0.0);
    for (int n=0; n<num_samples; ++n)
    {
        vec3 woutputL;
        float pdf_woutputL;
        vec3 f = specular_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
        if (length(f) > RADIANCE_EPSILON)
            albedo += f * abs(woutputL.z) / max(DENOM_TOLERANCE, pdf_woutputL);
    }
    albedo /= float(num_samples);
    return albedo;
}
`,Uy=`// Thin-walled transmission lobe: no refraction, just straight-through transmission with absorption
vec3 thin_walled_transmission_evaluate(in vec3 winputL, in vec3 woutputL, inout float pdf_woutputL)
{
    // Only allow transmission (opposite hemispheres)
    if (winputL.z * woutputL.z > 0.0) {
        pdf_woutputL = 0.0;
        return vec3(0.0);
    }
    // Transmission is straight through, modulated by transmission_color
    pdf_woutputL = 1.0; // Dirac delta in direction
    return transmission_color;
}


//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// "Specular" dielectric microfacet BTDF
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////


vec3 specular_btdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                            inout float pdf_woutputL)
{
    if (geometry_thin_walled) {
        return thin_walled_transmission_evaluate(winputL, woutputL, pdf_woutputL);
    }
#ifdef TRANSMISSION_ENABLED
    bool reflected = woutputL.z * winputL.z > 0.0;
    if (reflected)
    {
        pdf_woutputL = 1.0;
        return vec3(0.0);
    }

    // We assume that the local frame is setup so that the z direction points from the dielectric interior to the exterior.
    // Thus we can determine if the photon transmission is to the exterior (from the interior), or the opposite:
    vec3 beamOutgoingL = winputL;
    bool external_transmission = (beamOutgoingL.z > 0.0);

    // Compute IOR ratio at interface:
    //  eta_ti_photon = (IOR in hemi. of transmitted photon) / (IOR in hemi. of incident photon)
    float eta_ie = eta_s(); // n_interior / n_exterior
    float eta_ti_photon = external_transmission ? 1.0/eta_ie : eta_ie;
    if (abs(eta_ti_photon - 1.0) < IOR_EPSILON)
    {
        // degenerate case of index-matched interface, BTDF is a delta-function
        vec3 tint = (transmission_depth == 0.0) ? transmission_color : vec3(1.0);
        pdf_woutputL = 1.0/PDF_EPSILON;
        return tint * pdf_woutputL / max(DENOM_TOLERANCE, abs(woutputL.z));
    }

    // Compute the micronormal mR in the local frame, such that -woutputL is refracted to winputL
    vec3 beamIncidentR = -woutputL;
    vec3 beamOutgoingR = winputL;
    vec3 mR = beamIncidentR - eta_ti_photon*beamOutgoingR;
    if (dot(mR, mR) == 0.0)
    {
        pdf_woutputL = PDF_EPSILON;
        return vec3(0.0);
    }
    mR = safe_normalize(mR);
    if (mR.z <= 0.0) mR *= -1.0; // orient the micronormal into the positive hemisphere

    // Compute Jacobian of the half-direction mapping
    float im = dot(-beamIncidentR, mR);
    float dwh_dwo;
    {
        float om = dot(beamOutgoingR, mR);
        dwh_dwo = sqr(eta_ti_photon) * abs(om) / max(sqr(im + eta_ti_photon*om), DENOM_TOLERANCE);
    }

    // Compute the NDF roughnesses
    float alpha_x, alpha_y;
    specular_ndf_roughnesses(alpha_x, alpha_y);

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);
    float DG2 = D * G2;

    // PR #254: blend core and haze lobes
#ifdef HAZE_ENABLED
    if (specular_haze > 0.0)
    {
        float alpha_hx, alpha_hy;
        specular_haze_ndf_roughnesses(alpha_hx, alpha_hy);
        float D_h = ggx_ndf_eval(mR, alpha_hx, alpha_hy);
        float DV_h = D_h * ggx_G1(winputL, alpha_hx, alpha_hy) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));
        DV = mix(DV, DV_h, specular_haze);
        float G2_h = ggx_G2(winputL, woutputL, alpha_hx, alpha_hy);
        DG2 = mix(DG2, D_h * G2_h, specular_haze);
    }
#endif

    // Thus compute PDF of woutputL sample
    pdf_woutputL = DV * dwh_dwo;

    // Compute Fresnel factor for the dielectric transmission (from that of the corresponding time-reversed reflection)
    float eta_ti_refl = 1.0 / eta_ti_photon;
    float T = clamp(1.0 - FresnelDielectricReflectanceModulated(abs(dot(winputL, mR)), eta_ti_refl), 0.0, 1.0);

    // Thus evaluate BTDF.
    float f = T * abs(dot(winputL, mR)) * dwh_dwo * DG2 / max(abs(woutputL.z) * abs(winputL.z), DENOM_TOLERANCE);

    // Apply non-physical tint in zero transmission_depth case
    vec3 tint = (transmission_depth == 0.0) ? transmission_color : vec3(1.0);
    return f * tint;
#else
    return vec3(0.0);
#endif // TRANSMISSION_ENABLED
}

#ifdef TRANSMISSION_ENABLED

// Given the direction (wt) of a light beam transmitted through a plane dielectric interface
// with the given normal (n) in any orientation, and the ratio eta_ti_photon = nt/ni of the transmitted IOR (nt) and incident IOR (ni),
// compute the direction of the incident light beam (wi). Returns false if no such beam exists, due to total internal reflection.
bool refraction_given_transmitted_beam(in vec3 n, in float eta_ti_photon, in vec3 wt, inout vec3 wi)
{
    float wtn = dot(wt, n);
    float disciminant = 1.0 - sqr(eta_ti_photon)*(1.0 - sqr(wtn));
    if (disciminant < 0.0) return false;
    wi = eta_ti_photon*wt - n*sign(wtn)*(eta_ti_photon*abs(wtn) - sqrt(disciminant));
    return true;
}

#endif // TRANSMISSION_ENABLED

vec3 specular_btdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                          out vec3 woutputL, out float pdf_woutputL)
{
    if (geometry_thin_walled)
    {
        // Thin-walled mode: straight-through transmission (no refraction)
        woutputL = -winputL;
        pdf_woutputL = 1.0; // delta function
        return transmission_color;
    }


#ifdef TRANSMISSION_ENABLED
    // We assume that the local frame is setup so that the z direction points from the dielectric interior to the exterior.
    // Thus we can determine if the photon transmission is to the exterior (from the interior), or the opposite:
    vec3 beamOutgoingL = winputL;
    bool external_transmission = (beamOutgoingL.z > 0.0);

    // Compute IOR ratio at interface:
    //  eta_ti_photon = (IOR in hemi. of transmitted photon) / (IOR in hemi. of incident photon)
    float eta_ie = eta_s(); // n_interior / n_exterior
    float eta_ti_photon = external_transmission ? 1.0/eta_ie : eta_ie;
    if (abs(eta_ti_photon - 1.0) < IOR_EPSILON)
    {
        // degenerate case of index-matched interface, BTDF is a delta-function
        woutputL = -winputL;
        pdf_woutputL = 1.0 / PDF_EPSILON;
        vec3 tint = (transmission_depth == 0.0) ? transmission_color : vec3(1.0);
        return tint * pdf_woutputL / max(DENOM_TOLERANCE, abs(woutputL.z));
    }


    // Compute the NDF roughnesses
    float alpha_x, alpha_y;
    specular_ndf_roughnesses(alpha_x, alpha_y);

    // NDF sampling roughness (may differ from core when haze is active)
    float samp_ax = alpha_x, samp_ay = alpha_y;
#ifdef HAZE_ENABLED
    float alpha_hx = alpha_x, alpha_hy = alpha_y;
    if (specular_haze > 0.0)
    {
        specular_haze_ndf_roughnesses(alpha_hx, alpha_hy);
        if (rand(rndSeed) < specular_haze)
        {
            samp_ax = alpha_hx;
            samp_ay = alpha_hy;
        }
    }
#endif

    // Sample local microfacet normal mR, according to Heitz "Sampling the GGX Distribution of Visible Normals"
    vec3 mR;
    if (winputL.z > 0.0)
        mR = ggx_ndf_sample(winputL, samp_ax, samp_ay, rndSeed);
    else
    {
        vec3 winputL_reflected = winputL;
        winputL_reflected.z *= -1.0;
        mR = ggx_ndf_sample(winputL_reflected, samp_ax, samp_ay, rndSeed);
        mR.z *= -1.0;
    }

    // Compute the direction of the ray refracted through the microfacet, woutputL
    vec3 beamOutgoingR = winputL;
    vec3 beamIncidentR; // the incident photon direction, to be determined (where woutputL = -beamIncidentR)
    if (!refraction_given_transmitted_beam(mR, eta_ti_photon, beamOutgoingR, beamIncidentR))
    {
        // The case of a TIR configuration, in which case no transmission occurs
        pdf_woutputL = PDF_EPSILON;
        return vec3(0.0);
    }
    woutputL = -safe_normalize(beamIncidentR); // refracted ray direction

    // Compute NDF, and "distribution of visible normals" DV
    float D = ggx_ndf_eval(mR, alpha_x, alpha_y);
    float DV = D * ggx_G1(winputL, alpha_x, alpha_y) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));

    // Compute Jacobian of the half-direction mapping
    float im = dot(-beamIncidentR, mR);
    float dwh_dwo;
    {
        float om = dot(beamOutgoingR, mR);
        dwh_dwo = sqr(eta_ti_photon) * abs(om) / max(sqr(im + eta_ti_photon*om), DENOM_TOLERANCE);
    }

    // Compute shadowing-masking term
    float G2 = ggx_G2(winputL, woutputL, alpha_x, alpha_y);
    float DG2 = D * G2;

    // PR #254: blend core and haze lobes
#ifdef HAZE_ENABLED
    if (specular_haze > 0.0)
    {
        float D_h = ggx_ndf_eval(mR, alpha_hx, alpha_hy);
        float DV_h = D_h * ggx_G1(winputL, alpha_hx, alpha_hy) * abs(dot(winputL, mR)) / max(DENOM_TOLERANCE, abs(winputL.z));
        DV = mix(DV, DV_h, specular_haze);
        float G2_h = ggx_G2(winputL, woutputL, alpha_hx, alpha_hy);
        DG2 = mix(DG2, D_h * G2_h, specular_haze);
    }
#endif

    // Thus compute PDF of woutputL sample
    pdf_woutputL = DV * dwh_dwo;

    // Compute Fresnel factor for the dielectric transmission (from that of the corresponding time-reversed reflection)
    float eta_ti_refl = 1.0 / eta_ti_photon;
    float T = clamp(1.0 - FresnelDielectricReflectanceModulated(abs(dot(winputL, mR)), eta_ti_refl), 0.0, 1.0);

    // Thus evaluate BTDF.
    float f = T * abs(dot(winputL, mR)) * dwh_dwo * DG2 / max(abs(woutputL.z) * abs(winputL.z), DENOM_TOLERANCE);

    // Apply non-physical tint in zero transmission_depth case
    vec3 tint = (transmission_depth == 0.0) ? transmission_color : vec3(1.0);
    return f * tint;
#else
    return vec3(0.0);
#endif // TRANSMISSION_ENABLED
}


vec3 specular_btdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
#ifdef TRANSMISSION_ENABLED
    // Estimate of the BTDF albedo, used to compute the discrete probability of selecting this lobe
    vec3 beamOutgoingL = winputL;
    bool external_transmission = (beamOutgoingL.z > 0.0);
    float eta_ie = eta_s(); // n_interior / n_exterior
    float eta_ti_photon = external_transmission ? 1.0/eta_ie : eta_ie;
    if (abs(eta_ti_photon - 1.0) < IOR_EPSILON)
    {
        // degenerate case of index-matched interface, BTDF is a delta-function
        vec3 tint = (transmission_depth == 0.0) ? transmission_color : vec3(1.0);
        return tint;
    }

    // Approximate albedo via Monte-Carlo sampling:
    const int num_samples = 1;
    vec3 albedo = vec3(0.0);
    for (int n=0; n<num_samples; ++n)
    {
        vec3 woutputL;
        float pdf_woutputL;
        vec3 f = specular_btdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
        if (length(f) > RADIANCE_EPSILON)
            albedo += f * abs(woutputL.z) / max(DENOM_TOLERANCE, pdf_woutputL);
    }
    albedo /= float(num_samples);
    return albedo;
#else
    return vec3(0.0);
#endif // TRANSMISSION_ENABLED
}
`,By=`// Forward declarations for use in thin-walled functions
vec3 diffuse_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL, inout float pdf_woutputL);
float pdf_EON(in vec3 wo_local, in vec3 wi_local, float r);
// Thin-walled subsurface: split into two diffuse lobes (reflection/transmission)
// f^R_diffuse = 0.5 * S * (1-g) * f_+
// f^T_diffuse = 0.5 * S * (1+g) * f_-
// S = subsurface_color, g = subsurface_anisotropy

vec3 thin_walled_subsurface_reflection(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL, inout float pdf_woutputL)
{
    // Reflection: both directions in same hemisphere
    if (winputL.z < 0.0 || woutputL.z < 0.0) {
        pdf_woutputL = 0.0;
        return vec3(0.0);
    }
    float g = subsurface_anisotropy;
    float weight = 0.5 * (1.0 - g);
    pdf_woutputL = weight * pdf_EON(woutputL, winputL, base_diffuse_roughness);
    return weight * subsurface_color * diffuse_brdf_evaluate(pW, basis, winputL, woutputL, pdf_woutputL);
}

vec3 thin_walled_subsurface_transmission(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL, inout float pdf_woutputL)
{
    // Transmission: directions in opposite hemispheres
    if (winputL.z * woutputL.z > 0.0) {
        pdf_woutputL = 0.0;
        return vec3(0.0);
    }
    float g = subsurface_anisotropy;
    float weight = 0.5 * (1.0 + g);
    pdf_woutputL = weight * pdf_EON(woutputL, winputL, base_diffuse_roughness);
    return weight * subsurface_color * diffuse_brdf_evaluate(pW, basis, winputL, woutputL, pdf_woutputL);
}

/* Implements:

    https://arxiv.org/abs/2410.18026

    "EON: A practical energy-preserving rough diffuse BRDF",
        Jamie Portsmouth, Peter Kutz, Stephen Hill
*/

const float constant1_FON = 0.5f - 2.0f / (3.0f * PI);
const float constant2_FON = 2.0f / 3.0f - 28.0f / (15.0f * PI);

// FON directional albedo (analytic)
float E_FON_exact(float mu, float r)
{
    #define safe_acos(x) (acos(clamp(x, -1.0, 1.0)))
    float AF = 1.0f / (1.0f + constant1_FON * r); // FON A coeff.
    float BF = r * AF;                            // FON B coeff.
    float Si = sqrt(1.0f - (mu * mu));
    float G = Si * (acos(clamp(mu, -1.0f, 1.0f)) - Si * mu)
            + (2.0f / 3.0f) * ((Si / mu) * (1.0f - (Si * Si * Si)) - Si);
    return AF + (BF/PI) * G;
}

// FON directional albedo (approx.)
 float E_FON_approx(float mu, float r)
  {
      float mucomp = 1.0f - mu;
      float mucomp2 = mucomp * mucomp;
      const mat2 Gcoeffs = mat2(0.0571085289f, -0.332181442f,
                                0.491881867f, 0.0714429953f);
      float GoverPi = dot(Gcoeffs * vec2(mucomp, mucomp2), vec2(1.0f, mucomp2));
      return (1.0f + r * GoverPi) / (1.0f + constant1_FON * r);
  }

////////////////////////////////////////////////////////////////////////////////
// EON BRDF
////////////////////////////////////////////////////////////////////////////////

  // Evaluates EON BRDF value, given inputs:
  //       rho = single-scattering albedo parameter
  //         r = roughness in [0, 1]
  //  wi_local = direction of incident ray (directed away from vertex)
  //  wo_local = direction of outgoing ray (directed away from vertex)
  //     exact = flag to select exact or fast approx. version
  //
  vec3 f_EON(vec3 rho, float r, vec3 wi_local, vec3 wo_local, bool exact)
  {
      float mu_i = wi_local.z;                               // input angle cos
      float mu_o = wo_local.z;                               // output angle cos
      float s = dot(wi_local, wo_local) - mu_i * mu_o;       // QON $s$ term
      float sovertF = s > 0.0f ? s / max(mu_i, mu_o) : s;    // FON $s/t$
      float AF = 1.0f / (1.0f + constant1_FON * r);          // FON $A$ coeff.
      vec3 f_ss = (rho/PI) * AF * (1.0f + r * sovertF); // single-scatter lobe
      float EFo = exact ? E_FON_exact(mu_o, r):              // FON $w_o$ albedo (exact)
                          E_FON_approx(mu_o, r);             // FON $w_o$ albedo (approx)
      float EFi = exact ? E_FON_exact(mu_i, r):              // FON $w_i$ albedo (exact)
                          E_FON_approx(mu_i, r);             // FON $w_i$ albedo (approx)
      float avgEF = AF * (1.0f + constant2_FON * r);         // avg. albedo
      vec3 rho_ms = (rho * rho) * avgEF / (vec3(1.0f) - rho * (1.0f - avgEF));
      const float eps = 1.0e-7f;
      vec3 f_ms = (rho_ms/PI) * max(eps, 1.0f - EFo)    // multi-scatter lobe
                              * max(eps, 1.0f - EFi)
                              / max(eps, 1.0f - avgEF);
      return f_ss + f_ms;
  }

////////////////////////////////////////////////////////////////////////////////
// EON directional albedo
////////////////////////////////////////////////////////////////////////////////

  vec3 E_EON(vec3 rho, float r, vec3 wi_local, bool exact)
  {
      float mu_i = wi_local.z;                       // input angle cos
      float AF = 1.0f / (1.0f + constant1_FON * r);  // FON $A$ coeff.
      float EF = exact ? E_FON_exact(mu_i, r):       // FON $w_i$ albedo (exact)
                         E_FON_approx(mu_i, r);      // FON $w_i$ albedo (approx)
      float avgEF = AF * (1.0f + constant2_FON * r); // average albedo
      vec3 rho_ms = (rho * rho) * avgEF / (vec3(1.0f) - rho * (1.0f - avgEF));
      return rho * EF + rho_ms * (1.0f - EF);
  }

////////////////////////////////////////////////////////////////////////////////
// EON importance sampling
////////////////////////////////////////////////////////////////////////////////

void ltc_terms(float mu, float r,
               out float a, out float b, out float c, out float d)
{
    a = 1.0 + r*(0.303392f + (-0.518982f + 0.111709f*mu)*mu + (-0.276266f + 0.335918f*mu)*r);
    b = r*(-1.16407f + 1.15859f*mu + (0.150815f - 0.150105f*mu)*r)/(mu*mu*mu - 1.43545f);
    c = 1.0f + (0.20013f + (-0.506373f + 0.261777f*mu)*mu)*r;
    d = ((0.540852f + (-1.01625f + 0.475392f*mu)*mu)*r)/(-1.0743f + mu*(0.0725628f + mu));
}

vec4 cltc_sample(in vec3 wo_local, float r, float u1, float u2)
{
    float a, b, c, d; ltc_terms(wo_local.z, r, a, b, c, d);    // coeffs of LTC $M$
    float R = sqrt(u1); float phi = 2.0f * PI * u2;            // CLTC sampling
    float x = R * cos(phi); float y = R * sin(phi);            // CLTC sampling
    float vz = 1.0f / sqrt(d*d + 1.0f);                        // CLTC sampling factors
    float s = 0.5f * (1.0f + vz);                              // CLTC sampling factors
    x = -mix(sqrt(1.0f - y*y), x, s);                          // CLTC sampling
    vec3 wh = vec3(x, y, sqrt(max(1.0f - (x*x + y*y), 0.0f))); // $w_h$ sample via CLTC
    float pdf_wh = wh.z / (PI * s);                            // PDF of $w_h$ sample
    vec3 wi = vec3(a*wh.x + b*wh.z, c*wh.y, d*wh.x + wh.z);    // $M w_h$ (unnormalized)
    float len = length(wi);                                    // $|M w_h| = 1/|M^{-1} w_h|$
    float detM = c*(a - b*d);                                  // $|M|$
    float pdf_wi = pdf_wh * len*len*len / detM;                // $w_i$ sample PDF
    mat3 fromLTC = orthonormal_basis_ltc(wo_local);            // transform $w_i$ to world space
    wi = normalize(fromLTC * wi);                              // transform $w_i$ to world space
    return vec4(wi, pdf_wi);
}

float cltc_pdf(in vec3 wo_local, in vec3 wi_local, float r)
{
    mat3 toLTC = transpose(orthonormal_basis_ltc(wo_local));                 // transform $w_i$ to LTC space
    vec3 wi = toLTC * wi_local;                                              // transform $w_i$ to LTC space
    float a, b, c, d; ltc_terms(wo_local.z, r, a, b, c, d);                  // coeffs of LTC $M$
    float detM = c*(a - b*d);                                                // $|M|$
    vec3 wh = vec3(c*(wi.x - b*wi.z), (a - b*d)*wi.y, -c*(d*wi.x - a*wi.z)); // $\\mathrm{adj}(M) wi$
    float lensq = dot(wh, wh);                                               // $|M| |M^{-1} wi|$
    float vz = 1.0f / sqrt(d*d + 1.0f);                                      // CLTC sampling factors
    float s = 0.5f * (1.0f + vz);                                            // CLTC sampling factors
    float pdf = sqr(detM / lensq) * max(wh.z, 0.0f) / (PI * s);              // $w_i$ sample PDF
    return pdf;
}

vec3 uniform_lobe_sample(float u1, float u2)
{
    float sinTheta = sqrt(1.0f - u1*u1);
    float phi = 2.0f * PI * u2;
    return vec3(sinTheta * cos(phi), sinTheta * sin(phi), u1);
}

vec4 sample_EON(in vec3 wo_local, float r, float u1, float u2)
{
    float mu = wo_local.z;
    float P_u = pow(r, 0.1f) * (0.162925f + mu*(-0.372058f + (0.538233f - 0.290822f*mu)*mu));
    float P_c = 1.0f - P_u;
    vec4 wi; float pdf_c;
    if (u1 <= P_u) {
        u1 = u1 / P_u;
        wi.xyz = uniform_lobe_sample(u1, u2);
        pdf_c = cltc_pdf(wo_local, wi.xyz, r); }
    else {
        u1 = (u1 - P_u) / P_c;
        wi = cltc_sample(wo_local, r, u1, u2);
        pdf_c = wi.w; }
    const float pdf_u = 1.0f / (2.0f * PI);
    wi.w = P_u*pdf_u + P_c*pdf_c;
    return wi;
}

float pdf_EON(in vec3 wo_local, in vec3 wi_local, float r)
{
    float mu = wo_local.z;
    float P_u = pow(r, 0.1f) * (0.162925f + mu*(-0.372058f + (0.538233f - 0.290822f*mu)*mu));
    float P_c = 1.0 - P_u;
    float pdf_c = cltc_pdf(wo_local, wi_local, r);
    const float pdf_u = 1.0f / (2.0f * PI);
    return P_u*pdf_u + P_c*pdf_c;
}


//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// diffuse BRDF
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

vec3 diffuse_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                           inout float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE || woutputL.z < DENOM_TOLERANCE) return vec3(0.0f);
    pdf_woutputL = pdf_EON(winputL, woutputL, base_diffuse_roughness);
    return f_EON(vec3(1.f), base_diffuse_roughness, winputL, woutputL, true);
}

vec3 diffuse_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                         out vec3 woutputL, out float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE) return vec3(0.0f);
    float u1 = rand(rndSeed); float u2 = rand(rndSeed);
    vec4 wiP = sample_EON(winputL, base_diffuse_roughness, u1, u2);
    woutputL     = wiP.xyz;
    pdf_woutputL = wiP.w;
    return f_EON(vec3(1.f), base_diffuse_roughness, winputL, woutputL, true);
}

vec3 diffuse_brdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
    if (winputL.z < DENOM_TOLERANCE) return vec3(0.0f);
    return E_EON(vec3(1.f), base_diffuse_roughness, winputL, true);
}
`,zy=`

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// diffuse BTDF:
//    - EON lobe flipped into negative hemisphere, for thin-walled SSS
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

vec3 diffuse_btdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                           inout float pdf_woutputL)
{
    bool reflected = woutputL.z * winputL.z > 0.0;
    if (reflected)
    {
        pdf_woutputL = 1.0;
        return vec3(0.0);
    }
    woutputL.z *= -1.f;
    pdf_woutputL = pdf_EON(winputL, woutputL, base_diffuse_roughness);
    return f_EON(vec3(1.f), base_diffuse_roughness, winputL, woutputL, true);
}

vec3 diffuse_btdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                         out vec3 woutputL, out float pdf_woutputL)
{
    float u1 = rand(rndSeed); float u2 = rand(rndSeed);
    vec4 wiP = sample_EON(winputL, base_diffuse_roughness, u1, u2);
    woutputL     = wiP.xyz;
    pdf_woutputL = wiP.w;
    vec3 f = f_EON(vec3(1.f), base_diffuse_roughness, winputL, woutputL, true);
    woutputL.z *= -1.f;
    return f;
}

vec3 diffuse_btdf_albedo(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
    return E_EON(vec3(1.f), base_diffuse_roughness, winputL, true);
}
`,ky=`
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR BSDF
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

const int ID_FUZZ_BRDF = 0;
const int ID_COAT_BRDF = 1;
const int ID_META_BRDF = 2;
const int ID_SPEC_BRDF = 3;
const int ID_SPEC_BTDF = 4;
const int ID_DIFF_BRDF = 5;
const int ID_DIFF_BTDF = 6;
const int ID_SSSC_BTDF = 7;
const int NUM_LOBES    = 8;

// Weight multipliers of individual BSDF lobes
struct LobeWeights
{
    vec3 m[NUM_LOBES];
};

// Albedos of individual BDSF lobes
struct LobeAlbedos
{
    vec3 m[NUM_LOBES];
};

// Probabilities of individual BDSF lobes
struct LobeProbs
{
    float m[NUM_LOBES];
};

struct LobePDFs
{
    float m[NUM_LOBES];
};

// Precomputed lobe weights, albedos, and discrete probabilities, per vertex
LobeWeights lobe_weights;
LobeAlbedos lobe_albedos;
LobeProbs   lobe_probs;


//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR BSDF: preparation
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Construct weights of individual BSDF lobes, according to OpenPBR surface model (in the non-reciprocal albedo-scaling approximation).
// Also compute the albedos of the (non-zero weight) lobes.
void openpbr_lobe_weights(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                          inout LobeWeights weights, inout LobeAlbedos albedos)
{
    float F = fuzz_weight;
    float C = coat_weight;
    float M = base_metalness;
    float T = transmission_weight;
    float S = subsurface_weight;

    ///////////////////////////// Compute albedos /////////////////////////////
    bool fuzzed             = (F > 0.0);
    bool coated             = (C > 0.0);
    bool metallic           = (M > 0.0);
    bool fully_metallic     = (M == 1.0);
    bool transmissive       = (T > 0.0);
    bool fully_transmissive = (T == 1.0);
    bool subsurfaced        = (S > 0.0);
    bool fully_subsurfaced  = (S == 1.0);
    bool has_opaque_dielectric = !fully_metallic && !fully_transmissive;

    albedos.m[ID_FUZZ_BRDF] = fuzzed                                        ? fuzz_brdf_albedo(pW, basis, winputL, rndSeed)     : vec3(0.0);
    albedos.m[ID_COAT_BRDF] = coated                                        ? coat_brdf_albedo(pW, basis, winputL, rndSeed)     : vec3(0.0);
    albedos.m[ID_META_BRDF] = metallic                                      ? metal_brdf_albedo(pW, basis, winputL, rndSeed)    : vec3(0.0);
    albedos.m[ID_SPEC_BRDF] = !fully_metallic                               ? specular_brdf_albedo(pW, basis, winputL, rndSeed) : vec3(0.0);
    albedos.m[ID_SPEC_BTDF] = !fully_metallic && transmissive               ? specular_btdf_albedo(pW, basis, winputL, rndSeed) : vec3(0.0);
    albedos.m[ID_DIFF_BRDF] = has_opaque_dielectric && !fully_subsurfaced   ? diffuse_brdf_albedo(pW, basis, winputL, rndSeed)  : vec3(0.0);
    albedos.m[ID_DIFF_BTDF] = has_opaque_dielectric && subsurfaced && geometry_thin_walled ? diffuse_btdf_albedo(pW, basis, winputL, rndSeed) : vec3(0.0);
    albedos.m[ID_SSSC_BTDF] = has_opaque_dielectric && subsurfaced && !geometry_thin_walled ? subsurface_color : vec3(0.0);

    ///////////////////////////// Construct lobe weights /////////////////////////////

    // Fuzz BRDF
    weights.m[ID_FUZZ_BRDF] = vec3(F);

    // Coated base //////////////////////
    vec3 w_coated_base = mix(vec3(1.0), vec3(1.0) - albedos.m[ID_FUZZ_BRDF], F);

    // Coat BRDF
    weights.m[ID_COAT_BRDF] = w_coated_base * C;

    // Base substrate //////////////////////

    // Compute base darkening factor due to presence of coat:
    vec3 w_base_substrate;
#ifdef COAT_ENABLED
    if (coated)
    {
        // --- OpenPBR PR #253 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/253) ---
        float EF = DielectricFresnelAvg(coat_ior);
        float Kr = 1.0 - (1.0 - EF)/sqr(coat_ior);
        float Ks = FresnelDielectricReflectance(abs(winputL.z), coat_ior);
        float eta_s_val = eta_s();
        float F0 = FresnelDielectricReflectance(1.0, eta_s_val); // Fresnel at normal incidence
        float Fs = clamp(specular_weight * F0, 0.0, 1.0);        // modulated dielectric Fresnel
        float rd = mix(1.0, specular_roughness, Fs);              // estimate of roughness of dielectric base
        float rb = mix(rd, specular_roughness, M);                // roughness of entire base
        float K = mix(Ks, Kr, rb);                                // internal diffuse reflection coeff.
        vec3 base_col = base_weight * base_color;
        vec3 E_dielec = mix(mix(base_col, subsurface_color, S), vec3(1.0 - F0), T); // dielectric base albedo
        vec3 E_metal  = clamp(base_col * specular_weight, 0.0, 1.0);                // metallic base albedo
        vec3 E_base   = mix(E_dielec, E_metal, M);                                  // entire base albedo
        vec3 Delta = max(1.0 - K, 0.0) / (vec3(1.0) - E_base * K * coat_color); // darkening factor (Eqn. albedo_scaling_darkening2)
        vec3 base_darkening = mix(vec3(1.0), Delta, coat_darkening);            // coat_darkening modulation (Eqn. modulated_darkening_factor)
        // Coat absorption tint: coat_color = T²_coat, and absorb_tint = pow(coat_color, 0.5*(1/mu_i + 1/mu_o)).
        // At normal incidence this reduces to coat_color. Since we only have winputL here (output not yet sampled),
        // we use the normal-incidence approximation (consistent with the reference coat_darkening.cpp).
        vec3 absorb_tint = coat_color;
        w_base_substrate = w_coated_base * mix(vec3(1.0), base_darkening * absorb_tint * (vec3(1.0) - albedos.m[ID_COAT_BRDF]), C);
    }
    else
#endif // COAT_ENABLED
    w_base_substrate = w_coated_base;

    // Metal BRDF
    weights.m[ID_META_BRDF] = w_base_substrate * M;

    // Dielectric base //////////////////////
    vec3 w_dielectric_base = w_base_substrate * vec3(max(0.0, 1.0 - M));

    // Specular BRDF (reflection modulated by specular_weight)
    weights.m[ID_SPEC_BRDF] = specular_color * w_dielectric_base * specular_weight;

    // Specular BTDF (refraction NOT modulated by specular_weight)
    weights.m[ID_SPEC_BTDF] = w_dielectric_base * T;

    // Opaque dielectric base //////////////////////
    vec3 w_opaque_dielectric_base = w_dielectric_base * (1.0 - T);

    // Diffuse BRDF
    vec3 specular_throughput = (vec3(1.0) - albedos.m[ID_SPEC_BRDF]);
    weights.m[ID_DIFF_BRDF] = w_opaque_dielectric_base * (1.0 - S) * base_weight * base_color * specular_throughput;

    // Subsurface BSSRDF
    vec3 w_subsurface = w_opaque_dielectric_base * S;
    if (!geometry_thin_walled)
    {
        // in bulk mode, the SSS lobe is identical to the specular BTDF,
        // apart from the associated internal volumetric medium
        weights.m[ID_SSSC_BTDF] = w_subsurface;
        weights.m[ID_DIFF_BTDF] = vec3(0.0);
    }
    else
    {
        // in thin-walled mode, the SSS is represented as a mix of diffuse BRDF/BTDF beneath the spec reflection
        weights.m[ID_DIFF_BRDF] += w_subsurface * 0.5 * subsurface_color * (1.0 - subsurface_anisotropy) * specular_throughput;
        weights.m[ID_DIFF_BTDF]  = w_subsurface * 0.5 * subsurface_color * (1.0 + subsurface_anisotropy) * specular_throughput;
        weights.m[ID_SSSC_BTDF] = vec3(0.0);
    }
}

void openpbr_lobe_probabilities(in LobeWeights weights, in LobeAlbedos albedos,
                                inout LobeProbs probs)
{
    // Compute probability of sampling each lobe, according to its albedo
    float W_total = 0.0;
    for (int lobe_id=0; lobe_id<NUM_LOBES; ++lobe_id)
    {
        probs.m[lobe_id] = length(weights.m[lobe_id] * albedos.m[lobe_id]);
        W_total += probs.m[lobe_id];
    }
    W_total = max(DENOM_TOLERANCE, W_total);
    for (int lobe_id=0; lobe_id<NUM_LOBES; ++lobe_id)
        probs.m[lobe_id] /= W_total;
}

void openpbr_prepare(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed)
{
    // Compute the mixture weights and albedos for each lobe
    openpbr_lobe_weights(pW, basis, winputL, rndSeed, lobe_weights, lobe_albedos);

    // Thus compute the discrete sampling probability for each lobe
    openpbr_lobe_probabilities(lobe_weights, lobe_albedos, lobe_probs);
}

bool openpbr_is_opaque()
{
    if (transmission_weight > 0.0) return false;
    if (subsurface_weight > 0.0) return false;
    if (geometry_opacity < 1.0) return false;
    return true;
}

bool openpbr_is_thinwalled()
{
    return geometry_thin_walled;
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR BSDF: evaluation
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

vec3 openpbr_bsdf_evaluate_lobes(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                                 in int skip_lobe_id, inout LobePDFs pdfs)
{
    vec3 f = vec3(0.0);
    if (skip_lobe_id != ID_FUZZ_BRDF && lobe_probs.m[ID_FUZZ_BRDF] > 0.0) f += lobe_weights.m[ID_FUZZ_BRDF] *     fuzz_brdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_FUZZ_BRDF]);
    if (skip_lobe_id != ID_COAT_BRDF && lobe_probs.m[ID_COAT_BRDF] > 0.0) f += lobe_weights.m[ID_COAT_BRDF] *     coat_brdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_COAT_BRDF]);
    if (skip_lobe_id != ID_META_BRDF && lobe_probs.m[ID_META_BRDF] > 0.0) f += lobe_weights.m[ID_META_BRDF] *    metal_brdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_META_BRDF]);
    if (skip_lobe_id != ID_SPEC_BRDF && lobe_probs.m[ID_SPEC_BRDF] > 0.0) f += lobe_weights.m[ID_SPEC_BRDF] * specular_brdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_SPEC_BRDF]);
    if (skip_lobe_id != ID_DIFF_BRDF && lobe_probs.m[ID_DIFF_BRDF] > 0.0) f += lobe_weights.m[ID_DIFF_BRDF] *  diffuse_brdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_DIFF_BRDF]);
    if (skip_lobe_id != ID_DIFF_BTDF && lobe_probs.m[ID_DIFF_BTDF] > 0.0) f += lobe_weights.m[ID_DIFF_BTDF] *  diffuse_btdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_DIFF_BTDF]);

    // Both transmission and bulk SSS use specular_btdf_evaluate
    bool eval_spec_btdf = (skip_lobe_id != ID_SPEC_BTDF && lobe_probs.m[ID_SPEC_BTDF] > 0.0);
    bool eval_sssc_btdf = (skip_lobe_id != ID_SSSC_BTDF && lobe_probs.m[ID_SSSC_BTDF] > 0.0);
    if (eval_spec_btdf || eval_sssc_btdf)
    {
        vec3 f_spec_btdf = specular_btdf_evaluate(pW, basis, winputL, woutputL, pdfs.m[ID_SPEC_BTDF]);
        if (eval_spec_btdf) f += lobe_weights.m[ID_SPEC_BTDF] * f_spec_btdf;
        if (eval_sssc_btdf) f += lobe_weights.m[ID_SSSC_BTDF] * f_spec_btdf;
    }
    return f;
 }

float openpbr_bsdf_total_pdf(in LobePDFs pdfs)
{
    // Compute total PDF of sampled output direction (according to 1-sample MIS)
    float pdf_woutputL = 0.0;
    for (int lobe_id=0; lobe_id<NUM_LOBES; ++lobe_id)
        pdf_woutputL += lobe_probs.m[lobe_id] * pdfs.m[lobe_id];
    return pdf_woutputL;
}

vec3 openpbr_bsdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                           inout float pdf_woutputL)
{
    LobePDFs pdfs;
    vec3 f = openpbr_bsdf_evaluate_lobes(pW, basis, winputL, woutputL, -1, pdfs);
    pdf_woutputL = openpbr_bsdf_total_pdf(pdfs);
    return f;
}


//////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// OpenPBR BSDF: sampling
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////

#ifdef VOLUME_ENABLED

void fill_transmission_medium(inout Volume internal_medium)
{
    // Set up the volumetric medium according to the "Translucent Base" section of the OpenPBR spec
    if (transmission_depth > 0.0)
    {
        // PR #286 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/286):
        // transmission_scatter is now directly the volume albedo
        vec3 mu_t = -log(max(vec3(1e-6), transmission_color)) / transmission_depth;
        internal_medium.extinction = mu_t;
        internal_medium.albedo = transmission_scatter;
        internal_medium.anisotropy = transmission_scatter_anisotropy;
    }
    else
        internal_medium.extinction = vec3(0.0);
}

void fill_subsurface_medium(inout Volume internal_medium)
{
    float g = clamp(subsurface_anisotropy, -0.95, 0.95);                                              // scattering anisotropy
    vec3 A = subsurface_color; vec3 A2 = A*A; vec3 A3 = A*A2; vec3 A4 = A2*A2;                        // multi-scatter albedo and powers
    vec3 r = subsurface_radius * subsurface_radius_scale;                                             // diffusion radius
    vec3 s2 = exp(-11.43*A + 15.38*A2 - 13.91*A3);                                                    // Hyperion fit for one minus single scatter albedo
    vec3 mfp_epsilon = vec3(3.0*RAY_OFFSET);
    internal_medium.extinction = 1.0 / max(vec3(3.0*RAY_OFFSET), r);
    internal_medium.albedo     = (1.0 - s2) / (1.0 - g*s2); // single-scattering albedo accounting for anisotropy
    internal_medium.anisotropy = g;
}

#endif // VOLUME_ENABLED

vec3 openpbr_bsdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                         out vec3 woutputL, out float pdf_woutputL, out Volume internal_medium)
{
    // Sample a lobe according to the precomputed lobe_probs.
    // Also compute PDF of all other lobes in the sampled direction.
    float X = rand(rndSeed);
    float CDF = 0.0;

    for (int lobe_id=0; lobe_id<NUM_LOBES; ++lobe_id)
    {
        CDF += lobe_probs.m[lobe_id];
        if (X < CDF)
        {
            // Sample this lobe for the output direction woutputL, and corresponding (f_lobe, pdf_lobe)
            float pdf_lobe;
            vec3 f_lobe;
            if      (lobe_id == ID_FUZZ_BRDF) f_lobe =     fuzz_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_COAT_BRDF) f_lobe =     coat_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_META_BRDF) f_lobe =    metal_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_SPEC_BRDF) f_lobe = specular_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_SPEC_BTDF) f_lobe = specular_btdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_DIFF_BRDF) f_lobe =  diffuse_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_DIFF_BTDF) f_lobe =  diffuse_btdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);
            else if (lobe_id == ID_SSSC_BTDF) f_lobe = specular_btdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_lobe);

            // Evaluate all other lobes at the sampled direction (for 1-sample MIS)
            LobePDFs pdfs;
            vec3 f = openpbr_bsdf_evaluate_lobes(pW, basis, winputL, woutputL, lobe_id, pdfs);

            // Add the sampled lobe's contribution
            f += lobe_weights.m[lobe_id] * f_lobe;
            pdfs.m[lobe_id] = pdf_lobe;

            // Compute total MIS PDF
            pdf_woutputL = openpbr_bsdf_total_pdf(pdfs);

#ifdef VOLUME_ENABLED
            // If the specular BTDF or SSS lobe were sampled, producing a transmission into the object interior,
            // we also populate the associated volumetric bulk medium
            if      (lobe_id == ID_SPEC_BTDF) fill_transmission_medium(internal_medium);
            else if (lobe_id == ID_SSSC_BTDF) fill_subsurface_medium(internal_medium);
#endif
            return f;
        }
    }

    pdf_woutputL = 1.0;
    return vec3(0.0);
}


`,Vy=`

/////////////////////////////////////////////////////////////////////////
// Raytracing routines
/////////////////////////////////////////////////////////////////////////

bool bvhIntersectFirstHitWithinDistance(
	BVH bvh, vec3 rayOrigin, vec3 rayDirection, in float maxDistance,
	// output variables
	inout uvec4 faceIndices, inout vec3 faceNormal, inout vec3 barycoord,
	inout float side, inout float dist)
{
	// stack needs to be twice as long as the deepest tree we expect because
	// we push both the left and right child onto the stack every traversal
	int ptr = 0;
	uint stack[ 32 ];
	stack[ 0 ] = 0u;
	float triangleDistance = 1e20;
	bool found = false;
	while (ptr > - 1 && ptr < 32)
    {
		uint currNodeIndex = stack[ ptr ];
		ptr --;
		// check if we intersect the current bounds
		float boundsHitDistance = intersectsBVHNodeBounds( rayOrigin, rayDirection, bvh, currNodeIndex );
		if (boundsHitDistance == INFINITY ||
            boundsHitDistance > triangleDistance ||
            boundsHitDistance > maxDistance)
		        continue;
		uvec2 boundsInfo = uTexelFetch1D( bvh.bvhContents, currNodeIndex ).xy;
		bool isLeaf = bool( boundsInfo.x & 0xffff0000u );
		if (isLeaf)
        {
			uint count = boundsInfo.x & 0x0000ffffu;
			uint offset = boundsInfo.y;
            float minDistance = min(maxDistance, triangleDistance);
            bool found_intersection = intersectTriangles(bvh, rayOrigin, rayDirection, offset, count, minDistance,
				                                         faceIndices, faceNormal, barycoord, side, dist);
            if (found_intersection)
            {
                triangleDistance = minDistance;
                found = true;
            }
		}
        else
        {
			uint leftIndex = currNodeIndex + 1u;
			uint splitAxis = boundsInfo.x & 0x0000ffffu;
			uint rightIndex = boundsInfo.y;
			bool leftToRight = rayDirection[ splitAxis ] >= 0.0;
			uint c1 = leftToRight ? leftIndex : rightIndex;
			uint c2 = leftToRight ? rightIndex : leftIndex;
			// set c2 in the stack so we traverse it later. We need to keep track of a pointer in
			// the stack while we traverse. The second pointer added is the one that will be
			// traversed first
			ptr ++;
			stack[ ptr ] = c2;
			ptr ++;
			stack[ ptr ] = c1;
		}
	}
	return found;
}

bool trace(in vec3 rayOrigin, in vec3 rayDir, in float maxDistance,
            out vec3 P, out vec3 Ns, out vec3 Ng, out vec3 Ts, out vec3 baryCoord, out int material)
{
    // hit results
    uvec4 faceIndices_surface = uvec4(0u);
    vec3   faceNormal_surface = vec3(0.0, 0.0, 1.0);
    vec3    barycoord_surface = vec3(0.0);
    float        side_surface = 1.0;
    float        dist_surface = HUGE_DIST;
    bool hit_surface = bvhIntersectFirstHitWithinDistance( bvh_surface, rayOrigin, rayDir, maxDistance,
                                                           faceIndices_surface, faceNormal_surface, barycoord_surface, side_surface, dist_surface );
    uvec4 faceIndices_props = uvec4(0u);
    vec3   faceNormal_props = vec3(0.0, 0.0, 1.0);
    vec3    barycoord_props = vec3(0.0);
    float        side_props = 1.0;
    float        dist_props = HUGE_DIST;
    bool hit_props = bvhIntersectFirstHitWithinDistance( bvh_props, rayOrigin, rayDir, min(dist_surface, maxDistance),
                                                         faceIndices_props, faceNormal_props, barycoord_props, side_props, dist_props );

    // Find closest BVH hit distance
    float dist_closest = HUGE_DIST;
    if (hit_surface) dist_closest = min(dist_closest, dist_surface);
    if (hit_props)   dist_closest = min(dist_closest, dist_props);

    // Analytical ground plane intersection at y = 0.01 (matching rasterizer)
    const float GROUND_Y = 0.01;
    float dist_ground = HUGE_DIST;
    bool hit_ground = false;
    if (abs(rayDir.y) > DENOM_TOLERANCE)
    {
        float t = (GROUND_Y - rayOrigin.y) / rayDir.y;
        if (t > 0.0 && t < min(dist_closest, maxDistance))
        {
            dist_ground = t;
            hit_ground = true;
        }
    }

    bool hit = hit_surface || hit_props || hit_ground;
    if (!hit)
        return false;

    if (hit_surface && (!hit_props || (dist_surface <= dist_props)) && (!hit_ground || (dist_surface <= dist_ground)))
    {
        P = rayOrigin + dist_surface*rayDir;
        material = MATERIAL_OPENPBR;
        baryCoord = barycoord_surface;
        Ng = safe_normalize(faceNormal_surface);
        if (has_normals_surface)
        {
            Ns = textureSampleBarycoord(normalAttribute_surface, barycoord_surface, faceIndices_surface.xyz).xyz;
            const bool flip_normals = false;
            if (flip_normals)
                Ns *= -1.0;
        }
        else
            Ns = Ng;
        if (has_tangents_surface)
            Ts = textureSampleBarycoord(tangentAttribute_surface, barycoord_surface, faceIndices_surface.xyz).xyz;
        else
            Ts = normalToTangent(Ns);
    }

    else if (hit_props && (!hit_ground || (dist_props <= dist_ground)))
    {
        P = rayOrigin + dist_props*rayDir;
        material = MATERIAL_PROPS;
        baryCoord = barycoord_props;
        Ng = safe_normalize(faceNormal_props);
        if (has_normals_props)
        {
            Ns = textureSampleBarycoord(normalAttribute_props, barycoord_props, faceIndices_props.xyz).xyz;
            const bool flip_normals = false;
            if (flip_normals)
                Ns *= -1.0;
        }
        else
            Ns = Ng;
        if (has_tangents_props)
            Ts = textureSampleBarycoord(tangentAttribute_props, barycoord_props, faceIndices_props.xyz).xyz;
        else
            Ts = normalToTangent(Ns);
    }

    else if (hit_ground)
    {
        P = rayOrigin + dist_ground*rayDir;
        material = MATERIAL_GROUND;
        baryCoord = vec3(0.0);
        Ng = vec3(0.0, 1.0, 0.0);
        Ns = Ng;
        Ts = vec3(1.0, 0.0, 0.0);
    }
    return true;
}


float TraceShadow(in vec3 rayOrigin, in vec3 rayDir, in float maxDistance)
{
    int material;
    vec3 pW, nsW, ngW, TsW, baryCoord;
    bool hit = trace(rayOrigin, rayDir, maxDistance,
                     pW, nsW, ngW, TsW, baryCoord, material);
    return hit ? 0.0 : 1.0;
}


////////////////////////////////////////////////
// "Neutral" color Lambertian BRDF for props
////////////////////////////////////////////////

vec3 neutral_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                        inout float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE || woutputL.z < DENOM_TOLERANCE) return vec3(0.0);
    pdf_woutputL = pdfHemisphereCosineWeighted(woutputL);
    if (wireframe && minComponent(basis.baryCoord) < 0.003) return vec3(0.0);
    return neutral_color / PI;
}

vec3 neutral_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                         out vec3 woutputL, out float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE) return vec3(0.0);
    woutputL = sampleHemisphereCosineWeighted(rndSeed, pdf_woutputL);
    if (wireframe && minComponent(basis.baryCoord) < 0.003) return vec3(0.0);
    return neutral_color / PI;
}

////////////////////////////////////////////////
// Ground plane textured Lambertian BRDF
////////////////////////////////////////////////

vec3 ground_albedo(in vec3 pW)
{
    // UV mapping: match rasterizer's repeat=2, offset=0.5 on 200x200 plane
    vec2 uv = vec2(pW.x, -pW.z) / 200.0 * 2.0 + 0.5;
    return texture(ground_texture, uv).rgb;
}

vec3 ground_brdf_evaluate(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL,
                           inout float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE || woutputL.z < DENOM_TOLERANCE) return vec3(0.0);
    pdf_woutputL = pdfHemisphereCosineWeighted(woutputL);
    return ground_albedo(pW) / PI;
}

vec3 ground_brdf_sample(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed,
                         out vec3 woutputL, out float pdf_woutputL)
{
    if (winputL.z < DENOM_TOLERANCE) return vec3(0.0);
    woutputL = sampleHemisphereCosineWeighted(rndSeed, pdf_woutputL);
    return ground_albedo(pW) / PI;
}

//////////////////////////////////////
// BSDF dispatch
//////////////////////////////////////

vec3 evaluateBsdf(in vec3 pW, in Basis basis, in vec3 winputL, in vec3 woutputL, in int material,
                  inout float pdf_woutputL)
{
    if      (material == MATERIAL_OPENPBR) return openpbr_bsdf_evaluate(pW, basis, winputL, woutputL, pdf_woutputL);
    else if (material == MATERIAL_GROUND)  return ground_brdf_evaluate(pW, basis, winputL, woutputL, pdf_woutputL);
    else                                   return neutral_brdf_evaluate(pW, basis, winputL, woutputL, pdf_woutputL);
}


vec3 sampleBsdf(in vec3 pW, in Basis basis, in vec3 winputL, inout uint rndSeed, in int material,
                out vec3 woutputL, out float pdf_woutputL, out Volume internal_medium)
{
    if      (material == MATERIAL_OPENPBR) return openpbr_bsdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL, internal_medium);
    else if (material == MATERIAL_GROUND)  return ground_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
    else                                   return neutral_brdf_sample(pW, basis, winputL, rndSeed, woutputL, pdf_woutputL);
}


/////////////////////////////////////////////////////////////////////////
// lighting
/////////////////////////////////////////////////////////////////////////

Basis sunBasis;

vec3 sunRadiance(in vec3 woutputW)
{
    float theta_max = sunAngularSize * PI/180.0;
    if (dot(woutputW, sunDir) < cos(theta_max)) return vec3(0.0);
    return sunPower * sunColor;
}

float sunTotalPower()
{
    return length(sunPower * sunColor);
}

vec3 sunSample(Basis basis,
               inout vec3 woutputL, inout vec3 woutputW, inout float pdfDir,
               inout uint rndSeed)
{
    float theta_max = sunAngularSize * PI/180.0;
    float theta = theta_max * sqrt(rand(rndSeed));
    float costheta = cos(theta);
    float sintheta = sqrt(max(0.0, 1.0-costheta*costheta));
    float phi = 2.0 * PI * rand(rndSeed);
    float cosphi = cos(phi);
    float sinphi = sin(phi);
    float x = sintheta * cosphi;
    float y = sintheta * sinphi;
    float z = costheta;
    float solid_angle = PI2 *(1.0 - cos(theta_max));
    pdfDir = 1.0/solid_angle;
    woutputW = localToWorld(vec3(x, y, z), sunBasis);
    woutputL = worldToLocal(woutputW, basis);
    // (Normalize by solid angle to make total power independent of angular size)
    return sunPower * sunColor / solid_angle;
}

float sunPdf(in vec3 woutputL, in vec3 woutputW)
{
    float theta_max = sunAngularSize * PI/180.0;
    if (dot(woutputW, sunDir) < cos(theta_max)) return 0.0;
    float solid_angle = 2.0*PI*(1.0 - cos(theta_max));
    return 1.0/solid_angle;
}

vec3 skyRadiance(in vec3 woutputW)
{
    vec4 env = textureLod(envMap, vec3(woutputW.x, woutputW.yz), 0.0);
    return env.rgb * skyPower * skyColor;
}

float skyTotalPower()
{
    return length(skyPower * skyColor) * PI2;
}

vec3 skySample(in Basis basis,
                out vec3 woutputL, out vec3 woutputW, out float pdfDir,
                inout uint rndSeed)
{
    woutputL = sampleHemisphereCosineWeighted(rndSeed, pdfDir);
    woutputW = localToWorld(woutputL, basis);
    return skyRadiance(woutputW);
}

float skyPdf(in vec3 woutputL, in vec3 woutputWs)
{
    return pdfHemisphereCosineWeighted(woutputL);
}

// Sample direct radiance at the given surface vertex
vec3 LiDirect(in vec3 pW, in Basis basis,
              out vec3 shadowL, out vec3 shadowW,
              out float lightPdf,
              inout uint rndSeed)
{
    // Do 1-sample MIS between uniform sky and sun sampling
    vec3 Li;
    {
        float w_sun = sunTotalPower();
        float w_sky = skyTotalPower();
        float P_sun = w_sun / (w_sun + w_sky);
        float P_sky = max(0.0, 1.0 - P_sun);
        float pdf_sun, pdf_sky;
        float r = rand(rndSeed);
        if (r < P_sun)
        {
            Li = sunSample(basis, shadowL, shadowW, pdf_sun, rndSeed);
            Li += skyRadiance(shadowW);
            pdf_sky = skyPdf(shadowL, shadowW);
        }
        else
        {
            Li = skySample(basis, shadowL, shadowW, pdf_sky, rndSeed);
            Li += sunRadiance(shadowW);
            pdf_sun = sunPdf(shadowL, shadowW);
        }
        lightPdf = P_sun*pdf_sun + P_sky*pdf_sky; // Light PDF according to 1-sample MIS
    }
    if (shadowL.z < 0.0) return vec3(0.0);
    if (maxComponent(Li) < RADIANCE_EPSILON) return vec3(0.0);
    float visibility = TraceShadow(pW, shadowW, HUGE_DIST);
    return visibility * Li;
}

// Corresponding PDF of direct radiance in the given shadow ray direction (for MIS)
float LiPDF(in vec3 shadowW, in Basis basis)
{
    vec3 shadowL = worldToLocal(shadowW, basis);
    float pdf_sky = skyPdf(shadowL, shadowW);
    float pdf_sun = sunPdf(shadowL, shadowW);
    float w_sun = sunTotalPower();
    float w_sky = skyTotalPower();
    float P_sun = w_sun / (w_sun + w_sky);
    float P_sky = max(0.0, 1.0 - P_sun);
    float lightPdf = P_sun*pdf_sun + P_sky*pdf_sky; // Light PDF according to 1-sample MIS
    return lightPdf;
}

vec3 evaluateEdf(in vec3 pW, in Basis basis, in vec3 winputL)
{
    return emission_color * emission_luminance;
}


/////////////////////////////////////////////////////////////////////////
// pathtracer
/////////////////////////////////////////////////////////////////////////

#define MIN_VOLUME_STEPS_BEFORE_RR 3

int sample_channel(in vec3 albedo, in vec3 throughput, inout uint rndSeed, inout vec3 channel_probs)
{
    // Sample color channel in proportion to throughput
    vec3 w = abs(throughput);
    float sum = w.r + w.g + w.b;
    channel_probs = w / max(DENOM_TOLERANCE, sum);
    float cdf = 0.0;
    float r = rand(rndSeed);
    for (int channel=0; channel<3; ++channel)
    {
        cdf += channel_probs[channel];
        if (r < cdf)
            return channel;
    }
    return 0;
}

#ifdef VOLUME_ENABLED
bool trace_volumetric(in vec3 pW, in vec3 dW, inout uint rndSeed,
                      in Volume volume,
                      out vec3 volume_throughput,
                      out vec3 pW_hit,
                      out vec3 dW_hit,
                      out vec3 NsW_hit,
                      out vec3 NgW_hit,
                      out vec3 TsW_hit,
                      out vec3 baryCoord_hit,
                      out int material_hit)
{
    // Do an "analogue random-walk" in the scattering medium, i.e. following the physical path of a photon.
    // Returns whether a surface hit occurred (and the hit data), and the volumetric path throughput.
    vec3 pWalk = pW;
    vec3 dWalk = dW;
    vec3 mfp = 1.0 / max(vec3(DENOM_TOLERANCE), volume.extinction);
    volume_throughput = vec3(1.0);
    for (int n=0; n < max_volume_steps; ++n)
    {
        vec3 channel_probs;
        int channel = sample_channel(volume.albedo, volume_throughput, rndSeed, channel_probs);
        float walk_step = -log(rand(rndSeed)) * mfp[channel];
        bool surface_hit = trace(pWalk, dWalk, walk_step,
                                 pW_hit, NsW_hit, NgW_hit, TsW_hit, baryCoord_hit, material_hit);
        if (surface_hit)
        {
            // ray hits surface within walk_step, walk terminates.
            // update walk throughput on exit (via MIS)
            float dist_to_surface = length(pW_hit - pWalk);
            vec3 transmittance = exp(-dist_to_surface * volume.extinction);
            volume_throughput *= transmittance / max(DENOM_TOLERANCE, dot(channel_probs, transmittance));
            dW_hit = dWalk;
            return true;
        }
        // Scatter within the medium, and continue walking.
        // First, make a Russian-roulette termination decision (after a minimum number of steps has been taken)
        float termination_prob = 0.0;
        if (n > MIN_VOLUME_STEPS_BEFORE_RR)
        {
            float continuation_prob = clamp(maxComponent(volume_throughput), 0.0, 1.0);
            float termination_prob = 1.0 - continuation_prob;
            if (rand(rndSeed) < termination_prob)
                break;
            volume_throughput /= continuation_prob; // update walk throughput due to RR continuation
        }

        // update walk throughput on scattering in medium (via MIS)
        vec3 transmittance = exp(-walk_step * volume.extinction);
        volume_throughput *= volume.albedo * volume.extinction * transmittance;
        volume_throughput /= max(DENOM_TOLERANCE, dot(channel_probs, volume.extinction * transmittance));

        // walk in the sampled direction, staying inside the medium
        pWalk += walk_step * dWalk;

        // scatter into a new direction sampled from Henyey-Greenstein phase function
        dWalk = samplePhaseFunction(dWalk, volume.anisotropy, rndSeed);
        dWalk = normalize(dWalk);
    }
    volume_throughput = vec3(0.0); // path terminated in the medium
    return false;
}
#endif // VOLUME_ENABLED


void main()
{
    vec2 frag = gl_FragCoord.xy;

    // Initialize RNG
    uint rndSeed = uint(frag.x + frag.y*resolution.x);
    xorshift(rndSeed);
    rndSeed ^= uint(samples);

    // Apply FIS to obtain pixel jitter about center in pixel units
    const float filterRadius = 1.0;
    float jx = 0.5 * filterRadius * sample_triangle_filter(rand(rndSeed));
    float jy = 0.5 * filterRadius * sample_triangle_filter(rand(rndSeed));
    vec2 pixel = frag + vec2(jx, jy);

    // Get [-1, 1] normalized device coordinates,
    vec2 ndc = -1.0 + 2.0*(pixel/resolution.xy);

    // Compute primary camera ray in world-space
    vec3 pW, dW;
    ndcToCameraRay(ndc, invModelMatrix * cameraWorldMatrix, invProjectionMatrix,
                    pW, dW);
    dW = normalize(dW);

    // Setup sun basis
    sunBasis = makeBasis(sunDir);

    // Perform uni-directional pathtrace starting from the (pinhole) camera lens to estimate the primary ray radiance, L
    vec3 L = vec3(0.0);
    vec3 throughput = vec3(1.0);
    Basis basis;                      // kept for MIS book-keeping
    float bsdfPdf_continuation = 1.0; // ditto

#ifdef VOLUME_ENABLED
    // Initialize volumetric medium of camera ray
    // (NB, camera inside the volume is not handled properly in this implementation, for simplicity)
    Volume exterior_medium;
    exterior_medium.extinction = vec3(0.0);
    exterior_medium.albedo     = vec3(0.0);
    Volume current_medium = exterior_medium;
#endif
    bool in_dielectric = false;

#if defined(TRANSMISSION_ENABLED) || defined(THIN_FILM_ENABLED)
    // Stochastically choose hero wavelength for spectral rendering
    // (used by both dispersion and thin-film iridescence)
    wavelength_nm = 360.0 + (700.0 - 360.0)*rand(rndSeed);
#endif

#ifdef THIN_FILM_ENABLED
    // Thin-film requires spectral rendering: apply CIE spectral weight at path start
    throughput *= xyzToRgb(xyzFit_1931(wavelength_nm)) * SPECTRAL_NORM;
#endif

#ifdef TRANSMISSION_ENABLED
    bool dispersive = false; // whether the spectral weight for dispersion has been applied to this path
#endif

    for (int vertex=0; vertex <= bounces; vertex++)
    {
        // Generate next surface hit, given current vertex pW and current propagation direction dW
        // (where vertex 0 corresponds to the camera position)
        bool surface_hit;
        vec3 pW_next;
        vec3 NsW_next;
        vec3 NgW_next;
        vec3 TsW_next;
        vec3 baryCoord_next;
        int material_next;

        // Check for presence of volume
#ifdef VOLUME_ENABLED
        bool inside_volume            = in_dielectric && maxComponent(current_medium.extinction) > FLT_EPSILON;
        bool inside_scattering_volume = inside_volume && maxComponent(current_medium.albedo) > FLT_EPSILON;
#else
        bool inside_volume = false;
        bool inside_scattering_volume = false;
#endif

        // If not inside a scattering volume, ray proceeds in a straight line to the next surface hit
        if (!inside_scattering_volume)
        {
            // Raycast along current propagation direction dW, from current vertex pW
            surface_hit = trace(pW, dW, HUGE_DIST,
                                pW_next, NsW_next, NgW_next, TsW_next, baryCoord_next, material_next);

#ifdef VOLUME_ENABLED
            // Apply Beer-Lambert law for absorption
            if (surface_hit && inside_volume)
            {
                float ray_length = length(pW_next - pW);
                throughput *= exp(-ray_length * current_medium.extinction);
            }
#endif // VOLUME_ENABLED
        }

#ifdef VOLUME_ENABLED
        // Otherwise volumetric scattering may occur before the next surface hit
        else
        {
            vec3 volume_throughput;
            vec3 dW_next;
            surface_hit = trace_volumetric(pW, dW, rndSeed, current_medium, volume_throughput,
                                           pW_next, dW_next, NsW_next, NgW_next, TsW_next, baryCoord_next, material_next);
            dW = dW_next;
            throughput *= volume_throughput;
        }
#endif // VOLUME_ENABLED

        if (!surface_hit)
        {
            // Ray missed all geometry; add contribution from distant lights
            float misWeightLight = 1.0;
            if (vertex > 0)
            {
                float lightPdf = LiPDF(dW, basis); // surface basis of previous hit
                misWeightLight = powerHeuristic(bsdfPdf_continuation, lightPdf);
            }
            L += throughput * misWeightLight * (sunRadiance(dW) + skyRadiance(dW));
            break; // Ray escapes to infinity, terminate path
        }

        // Terminate at max bounce count (biased)
        if (vertex == bounces)
            break;

        // Update to the next surface vertex.
        // First, compute the normal and thus the local vertex basis:
        pW             = pW_next;
        vec3 NsW       = NsW_next;
        vec3 NgW       = NgW_next;
        vec3 TsW       = TsW_next;
        vec3 baryCoord = baryCoord_next;
        int material   = material_next;

        if (material == MATERIAL_OPENPBR)
        {
            // Orient local shading normal so that it points from the surface interior to the exterior
            if ( (in_dielectric && dot(NsW, dW) < 0.0) ||
                (!in_dielectric && dot(NsW, dW) > 0.0))
                NsW *= -1.0;
        }
        else
        {
            // Otherwise surface is opaque, must be approaching from the exterior
            if (dot(NsW, dW) > 0.0)
                NsW *= -1.0;
        }

        // Align geometric normal into same hemisphere as shading normal
        if (dot(NgW, NsW) < 0.0) NgW *= -1.0;

        // Construct local shading frame
        if (smooth_normals)
        {
            // If the surface is opaque, but the incident ray lies below the hemisphere of the normal,
            // which can occur due to shading normals, apply the "Flipping hack" to prevent artifacts
            // (see Schüßler, "Microfacet-based Normal Mapping for Robust Monte Carlo Path Tracing")
            if (material == MATERIAL_OPENPBR && openpbr_is_opaque() && dot(NsW, dW) > 0.0)
                NsW = 2.0*NgW*dot(NgW, NsW) - NsW;
            basis = makeBasis(NsW, TsW_next, baryCoord);
        }
        else
            basis = makeBasis(NgW, TsW_next, baryCoord);

        vec3 winputW = -dW; // winputW, points *towards* the incident direction (parallel to photon)
        vec3 winputL = worldToLocal(winputW, basis);

        // Skip shading if view direction is nearly tangent to the surface (avoids fireflies with flat normals).
        // NB, winputL.z is negative when hitting the surface from inside the dielectric, so compare the magnitude.
        if (abs(winputL.z) < 1.0e-3) break;

        // Prepare OpenPBR if that material is used at the current vertex
        bool thin_walled = false;
        if (material == MATERIAL_OPENPBR)
        {
            openpbr_prepare(pW, basis, winputL, rndSeed);
            thin_walled = openpbr_is_thinwalled();
        }

        // Sample BSDF for the continuation ray direction
        Volume internal_medium;
        vec3 surface_throughput;
        {
            vec3 woutputL; // points *towards* the outgoing ray direction (opposite to photon)
            vec3 f = sampleBsdf(pW, basis, winputL, rndSeed, material, woutputL, bsdfPdf_continuation, internal_medium);
            vec3 woutputW = localToWorld(woutputL, basis);
            surface_throughput = f / max(PDF_EPSILON, bsdfPdf_continuation) * abs(dot(woutputW, basis.nW));
            // Clamp to prevent fireflies from extreme BSDF values (e.g. grazing microfacets on flat normals)
            float maxComp = maxComponent(surface_throughput);
            if (maxComp > firefly_clamp) surface_throughput *= firefly_clamp / maxComp;
            dW = woutputW; // Update continuation ray direction to the BSDF-sampled direction
        }

        // Add emission from the surface point, if present
        if (material == MATERIAL_OPENPBR)
            L += throughput * evaluateEdf(pW, basis, winputL);

        // Prepare for tracing the direct lighting and continuation rays
        pW += NgW * sign(dot(dW, NgW)) * RAY_OFFSET; // perturb vertex into geometric half-space of scattered ray

        // Check if a transmission between dielectric media has occurred,
        // and update the current_medium and dispersion state accordingly.
        bool transmitted = !thin_walled && (material == MATERIAL_OPENPBR) && (dot(winputW, NgW) * dot(dW, NgW) < 0.0);
        if (transmitted)
        {
#ifdef TRANSMISSION_ENABLED
            {
                // On first transmission into dielectric, apply spectral weight for dispersion
                // (skip if thin-film already applied spectral weight at path start)
                if (transmission_dispersion_scale > 0.0 && !dispersive)
                {
                    dispersive = true;
#ifndef THIN_FILM_ENABLED
                    surface_throughput *= xyzToRgb(xyzFit_1931(wavelength_nm)) * SPECTRAL_NORM;
#endif
                }
            }
#endif // TRANSMISSION_ENABLED

            // Update in_dielectric state
            in_dielectric = !in_dielectric;

#ifdef VOLUME_ENABLED
            // Thus update current medium
            if (in_dielectric)
                current_medium = internal_medium;
            else
                current_medium = exterior_medium;
#endif // VOLUME_ENABLED
        } // transmitted

        // Add direct lighting term at the current surface vertex
        if (!in_dielectric && !transmitted)
        {
            vec3 shadowL, shadowW; // sampled shadow ray direction
            float lightPdf;
            vec3 Li = LiDirect(pW, basis, shadowL, shadowW, lightPdf, rndSeed);
            if (maxComponent(Li) > RADIANCE_EPSILON)
            {
                float bsdfPdf_shadow = PDF_EPSILON;
                vec3 fshadow = evaluateBsdf(pW, basis, winputL, shadowL, material, bsdfPdf_shadow);
                float misWeightLight = powerHeuristic(lightPdf, bsdfPdf_shadow);
                vec3 Ld = misWeightLight * fshadow * abs(dot(shadowW, basis.nW)) * Li / max(PDF_EPSILON, lightPdf);
                float maxLd = maxComponent(Ld);
                if (maxLd > firefly_clamp) Ld *= firefly_clamp / maxLd;
                L += throughput * Ld;
            }
        } // direct lighting

        // Update path continuation throughput
        throughput *= surface_throughput;

        // Russian roulette termination (unbiased)
        if (maxComponent(throughput) < 1.0 && vertex > 1)
        {
            float q = max(0.0, 1.0 - maxComponent(throughput));
            if (rand(rndSeed) < q)
                break;
            throughput /= 1.0 - q;
        }

    } // bounce loop

    gl_FragColor.rgb = L;
    gl_FragColor.a = accumulation_weight; // Implements Monte-Carlo accumulation via alpha blending
}
`,Hy=`precision highp isampler2D;
precision highp usampler2D;
precision highp int;

//////////////////////////////////////////////////////
// varying
//////////////////////////////////////////////////////

varying vec3 vViewPosition;
varying vec3 vWorldPosition;

//////////////////////////////////////////////////////
// camera uniforms
//////////////////////////////////////////////////////

uniform mat4 cameraWorldMatrix;
uniform mat4 invProjectionMatrix;
uniform mat4 invModelMatrix;
uniform vec2 resolution;


//////////////////////////////////////////////////////
// material uniforms
//////////////////////////////////////////////////////

uniform float base_weight;
uniform vec3  base_color;
uniform float base_diffuse_roughness;
uniform float base_metalness;

uniform float specular_weight;
uniform vec3  specular_color;
uniform float specular_roughness;
uniform float specular_anisotropy;
uniform float specular_ior;
uniform float specular_haze;
uniform float specular_haze_spread;
uniform float specular_retroreflectivity;

uniform float transmission_weight;
uniform vec3  transmission_color;
uniform float transmission_depth;
uniform vec3  transmission_scatter;
uniform float transmission_scatter_anisotropy;
uniform float transmission_dispersion_abbe_number;
uniform float transmission_dispersion_scale;

uniform float subsurface_weight;
uniform vec3  subsurface_color;
uniform float subsurface_radius;
uniform vec3  subsurface_radius_scale;
uniform float subsurface_anisotropy;

uniform float coat_weight;
uniform vec3  coat_color;
uniform float coat_roughness;
uniform float coat_anisotropy;
uniform float coat_ior;
uniform float coat_darkening;

uniform float fuzz_weight;
uniform vec3  fuzz_color;
uniform float fuzz_roughness;

uniform float thin_film_weight;
uniform float thin_film_thickness;
uniform float thin_film_ior;

uniform float emission_weight;
uniform float emission_luminance;
uniform vec3  emission_color;

uniform float geometry_opacity;
uniform bool geometry_thin_walled;

//////////////////////////////////////////////////////
// lighting uniforms
//////////////////////////////////////////////////////

uniform float skyPower;
uniform vec3 skyColor;

uniform vec3 sunDir; // in world space
uniform float sunPower;
uniform float sunAngularSize;
uniform vec3 sunColor;
varying vec3 vSunDir;


//////////////////////////////////////////////////////
// useful constants
//////////////////////////////////////////////////////

const float PI                    = 3.141592653589793;
const float RECIPROCAL_PI         = 0.3183098861837907;

// tolerances
const float DENOM_TOLERANCE       = 1.0e-10;
const float PDF_EPSILON           = 1.0e-6;
const float IOR_EPSILON           = 1.0e-5;
const float FLT_EPSILON           = 1.1920929e-7;
const float ALPHA_TOLERANCE       = 1.0e-4;

struct OpenPBRMaterial
{
    float base_weight;
    vec3  base_color;
    float base_diffuse_roughness;
    float base_metalness;
    float specular_weight;
    vec3  specular_color;
    float specular_roughness;
    float specular_anisotropy;
    float specular_ior;
    float specular_haze;
    float specular_haze_spread;
    float specular_retroreflectivity;
    float transmission_weight;
    vec3  transmission_color;
    float transmission_depth;
    vec3  transmission_scatter;
    float transmission_scatter_anisotropy;
    float transmission_dispersion_abbe_number;
    float transmission_dispersion_scale;
    float subsurface_weight;
    vec3  subsurface_color;
    float subsurface_radius;
    vec3  subsurface_radius_scale;
    float subsurface_anisotropy;
    float coat_weight;
    vec3  coat_color;
    float coat_roughness;
    float coat_anisotropy;
    float coat_ior;
    float coat_darkening;
    float fuzz_weight;
    vec3  fuzz_color;
    float fuzz_roughness;
    float thin_film_weight;
    float thin_film_thickness;
    float thin_film_ior;
    float emission_weight;
    float emission_luminance;
    vec3  emission_color;
    float geometry_opacity;
    bool geometry_thin_walled;
};

void openpbr_init_material(inout OpenPBRMaterial M)
{
    M.base_weight                         = base_weight;
    M.base_color                          = base_color;
    M.base_diffuse_roughness              = base_diffuse_roughness;
    M.base_metalness                      = base_metalness;
    M.specular_weight                     = specular_weight;
    M.specular_color                      = specular_color;
    M.specular_roughness                  = specular_roughness;
    M.specular_anisotropy                 = specular_anisotropy;
    M.specular_ior                        = specular_ior;
    M.specular_haze                       = specular_haze;
    M.specular_haze_spread                = specular_haze_spread;
    M.specular_retroreflectivity          = specular_retroreflectivity;
    M.transmission_weight                 = transmission_weight;
    M.transmission_color                  = transmission_color;
    M.transmission_depth                  = transmission_depth;
    M.transmission_scatter                = transmission_scatter;
    M.transmission_scatter_anisotropy     = transmission_scatter_anisotropy;
    M.transmission_dispersion_abbe_number = transmission_dispersion_abbe_number;
    M.transmission_dispersion_scale       = transmission_dispersion_scale;
    M.subsurface_weight                   = subsurface_weight;
    M.subsurface_color                    = subsurface_color;
    M.subsurface_radius                   = subsurface_radius;
    M.subsurface_radius_scale             = subsurface_radius_scale;
    M.subsurface_anisotropy               = subsurface_anisotropy;
    M.coat_weight                         = coat_weight;
    M.coat_color                          = coat_color;
    M.coat_roughness                      = coat_roughness;
    M.coat_anisotropy                     = coat_anisotropy;
    M.coat_ior                            = coat_ior;
    M.coat_darkening                      = coat_darkening;
    M.fuzz_weight                         = fuzz_weight;
    M.fuzz_color                          = fuzz_color;
    M.fuzz_roughness                      = fuzz_roughness;
    M.thin_film_weight                    = thin_film_weight;
    M.thin_film_thickness                 = thin_film_thickness;
    M.thin_film_ior                       = thin_film_ior;
    M.emission_weight                     = emission_weight;
    M.emission_luminance                  = emission_luminance;
    M.emission_color                      = emission_color;
    M.geometry_opacity                    = geometry_opacity;
    M.geometry_thin_walled                = geometry_thin_walled;
}

/////////////////////////////////////////////////////////////////////////
// Transforms and math utils
/////////////////////////////////////////////////////////////////////////

struct Basis
{
    // right-handed coordinate system
    vec3 nW; // aligned with the z-axis in local space
    vec3 tW; // aligned with the x-axis in local space
    vec3 bW; // aligned with the y-axis in local space
};

#define sqr(x) ((x)*(x))

vec3 safe_normalize(in vec3 N)
{
    float l = length(N);
    return N/max(l, DENOM_TOLERANCE);
}

vec3 normalToTangent(in vec3 N)
{
    vec3 T;
    if (abs(N.z) < abs(N.x))
        T = vec3(N.z, 0.0, -N.x);
    else
        T = vec3(0.0, N.z, -N.y);
    T = safe_normalize(T);
    return T;
}

Basis makeBasis(in vec3 nW)
{
    Basis basis;
    basis.nW = safe_normalize(nW);
    basis.tW = normalToTangent(nW);
    basis.bW = cross(basis.nW, basis.tW);
    return basis;
}

vec3 worldToLocal(in vec3 vWorld, in Basis basis)
{
    return vec3( dot(vWorld, basis.tW),
                 dot(vWorld, basis.bW),
                 dot(vWorld, basis.nW) );
}

// V is assumed to be in local (+Z) space.
mat3 orthonormal_basis_ltc(vec3 V)
{
    float lenSqr = dot(V.xy, V.xy);
    vec3 X = lenSqr > 0.0 ? vec3(V.x, V.y, 0.0) * inversesqrt(lenSqr) : vec3(1, 0, 0);
    vec3 Y = vec3(-X.y, X.x, 0.0); // cross(N, X)
    return mat3(X, Y, vec3(0, 0, 1));
}

vec2 fibonacci_lattice(int n, int num_samples)
{
    // provides a stratified, evenly distributed quasi-random set of num_samples points in the 2d unit square
    const float phi = 1.6180339887498948;
    return vec2((float(n) + 0.5) / float(num_samples), fract((float(n) + 1.0) * phi));
}

/////////////////////////////////////////////////////////////////////////
// Microfacet & Fresnel math
/////////////////////////////////////////////////////////////////////////

vec3 FresnelSchlick(vec3 F0, float mu)
{
    return F0 + pow(1.0 - mu, 5.0)*(vec3(1.0) - F0);
}

// PR #256 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/256):
// Clamp result to [0, 1] to prevent negative values from F82 tint
vec3 FresnelConductorF82(float mu, vec3 F0, vec3 F82)
{
    const float mu_bar = 1.0/7.0;
    const float denom = mu_bar * pow(1.0 - mu_bar, 6.0);
    vec3 Fschlick_bar = FresnelSchlick(F0, mu_bar);
    vec3 Fschlick     = FresnelSchlick(F0, mu);
    return clamp(Fschlick - mu * pow(1.0 - mu, 6.0) * (vec3(1.0) - F82) * Fschlick_bar / denom, vec3(0.0), vec3(1.0));
}

// Dielectric Fresnel factor.
// mui     = magnitude of the cosine of the incident ray angle to the micronormal
// eta_ti  = ratio et/ei of the transmitted IOR (et) and incident IOR (ei)
// Outputs vec2(rs, rp), the amplitudes of the S, P polarized reflection (where squared amplitudes give reflectance).
vec2 FresnelDielectricPolarizations(float mui, float eta_ti)
{
    float mut2 = sqr(eta_ti) - (1.0 - sqr(mui));
    if (mut2 <= 0.0) return vec2(1.0, 1.0); // (total internal reflection)
    float mut = sqrt(mut2) / eta_ti;
    float rs = (mui - eta_ti*mut) / (mui + eta_ti*mut);
    float rp = (mut - eta_ti*mui) / (mut + eta_ti*mui);
    return vec2(rs, rp);
}

// mui     = magnitude of the cosine of the incident ray angle to the micronormal
// eta_ti  = ratio et/ei of the transmitted IOR (et) and incident IOR (ei)
float FresnelDielectricReflectance(in float mui, in float eta_ti)
{
    // assuming unpolarized incident light
    vec2 r = FresnelDielectricPolarizations(mui, eta_ti);
    return 0.5*dot(r, r);
}

// Dielectric Fresnel factor, at normal incidence.
float FresnelDielectricReflectanceNormal(float eta_ti)
{
    float etamo = eta_ti - 1.0;
    float etapo = eta_ti + 1.0;
    return sqr(etamo)/sqr(etapo);
}

// PR #247 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/247):
// specular_weight (>= 0) modulates the Fresnel F0 linearly, without disturbing refraction (decoupled IOR)
float FresnelDielectricReflectanceModulated(in float mui, in float eta_ti, in float specular_weight)
{
    float etam1 = eta_ti - 1.0;
    float etam1sqr = sqr(etam1);
    if (etam1sqr < FLT_EPSILON) return 0.0;
    if (specular_weight != 1.0)
    {
        // Compute modified IOR ratio (modulates F0 by specular_weight)
        float F0 = etam1sqr / sqr(1.0+eta_ti);
        float epsilon = sign(etam1) * sqrt(clamp(specular_weight * F0, 0.0, 1.0));
        float eta_ti_prime = (1.0 + epsilon) / max(1.0 - epsilon, DENOM_TOLERANCE);

        if (eta_ti_prime >= 1.0) // (No TIR possible)
        {
            // Directly use modulated IOR
            return FresnelDielectricReflectance(mui, eta_ti_prime);
        }
        else
        {
            // TIR is possible - use Stokes reciprocity to maintain energy conservation
            // Check for TIR using the *unmodified* IOR (refraction direction unchanged)
            float mu2_t = 1.0 - (1.0 - sqr(mui))/sqr(eta_ti);
            if (mu2_t <= 0.0)
                return 1.0; // (TIR occurs)
            // Use "squeezed" Fresnel curve at the refracted angle with modulated IOR
            float mu_t = sqrt(mu2_t);
            return FresnelDielectricReflectance(mu_t, 1.0/eta_ti_prime);
        }
    }
    return FresnelDielectricReflectance(mui, eta_ti);
}

float FresnelDielectricReflectanceAverage(float eta)
{
    // Hemispherical albedo of dielectric Fresnel
    if (eta < 1.03)
        return (eta - 1.0)/3.0; // limiting formula at low eta, accurate to < 0.2%
    // exact formula (from d'Eon's Hitchhiker's Guide)
    float etapo = eta + 1.0; float etamo = eta - 1.0;
    float f_perp = 8.0/3.0*(etapo-0.5)/sqr(etapo);
    float eta2 = sqr(eta); float eta3 = eta*eta2;
    float eta2po = eta2 + 1.0; float eta2po2 = sqr(eta2po); float eta2po3 = eta2po2*eta2po;
    float eta2mo = eta2 - 1.0; float eta2mo2 = sqr(eta2mo);
    float f_para = 2.0*eta2*(2.0*eta*(eta2+2.0*eta-1.0)/(eta2po2*eta2mo) - eta2po*log(eta)/eta2mo2 + eta2mo2*log(eta*etapo/etamo)/eta2po3);
    return 1.0 - 0.5*(f_perp + f_para);
}

// Given the direction (wt) of a light beam transmitted through a plane dielectric interface
// with the given normal (n) in any orientation, and the ratio eta_ti_photon = nt/ni of the transmitted IOR (nt) and incident IOR (ni),
// compute the direction of the incident light beam (wi). Returns false if no such beam exists, due to total internal reflection.
bool FresnelDielectricRefraction(in vec3 n, in float eta_ti_photon, in vec3 wt, inout vec3 wi)
{
    float wtn = dot(wt, n);
    float disciminant = 1.0 - sqr(eta_ti_photon)*(1.0 - sqr(wtn));
    if (disciminant < 0.0) return false;
    wi = eta_ti_photon*wt - n*sign(wtn)*(eta_ti_photon*abs(wtn) - sqrt(disciminant));
    return true;
}

float ggx_ndf_eval(in vec3 m, in vec2 alpha)
{
    // Evaluate the anisotropic GGX NDF
    float Ddenom = PI * alpha.x * alpha.y * sqr(sqr(m.x/alpha.x) + sqr(m.y/alpha.y) + sqr(m.z));
    return 1.0 / max(Ddenom, DENOM_TOLERANCE);
}

// GGX NDF sampling routine, as described in
//  "Sampling Visible GGX Normals with Spherical Caps", Dupuy et al., HPG 2023.
// NB, this assumes V is in the +z hemisphere, and returns a sampled micronormal in that hemisphere.
vec3 ggx_ndf_sample(in vec3 V, in vec2 alpha, in vec2 xi)
{
    // Transform the view direction to the hemisphere configuration.
    V = normalize(vec3(V.xy * alpha, V.z));
    // Sample a spherical cap in (-V.z, 1].
    float phi = 2.0 * PI * xi.x;
    float z = (1.0 - xi.y) * (1.0 + V.z) - V.z;
    float sinTheta = sqrt(clamp(1.0 - z * z, 0.0, 1.0));
    float x = sinTheta * cos(phi);
    float y = sinTheta * sin(phi);
    vec3 c = vec3(x, y, z);
    // Compute the microfacet normal.
    vec3 H = c + V;
    // Transform the microfacet normal back to the ellipsoid configuration.
    H = normalize(vec3(H.xy * alpha, H.z));
    return H;
}

float ggx_lambda(in vec3 V, in vec2 alpha)
{
    return (-1.0 + sqrt(1.0 + (sqr(alpha.x*V.x) + sqr(alpha.y*V.y))/sqr(V.z))) / 2.0;
}

float ggx_G1(in vec3 V, in vec2 alpha)
{
    if (abs(V.z) < FLT_EPSILON) return 0.0;
    return 1.0 / (1.0 + ggx_lambda(V, alpha));
}

// Height-correlated form of GGX shadowing-masking function
float ggx_G2(in vec3 V, in vec3 L, in vec2 alpha)
{
    if (abs(V.z) < FLT_EPSILON || abs(L.z) < FLT_EPSILON) return 0.0;
    return 1.0 / (1.0 + ggx_lambda(V, alpha) + ggx_lambda(L, alpha));
}


#ifdef THIN_FILM_ENABLED

///////////////////////////////////////////////////////////////////////
// Thin-film iridescence via per-channel Airy summation
//
// Reference: Kutz & Portsmouth, "Thin-Film Iridescence via Complex Arithmetic"
//
// Evaluates at 3 fixed wavelengths (R=700nm, G=546.1nm, B=435.8nm).
///////////////////////////////////////////////////////////////////////

// Complex arithmetic (complex numbers as vec2(real, imag))
vec2 cx(float r, float i)              { return vec2(r, i); }
vec2 cx_mul(in vec2 a, in vec2 b)      { return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x); }
vec2 cx_conj(in vec2 z)                { return vec2(z.x, -z.y); }
float cx_abs2(in vec2 z)               { return z.x*z.x + z.y*z.y; }
vec2 cx_div(in vec2 a, in vec2 b)      { return cx_mul(a, cx_conj(b)) / max(cx_abs2(b), 1e-30); }
vec2 cx_exp(in vec2 z)                 { return exp(z.x) * vec2(cos(z.y), sin(z.y)); }

vec2 cx_sqrt(in vec2 z)
{
    float r = length(z);
    if (r < 1e-30) return vec2(0.0);
    float half_angle = 0.5 * atan(z.y, z.x);
    return sqrt(r) * vec2(cos(half_angle), sin(half_angle));
}

// Gulbrandsen mapping: F0 + edge-tint -> (n, k) for conductor IOR
void GulbrandsenMapping(in vec3 F0, in vec3 edgetint,
                        inout vec3 n, inout vec3 k)
{
   vec3 r = clamp(F0, 0.0, 0.99);
   vec3 g = edgetint;
   vec3 r_sqrt = sqrt(r);
   vec3 n_min = (vec3(1.0) -      r) / (vec3(1.0) +      r);
   vec3 n_max = (vec3(1.0) + r_sqrt) / (vec3(1.0) - r_sqrt);
   n = mix(n_max, n_min, g);
   vec3 k2 = (sqr(n + vec3(1.0)) * r - sqr(n - vec3(1.0))) / (vec3(1.0) - r);
   k2 = max(vec3(0), k2);
   k = sqrt(k2);
}

// Step 1: Complex Snell's law with branch selection: Im(n_t * cos_t) >= 0
vec2 tf_cos_refracted(in vec2 cos_i, in vec2 n_i, in vec2 n_t)
{
    vec2 sin_i_sq = cx(1.0, 0.0) - cx_mul(cos_i, cos_i);
    vec2 ratio = cx_div(n_i, n_t);
    vec2 sin_t_sq = cx_mul(cx_mul(ratio, ratio), sin_i_sq);
    vec2 cos_t = cx_sqrt(cx(1.0, 0.0) - sin_t_sq);
    if (cx_mul(n_t, cos_t).y < 0.0) cos_t = -cos_t;
    return cos_t;
}

// Step 2: Complex Fresnel amplitude coefficients (unified for all media)
void tf_fresnel(in vec2 cos_i, in vec2 cos_t, in vec2 n_i, in vec2 n_t,
                out vec2 r_s, out vec2 r_p, out vec2 t_s, out vec2 t_p)
{
    vec2 ni_ci = cx_mul(n_i, cos_i);
    vec2 nt_ct = cx_mul(n_t, cos_t);
    vec2 ni_ct = cx_mul(n_i, cos_t);
    vec2 nt_ci = cx_mul(n_t, cos_i);

    r_s = cx_div(ni_ci - nt_ct, ni_ci + nt_ct);
    t_s = cx_div(2.0 * ni_ci,   ni_ci + nt_ct);
    r_p = cx_div(nt_ci - ni_ct, nt_ci + ni_ct);
    t_p = cx_div(2.0 * ni_ci,   nt_ci + ni_ct);
}

// 6-step Airy summation at a single wavelength
float tf_thin_film_R(float cos_1, float n_1, float n_2, in vec2 n_3, float d, float lambda)
{
    vec2 cn1 = cx(n_1, 0.0);
    vec2 cn2 = cx(n_2, 0.0);

    // Step 1: Snell's law
    vec2 cos_2 = tf_cos_refracted(cx(cos_1, 0.0), cn1, cn2);
    vec2 cos_3 = tf_cos_refracted(cos_2, cn2, n_3);

    // Step 2: Fresnel at both interfaces
    vec2 r12_s, r12_p, t12_s, t12_p;
    tf_fresnel(cx(cos_1, 0.0), cos_2, cn1, cn2, r12_s, r12_p, t12_s, t12_p);

    vec2 r23_s, r23_p, t23_s, t23_p;
    tf_fresnel(cos_2, cos_3, cn2, n_3, r23_s, r23_p, t23_s, t23_p);

    // Step 3: Reciprocity for 2->1
    vec2 r21_s = -r12_s;
    vec2 r21_p = -r12_p;
    vec2 ratio = cx_div(cx_mul(cn2, cos_2), cx_mul(cn1, cx(cos_1, 0.0)));
    vec2 t21_s = cx_mul(t12_s, ratio);
    vec2 t21_p = cx_mul(t12_p, ratio);

    // Step 4: Round-trip phase shift
    vec2 delta = (4.0 * PI * n_2 * d / lambda) * cos_2;
    vec2 phi = cx_exp(cx(-delta.y, delta.x));

    // Step 5: Airy summation
    vec2 denom_s = cx(1.0, 0.0) - cx_mul(r21_s, cx_mul(r23_s, phi));
    vec2 numer_s = cx_mul(t12_s, cx_mul(r23_s, cx_mul(t21_s, phi)));
    vec2 r_s = r12_s + cx_div(numer_s, denom_s);

    vec2 denom_p = cx(1.0, 0.0) - cx_mul(r21_p, cx_mul(r23_p, phi));
    vec2 numer_p = cx_mul(t12_p, cx_mul(r23_p, cx_mul(t21_p, phi)));
    vec2 r_p = r12_p + cx_div(numer_p, denom_p);

    // Step 6: Power reflectance (unpolarized)
    float R = 0.5 * (cx_abs2(r_s) + cx_abs2(r_p));
    return clamp(R, 0.0, 1.0);
}

// Per-channel thin-film: evaluate at R=700nm, G=546.1nm, B=435.8nm
vec3 FresnelThinFilmOverDielectric(float mui, const in OpenPBRMaterial pbr)
{
    float n_ext = mix(1.0, pbr.coat_ior, pbr.coat_weight);
    vec2 cn3 = cx(pbr.specular_ior, 0.0);
    return vec3(
        tf_thin_film_R(mui, n_ext, pbr.thin_film_ior, cn3, pbr.thin_film_thickness, 700.0),
        tf_thin_film_R(mui, n_ext, pbr.thin_film_ior, cn3, pbr.thin_film_thickness, 546.1),
        tf_thin_film_R(mui, n_ext, pbr.thin_film_ior, cn3, pbr.thin_film_thickness, 435.8)
    );
}

vec3 FresnelThinFilmOverConductor(float mui, const in OpenPBRMaterial pbr)
{
    float n_ext = mix(1.0, pbr.coat_ior, pbr.coat_weight);
    vec3 n_c, k_c;
    GulbrandsenMapping(pbr.base_weight * pbr.base_color, pbr.specular_color, n_c, k_c);
    return vec3(
        tf_thin_film_R(mui, n_ext, pbr.thin_film_ior, cx(n_c.r, k_c.r), pbr.thin_film_thickness, 700.0),
        tf_thin_film_R(mui, n_ext, pbr.thin_film_ior, cx(n_c.g, k_c.g), pbr.thin_film_thickness, 546.1),
        tf_thin_film_R(mui, n_ext, pbr.thin_film_ior, cx(n_c.b, k_c.b), pbr.thin_film_thickness, 435.8)
    );
}

#endif // THIN_FILM_ENABLED


///////////////////////////////////////////////////////////////////////
// Fuzz BRDF
///////////////////////////////////////////////////////////////////////

// Gaussian fit to directional albedo table.
float zeltner_sheen_dir_albedo(float x, float y)
{
    float s = y*(0.0206607 + 1.58491*y)/(0.0379424 + y*(1.32227 + y));
    float m = y*(-0.193854 + y*(-1.14885 + y*(1.7932 - 0.95943*y*y)))/(0.046391 + y);
    float o = y*(0.000654023 + (-0.0207818 + 0.119681*y)*y)/(1.26264 + y*(-1.92021 + y));
    return exp(-0.5*sqr((x - m)/s))/(s*sqrt(2.0*PI)) + o;
}

// Rational fits to LTC matrix coefficients.
float zeltner_sheen_ltc_aInv(float x, float y)
{
    return (2.58126*x + 0.813703*y)*y/(1.0 + 0.310327*x*x + 2.60994*x*y);
}
float zeltner_sheen_ltc_bInv(float x, float y)
{
    return sqrt(1.0 - x)*(y - 1.0)*y*y*y/(0.0000254053 + 1.71228*x - 1.71506*x*y + 1.34174*y*y);
}

vec3 fuzz_brdf_evaluate(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    float NdotV = min(V.z, 1.0);
    float r = clamp(pbr.fuzz_roughness, 0.01, 1.0); // Clamp to the range of the original impl.
    mat3 toLTC = transpose(orthonormal_basis_ltc(V));
    vec3 w = toLTC * L;

    // Transform w to original configuration (clamped cosine).
    //                 |aInv    0 bInv|
    // wo = M^-1 . w = |   0 aInv    0| . w
    //                 |   0    0    1|
    float aInv = zeltner_sheen_ltc_aInv(NdotV, r);
    float bInv = zeltner_sheen_ltc_bInv(NdotV, r);
    vec3 wo = vec3(aInv*w.x + bInv*w.z, aInv * w.y, w.z);
    float lenSqr = dot(wo, wo);

    // D(w) = Do(M^-1.w / ||M^-1.w||) . |M^-1| / ||M^-1.w||^3
    //      = Do(M^-1.w) . |M^-1| / ||M^-1.w||^4
    //      = Do(wo) . |M^-1| / dot(wo, wo)^2
    //      = Do(wo) . aInv^2 / dot(wo, wo)^2
    //      = Do(wo) . (aInv / dot(wo, wo))^2
    float jacobian = sqr(aInv / lenSqr);
    float pdfL = max(wo.z, 0.0) * RECIPROCAL_PI * jacobian;
    float albedo = zeltner_sheen_dir_albedo(NdotV, r);
    float NdotL = max(abs(L.z), FLT_EPSILON);
    return pbr.fuzz_color * albedo * pdfL / NdotL;
}

vec3 fuzz_brdf_albedo(in vec3 V, const in OpenPBRMaterial pbr)
{
    return vec3(zeltner_sheen_dir_albedo(V.z, pbr.fuzz_roughness));
}


///////////////////////////////////////////////////////////////////////
// coat/specular dielectric BRDFs
///////////////////////////////////////////////////////////////////////

struct DielectricBSDFParams
{
    float eta_ie;        // internal/external IOR ratio
    vec2 alpha;          // alpha roughnesses
    float specular_weight; // for modulated Fresnel
};

vec3 dielectric_brdf_evaluate(in vec3 V, in vec3 L, const in DielectricBSDFParams P)
{
    vec3 H = normalize(V + L); // Micronormal
    if (dot(H, V) < 0.0 || dot(H, L) < 0.0)
        return vec3(0.0); // Discard backfacing microfacets
    float F = FresnelDielectricReflectanceModulated(abs(dot(V, H)), P.eta_ie, P.specular_weight); // Dielectric Fresnel with decoupled IOR
    float D = ggx_ndf_eval(H, P.alpha); // NDF
    float G2 = ggx_G2(V, L, P.alpha); // Shadowing-masking term
    float J = 1.0 / max(4.0 * abs(V.z) * abs(L.z), DENOM_TOLERANCE); // Jacobian of half-direction mapping
    float f = F * D * G2 * J;
    return vec3(f);
}

vec3 dielectric_brdf_albedo(in vec3 V, const in DielectricBSDFParams P)
{
    // Approximate albedo via (deterministic) Monte-Carlo sampling:
    const int num_samples = 16;
    float albedo = 0.0;
    for (int n=0; n<num_samples; ++n)
    {
        vec2 xi = fibonacci_lattice(n, num_samples);
        vec3 L = ggx_ndf_sample(V, P.alpha, xi);
        float G2 = ggx_G2(V, L, P.alpha);
        float G1 = ggx_G1(V, P.alpha);
        vec3 H = normalize(V + L);
        float F = FresnelDielectricReflectanceModulated(abs(dot(V, H)), P.eta_ie, P.specular_weight);
        albedo += F * G2 /  max(G1, DENOM_TOLERANCE);
    }
    albedo /= float(num_samples);
    return clamp(vec3(albedo), vec3(0.0), vec3(1.0));
}

vec2 coat_ndf_roughnesses(const in OpenPBRMaterial pbr)
{
    float alpha_x = max(ALPHA_TOLERANCE, sqr(pbr.coat_roughness) * sqrt(2.0/(1.0 + sqr(1.0 - pbr.coat_anisotropy))));
    float alpha_y = max(ALPHA_TOLERANCE, (1.0 - pbr.coat_anisotropy) * alpha_x);
    return vec2(alpha_x, alpha_y);
}

vec3 coat_brdf_evaluate(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    DielectricBSDFParams P;
    P.eta_ie = pbr.coat_ior; // (assuming here that ambient IOR is 1)
    P.alpha  = coat_ndf_roughnesses(pbr);
    P.specular_weight = 1.0; // coat is not affected by specular_weight
    return dielectric_brdf_evaluate(V, L, P);
}

vec3 coat_brdf_albedo(in vec3 V, const in OpenPBRMaterial pbr)
{
    DielectricBSDFParams P;
    P.eta_ie = pbr.coat_ior; // (assuming here that ambient IOR is 1)
    P.alpha  = coat_ndf_roughnesses(pbr);
    P.specular_weight = 1.0; // coat is not affected by specular_weight
    return dielectric_brdf_albedo(V, P);
}

float specular_brdf_ior_ratio(const in OpenPBRMaterial pbr)
{
    // Compute base IOR ratio at specular boundary, accounting for coat
    // (but not yet applying specular_weight modulation - that happens in Fresnel evaluation)
    float eta_sc = pbr.specular_ior / pbr.coat_ior;
    if (eta_sc < 1.0) eta_sc = 1.0/eta_sc; // (flip spec/coat IOR ratio if needed to keep it > 1, to correct for refraction in coat)
    return mix(pbr.specular_ior, eta_sc, coat_weight); // (assuming here that ambient IOR is 1)
}

float specular_ior_modulated(const in OpenPBRMaterial pbr)
{
    // Compute physical IOR of base dielectric, according to specular_weight modulation
    float eta_s = pbr.specular_ior;
    float F_s = sqr((eta_s - 1.0)/(eta_s + 1.0)); // Fresnel at normal incidence
    float tmp = min(1.0, sign(eta_s - 1.0) * sqrt(clamp(pbr.specular_weight * F_s, 0.0, 1.0)));
    return (1.0 + tmp) / max(1.0 - tmp, DENOM_TOLERANCE); // modulated IOR ratio
}

vec2 specular_ndf_roughnesses(const in OpenPBRMaterial pbr)
{
    float alpha_x = max(ALPHA_TOLERANCE, sqr(pbr.specular_roughness) * sqrt(2.0/(1.0 + sqr(1.0 - pbr.specular_anisotropy))));
    float alpha_y = max(ALPHA_TOLERANCE, (1.0 - pbr.specular_anisotropy) * alpha_x);
    return vec2(alpha_x, alpha_y);
}

// PR #254 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/254): specular haze (dual-lobe NDF)
#ifdef HAZE_ENABLED
vec2 specular_haze_ndf_roughnesses(const in OpenPBRMaterial pbr)
{
    float r_haze = mix(pbr.specular_roughness, 1.0, pbr.specular_haze_spread);
    float alpha_x = max(ALPHA_TOLERANCE, sqr(r_haze) * sqrt(2.0/(1.0 + sqr(1.0 - pbr.specular_anisotropy))));
    float alpha_y = max(ALPHA_TOLERANCE, (1.0 - pbr.specular_anisotropy) * alpha_x);
    return vec2(alpha_x, alpha_y);
}
#endif

vec3 specular_brdf_evaluate_impl(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
#ifdef THIN_FILM_ENABLED
    if (pbr.thin_film_weight > 0.0)
    {
        vec3 H = normalize(V + L);
        if (dot(H, V) < 0.0 || dot(H, L) < 0.0) return vec3(0.0);
        float cos_h = abs(dot(V, H));
        vec3 F_film = FresnelThinFilmOverDielectric(cos_h, pbr);
        float F_nofilm = FresnelDielectricReflectanceModulated(cos_h, specular_brdf_ior_ratio(pbr), pbr.specular_weight);
        vec3 F = mix(vec3(F_nofilm), F_film, pbr.thin_film_weight);
        vec2 alpha = specular_ndf_roughnesses(pbr);
        float D = ggx_ndf_eval(H, alpha);
        float G2 = ggx_G2(V, L, alpha);
        float DG2 = D * G2;
#ifdef HAZE_ENABLED
        if (pbr.specular_haze > 0.0)
        {
            vec2 alpha_h = specular_haze_ndf_roughnesses(pbr);
            float D_h = ggx_ndf_eval(H, alpha_h);
            float G2_h = ggx_G2(V, L, alpha_h);
            DG2 = mix(DG2, D_h * G2_h, pbr.specular_haze);
        }
#endif
        float J = 1.0 / max(4.0 * abs(V.z) * abs(L.z), DENOM_TOLERANCE);
        return F * DG2 * J;
    }
#endif
    DielectricBSDFParams P;
    P.eta_ie = specular_brdf_ior_ratio(pbr);
    P.alpha  = specular_ndf_roughnesses(pbr);
    P.specular_weight = pbr.specular_weight;
    vec3 f = dielectric_brdf_evaluate(V, L, P);
#ifdef HAZE_ENABLED
    if (pbr.specular_haze > 0.0)
    {
        P.alpha = specular_haze_ndf_roughnesses(pbr);
        vec3 f_h = dielectric_brdf_evaluate(V, L, P);
        f = mix(f, f_h, pbr.specular_haze);
    }
#endif
    return f;
}

vec3 specular_brdf_albedo_impl(in vec3 V, const in OpenPBRMaterial pbr)
{
#ifdef THIN_FILM_ENABLED
    if (pbr.thin_film_weight > 0.0)
    {
        vec2 alpha = specular_ndf_roughnesses(pbr);
        float eta_ie = specular_brdf_ior_ratio(pbr);
        const int num_samples = 16;
        vec3 albedo = vec3(0.0);
        for (int n=0; n<num_samples; ++n)
        {
            vec2 xi = fibonacci_lattice(n, num_samples);
            vec3 L = ggx_ndf_sample(V, alpha, xi);
            float G2 = ggx_G2(V, L, alpha);
            float G1 = ggx_G1(V, alpha);
            vec3 H = normalize(V + L);
            float cos_h = abs(dot(V, H));
            vec3 F_film = FresnelThinFilmOverDielectric(cos_h, pbr);
            float F_nofilm = FresnelDielectricReflectanceModulated(cos_h, eta_ie, pbr.specular_weight);
            vec3 F = mix(vec3(F_nofilm), F_film, pbr.thin_film_weight);
            float ratio = G2 / max(G1, DENOM_TOLERANCE);
#ifdef HAZE_ENABLED
            if (pbr.specular_haze > 0.0)
            {
                vec2 alpha_h = specular_haze_ndf_roughnesses(pbr);
                float G2_h = ggx_G2(V, L, alpha_h);
                float G1_h = ggx_G1(V, alpha_h);
                float ratio_h = G2_h / max(G1_h, DENOM_TOLERANCE);
                ratio = mix(ratio, ratio_h, pbr.specular_haze);
            }
#endif
            albedo += F * ratio;
        }
        albedo /= float(num_samples);
        return clamp(albedo, vec3(0.0), vec3(1.0));
    }
#endif
    DielectricBSDFParams P;
    P.eta_ie = specular_brdf_ior_ratio(pbr);
    P.alpha  = specular_ndf_roughnesses(pbr);
    P.specular_weight = pbr.specular_weight;
    vec3 albedo = dielectric_brdf_albedo(V, P);
#ifdef HAZE_ENABLED
    if (pbr.specular_haze > 0.0)
    {
        P.alpha = specular_haze_ndf_roughnesses(pbr);
        vec3 albedo_h = dielectric_brdf_albedo(V, P);
        albedo = mix(albedo, albedo_h, pbr.specular_haze);
    }
#endif
    return albedo;
}

// PR #255: specular retroreflectivity wrappers
vec3 specular_brdf_evaluate(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    vec3 f = specular_brdf_evaluate_impl(V, L, pbr);
#ifdef RETRO_ENABLED
    if (pbr.specular_retroreflectivity > 0.0)
    {
        vec3 V_retro = vec3(-V.x, -V.y, V.z);
        vec3 f_retro = specular_brdf_evaluate_impl(V_retro, L, pbr);
        f = mix(f, f_retro, pbr.specular_retroreflectivity);
    }
#endif
    return f;
}

vec3 specular_brdf_albedo(in vec3 V, const in OpenPBRMaterial pbr)
{
    vec3 a = specular_brdf_albedo_impl(V, pbr);
#ifdef RETRO_ENABLED
    if (pbr.specular_retroreflectivity > 0.0)
    {
        vec3 V_retro = vec3(-V.x, -V.y, V.z);
        vec3 a_retro = specular_brdf_albedo_impl(V_retro, pbr);
        a = mix(a, a_retro, pbr.specular_retroreflectivity);
    }
#endif
    return a;
}


///////////////////////////////////////////////////////////////////////
// Metal BRDF
///////////////////////////////////////////////////////////////////////

vec3 metal_brdf_evaluate_impl(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    vec3 H = normalize(V + L); // Micronormal
    vec3 F0  = pbr.base_weight * pbr.base_color;
    vec3 F82 = pbr.specular_color;
    vec3 F;
#ifdef THIN_FILM_ENABLED
    if (pbr.thin_film_weight > 0.0)
    {
        float cos_h = abs(dot(V, H));
        vec3 F_film = FresnelThinFilmOverConductor(cos_h, pbr);
        vec3 F_nofilm = FresnelConductorF82(cos_h, F0, F82);
        F = mix(F_nofilm, F_film, pbr.thin_film_weight);
    }
    else
#endif
    F = FresnelConductorF82(abs(dot(V, H)), F0, F82);
    vec2 alpha = specular_ndf_roughnesses(pbr);
    float D = ggx_ndf_eval(H, alpha); // NDF
    float G2 = ggx_G2(V, L, alpha); // Shadowing-masking term
    float DG2 = D * G2;
#ifdef HAZE_ENABLED
    if (pbr.specular_haze > 0.0)
    {
        vec2 alpha_h = specular_haze_ndf_roughnesses(pbr);
        float D_h = ggx_ndf_eval(H, alpha_h);
        float G2_h = ggx_G2(V, L, alpha_h);
        DG2 = mix(DG2, D_h * G2_h, pbr.specular_haze);
    }
#endif
    float J = 1.0 / max(4.0 * abs(V.z) * abs(L.z), DENOM_TOLERANCE); // Jacobian of half-direction mapping
    vec3 f = min(vec3(1.0), pbr.specular_weight*F) * DG2 * J;
    return f;
}

vec3 metal_brdf_albedo_impl(in vec3 V, const in OpenPBRMaterial pbr)
{
    // Approximate albedo via (deterministic) Monte-Carlo sampling:
    const int num_samples = 16;
    vec2 alpha = specular_ndf_roughnesses(pbr);
    vec3 albedo = vec3(0.0);
    for (int n=0; n<num_samples; ++n)
    {
        vec2 xi = fibonacci_lattice(n, num_samples);
        vec3 L = ggx_ndf_sample(V, alpha, xi);
        float G2 = ggx_G2(V, L, alpha);
        float G1 = ggx_G1(V, alpha);
        vec3 H = normalize(V + L);
        vec3 F0  = pbr.base_weight * pbr.base_color;
        vec3 F82 = pbr.specular_color;
        vec3 F;
#ifdef THIN_FILM_ENABLED
        if (pbr.thin_film_weight > 0.0)
        {
            float cos_h = abs(dot(V, H));
            vec3 F_film = FresnelThinFilmOverConductor(cos_h, pbr);
            vec3 F_nofilm = FresnelConductorF82(cos_h, F0, F82);
            F = mix(F_nofilm, F_film, pbr.thin_film_weight);
        }
        else
#endif
        F = FresnelConductorF82(abs(dot(V, H)), F0, F82);
        float ratio = G2 / max(G1, DENOM_TOLERANCE);
#ifdef HAZE_ENABLED
        if (pbr.specular_haze > 0.0)
        {
            vec2 alpha_h = specular_haze_ndf_roughnesses(pbr);
            float G2_h = ggx_G2(V, L, alpha_h);
            float G1_h = ggx_G1(V, alpha_h);
            ratio = mix(ratio, G2_h / max(G1_h, DENOM_TOLERANCE), pbr.specular_haze);
        }
#endif
        albedo += pbr.specular_weight*F * ratio;
    }
    albedo /= float(num_samples);
    return clamp(albedo, vec3(0.0), vec3(1.0));
}

// PR #255: metal retroreflectivity wrappers
vec3 metal_brdf_evaluate(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    vec3 f = metal_brdf_evaluate_impl(V, L, pbr);
#ifdef RETRO_ENABLED
    if (pbr.specular_retroreflectivity > 0.0)
    {
        vec3 V_retro = vec3(-V.x, -V.y, V.z);
        vec3 f_retro = metal_brdf_evaluate_impl(V_retro, L, pbr);
        f = mix(f, f_retro, pbr.specular_retroreflectivity);
    }
#endif
    return f;
}

vec3 metal_brdf_albedo(in vec3 V, const in OpenPBRMaterial pbr)
{
    vec3 a = metal_brdf_albedo_impl(V, pbr);
#ifdef RETRO_ENABLED
    if (pbr.specular_retroreflectivity > 0.0)
    {
        vec3 V_retro = vec3(-V.x, -V.y, V.z);
        vec3 a_retro = metal_brdf_albedo_impl(V_retro, pbr);
        a = mix(a, a_retro, pbr.specular_retroreflectivity);
    }
#endif
    return a;
}


///////////////////////////////////////////////////////////////////////
// Specular BTDF
///////////////////////////////////////////////////////////////////////

vec3 specular_btdf_evaluate(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    bool reflected = V.z * L.z > 0.0;
    if (reflected)
        return vec3(0.0);
    float eta_ie = specular_ior_modulated(pbr); // (assuming here that ambient IOR is 1)
    float eta_ti_photon = 1.0 / eta_ie;
    // Compute the micronormal mR in the local frame such that -L is refracted to V
    vec3 beamIncidentR = -L;
    vec3 beamOutgoingR = V;
    vec3 mR = beamIncidentR - eta_ti_photon*beamOutgoingR;
    if (dot(mR, mR) == 0.0)
        return vec3(0.0);
    vec3 H = safe_normalize(mR);
    if (H.z <= 0.0) H *= -1.0; // orient the micronormal into the positive hemisphere
    vec3 tint = (pbr.transmission_depth == 0.0) ? pbr.transmission_color : vec3(1.0); // non-physical tint
    float T = max(0.0, 1.0 - FresnelDielectricReflectance(abs(dot(V, H)), eta_ie)); // dielectric Fresnel transmittance
    if (abs(eta_ti_photon - 1.0) < IOR_EPSILON)
        return tint * T;
    float im = dot(-beamIncidentR, H);
    float J; // Jacobian of half-direction mapping
    {
        float om = dot(beamOutgoingR, H);
        J = sqr(eta_ti_photon) * abs(om) / max(sqr(im + eta_ti_photon*om), DENOM_TOLERANCE);
    }
    vec2 alpha = specular_ndf_roughnesses(pbr);
    float D = ggx_ndf_eval(H, alpha); // NDF
    float G2 = ggx_G2(V, L, alpha); // Shadowing-masking term
    vec3 f = tint * T * abs(dot(V, H)) * J * G2 * D / max(abs(L.z) * abs(V.z), DENOM_TOLERANCE);
    return f;
}

vec3 specular_btdf_albedo(in vec3 V, const in OpenPBRMaterial pbr)
{
    DielectricBSDFParams P;
    float eta_ie = specular_ior_modulated(pbr); // (assuming here that ambient IOR is 1)
    float eta_ti_photon = 1.0 / eta_ie;
    vec2   alpha = specular_ndf_roughnesses(pbr);
    // Approximate albedo via (deterministic) Monte-Carlo sampling:
    const int num_samples = 16;
    float albedo = 0.0;
    for (int n=0; n<num_samples; ++n)
    {
        vec2 xi = fibonacci_lattice(n, num_samples);
        vec3 L = ggx_ndf_sample(V, alpha, xi);
        float G2 = ggx_G2(V, L, alpha);
        float G1 = ggx_G1(V, alpha);
        vec3 H = -normalize(L + eta_ti_photon*V);
        float T = max(0.0, 1.0 - FresnelDielectricReflectance(abs(dot(V, H)), eta_ie));
        albedo += T * G2 /  max(G1, DENOM_TOLERANCE);
    }
    albedo /= float(num_samples);
    vec3 tint = (pbr.transmission_depth == 0.0) ? pbr.transmission_color : vec3(1.0); // non-physical tint
    return clamp(tint*vec3(albedo), vec3(0.0), vec3(1.0));
}


///////////////////////////////////////////////////////////////////////
// Diffuse BRDF - EON model
///////////////////////////////////////////////////////////////////////

#define constant1_FON (0.5 - 2.0/(3.0*PI))
#define constant2_FON (2.0/3.0 - 28.0/(15.0*PI))

// FON directional albedo (approx.)
float E_FON_approx(float mu, float r)
{
    float mucomp = 1.0f - mu;
    float mucomp2 = mucomp * mucomp;
    const mat2 Gcoeffs = mat2(0.0571085289f, -0.332181442f, 0.491881867f, 0.0714429953f);
    float GoverPi = dot(Gcoeffs * vec2(mucomp, mucomp2), vec2(1.0f, mucomp2));
    return (1.0f + r * GoverPi) / (1.0f + constant1_FON * r);
}

vec3 diffuse_brdf_evaluate(in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    vec3 rho = pbr.base_weight * pbr.base_color;
    float r = pbr.base_diffuse_roughness;
    float s = dot(V, L) - V.z * L.z;                 // QON s term
    float stinv = s > 0.0 ? s / max(V.z, L.z) : s;   // Fujii model stinv
    float AF = 1.0 / (1.0 + constant1_FON*r);        // Fujii model A coefficient
    vec3 f_ss = (rho / PI) * AF * (1.0 + r*stinv);   // single-scatt. BRDF
    float EFo = E_FON_approx(L.z, r);                // EFo at rho=1 (approx)
    float EFi = E_FON_approx(V.z, r);                // EFi at rho=1 (approx)
    float avgEF = AF * (1.0 + constant2_FON*r);      // avg. albedo
    vec3 rho_ms = sqr(rho) * avgEF / (vec3(1.0) - rho*max(0.0, 1.0-avgEF));
    vec3 f_ms = (rho_ms / PI) * max(FLT_EPSILON, 1.0 - EFo) *   // multi-scatter lobe
                                max(FLT_EPSILON, 1.0 - EFi) /
                                max(FLT_EPSILON, 1.0 - avgEF);
    return f_ss + f_ms;
}

vec3 diffuse_brdf_albedo(in vec3 V, const in OpenPBRMaterial pbr)
{
    vec3 rho = pbr.base_weight * pbr.base_color;
    float r = pbr.base_diffuse_roughness;
    float muI = V.z;                                 // input angle cos
    float AF = 1.0 / (1.0 + constant1_FON*r);        // FON model A coefficient
    float EF = E_FON_approx(muI, r);                 // EFi at rho=1 (approx)
    float avgEF = AF * (1.0 + constant2_FON*r);      // average albedo
    vec3 rho_ms = sqr(rho) * avgEF / (vec3(1.0) - rho*max(0.0, 1.0-avgEF));
    return rho*EF + rho_ms*(1.0 - EF);
}


///////////////////////////////////////////////////////////////////////
// OpenPBR BSDF
///////////////////////////////////////////////////////////////////////

const int ID_FUZZ_BRDF = 0;
const int ID_COAT_BRDF = 1;
const int ID_META_BRDF = 2;
const int ID_SPEC_BRDF = 3;
const int ID_SPEC_BTDF = 4;
const int ID_DIFF_BRDF = 5;
const int ID_SSSC_BTDF = 6;
const int NUM_LOBES    = 7;

struct OpenPBRLobeWeights
{
    // Weight multipliers of individual BSDF lobes
    vec3 w[7];
};

void openpbr_lobe_weights(in vec3 V, const in OpenPBRMaterial pbr,
                          inout OpenPBRLobeWeights W)
{
    float F  = pbr.fuzz_weight;
    float C  = pbr.coat_weight;
    float M  = pbr.base_metalness;
    float T  = pbr.transmission_weight;
    float S  = pbr.subsurface_weight;
    float xi = pbr.specular_weight;
    bool has_fuzz              = (F > 0.0);
    bool has_coat              = (C > 0.0);
    bool has_metal             = (M > 0.0);
    bool has_dielectric        = (M < 1.0);
    bool has_transmission      = has_dielectric && (T > 0.0);
    bool has_dielectric_opaque = has_dielectric && (T < 1.0);
    bool has_diffuse           = has_dielectric_opaque && (S < 1.0);
    bool has_subsurface        = has_dielectric_opaque && (S > 0.0);

    // compute albedos of present slabs
    vec3  fuzz_albedo = has_fuzz         ? fuzz_brdf_albedo(V, pbr)         : vec3(0.0);
    vec3  coat_albedo = has_coat         ? coat_brdf_albedo(V, pbr)         : vec3(0.0);
    vec3  spec_albedo = has_diffuse      ? specular_brdf_albedo(V, pbr)     : vec3(0.0);
    vec3 trans_albedo = has_transmission ? vec3(1.0) - spec_albedo          : vec3(0.0);
    vec3  meta_albedo = has_metal        ? metal_brdf_albedo(V, pbr)        : vec3(0.0);
    vec3  diff_albedo = has_diffuse      ? pbr.base_weight * pbr.base_color : vec3(0.0);
    vec3   sss_albedo = has_subsurface   ? pbr.subsurface_color             : vec3(0.0);

    // calculate slab weights according to layer structure
    vec3 w_coated_base = mix(vec3(1.0), vec3(1.0) - fuzz_albedo, F);
    vec3 w_base_substrate;
    if (has_coat)
    {
        float Kr = 1.0 - (1.0 - FresnelDielectricReflectanceAverage(pbr.coat_ior))/sqr(pbr.coat_ior);
        float Ks = FresnelDielectricReflectance(abs(V.z), pbr.coat_ior);
        float Fs = FresnelDielectricReflectanceNormal(specular_brdf_ior_ratio(pbr));
        float rd = mix(1.0, pbr.specular_roughness, min(1.f, xi*Fs)); // estimate of roughness of dielectric base
        float rm = pbr.specular_roughness;                            // roughness of metallic base
        float rb = mix(rd, rm, M);                                    // thus estimated roughness of entire base
        float K = mix(Ks, Kr, rb);  // thus estimated internal diffuse reflection coeff.
        vec3 E_dielectric_base = mix(mix(diff_albedo, sss_albedo, S), trans_albedo, T); // dielectric base albedo
        vec3 E_base = mix(E_dielectric_base, meta_albedo, M);                           // entire base albedo
        vec3 Delta = max(1.0 - K, 0.0) / (vec3(1.0) - E_base * K * pbr.coat_color); // darkening factor
        vec3 base_darkening = mix(vec3(1.0), Delta, pbr.coat_darkening); // coat_darkening modulation
        w_base_substrate = w_coated_base * mix(vec3(1.0), base_darkening * pbr.coat_color * (vec3(1.0) - coat_albedo), C);
    }
    else
        w_base_substrate = w_coated_base;

    vec3 w_dielectric_base        = w_base_substrate * vec3(max(0.0, 1.0 - M));
    vec3 w_opaque_dielectric_base = w_dielectric_base * (1.0 - T);
    vec3 w_glossy_diffuse_base    = w_opaque_dielectric_base * (vec3(1.0) - spec_albedo);

    // resulting lobe weights
    W.w[ID_FUZZ_BRDF] = vec3(F);
    W.w[ID_COAT_BRDF] = w_coated_base * C;
    W.w[ID_META_BRDF] = w_base_substrate * M;
    W.w[ID_SPEC_BRDF] = w_dielectric_base * pbr.specular_color;
    W.w[ID_SPEC_BTDF] = w_dielectric_base * T;
    W.w[ID_SSSC_BTDF] = w_opaque_dielectric_base * S;
    W.w[ID_DIFF_BRDF] = w_glossy_diffuse_base * (1.0 - S);
}

vec3 openpbr_lobe_eval(int lobe_id, in vec3 V, in vec3 L, const in OpenPBRMaterial pbr)
{
    switch (lobe_id)
    {
        case ID_FUZZ_BRDF: return     fuzz_brdf_evaluate(V, L, pbr);
        case ID_COAT_BRDF: return     coat_brdf_evaluate(V, L, pbr);
        case ID_META_BRDF: return    metal_brdf_evaluate(V, L, pbr);
        case ID_SPEC_BRDF: return specular_brdf_evaluate(V, L, pbr);
        case ID_DIFF_BRDF: return  diffuse_brdf_evaluate(V, L, pbr);
        case ID_SPEC_BTDF:
        case ID_SSSC_BTDF: return specular_btdf_evaluate(V, L, pbr);
    }
}

vec3 openpbr_bsdf(const in vec3 V, const in vec3 L,
                  const in OpenPBRLobeWeights W, const in OpenPBRMaterial pbr)
{
    if (L.z < DENOM_TOLERANCE || V.z < DENOM_TOLERANCE) return vec3(0.0);
    vec3 f = vec3(0.0);
    for (int lobe_id=0; lobe_id<NUM_LOBES; ++lobe_id)
    {
        vec3 w = W.w[lobe_id];
        if (any(greaterThan(w, vec3(0.f))))
            f += w * openpbr_lobe_eval(lobe_id, V, L, pbr);
    }
    return f;
}

vec3 openpbr_lobe_albedo(int lobe_id, in vec3 V,
                         const in OpenPBRLobeWeights W, const in OpenPBRMaterial pbr)
{
    if (V.z < DENOM_TOLERANCE) return vec3(0.0);
    vec3 w = W.w[lobe_id];
    if (!any(greaterThan(w, vec3(0.f))))
        return vec3(0.0);
    switch (lobe_id)
    {
        case ID_FUZZ_BRDF: return     fuzz_brdf_albedo(V, pbr) * w;
        case ID_COAT_BRDF: return     coat_brdf_albedo(V, pbr) * w;
        case ID_META_BRDF: return    metal_brdf_albedo(V, pbr) * w;
        case ID_SPEC_BRDF: return specular_brdf_albedo(V, pbr) * w;
        case ID_DIFF_BRDF: return  diffuse_brdf_albedo(V, pbr) * w;
        case ID_SPEC_BTDF:
        case ID_SSSC_BTDF: return specular_btdf_albedo(V, pbr) * w;
    }
}


///////////////////////////////////////////////////////////////////////
// Fragment shader main
///////////////////////////////////////////////////////////////////////

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <envmap_common_pars_fragment>
#include <shadowmap_pars_fragment>

void main()
{
    #include <map_fragment>
	#include <color_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

    // Set up vertex frame
    vec3 Nworld = normalize(inverseTransformDirection(normal, viewMatrix));
    Basis basis = makeBasis(Nworld);

    vec3 Vworld = normalize(cameraPosition - vWorldPosition);
    vec3 Vlocal = worldToLocal(Vworld, basis); // (BRDF evaluation happens in the local space of the vertex frame)

    // Initialize material
    OpenPBRMaterial pbr;
    openpbr_init_material(pbr);

    // PR #277 (https://github.com/AcademySoftwareFoundation/OpenPBR/pull/277):
    // Clamp input parameters per OpenPBR v1.2 spec
    pbr.base_weight            = clamp(pbr.base_weight, 0.0, 1.0);
    pbr.base_color             = clamp(pbr.base_color, vec3(0.0), vec3(1.0));
    pbr.base_diffuse_roughness = clamp(pbr.base_diffuse_roughness, 0.0, 1.0);
    pbr.base_metalness         = clamp(pbr.base_metalness, 0.0, 1.0);
    pbr.specular_weight        = max(pbr.specular_weight, 0.0);
    pbr.specular_color         = clamp(pbr.specular_color, vec3(0.0), vec3(1.0));
    pbr.specular_roughness     = clamp(pbr.specular_roughness, 0.0, 1.0);
    pbr.specular_ior           = max(pbr.specular_ior, 1.0);
    pbr.transmission_weight    = clamp(pbr.transmission_weight, 0.0, 1.0);
    pbr.transmission_color     = clamp(pbr.transmission_color, vec3(0.0), vec3(1.0));
    pbr.subsurface_weight      = clamp(pbr.subsurface_weight, 0.0, 1.0);
    pbr.coat_weight            = clamp(pbr.coat_weight, 0.0, 1.0);
    pbr.coat_roughness         = clamp(pbr.coat_roughness, 0.0, 1.0);
    pbr.coat_darkening         = clamp(pbr.coat_darkening, 0.0, 1.0);
    pbr.fuzz_weight            = clamp(pbr.fuzz_weight, 0.0, 1.0);
    pbr.thin_film_weight       = clamp(pbr.thin_film_weight, 0.0, 1.0);
    pbr.geometry_opacity       = clamp(pbr.geometry_opacity, 0.0, 1.0);

    pbr.specular_roughness = max(0.05, pbr.specular_roughness);

    OpenPBRLobeWeights W;
    openpbr_lobe_weights(Vlocal, pbr, W);

    // Compute direct lighting
    vec3 radiance = vec3(0.0);
    {
        // Sun contribution
        {
            // Query shadow map for sun visibility
            vec3 sun_visibility = vec3(1.0);
            #if ( NUM_DIR_LIGHTS > 0 )
            #pragma unroll_loop_start
                for (int i = 0; i < NUM_DIR_LIGHTS; i++)
                {
                    DirectionalLight directionalLight = directionalLights[i];
                    IncidentLight directLight;
                    getDirectionalLightInfo( directionalLight, directLight );
                    #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
                    DirectionalLightShadow directionalLightShadow = directionalLightShadows[ i ];
                    sun_visibility *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[i],
                                                                                            directionalLightShadow.shadowMapSize,
                                                                                            directionalLightShadow.shadowBias,
                                                                                            directionalLightShadow.shadowRadius,
                                                                                            vDirectionalShadowCoord[i] ) : 1.0;
                    #endif
                }
            #pragma unroll_loop_end
            #endif

            vec3 Lworld = normalize(sunDir);
            float NdotL = max(0.0, dot(Nworld, Lworld));
            sun_visibility *= NdotL > 0.0 ? 1.0 : 0.0;
            if (length(sun_visibility) > 0.0)
            {
                vec3 Llocal = worldToLocal(Lworld, basis);
                vec3 f = openpbr_bsdf(Vlocal, Llocal, W, pbr);
                radiance += sun_visibility * f * NdotL * sunColor * sunPower;
            }
        }

        // Sky contribution
        {
            vec3 Lworld_reflect = normalize(-Vworld + 2.0*dot(Nworld, Vworld)*Nworld); // query env map at direction reflect(V, N)

            // diffuse contribution
            {
                vec4 diff_env = textureLod(envMap, vec3(0.0, 1.0, 0.0), 1000.0);
                vec3 diffuse_albedo = vec3(0.0);
                diffuse_albedo += openpbr_lobe_albedo(ID_DIFF_BRDF, Vlocal, W, pbr);
                diffuse_albedo += openpbr_lobe_albedo(ID_FUZZ_BRDF, Vlocal, W, pbr);
                radiance += skyColor * skyPower * diff_env.rgb * diffuse_albedo;
            }

            ivec2 env_res = textureSize(envMap, 0);
            int env_max_res = max(env_res.x, env_res.y);

            // specular contribution
            {
                float lod = specular_roughness > 0.0 ? max(0.0, 1.0 + log2(float(env_max_res)*sqr(specular_roughness))) : 0.0;
                vec4 spec_env = textureLod(envMap, vec3(Lworld_reflect.x, Lworld_reflect.yz), lod);
                vec3 specular_albedo = vec3(0.0);
                specular_albedo += openpbr_lobe_albedo(ID_SPEC_BRDF, Vlocal, W, pbr);
                specular_albedo += openpbr_lobe_albedo(ID_META_BRDF, Vlocal, W, pbr);
                radiance += skyColor * skyPower * spec_env.rgb * specular_albedo;
            }

            // coat contribution
            {
                float lod = coat_roughness > 0.0 ? max(0.0, 1.0 + log2(float(env_max_res)*sqr(coat_roughness))) : 0.0;
                vec4 spec_env = textureLod(envMap, vec3(Lworld_reflect.x, Lworld_reflect.yz), lod);
                vec3 coat_albedo = openpbr_lobe_albedo(ID_COAT_BRDF, Vlocal, W, pbr);
                radiance += skyColor * skyPower * spec_env.rgb * coat_albedo;
            }

            // transmission contribution
            {
                float eta_ie = specular_ior_modulated(pbr); // (assuming here that ambient IOR is 1)
                float eta_ti_photon = 1.0 / eta_ie;
                vec3 beamOutgoingW = Vworld;
                vec3 beamIncidentW; // the incident photon direction, to be determined (where woutputL = -beamIncidentR)
                if (FresnelDielectricRefraction(Nworld, eta_ti_photon, beamOutgoingW, beamIncidentW))
                {
                    vec3 Lworld_refract = -safe_normalize(beamIncidentW);
                    float lod = specular_roughness > 0.0 ? max(0.0, 1.0 + log2(float(env_max_res)*sqr(specular_roughness))) : 0.0;
                    vec4 spec_env = textureLod(envMap, vec3(Lworld_refract.x, Lworld_refract.yz), lod);
                    vec3 specular_albedo = openpbr_lobe_albedo(ID_SPEC_BTDF, Vlocal, W, pbr);
                    radiance += skyColor * skyPower * spec_env.rgb * specular_albedo;
                }
            }
        }
    }

    gl_FragColor.rgb = radiance;
    gl_FragColor.a = 1.0;

}
`,Gy=`#define STANDARD
varying vec3 vViewPosition;
varying vec3 vWorldPosition;
varying vec3 vWorldDirection;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

uniform vec3 sunDir; // in world space
varying vec3 vSunDir;

void main()
{
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

	vWorldPosition = worldPosition.xyz;

	vSunDir = normalMatrix * sunDir;
}
`,Wy=`precision highp isampler2D;
precision highp usampler2D;
precision highp int;

//////////////////////////////////////////////////////
// varying
//////////////////////////////////////////////////////

varying vec3 vViewPosition;
varying vec3 vWorldPosition;

//////////////////////////////////////////////////////
// camera uniforms
//////////////////////////////////////////////////////

uniform mat4 cameraWorldMatrix;
uniform mat4 invProjectionMatrix;
uniform mat4 invModelMatrix;
uniform vec2 resolution;


//////////////////////////////////////////////////////
// material uniforms
//////////////////////////////////////////////////////

uniform vec3  neutral_color;

//////////////////////////////////////////////////////
// lighting uniforms
//////////////////////////////////////////////////////

uniform float skyPower;
uniform vec3 skyColor;

uniform float sunPower;
uniform vec3 sunColor;
uniform vec3 sunDir;
varying vec3 vSunDir;


//////////////////////////////////////////////////////
// useful constants
//////////////////////////////////////////////////////

const float PI                    = 3.141592653589793;

// tolerances
const float DENOM_TOLERANCE       = 1.0e-10;

struct Basis
{
    // right-handed coordinate system
    vec3 nW; // aligned with the z-axis in local space
    vec3 tW; // aligned with the x-axis in local space
    vec3 bW; // aligned with the y-axis in local space
};

vec3 safe_normalize(in vec3 N)
{
    float l = length(N);
    return N/max(l, DENOM_TOLERANCE);
}

vec3 normalToTangent(in vec3 N)
{
    vec3 T;
    if (abs(N.z) < abs(N.x))
        T = vec3(N.z, 0.0, -N.x);
    else
        T = vec3(0.0, N.z, -N.y);
    T = safe_normalize(T);
    return T;
}

Basis makeBasis(in vec3 nW)
{
    Basis basis;
    basis.nW = safe_normalize(nW);
    basis.tW = normalToTangent(nW);
    basis.bW = cross(basis.nW, basis.tW);
    return basis;
}

vec3 worldToLocal(in vec3 vWorld, in Basis basis)
{
    return vec3( dot(vWorld, basis.tW),
                 dot(vWorld, basis.bW),
                 dot(vWorld, basis.nW) );
}


///////////////////////////////////////////////////////////////////////
// Diffuse BRDF
///////////////////////////////////////////////////////////////////////

vec3 diffuse_brdf_evaluate(in vec3 V, in vec3 L)
{
    return neutral_color / PI;
}

vec3 diffuse_brdf_albedo(in vec3 V)
{
    return neutral_color;
}


///////////////////////////////////////////////////////////////////////
// Fragment shader main
///////////////////////////////////////////////////////////////////////

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <envmap_common_pars_fragment>
#include <shadowmap_pars_fragment>

void main()
{
    #include <map_fragment>
	#include <color_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>

    // Set up vertex frame (in view space, following THREE's convention)
    vec3 Nworld = normalize(inverseTransformDirection(normal, viewMatrix));
    Basis basis = makeBasis(Nworld);

    vec3 Vworld = normalize(cameraPosition - vWorldPosition);
    vec3 Vlocal = worldToLocal(Vworld, basis);

    // Compute direct lighting
    vec3 radiance = vec3(0.0);
    {
        // Sun contribution
        {
            vec3 sun_visibility = vec3(1.0);
            #if ( NUM_DIR_LIGHTS > 0 )
            #pragma unroll_loop_start
                for (int i = 0; i < NUM_DIR_LIGHTS; i++)
                {
                    DirectionalLight directionalLight = directionalLights[i];
                    IncidentLight directLight;
                    getDirectionalLightInfo( directionalLight, directLight );
                    #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
                    DirectionalLightShadow directionalLightShadow = directionalLightShadows[ i ];
                    sun_visibility *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
                    #endif
                }
            #pragma unroll_loop_end
            #endif

            vec3 Lworld = normalize(sunDir);
            float NdotL = max(0.0, dot(Nworld, Lworld));
            sun_visibility *= NdotL > 0.0 ? 1.0 : 0.0;
            if (length(sun_visibility) > 0.0)
            {
                vec3 Llocal = worldToLocal(Lworld, basis);
                vec3 f = diffuse_brdf_evaluate(Vlocal, Llocal);
                radiance += sun_visibility * f * abs(NdotL) * sunColor * sunPower;
            }
        }
        // Sky contribution
        {
            // diffuse contribution
            {
                vec4 diff_env = textureLod(envMap, vec3(0.0, 1.0, 0.0), 1000.0);
                radiance += skyColor * skyPower * diff_env.rgb * diffuse_brdf_albedo(Vlocal);
            }
        }
    }

    gl_FragColor.rgb = radiance;
    gl_FragColor.a = 1.0;

}
`,Xy=`#define STANDARD
varying vec3 vViewPosition;
varying vec3 vWorldPosition;
varying vec3 vWorldDirection;

#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

uniform vec3 sunDir; // in world space
varying vec3 vSunDir;


void main()
{
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>

	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>

	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>

	vViewPosition = - mvPosition.xyz;

	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>

	vWorldPosition = worldPosition.xyz;

	vSunDir = normalMatrix * sunDir;
}
`;function _o(r){throw new Error('Could not dynamically require "'+r+'". Please configure the dynamicRequireTargets or/and ignoreDynamicRequires option of @rollup/plugin-commonjs appropriately for this require call to work.')}var ud={exports:{}};(function(r,e){(function(t){r.exports=t()})(function(){return function(){function t(n,i,s){function a(c,u){if(!i[c]){if(!n[c]){var h=typeof _o=="function"&&_o;if(!u&&h)return h(c,!0);if(o)return o(c,!0);var f=new Error("Cannot find module '"+c+"'");throw f.code="MODULE_NOT_FOUND",f}var p=i[c]={exports:{}};n[c][0].call(p.exports,function(_){var g=n[c][1][_];return a(g||_)},p,p.exports,t,n,i,s)}return i[c].exports}for(var o=typeof _o=="function"&&_o,l=0;l<s.length;l++)a(s[l]);return a}return t}()({1:[function(t,n,i){(function(s){(function(){var a=200,o="__lodash_hash_undefined__",l=800,c=16,u=9007199254740991,h="[object Arguments]",f="[object Array]",p="[object AsyncFunction]",_="[object Boolean]",g="[object Date]",m="[object Error]",d="[object Function]",b="[object GeneratorFunction]",v="[object Map]",x="[object Number]",y="[object Null]",M="[object Object]",T="[object Proxy]",N="[object RegExp]",w="[object Set]",A="[object String]",k="[object Undefined]",U="[object WeakMap]",W="[object ArrayBuffer]",I="[object DataView]",H="[object Float32Array]",Z="[object Float64Array]",J="[object Int8Array]",ce="[object Int16Array]",ie="[object Int32Array]",se="[object Uint8Array]",me="[object Uint8ClampedArray]",ve="[object Uint16Array]",Q="[object Uint32Array]",ae=/[\\^$.*+?()[\]{}|]/g,we=/^\[object .+?Constructor\]$/,Pe=/^(?:0|[1-9]\d*)$/,_e={};_e[H]=_e[Z]=_e[J]=_e[ce]=_e[ie]=_e[se]=_e[me]=_e[ve]=_e[Q]=!0,_e[h]=_e[f]=_e[W]=_e[_]=_e[I]=_e[g]=_e[m]=_e[d]=_e[v]=_e[x]=_e[M]=_e[N]=_e[w]=_e[A]=_e[U]=!1;var qe=typeof s=="object"&&s&&s.Object===Object&&s,We=typeof self=="object"&&self&&self.Object===Object&&self,Ue=qe||We||Function("return this")(),$e=typeof i=="object"&&i&&!i.nodeType&&i,X=$e&&typeof n=="object"&&n&&!n.nodeType&&n,Dt=X&&X.exports===$e,Ce=Dt&&qe.process,Ke=function(){try{var R=X&&X.require&&X.require("util").types;return R||Ce&&Ce.binding&&Ce.binding("util")}catch{}}(),ke=Ke&&Ke.isTypedArray;function _t(R,B,$){switch($.length){case 0:return R.call(B);case 1:return R.call(B,$[0]);case 2:return R.call(B,$[0],$[1]);case 3:return R.call(B,$[0],$[1],$[2])}return R.apply(B,$)}function Ze(R,B){for(var $=-1,Te=Array(R);++$<R;)Te[$]=B($);return Te}function Ve(R){return function(B){return R(B)}}function st(R,B){return R==null?void 0:R[B]}function Lt(R,B){return function($){return R(B($))}}var Pt=Array.prototype,P=Function.prototype,E=Object.prototype,q=Ue["__core-js_shared__"],le=P.toString,re=E.hasOwnProperty,he=function(){var R=/[^.]+$/.exec(q&&q.keys&&q.keys.IE_PROTO||"");return R?"Symbol(src)_1."+R:""}(),Me=E.toString,pe=le.call(Object),xe=RegExp("^"+le.call(re).replace(ae,"\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g,"$1.*?")+"$"),F=Dt?Ue.Buffer:void 0,de=Ue.Symbol,ne=Ue.Uint8Array,Be=F?F.allocUnsafe:void 0,Le=Lt(Object.getPrototypeOf,Object),De=Object.create,Se=E.propertyIsEnumerable,ye=Pt.splice,Ge=de?de.toStringTag:void 0,O=function(){try{var R=it(Object,"defineProperty");return R({},"",{}),R}catch{}}(),ge=F?F.isBuffer:void 0,oe=Math.max,ee=Date.now,fe=it(Ue,"Map"),Re=it(Object,"create"),tt=function(){function R(){}return function(B){if(!sr(B))return{};if(De)return De(B);R.prototype=B;var $=new R;return R.prototype=void 0,$}}();function gt(R){var B=-1,$=R==null?0:R.length;for(this.clear();++B<$;){var Te=R[B];this.set(Te[0],Te[1])}}function Wt(){this.__data__=Re?Re(null):{},this.size=0}function ft(R){var B=this.has(R)&&delete this.__data__[R];return this.size-=B?1:0,B}function ht(R){var B=this.__data__;if(Re){var $=B[R];return $===o?void 0:$}return re.call(B,R)?B[R]:void 0}function Ln(R){var B=this.__data__;return Re?B[R]!==void 0:re.call(B,R)}function di(R,B){var $=this.__data__;return this.size+=this.has(R)?0:1,$[R]=Re&&B===void 0?o:B,this}gt.prototype.clear=Wt,gt.prototype.delete=ft,gt.prototype.get=ht,gt.prototype.has=Ln,gt.prototype.set=di;function dn(R){var B=-1,$=R==null?0:R.length;for(this.clear();++B<$;){var Te=R[B];this.set(Te[0],Te[1])}}function ki(){this.__data__=[],this.size=0}function Lr(R){var B=this.__data__,$=xt(B,R);if($<0)return!1;var Te=B.length-1;return $==Te?B.pop():ye.call(B,$,1),--this.size,!0}function pi(R){var B=this.__data__,$=xt(B,R);return $<0?void 0:B[$][1]}function Rr(R){return xt(this.__data__,R)>-1}function Cr(R,B){var $=this.__data__,Te=xt($,R);return Te<0?(++this.size,$.push([R,B])):$[Te][1]=B,this}dn.prototype.clear=ki,dn.prototype.delete=Lr,dn.prototype.get=pi,dn.prototype.has=Rr,dn.prototype.set=Cr;function Qn(R){var B=-1,$=R==null?0:R.length;for(this.clear();++B<$;){var Te=R[B];this.set(Te[0],Te[1])}}function Vi(){this.size=0,this.__data__={hash:new gt,map:new(fe||dn),string:new gt}}function Ds(R){var B=ze(this,R).delete(R);return this.size-=B?1:0,B}function L(R){return ze(this,R).get(R)}function V(R){return ze(this,R).has(R)}function j(R,B){var $=ze(this,R),Te=$.size;return $.set(R,B),this.size+=$.size==Te?0:1,this}Qn.prototype.clear=Vi,Qn.prototype.delete=Ds,Qn.prototype.get=L,Qn.prototype.has=V,Qn.prototype.set=j;function K(R){var B=this.__data__=new dn(R);this.size=B.size}function Y(){this.__data__=new dn,this.size=0}function Ee(R){var B=this.__data__,$=B.delete(R);return this.size=B.size,$}function Ie(R){return this.__data__.get(R)}function He(R){return this.__data__.has(R)}function Xe(R,B){var $=this.__data__;if($ instanceof dn){var Te=$.__data__;if(!fe||Te.length<a-1)return Te.push([R,B]),this.size=++$.size,this;$=this.__data__=new Qn(Te)}return $.set(R,B),this.size=$.size,this}K.prototype.clear=Y,K.prototype.delete=Ee,K.prototype.get=Ie,K.prototype.has=He,K.prototype.set=Xe;function et(R,B){var $=ei(R),Te=!$&&Pn(R),ut=!$&&!Te&&Fc(R),Tt=!$&&!Te&&!ut&&Uc(R),Nt=$||Te||ut||Tt,lt=Nt?Ze(R.length,String):[],Ft=lt.length;for(var Hn in R)(B||re.call(R,Hn))&&!(Nt&&(Hn=="length"||ut&&(Hn=="offset"||Hn=="parent")||Tt&&(Hn=="buffer"||Hn=="byteLength"||Hn=="byteOffset")||St(Hn,Ft)))&&lt.push(Hn);return lt}function je(R,B,$){($!==void 0&&!vn(R[B],$)||$===void 0&&!(B in R))&&Xt(R,B,$)}function Je(R,B,$){var Te=R[B];(!(re.call(R,B)&&vn(Te,$))||$===void 0&&!(B in R))&&Xt(R,B,$)}function xt(R,B){for(var $=R.length;$--;)if(vn(R[$][0],B))return $;return-1}function Xt(R,B,$){B=="__proto__"&&O?O(R,B,{configurable:!0,enumerable:!0,value:$,writable:!0}):R[B]=$}var Ht=Oe();function pn(R){return R==null?R===void 0?k:y:Ge&&Ge in Object(R)?dt(R):_i(R)}function at(R){return Ps(R)&&pn(R)==h}function Qe(R){if(!sr(R)||cn(R))return!1;var B=Vo(R)?xe:we;return B.test(tn(R))}function rr(R){return Ps(R)&&Oc(R.length)&&!!_e[pn(R)]}function yt(R){if(!sr(R))return mi(R);var B=Ti(R),$=[];for(var Te in R)Te=="constructor"&&(B||!re.call(R,Te))||$.push(Te);return $}function Vn(R,B,$,Te,ut){R!==B&&Ht(B,function(Tt,Nt){if(ut||(ut=new K),sr(Tt))Dr(R,B,Nt,$,Vn,Te,ut);else{var lt=Te?Te(gi(R,Nt),Tt,Nt+"",R,B,ut):void 0;lt===void 0&&(lt=Tt),je(R,Nt,lt)}},Bc)}function Dr(R,B,$,Te,ut,Tt,Nt){var lt=gi(R,$),Ft=gi(B,$),Hn=Nt.get(Ft);if(Hn){je(R,$,Hn);return}var In=Tt?Tt(lt,Ft,$+"",R,B,Nt):void 0,Is=In===void 0;if(Is){var Ho=ei(Ft),Go=!Ho&&Fc(Ft),kc=!Ho&&!Go&&Uc(Ft);In=Ft,Ho||Go||kc?ei(lt)?In=lt:_d(lt)?In=te(lt):Go?(Is=!1,In=qt(Ft,!0)):kc?(Is=!1,In=z(Ft,!0)):In=[]:gd(Ft)||Pn(Ft)?(In=lt,Pn(lt)?In=vd(lt):(!sr(lt)||Vo(lt))&&(In=Bt(Ft))):Is=!1}Is&&(Nt.set(Ft,In),ut(In,Ft,Te,Tt,Nt),Nt.delete(Ft)),je(R,$,In)}function en(R,B){return vi(Mt(R,B,zc),R+"")}var ln=O?function(R,B){return O(R,"toString",{configurable:!0,enumerable:!1,value:xd(B),writable:!0})}:zc;function qt(R,B){if(B)return R.slice();var $=R.length,Te=Be?Be($):new R.constructor($);return R.copy(Te),Te}function S(R){var B=new R.constructor(R.byteLength);return new ne(B).set(new ne(R)),B}function z(R,B){var $=B?S(R.buffer):R.buffer;return new R.constructor($,R.byteOffset,R.length)}function te(R,B){var $=-1,Te=R.length;for(B||(B=Array(Te));++$<Te;)B[$]=R[$];return B}function G(R,B,$,Te){var ut=!$;$||($={});for(var Tt=-1,Nt=B.length;++Tt<Nt;){var lt=B[Tt],Ft=Te?Te($[lt],R[lt],lt,$,R):void 0;Ft===void 0&&(Ft=R[lt]),ut?Xt($,lt,Ft):Je($,lt,Ft)}return $}function ue(R){return en(function(B,$){var Te=-1,ut=$.length,Tt=ut>1?$[ut-1]:void 0,Nt=ut>2?$[2]:void 0;for(Tt=R.length>3&&typeof Tt=="function"?(ut--,Tt):void 0,Nt&&It($[0],$[1],Nt)&&(Tt=ut<3?void 0:Tt,ut=1),B=Object(B);++Te<ut;){var lt=$[Te];lt&&R(B,lt,Te,Tt)}return B})}function Oe(R){return function(B,$,Te){for(var ut=-1,Tt=Object(B),Nt=Te(B),lt=Nt.length;lt--;){var Ft=Nt[R?lt:++ut];if($(Tt[Ft],Ft,Tt)===!1)break}return B}}function ze(R,B){var $=R.__data__;return Gt(B)?$[typeof B=="string"?"string":"hash"]:$.map}function it(R,B){var $=st(R,B);return Qe($)?$:void 0}function dt(R){var B=re.call(R,Ge),$=R[Ge];try{R[Ge]=void 0;var Te=!0}catch{}var ut=Me.call(R);return Te&&(B?R[Ge]=$:delete R[Ge]),ut}function Bt(R){return typeof R.constructor=="function"&&!Ti(R)?tt(Le(R)):{}}function St(R,B){var $=typeof R;return B=B??u,!!B&&($=="number"||$!="symbol"&&Pe.test(R))&&R>-1&&R%1==0&&R<B}function It(R,B,$){if(!sr($))return!1;var Te=typeof B;return(Te=="number"?Pr($)&&St(B,$.length):Te=="string"&&B in $)?vn($[B],R):!1}function Gt(R){var B=typeof R;return B=="string"||B=="number"||B=="symbol"||B=="boolean"?R!=="__proto__":R===null}function cn(R){return!!he&&he in R}function Ti(R){var B=R&&R.constructor,$=typeof B=="function"&&B.prototype||E;return R===$}function mi(R){var B=[];if(R!=null)for(var $ in Object(R))B.push($);return B}function _i(R){return Me.call(R)}function Mt(R,B,$){return B=oe(B===void 0?R.length-1:B,0),function(){for(var Te=arguments,ut=-1,Tt=oe(Te.length-B,0),Nt=Array(Tt);++ut<Tt;)Nt[ut]=Te[B+ut];ut=-1;for(var lt=Array(B+1);++ut<B;)lt[ut]=Te[ut];return lt[B]=$(Nt),_t(R,this,lt)}}function gi(R,B){if(!(B==="constructor"&&typeof R[B]=="function")&&B!="__proto__")return R[B]}var vi=Ai(ln);function Ai(R){var B=0,$=0;return function(){var Te=ee(),ut=c-(Te-$);if($=Te,ut>0){if(++B>=l)return arguments[0]}else B=0;return R.apply(void 0,arguments)}}function tn(R){if(R!=null){try{return le.call(R)}catch{}try{return R+""}catch{}}return""}function vn(R,B){return R===B||R!==R&&B!==B}var Pn=at(function(){return arguments}())?at:function(R){return Ps(R)&&re.call(R,"callee")&&!Se.call(R,"callee")},ei=Array.isArray;function Pr(R){return R!=null&&Oc(R.length)&&!Vo(R)}function _d(R){return Ps(R)&&Pr(R)}var Fc=ge||yd;function Vo(R){if(!sr(R))return!1;var B=pn(R);return B==d||B==b||B==p||B==T}function Oc(R){return typeof R=="number"&&R>-1&&R%1==0&&R<=u}function sr(R){var B=typeof R;return R!=null&&(B=="object"||B=="function")}function Ps(R){return R!=null&&typeof R=="object"}function gd(R){if(!Ps(R)||pn(R)!=M)return!1;var B=Le(R);if(B===null)return!0;var $=re.call(B,"constructor")&&B.constructor;return typeof $=="function"&&$ instanceof $&&le.call($)==pe}var Uc=ke?Ve(ke):rr;function vd(R){return G(R,Bc(R))}function Bc(R){return Pr(R)?et(R,!0):yt(R)}var bd=ue(function(R,B,$){Vn(R,B,$)});function xd(R){return function(){return R}}function zc(R){return R}function yd(){return!1}n.exports=bd}).call(this)}).call(this,typeof tc<"u"?tc:typeof self<"u"?self:typeof window<"u"?window:{})},{}],2:[function(t,n,i){/*! For license information please see shifty.js.LICENSE.txt */(function(s,a){typeof i=="object"&&typeof n=="object"?n.exports=a():typeof i=="object"?i.shifty=a():s.shifty=a()})(self,function(){return function(){var s={720:function(l,c,u){u.r(c),u.d(c,{Scene:function(){return qt},Tweenable:function(){return ht},interpolate:function(){return rr},processTweens:function(){return oe},setBezierFunction:function(){return Ke},shouldScheduleUpdate:function(){return Re},tween:function(){return Ln},unsetBezierFunction:function(){return ke}});var h={};u.r(h),u.d(h,{bounce:function(){return _e},bouncePast:function(){return qe},easeFrom:function(){return Ue},easeFromTo:function(){return We},easeInBack:function(){return se},easeInCirc:function(){return Z},easeInCubic:function(){return d},easeInExpo:function(){return W},easeInOutBack:function(){return ve},easeInOutCirc:function(){return ce},easeInOutCubic:function(){return v},easeInOutExpo:function(){return H},easeInOutQuad:function(){return m},easeInOutQuart:function(){return M},easeInOutQuint:function(){return w},easeInOutSine:function(){return U},easeInQuad:function(){return _},easeInQuart:function(){return x},easeInQuint:function(){return T},easeInSine:function(){return A},easeOutBack:function(){return me},easeOutBounce:function(){return ie},easeOutCirc:function(){return J},easeOutCubic:function(){return b},easeOutExpo:function(){return I},easeOutQuad:function(){return g},easeOutQuart:function(){return y},easeOutQuint:function(){return N},easeOutSine:function(){return k},easeTo:function(){return $e},elastic:function(){return Q},linear:function(){return p},swingFrom:function(){return we},swingFromTo:function(){return ae},swingTo:function(){return Pe}});var f={};u.r(f),u.d(f,{afterTween:function(){return xt},beforeTween:function(){return Je},doesApply:function(){return et},tweenCreated:function(){return je}});var p=function(S){return S},_=function(S){return Math.pow(S,2)},g=function(S){return-(Math.pow(S-1,2)-1)},m=function(S){return(S/=.5)<1?.5*Math.pow(S,2):-.5*((S-=2)*S-2)},d=function(S){return Math.pow(S,3)},b=function(S){return Math.pow(S-1,3)+1},v=function(S){return(S/=.5)<1?.5*Math.pow(S,3):.5*(Math.pow(S-2,3)+2)},x=function(S){return Math.pow(S,4)},y=function(S){return-(Math.pow(S-1,4)-1)},M=function(S){return(S/=.5)<1?.5*Math.pow(S,4):-.5*((S-=2)*Math.pow(S,3)-2)},T=function(S){return Math.pow(S,5)},N=function(S){return Math.pow(S-1,5)+1},w=function(S){return(S/=.5)<1?.5*Math.pow(S,5):.5*(Math.pow(S-2,5)+2)},A=function(S){return 1-Math.cos(S*(Math.PI/2))},k=function(S){return Math.sin(S*(Math.PI/2))},U=function(S){return-.5*(Math.cos(Math.PI*S)-1)},W=function(S){return S===0?0:Math.pow(2,10*(S-1))},I=function(S){return S===1?1:1-Math.pow(2,-10*S)},H=function(S){return S===0?0:S===1?1:(S/=.5)<1?.5*Math.pow(2,10*(S-1)):.5*(2-Math.pow(2,-10*--S))},Z=function(S){return-(Math.sqrt(1-S*S)-1)},J=function(S){return Math.sqrt(1-Math.pow(S-1,2))},ce=function(S){return(S/=.5)<1?-.5*(Math.sqrt(1-S*S)-1):.5*(Math.sqrt(1-(S-=2)*S)+1)},ie=function(S){return S<1/2.75?7.5625*S*S:S<2/2.75?7.5625*(S-=1.5/2.75)*S+.75:S<2.5/2.75?7.5625*(S-=2.25/2.75)*S+.9375:7.5625*(S-=2.625/2.75)*S+.984375},se=function(S){var z=1.70158;return S*S*((z+1)*S-z)},me=function(S){var z=1.70158;return(S-=1)*S*((z+1)*S+z)+1},ve=function(S){var z=1.70158;return(S/=.5)<1?S*S*((1+(z*=1.525))*S-z)*.5:.5*((S-=2)*S*((1+(z*=1.525))*S+z)+2)},Q=function(S){return-1*Math.pow(4,-8*S)*Math.sin((6*S-1)*(2*Math.PI)/2)+1},ae=function(S){var z=1.70158;return(S/=.5)<1?S*S*((1+(z*=1.525))*S-z)*.5:.5*((S-=2)*S*((1+(z*=1.525))*S+z)+2)},we=function(S){var z=1.70158;return S*S*((z+1)*S-z)},Pe=function(S){var z=1.70158;return(S-=1)*S*((z+1)*S+z)+1},_e=function(S){return S<1/2.75?7.5625*S*S:S<2/2.75?7.5625*(S-=1.5/2.75)*S+.75:S<2.5/2.75?7.5625*(S-=2.25/2.75)*S+.9375:7.5625*(S-=2.625/2.75)*S+.984375},qe=function(S){return S<1/2.75?7.5625*S*S:S<2/2.75?2-(7.5625*(S-=1.5/2.75)*S+.75):S<2.5/2.75?2-(7.5625*(S-=2.25/2.75)*S+.9375):2-(7.5625*(S-=2.625/2.75)*S+.984375)},We=function(S){return(S/=.5)<1?.5*Math.pow(S,4):-.5*((S-=2)*Math.pow(S,3)-2)},Ue=function(S){return Math.pow(S,4)},$e=function(S){return Math.pow(S,.25)};function X(S,z,te,G,ue,Oe){var ze,it,dt,Bt,St,It=0,Gt=0,cn=0,Ti=function(Mt){return((It*Mt+Gt)*Mt+cn)*Mt},mi=function(Mt){return(3*It*Mt+2*Gt)*Mt+cn},_i=function(Mt){return Mt>=0?Mt:0-Mt};return It=1-(cn=3*z)-(Gt=3*(G-z)-cn),dt=1-(St=3*te)-(Bt=3*(ue-te)-St),ze=S,it=function(Mt){return 1/(200*Mt)}(Oe),function(Mt){return((dt*Mt+Bt)*Mt+St)*Mt}(function(Mt,gi){var vi,Ai,tn,vn,Pn,ei;for(tn=Mt,ei=0;ei<8;ei++){if(vn=Ti(tn)-Mt,_i(vn)<gi)return tn;if(Pn=mi(tn),_i(Pn)<1e-6)break;tn-=vn/Pn}if((tn=Mt)<(vi=0))return vi;if(tn>(Ai=1))return Ai;for(;vi<Ai;){if(vn=Ti(tn),_i(vn-Mt)<gi)return tn;Mt>vn?vi=tn:Ai=tn,tn=.5*(Ai-vi)+vi}return tn}(ze,it))}var Dt,Ce=function(){var S=arguments.length>0&&arguments[0]!==void 0?arguments[0]:.25,z=arguments.length>1&&arguments[1]!==void 0?arguments[1]:.25,te=arguments.length>2&&arguments[2]!==void 0?arguments[2]:.75,G=arguments.length>3&&arguments[3]!==void 0?arguments[3]:.75;return function(ue){return X(ue,S,z,te,G,1)}},Ke=function(S,z,te,G,ue){var Oe=Ce(z,te,G,ue);return Oe.displayName=S,Oe.x1=z,Oe.y1=te,Oe.x2=G,Oe.y2=ue,ht.formulas[S]=Oe},ke=function(S){return delete ht.formulas[S]};function _t(S,z){if(!(S instanceof z))throw new TypeError("Cannot call a class as a function")}function Ze(S,z){for(var te=0;te<z.length;te++){var G=z[te];G.enumerable=G.enumerable||!1,G.configurable=!0,"value"in G&&(G.writable=!0),Object.defineProperty(S,G.key,G)}}function Ve(S){return Ve=typeof Symbol=="function"&&typeof Symbol.iterator=="symbol"?function(z){return typeof z}:function(z){return z&&typeof Symbol=="function"&&z.constructor===Symbol&&z!==Symbol.prototype?"symbol":typeof z},Ve(S)}function st(S){return function(z){if(Array.isArray(z))return Lt(z)}(S)||function(z){if(typeof Symbol<"u"&&Symbol.iterator in Object(z))return Array.from(z)}(S)||function(z,te){if(z){if(typeof z=="string")return Lt(z,te);var G=Object.prototype.toString.call(z).slice(8,-1);return G==="Object"&&z.constructor&&(G=z.constructor.name),G==="Map"||G==="Set"?Array.from(z):G==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(G)?Lt(z,te):void 0}}(S)||function(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}()}function Lt(S,z){(z==null||z>S.length)&&(z=S.length);for(var te=0,G=new Array(z);te<z;te++)G[te]=S[te];return G}function Pt(S,z){var te=Object.keys(S);if(Object.getOwnPropertySymbols){var G=Object.getOwnPropertySymbols(S);z&&(G=G.filter(function(ue){return Object.getOwnPropertyDescriptor(S,ue).enumerable})),te.push.apply(te,G)}return te}function P(S){for(var z=1;z<arguments.length;z++){var te=arguments[z]!=null?arguments[z]:{};z%2?Pt(Object(te),!0).forEach(function(G){E(S,G,te[G])}):Object.getOwnPropertyDescriptors?Object.defineProperties(S,Object.getOwnPropertyDescriptors(te)):Pt(Object(te)).forEach(function(G){Object.defineProperty(S,G,Object.getOwnPropertyDescriptor(te,G))})}return S}function E(S,z,te){return z in S?Object.defineProperty(S,z,{value:te,enumerable:!0,configurable:!0,writable:!0}):S[z]=te,S}var q,le,re,he="linear",Me=typeof window<"u"?window:u.g,pe="afterTween",xe="afterTweenEnd",F="beforeTween",de="tweenCreated",ne="function",Be="string",Le=Me.requestAnimationFrame||Me.webkitRequestAnimationFrame||Me.oRequestAnimationFrame||Me.msRequestAnimationFrame||Me.mozCancelRequestAnimationFrame&&Me.mozRequestAnimationFrame||setTimeout,De=function(){},Se=null,ye=null,Ge=P({},h),O=function(S,z,te,G,ue,Oe,ze){var it,dt,Bt,St=S<Oe?0:(S-Oe)/ue,It=!1;for(var Gt in ze&&ze.call&&(It=!0,it=ze(St)),z)It||(it=((dt=ze[Gt]).call?dt:Ge[dt])(St)),Bt=te[Gt],z[Gt]=Bt+(G[Gt]-Bt)*it;return z},ge=function(S,z){var te=S._timestamp,G=S._currentState,ue=S._delay;if(!(z<te+ue)){var Oe=S._duration,ze=S._targetState,it=te+ue+Oe,dt=z>it?it:z;S._hasEnded=dt>=it;var Bt=Oe-(it-dt),St=S._filters.length>0;if(S._hasEnded)return S._render(ze,S._data,Bt),S.stop(!0);St&&S._applyFilter(F),dt<te+ue?te=Oe=dt=1:te+=ue,O(dt,G,S._originalState,ze,Oe,te,S._easing),St&&S._applyFilter(pe),S._render(G,S._data,Bt)}},oe=function(){for(var S,z=ht.now(),te=Se;te;)S=te._next,ge(te,z),te=S},ee=Date.now||function(){return+new Date},fe=!1,Re=function(S){S&&fe||(fe=S,S&&tt())},tt=function S(){q=ee(),fe&&Le.call(Me,S,16.666666666666668),oe()},gt=function(S){var z=arguments.length>1&&arguments[1]!==void 0?arguments[1]:he,te=arguments.length>2&&arguments[2]!==void 0?arguments[2]:{};if(Array.isArray(z)){var G=Ce.apply(void 0,st(z));return G}var ue=Ve(z);if(Ge[z])return Ge[z];if(ue===Be||ue===ne)for(var Oe in S)te[Oe]=z;else for(var ze in S)te[ze]=z[ze]||he;return te},Wt=function(S){S===Se?(Se=S._next)?Se._previous=null:ye=null:S===ye?(ye=S._previous)?ye._next=null:Se=null:(le=S._previous,re=S._next,le._next=re,re._previous=le),S._previous=S._next=null},ft=typeof Promise=="function"?Promise:null;Dt=Symbol.toStringTag;var ht=function(){function S(){var G=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},ue=arguments.length>1&&arguments[1]!==void 0?arguments[1]:void 0;_t(this,S),E(this,Dt,"Promise"),this._config={},this._data={},this._delay=0,this._filters=[],this._next=null,this._previous=null,this._timestamp=null,this._hasEnded=!1,this._resolve=null,this._reject=null,this._currentState=G||{},this._originalState={},this._targetState={},this._start=De,this._render=De,this._promiseCtor=ft,ue&&this.setConfig(ue)}var z,te;return z=S,te=[{key:"_applyFilter",value:function(G){for(var ue=this._filters.length;ue>0;ue--){var Oe=this._filters[ue-ue][G];Oe&&Oe(this)}}},{key:"tween",value:function(){var G=arguments.length>0&&arguments[0]!==void 0?arguments[0]:void 0;return this._isPlaying&&this.stop(),!G&&this._config||this.setConfig(G),this._pausedAtTime=null,this._timestamp=S.now(),this._start(this.get(),this._data),this._delay&&this._render(this._currentState,this._data,0),this._resume(this._timestamp)}},{key:"setConfig",value:function(){var G=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},ue=this._config;for(var Oe in G)ue[Oe]=G[Oe];var ze=ue.promise,it=ze===void 0?this._promiseCtor:ze,dt=ue.start,Bt=dt===void 0?De:dt,St=ue.finish,It=ue.render,Gt=It===void 0?this._config.step||De:It,cn=ue.step,Ti=cn===void 0?De:cn;this._data=ue.data||ue.attachment||this._data,this._isPlaying=!1,this._pausedAtTime=null,this._scheduleId=null,this._delay=G.delay||0,this._start=Bt,this._render=Gt||Ti,this._duration=ue.duration||500,this._promiseCtor=it,St&&(this._resolve=St);var mi=G.from,_i=G.to,Mt=_i===void 0?{}:_i,gi=this._currentState,vi=this._originalState,Ai=this._targetState;for(var tn in mi)gi[tn]=mi[tn];var vn=!1;for(var Pn in gi){var ei=gi[Pn];vn||Ve(ei)!==Be||(vn=!0),vi[Pn]=ei,Ai[Pn]=Mt.hasOwnProperty(Pn)?Mt[Pn]:ei}if(this._easing=gt(this._currentState,ue.easing,this._easing),this._filters.length=0,vn){for(var Pr in S.filters)S.filters[Pr].doesApply(this)&&this._filters.push(S.filters[Pr]);this._applyFilter(de)}return this}},{key:"then",value:function(G,ue){var Oe=this;return this._promise=new this._promiseCtor(function(ze,it){Oe._resolve=ze,Oe._reject=it}),this._promise.then(G,ue)}},{key:"catch",value:function(G){return this.then().catch(G)}},{key:"finally",value:function(G){return this.then().finally(G)}},{key:"get",value:function(){return P({},this._currentState)}},{key:"set",value:function(G){this._currentState=G}},{key:"pause",value:function(){if(this._isPlaying)return this._pausedAtTime=S.now(),this._isPlaying=!1,Wt(this),this}},{key:"resume",value:function(){return this._resume()}},{key:"_resume",value:function(){var G=arguments.length>0&&arguments[0]!==void 0?arguments[0]:S.now();return this._timestamp===null?this.tween():this._isPlaying?this._promise:(this._pausedAtTime&&(this._timestamp+=G-this._pausedAtTime,this._pausedAtTime=null),this._isPlaying=!0,Se===null?(Se=this,ye=this):(this._previous=ye,ye._next=this,ye=this),this)}},{key:"seek",value:function(G){G=Math.max(G,0);var ue=S.now();return this._timestamp+G===0||(this._timestamp=ue-G,ge(this,ue)),this}},{key:"stop",value:function(){var G=arguments.length>0&&arguments[0]!==void 0&&arguments[0];if(!this._isPlaying)return this;this._isPlaying=!1,Wt(this);var ue=this._filters.length>0;return G&&(ue&&this._applyFilter(F),O(1,this._currentState,this._originalState,this._targetState,1,0,this._easing),ue&&(this._applyFilter(pe),this._applyFilter(xe))),this._resolve&&this._resolve({data:this._data,state:this._currentState,tweenable:this}),this._resolve=null,this._reject=null,this}},{key:"cancel",value:function(){var G=arguments.length>0&&arguments[0]!==void 0&&arguments[0],ue=this._currentState,Oe=this._data,ze=this._isPlaying;return ze?(this._reject&&this._reject({data:Oe,state:ue,tweenable:this}),this._resolve=null,this._reject=null,this.stop(G)):this}},{key:"isPlaying",value:function(){return this._isPlaying}},{key:"hasEnded",value:function(){return this._hasEnded}},{key:"setScheduleFunction",value:function(G){S.setScheduleFunction(G)}},{key:"data",value:function(){var G=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null;return G&&(this._data=P({},G)),this._data}},{key:"dispose",value:function(){for(var G in this)delete this[G]}}],te&&Ze(z.prototype,te),S}();function Ln(){var S=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{},z=new ht;return z.tween(S),z.tweenable=z,z}E(ht,"now",function(){return q}),E(ht,"setScheduleFunction",function(S){return Le=S}),E(ht,"filters",{}),E(ht,"formulas",Ge),Re(!0);var di,dn,ki=/(\d|-|\.)/,Lr=/([^\-0-9.]+)/g,pi=/[0-9.-]+/g,Rr=(di=pi.source,dn=/,\s*/.source,new RegExp("rgba?\\(".concat(di).concat(dn).concat(di).concat(dn).concat(di,"(").concat(dn).concat(di,")?\\)"),"g")),Cr=/^.*\(/,Qn=/#([0-9]|[a-f]){3,6}/gi,Vi="VAL",Ds=function(S,z){return S.map(function(te,G){return"_".concat(z,"_").concat(G)})};function L(S){return parseInt(S,16)}var V=function(S){return"rgb(".concat((z=S,(z=z.replace(/#/,"")).length===3&&(z=(z=z.split(""))[0]+z[0]+z[1]+z[1]+z[2]+z[2]),[L(z.substr(0,2)),L(z.substr(2,2)),L(z.substr(4,2))]).join(","),")");var z},j=function(S,z,te){var G=z.match(S),ue=z.replace(S,Vi);return G&&G.forEach(function(Oe){return ue=ue.replace(Vi,te(Oe))}),ue},K=function(S){for(var z in S){var te=S[z];typeof te=="string"&&te.match(Qn)&&(S[z]=j(Qn,te,V))}},Y=function(S){var z=S.match(pi),te=z.slice(0,3).map(Math.floor),G=S.match(Cr)[0];if(z.length===3)return"".concat(G).concat(te.join(","),")");if(z.length===4)return"".concat(G).concat(te.join(","),",").concat(z[3],")");throw new Error("Invalid rgbChunk: ".concat(S))},Ee=function(S){return S.match(pi)},Ie=function(S,z){var te={};return z.forEach(function(G){te[G]=S[G],delete S[G]}),te},He=function(S,z){return z.map(function(te){return S[te]})},Xe=function(S,z){return z.forEach(function(te){return S=S.replace(Vi,+te.toFixed(4))}),S},et=function(S){for(var z in S._currentState)if(typeof S._currentState[z]=="string")return!0;return!1};function je(S){var z=S._currentState;[z,S._originalState,S._targetState].forEach(K),S._tokenData=function(te){var G,ue,Oe={};for(var ze in te){var it=te[ze];typeof it=="string"&&(Oe[ze]={formatString:(G=it,ue=void 0,ue=G.match(Lr),ue?(ue.length===1||G.charAt(0).match(ki))&&ue.unshift(""):ue=["",""],ue.join(Vi)),chunkNames:Ds(Ee(it),ze)})}return Oe}(z)}function Je(S){var z=S._currentState,te=S._originalState,G=S._targetState,ue=S._easing,Oe=S._tokenData;(function(ze,it){var dt=function(St){var It=it[St].chunkNames,Gt=ze[St];if(typeof Gt=="string"){var cn=Gt.split(" "),Ti=cn[cn.length-1];It.forEach(function(mi,_i){return ze[mi]=cn[_i]||Ti})}else It.forEach(function(mi){return ze[mi]=Gt});delete ze[St]};for(var Bt in it)dt(Bt)})(ue,Oe),[z,te,G].forEach(function(ze){return function(it,dt){var Bt=function(It){Ee(it[It]).forEach(function(Gt,cn){return it[dt[It].chunkNames[cn]]=+Gt}),delete it[It]};for(var St in dt)Bt(St)}(ze,Oe)})}function xt(S){var z=S._currentState,te=S._originalState,G=S._targetState,ue=S._easing,Oe=S._tokenData;[z,te,G].forEach(function(ze){return function(it,dt){for(var Bt in dt){var St=dt[Bt],It=St.chunkNames,Gt=St.formatString,cn=Xe(Gt,He(Ie(it,It),It));it[Bt]=j(Rr,cn,Y)}}(ze,Oe)}),function(ze,it){for(var dt in it){var Bt=it[dt].chunkNames,St=ze[Bt[0]];ze[dt]=typeof St=="string"?Bt.map(function(It){var Gt=ze[It];return delete ze[It],Gt}).join(" "):St}}(ue,Oe)}function Xt(S,z){var te=Object.keys(S);if(Object.getOwnPropertySymbols){var G=Object.getOwnPropertySymbols(S);z&&(G=G.filter(function(ue){return Object.getOwnPropertyDescriptor(S,ue).enumerable})),te.push.apply(te,G)}return te}function Ht(S){for(var z=1;z<arguments.length;z++){var te=arguments[z]!=null?arguments[z]:{};z%2?Xt(Object(te),!0).forEach(function(G){pn(S,G,te[G])}):Object.getOwnPropertyDescriptors?Object.defineProperties(S,Object.getOwnPropertyDescriptors(te)):Xt(Object(te)).forEach(function(G){Object.defineProperty(S,G,Object.getOwnPropertyDescriptor(te,G))})}return S}function pn(S,z,te){return z in S?Object.defineProperty(S,z,{value:te,enumerable:!0,configurable:!0,writable:!0}):S[z]=te,S}var at=new ht,Qe=ht.filters,rr=function(S,z,te,G){var ue=arguments.length>4&&arguments[4]!==void 0?arguments[4]:0,Oe=Ht({},S),ze=gt(S,G);for(var it in at._filters.length=0,at.set({}),at._currentState=Oe,at._originalState=S,at._targetState=z,at._easing=ze,Qe)Qe[it].doesApply(at)&&at._filters.push(Qe[it]);at._applyFilter("tweenCreated"),at._applyFilter("beforeTween");var dt=O(te,Oe,S,z,1,ue,ze);return at._applyFilter("afterTween"),dt};function yt(S,z){(z==null||z>S.length)&&(z=S.length);for(var te=0,G=new Array(z);te<z;te++)G[te]=S[te];return G}function Vn(S,z){if(!(S instanceof z))throw new TypeError("Cannot call a class as a function")}function Dr(S,z){for(var te=0;te<z.length;te++){var G=z[te];G.enumerable=G.enumerable||!1,G.configurable=!0,"value"in G&&(G.writable=!0),Object.defineProperty(S,G.key,G)}}function en(S,z){var te=z.get(S);if(!te)throw new TypeError("attempted to get private field on non-instance");return te.get?te.get.call(S):te.value}var ln=new WeakMap,qt=function(){function S(){Vn(this,S),ln.set(this,{writable:!0,value:[]});for(var G=arguments.length,ue=new Array(G),Oe=0;Oe<G;Oe++)ue[Oe]=arguments[Oe];ue.forEach(this.add.bind(this))}var z,te;return z=S,(te=[{key:"add",value:function(G){return en(this,ln).push(G),G}},{key:"remove",value:function(G){var ue=en(this,ln).indexOf(G);return~ue&&en(this,ln).splice(ue,1),G}},{key:"empty",value:function(){return this.tweenables.map(this.remove.bind(this))}},{key:"isPlaying",value:function(){return en(this,ln).some(function(G){return G.isPlaying()})}},{key:"play",value:function(){return en(this,ln).forEach(function(G){return G.tween()}),this}},{key:"pause",value:function(){return en(this,ln).forEach(function(G){return G.pause()}),this}},{key:"resume",value:function(){return this.playingTweenables.forEach(function(G){return G.resume()}),this}},{key:"stop",value:function(G){return en(this,ln).forEach(function(ue){return ue.stop(G)}),this}},{key:"tweenables",get:function(){return function(ue){if(Array.isArray(ue))return yt(ue)}(G=en(this,ln))||function(ue){if(typeof Symbol<"u"&&Symbol.iterator in Object(ue))return Array.from(ue)}(G)||function(ue,Oe){if(ue){if(typeof ue=="string")return yt(ue,Oe);var ze=Object.prototype.toString.call(ue).slice(8,-1);return ze==="Object"&&ue.constructor&&(ze=ue.constructor.name),ze==="Map"||ze==="Set"?Array.from(ue):ze==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(ze)?yt(ue,Oe):void 0}}(G)||function(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}();var G}},{key:"playingTweenables",get:function(){return en(this,ln).filter(function(G){return!G.hasEnded()})}},{key:"promises",get:function(){return en(this,ln).map(function(G){return G.then()})}}])&&Dr(z.prototype,te),S}();ht.filters.token=f}},a={};function o(l){if(a[l])return a[l].exports;var c=a[l]={exports:{}};return s[l](c,c.exports,o),c.exports}return o.d=function(l,c){for(var u in c)o.o(c,u)&&!o.o(l,u)&&Object.defineProperty(l,u,{enumerable:!0,get:c[u]})},o.g=function(){if(typeof globalThis=="object")return globalThis;try{return this||new Function("return this")()}catch{if(typeof window=="object")return window}}(),o.o=function(l,c){return Object.prototype.hasOwnProperty.call(l,c)},o.r=function(l){typeof Symbol<"u"&&Symbol.toStringTag&&Object.defineProperty(l,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(l,"__esModule",{value:!0})},o(720)}()})},{}],3:[function(t,n,i){var s=t("./shape"),a=t("./utils"),o=function(c,u){this._pathTemplate="M 50,50 m 0,-{radius} a {radius},{radius} 0 1 1 0,{2radius} a {radius},{radius} 0 1 1 0,-{2radius}",this.containerAspectRatio=1,s.apply(this,arguments)};o.prototype=new s,o.prototype.constructor=o,o.prototype._pathString=function(c){var u=c.strokeWidth;c.trailWidth&&c.trailWidth>c.strokeWidth&&(u=c.trailWidth);var h=50-u/2;return a.render(this._pathTemplate,{radius:h,"2radius":h*2})},o.prototype._trailString=function(c){return this._pathString(c)},n.exports=o},{"./shape":8,"./utils":10}],4:[function(t,n,i){var s=t("./shape"),a=t("./utils"),o=function(c,u){this._pathTemplate=u.vertical?"M {center},100 L {center},0":"M 0,{center} L 100,{center}",s.apply(this,arguments)};o.prototype=new s,o.prototype.constructor=o,o.prototype._initializeSvg=function(c,u){var h=u.vertical?"0 0 "+u.strokeWidth+" 100":"0 0 100 "+u.strokeWidth;c.setAttribute("viewBox",h),c.setAttribute("preserveAspectRatio","none")},o.prototype._pathString=function(c){return a.render(this._pathTemplate,{center:c.strokeWidth/2})},o.prototype._trailString=function(c){return this._pathString(c)},n.exports=o},{"./shape":8,"./utils":10}],5:[function(t,n,i){n.exports={Line:t("./line"),Circle:t("./circle"),SemiCircle:t("./semicircle"),Square:t("./square"),Path:t("./path"),Shape:t("./shape"),utils:t("./utils")}},{"./circle":3,"./line":4,"./path":6,"./semicircle":7,"./shape":8,"./square":9,"./utils":10}],6:[function(t,n,i){var s=t("shifty"),a=t("./utils"),o=s.Tweenable,l={easeIn:"easeInCubic",easeOut:"easeOutCubic",easeInOut:"easeInOutCubic"},c=function u(h,f){if(!(this instanceof u))throw new Error("Constructor was called without new keyword");f=a.extend({delay:0,duration:800,easing:"linear",from:{},to:{},step:function(){}},f);var p;a.isString(h)?p=document.querySelector(h):p=h,this.path=p,this._opts=f,this._tweenable=null;var _=this.path.getTotalLength();this.path.style.strokeDasharray=_+" "+_,this.set(0)};c.prototype.value=function(){var h=this._getComputedDashOffset(),f=this.path.getTotalLength(),p=1-h/f;return parseFloat(p.toFixed(6),10)},c.prototype.set=function(h){this.stop(),this.path.style.strokeDashoffset=this._progressToOffset(h);var f=this._opts.step;if(a.isFunction(f)){var p=this._easing(this._opts.easing),_=this._calculateTo(h,p),g=this._opts.shape||this;f(_,g,this._opts.attachment)}},c.prototype.stop=function(){this._stopTween(),this.path.style.strokeDashoffset=this._getComputedDashOffset()},c.prototype.animate=function(h,f,p){f=f||{},a.isFunction(f)&&(p=f,f={});var _=a.extend({},f),g=a.extend({},this._opts);f=a.extend(g,f);var m=this._easing(f.easing),d=this._resolveFromAndTo(h,m,_);this.stop(),this.path.getBoundingClientRect();var b=this._getComputedDashOffset(),v=this._progressToOffset(h),x=this;this._tweenable=new o,this._tweenable.tween({from:a.extend({offset:b},d.from),to:a.extend({offset:v},d.to),duration:f.duration,delay:f.delay,easing:m,step:function(y){x.path.style.strokeDashoffset=y.offset;var M=f.shape||x;f.step(y,M,f.attachment)}}).then(function(y){a.isFunction(p)&&p()}).catch(function(y){throw console.error("Error in tweening:",y),y})},c.prototype._getComputedDashOffset=function(){var h=window.getComputedStyle(this.path,null);return parseFloat(h.getPropertyValue("stroke-dashoffset"),10)},c.prototype._progressToOffset=function(h){var f=this.path.getTotalLength();return f-h*f},c.prototype._resolveFromAndTo=function(h,f,p){return p.from&&p.to?{from:p.from,to:p.to}:{from:this._calculateFrom(f),to:this._calculateTo(h,f)}},c.prototype._calculateFrom=function(h){return s.interpolate(this._opts.from,this._opts.to,this.value(),h)},c.prototype._calculateTo=function(h,f){return s.interpolate(this._opts.from,this._opts.to,h,f)},c.prototype._stopTween=function(){this._tweenable!==null&&(this._tweenable.stop(!0),this._tweenable=null)},c.prototype._easing=function(h){return l.hasOwnProperty(h)?l[h]:h},n.exports=c},{"./utils":10,shifty:2}],7:[function(t,n,i){var s=t("./shape"),a=t("./circle"),o=t("./utils"),l=function(u,h){this._pathTemplate="M 50,50 m -{radius},0 a {radius},{radius} 0 1 1 {2radius},0",this.containerAspectRatio=2,s.apply(this,arguments)};l.prototype=new s,l.prototype.constructor=l,l.prototype._initializeSvg=function(u,h){u.setAttribute("viewBox","0 0 100 50")},l.prototype._initializeTextContainer=function(u,h,f){u.text.style&&(f.style.top="auto",f.style.bottom="0",u.text.alignToBottom?o.setStyle(f,"transform","translate(-50%, 0)"):o.setStyle(f,"transform","translate(-50%, 50%)"))},l.prototype._pathString=a.prototype._pathString,l.prototype._trailString=a.prototype._trailString,n.exports=l},{"./circle":3,"./shape":8,"./utils":10}],8:[function(t,n,i){var s=t("./path"),a=t("./utils"),o="Object is destroyed",l=function c(u,h){if(!(this instanceof c))throw new Error("Constructor was called without new keyword");if(arguments.length!==0){this._opts=a.extend({color:"#555",strokeWidth:1,trailColor:null,trailWidth:null,fill:null,text:{style:{color:null,position:"absolute",left:"50%",top:"50%",padding:0,margin:0,transform:{prefix:!0,value:"translate(-50%, -50%)"}},autoStyleContainer:!0,alignToBottom:!0,value:null,className:"progressbar-text"},svgStyle:{display:"block",width:"100%"},warnings:!1},h,!0),a.isObject(h)&&h.svgStyle!==void 0&&(this._opts.svgStyle=h.svgStyle),a.isObject(h)&&a.isObject(h.text)&&h.text.style!==void 0&&(this._opts.text.style=h.text.style);var f=this._createSvgView(this._opts),p;if(a.isString(u)?p=document.querySelector(u):p=u,!p)throw new Error("Container does not exist: "+u);this._container=p,this._container.appendChild(f.svg),this._opts.warnings&&this._warnContainerAspectRatio(this._container),this._opts.svgStyle&&a.setStyles(f.svg,this._opts.svgStyle),this.svg=f.svg,this.path=f.path,this.trail=f.trail,this.text=null;var _=a.extend({attachment:void 0,shape:this},this._opts);this._progressPath=new s(f.path,_),a.isObject(this._opts.text)&&this._opts.text.value!==null&&this.setText(this._opts.text.value)}};l.prototype.animate=function(u,h,f){if(this._progressPath===null)throw new Error(o);this._progressPath.animate(u,h,f)},l.prototype.stop=function(){if(this._progressPath===null)throw new Error(o);this._progressPath!==void 0&&this._progressPath.stop()},l.prototype.pause=function(){if(this._progressPath===null)throw new Error(o);this._progressPath!==void 0&&this._progressPath._tweenable&&this._progressPath._tweenable.pause()},l.prototype.resume=function(){if(this._progressPath===null)throw new Error(o);this._progressPath!==void 0&&this._progressPath._tweenable&&this._progressPath._tweenable.resume()},l.prototype.destroy=function(){if(this._progressPath===null)throw new Error(o);this.stop(),this.svg.parentNode.removeChild(this.svg),this.svg=null,this.path=null,this.trail=null,this._progressPath=null,this.text!==null&&(this.text.parentNode.removeChild(this.text),this.text=null)},l.prototype.set=function(u){if(this._progressPath===null)throw new Error(o);this._progressPath.set(u)},l.prototype.value=function(){if(this._progressPath===null)throw new Error(o);return this._progressPath===void 0?0:this._progressPath.value()},l.prototype.setText=function(u){if(this._progressPath===null)throw new Error(o);this.text===null&&(this.text=this._createTextContainer(this._opts,this._container),this._container.appendChild(this.text)),a.isObject(u)?(a.removeChildren(this.text),this.text.appendChild(u)):this.text.innerHTML=u},l.prototype._createSvgView=function(u){var h=document.createElementNS("http://www.w3.org/2000/svg","svg");this._initializeSvg(h,u);var f=null;(u.trailColor||u.trailWidth)&&(f=this._createTrail(u),h.appendChild(f));var p=this._createPath(u);return h.appendChild(p),{svg:h,path:p,trail:f}},l.prototype._initializeSvg=function(u,h){u.setAttribute("viewBox","0 0 100 100")},l.prototype._createPath=function(u){var h=this._pathString(u);return this._createPathElement(h,u)},l.prototype._createTrail=function(u){var h=this._trailString(u),f=a.extend({},u);return f.trailColor||(f.trailColor="#eee"),f.trailWidth||(f.trailWidth=f.strokeWidth),f.color=f.trailColor,f.strokeWidth=f.trailWidth,f.fill=null,this._createPathElement(h,f)},l.prototype._createPathElement=function(u,h){var f=document.createElementNS("http://www.w3.org/2000/svg","path");return f.setAttribute("d",u),f.setAttribute("stroke",h.color),f.setAttribute("stroke-width",h.strokeWidth),h.fill?f.setAttribute("fill",h.fill):f.setAttribute("fill-opacity","0"),f},l.prototype._createTextContainer=function(u,h){var f=document.createElement("div");f.className=u.text.className;var p=u.text.style;return p&&(u.text.autoStyleContainer&&(h.style.position="relative"),a.setStyles(f,p),p.color||(f.style.color=u.color)),this._initializeTextContainer(u,h,f),f},l.prototype._initializeTextContainer=function(c,u,h){},l.prototype._pathString=function(u){throw new Error("Override this function for each progress bar")},l.prototype._trailString=function(u){throw new Error("Override this function for each progress bar")},l.prototype._warnContainerAspectRatio=function(u){if(this.containerAspectRatio){var h=window.getComputedStyle(u,null),f=parseFloat(h.getPropertyValue("width"),10),p=parseFloat(h.getPropertyValue("height"),10);a.floatEquals(this.containerAspectRatio,f/p)||(console.warn("Incorrect aspect ratio of container","#"+u.id,"detected:",h.getPropertyValue("width")+"(width)","/",h.getPropertyValue("height")+"(height)","=",f/p),console.warn("Aspect ratio of should be",this.containerAspectRatio))}},n.exports=l},{"./path":6,"./utils":10}],9:[function(t,n,i){var s=t("./shape"),a=t("./utils"),o=function(c,u){this._pathTemplate="M 0,{halfOfStrokeWidth} L {width},{halfOfStrokeWidth} L {width},{width} L {halfOfStrokeWidth},{width} L {halfOfStrokeWidth},{strokeWidth}",this._trailTemplate="M {startMargin},{halfOfStrokeWidth} L {width},{halfOfStrokeWidth} L {width},{width} L {halfOfStrokeWidth},{width} L {halfOfStrokeWidth},{halfOfStrokeWidth}",s.apply(this,arguments)};o.prototype=new s,o.prototype.constructor=o,o.prototype._pathString=function(c){var u=100-c.strokeWidth/2;return a.render(this._pathTemplate,{width:u,strokeWidth:c.strokeWidth,halfOfStrokeWidth:c.strokeWidth/2})},o.prototype._trailString=function(c){var u=100-c.strokeWidth/2;return a.render(this._trailTemplate,{width:u,strokeWidth:c.strokeWidth,halfOfStrokeWidth:c.strokeWidth/2,startMargin:c.strokeWidth/2-c.trailWidth/2})},n.exports=o},{"./shape":8,"./utils":10}],10:[function(t,n,i){var s=t("lodash.merge"),a="Webkit Moz O ms".split(" "),o=.001;function l(v,x){var y=v;for(var M in x)if(x.hasOwnProperty(M)){var T=x[M],N="\\{"+M+"\\}",w=new RegExp(N,"g");y=y.replace(w,T)}return y}function c(v,x,y){for(var M=v.style,T=0;T<a.length;++T){var N=a[T];M[N+h(x)]=y}M[x]=y}function u(v,x){m(x,function(y,M){y!=null&&(g(y)&&y.prefix===!0?c(v,M,y.value):v.style[M]=y)})}function h(v){return v.charAt(0).toUpperCase()+v.slice(1)}function f(v){return typeof v=="string"||v instanceof String}function p(v){return typeof v=="function"}function _(v){return Object.prototype.toString.call(v)==="[object Array]"}function g(v){if(_(v))return!1;var x=typeof v;return x==="object"&&!!v}function m(v,x){for(var y in v)if(v.hasOwnProperty(y)){var M=v[y];x(M,y)}}function d(v,x){return Math.abs(v-x)<o}function b(v){for(;v.firstChild;)v.removeChild(v.firstChild)}n.exports={extend:s,render:l,setStyle:c,setStyles:u,capitalize:h,isString:f,isFunction:p,isObject:g,forEachObject:m,floatEquals:d,removeChildren:b}},{"lodash.merge":1}]},{},[5])(5)})})(ud);var qy=ud.exports;class jy{constructor(){this.result=null,this.loader=new Tb}reset(){this.result=null}async load(e){this.result&&Promise.resolve(this.result);let t=await this.loader.loadAsync(e),n=Array.isArray(t.scene)?t.scene:[t.scene];const i=[];for(let s=0,a=n.length;s<a;s++)n[s].traverseVisible(o=>{o.isMesh&&i.push(o)});if(i.length>0){const s=new vy(i);s.attributes=["position","color","normal","tangent","uv","uv2"],s.applyWorldTransforms=!1;let a=new Sn(s.generate(),new Uo),o=new Dc(a.geometry,{strategy:id,maxLeafTris:1});this.result={scene:t.scene,bvh:o,mesh:a},console.log("==> loaded mesh ",e)}return this.result}}function At(r){return new C(r[0],r[1],r[2])}var D={scene_name:"standard-shader-ball",smooth_normals:!0,bounces:6,max_samples:512,max_volume_steps:8,firefly_clamp:10,wireframe:!1,neutral_color:[.99,.99,.99],skyPower:1,skyColor:[1,1,1],sunPower:.25,sunAngularSize:5,sunLatitude:40,sunLongitude:315,sunColor:[1,1,1],base_weight:1,base_color:[.8,.8,.8],base_diffuse_roughness:0,base_metalness:0,specular_weight:1,specular_color:[1,1,1],specular_roughness:.1,specular_anisotropy:0,specular_ior:1.5,specular_haze:0,specular_haze_spread:.3,specular_retroreflectivity:0,transmission_weight:0,transmission_color:[1,1,1],transmission_depth:0,transmission_scatter:[0,0,0],transmission_scatter_anisotropy:0,transmission_dispersion_abbe_number:20,transmission_dispersion_scale:0,subsurface_weight:0,subsurface_color:[.8,.8,.8],subsurface_radius:.2,subsurface_radius_scale:[1,.5,.25],subsurface_anisotropy:0,coat_weight:0,coat_color:[1,1,1],coat_roughness:0,coat_anisotropy:0,coat_ior:1.6,coat_darkening:1,fuzz_weight:0,fuzz_color:[1,1,1],fuzz_roughness:.5,emission_weight:0,emission_luminance:0,emission_color:[1,1,1],thin_film_weight:0,thin_film_thickness:1e3,thin_film_ior:1.4,geometry_opacity:1,geometry_thin_walled:!1,reset_camera:function(){Nc(D.scene_name)}},sn={FUZZ_ENABLED:!0,COAT_ENABLED:!0,TRANSMISSION_ENABLED:!0,VOLUME_ENABLED:!0,THIN_FILM_ENABLED:!0,HAZE_ENABLED:!0,RETRO_ENABLED:!0},Wn,ct,bt,zt,Jn,ai,ms,fs,fd,Ms,wt=null,Sr=null,qn=null,sn,rn,Ro,uc=!1,si=null,ls,Un,fc,hc,wn,Ic,_a,ra,on,br=0,Yy={"Standard Shader Ball":"standard-shader-ball",Glavenus:"glavenus",Terrain:"terrain","Bearded Man":"bearded-man"};Ky();ua();function hd(){let r=(90-D.sunLatitude)*Math.PI/180,e=D.sunLongitude*Math.PI/180,t=Math.cos(r),n=Math.sin(r),i=Math.cos(e),s=Math.sin(e),a=n*i,o=n*s,l=t;D.sunDir=[a,l,o]}function sa(){return D.fuzz_weight!=0}function aa(){return!0}function oa(){return D.geometry_thin_walled||D.base_metalness==1?!1:D.transmission_weight>0&&D.transmission_depth>0||D.subsurface_weight>0}function la(){return D.transmission_weight>0||D.subsurface_weight>0}function ca(){return D.thin_film_weight>0}function dd(){return D.specular_haze>0}function pd(){return D.specular_retroreflectivity>0}function $y(){ct.outputColorSpace=Kt,Sr&&Sr.dispose(),qn&&qn.dispose(),wt&&wt.dispose(),sn.FUZZ_ENABLED=sa(),sn.COAT_ENABLED=aa(),sn.TRANSMISSION_ENABLED=la(),sn.VOLUME_ENABLED=oa(),sn.THIN_FILM_ENABLED=ca(),sn.HAZE_ENABLED=dd(),sn.RETRO_ENABLED=pd(),on||(Sr=new wi({defines:sn,uniforms:pr.merge([pr.clone(On.phong.uniforms),{cameraWorldMatrix:{value:new Ne},invProjectionMatrix:{value:new Ne},invModelMatrix:{value:new Ne},resolution:{value:new Fe},samples:{value:0},accumulation_weight:{value:1},wireframe:{value:D.wireframe},neutral_color:{value:new C().fromArray(D.neutral_color)},smooth_normals:{value:D.smooth_normals},skyPower:{value:D.skyPower},skyColor:{value:At(D.skyColor)},sunPower:{value:Math.pow(10,D.sunPower)},sunAngularSize:{value:D.sunAngularSize},sunColor:{value:At(D.sunColor)},sunDir:{value:At([0,0,0])},base_weight:{value:D.base_weight},base_color:{value:At(D.base_color)},base_diffuse_roughness:{value:D.base_diffuse_roughness},base_metalness:{value:D.base_metalness},specular_weight:{value:D.specular_weight},specular_color:{value:At(D.specular_color)},specular_roughness:{value:D.specular_roughness},specular_anisotropy:{value:D.specular_anisotropy},specular_ior:{value:D.specular_ior},specular_haze:{value:D.specular_haze},specular_haze_spread:{value:D.specular_haze_spread},specular_retroreflectivity:{value:D.specular_retroreflectivity},transmission_weight:{value:D.transmission_weight},transmission_color:{value:At(D.transmission_color)},transmission_depth:{value:D.transmission_depth},transmission_scatter:{value:At(D.transmission_scatter)},transmission_scatter_anisotropy:{value:D.transmission_scatter_anisotropy},transmission_dispersion_abbe_number:{value:D.transmission_dispersion_abbe_number},transmission_dispersion_scale:{value:D.transmission_dispersion_scale},subsurface_weight:{value:D.subsurface_weight},subsurface_color:{value:At(D.subsurface_color)},subsurface_radius:{value:D.subsurface_radius},subsurface_radius_scale:{value:At(D.subsurface_radius_scale)},subsurface_anisotropy:{value:D.subsurface_anisotropy},coat_weight:{value:D.coat_weight},coat_color:{value:At(D.coat_color)},coat_roughness:{value:D.coat_roughness},coat_anisotropy:{value:D.coat_anisotropy},coat_ior:{value:D.coat_ior},coat_darkening:{value:D.coat_darkening},fuzz_weight:{value:D.fuzz_weight},fuzz_color:{value:At(D.fuzz_color)},fuzz_roughness:{value:D.fuzz_roughness},emission_weight:{value:D.emission_weight},emission_luminance:{value:D.emission_luminance},emission_color:{value:At(D.emission_color)},thin_film_weight:{value:D.thin_film_weight},thin_film_thickness:{value:D.thin_film_thickness},thin_film_ior:{value:D.thin_film_ior},geometry_opacity:{value:D.geometry_opacity},geometry_thin_walled:{value:D.geometry_thin_walled},fuzz_enabled:{value:sa()},coat_enabled:{value:aa()},transmission_enabled:{value:la()},volume_enabled:{value:oa()},thin_film_enabled:{value:ca()}}]),vertexShader:Gy,fragmentShader:Hy,lights:!0}),qn=new wi({defines:sn,uniforms:pr.merge([pr.clone(On.phong.uniforms),{cameraWorldMatrix:{value:new Ne},invProjectionMatrix:{value:new Ne},invModelMatrix:{value:new Ne},resolution:{value:new Fe},samples:{value:0},accumulation_weight:{value:1},wireframe:{value:D.wireframe},smooth_normals:{value:D.smooth_normals},skyPower:{value:D.skyPower},skyColor:{value:At(D.skyColor)},sunPower:{value:Math.pow(10,D.sunPower)},sunAngularSize:{value:D.sunAngularSize},sunColor:{value:At(D.sunColor)},sunDir:{value:At([0,0,0])},neutral_color:{value:new C().fromArray(D.neutral_color)}}]),vertexShader:Xy,fragmentShader:Wy,lights:!0})),on&&(wt=new wi({defines:sn,uniforms:pr.merge([pr.clone(On.phong.uniforms),{bvh_surface:{value:new ih},normalAttribute_surface:{value:new Ks},tangentAttribute_surface:{value:new Ks},has_normals_surface:{value:1},has_tangents_surface:{value:0},bvh_props:{value:new ih},normalAttribute_props:{value:new Ks},tangentAttribute_props:{value:new Ks},has_normals_props:{value:1},has_tangents_props:{value:0},ground_texture:{value:null},cameraWorldMatrix:{value:new Ne},invProjectionMatrix:{value:new Ne},invModelMatrix:{value:new Ne},resolution:{value:new Fe},samples:{value:0},accumulation_weight:{value:1},wireframe:{value:D.wireframe},neutral_color:{value:new C().fromArray(D.neutral_color)},smooth_normals:{value:D.smooth_normals},bounces:{value:D.bounces},max_volume_steps:{value:D.max_volume_steps},firefly_clamp:{value:D.firefly_clamp},skyPower:{value:D.skyPower},skyColor:{value:At(D.skyColor)},sunPower:{value:Math.pow(10,D.sunPower)},sunAngularSize:{value:D.sunAngularSize},sunColor:{value:At(D.sunColor)},sunDir:{value:At([0,0,0])},base_weight:{value:D.base_weight},base_color:{value:At(D.base_color)},base_diffuse_roughness:{value:D.base_diffuse_roughness},base_metalness:{value:D.base_metalness},specular_weight:{value:D.specular_weight},specular_color:{value:At(D.specular_color)},specular_roughness:{value:D.specular_roughness},specular_anisotropy:{value:D.specular_anisotropy},specular_ior:{value:D.specular_ior},specular_haze:{value:D.specular_haze},specular_haze_spread:{value:D.specular_haze_spread},specular_retroreflectivity:{value:D.specular_retroreflectivity},transmission_weight:{value:D.transmission_weight},transmission_color:{value:At(D.transmission_color)},transmission_depth:{value:D.transmission_depth},transmission_scatter:{value:At(D.transmission_scatter)},transmission_scatter_anisotropy:{value:D.transmission_scatter_anisotropy},transmission_dispersion_abbe_number:{value:D.transmission_dispersion_abbe_number},transmission_dispersion_scale:{value:D.transmission_dispersion_scale},subsurface_weight:{value:D.subsurface_weight},subsurface_color:{value:At(D.subsurface_color)},subsurface_radius:{value:D.subsurface_radius},subsurface_radius_scale:{value:At(D.subsurface_radius_scale)},subsurface_anisotropy:{value:D.subsurface_anisotropy},coat_weight:{value:D.coat_weight},coat_color:{value:At(D.coat_color)},coat_roughness:{value:D.coat_roughness},coat_anisotropy:{value:D.coat_anisotropy},coat_ior:{value:D.coat_ior},coat_darkening:{value:D.coat_darkening},fuzz_weight:{value:D.fuzz_weight},fuzz_color:{value:At(D.fuzz_color)},fuzz_roughness:{value:D.fuzz_roughness},emission_weight:{value:D.emission_weight},emission_luminance:{value:D.emission_luminance},emission_color:{value:At(D.emission_color)},thin_film_weight:{value:D.thin_film_weight},thin_film_thickness:{value:D.thin_film_thickness},thin_film_ior:{value:D.thin_film_ior},geometry_opacity:{value:D.geometry_opacity},geometry_thin_walled:{value:D.geometry_thin_walled},fuzz_enabled:{value:sa()},coat_enabled:{value:aa()},transmission_enabled:{value:la()},volume_enabled:{value:oa()},thin_film_enabled:{value:ca()}}]),vertexShader:`
            varying vec2 vUv;
            void main()
            {
                vec4 mvPosition = vec4( position, 1.0 );
                mvPosition = modelViewMatrix * mvPosition;
                gl_Position = projectionMatrix * mvPosition;
                vUv = uv;
            }
        `,fragmentShader:`precision highp isampler2D;
                            precision highp usampler2D;
                            precision highp int;
                            ${hy}
                            ${dy}
                        `+Dy+Py+Iy+Ny+Oy+Uy+Fy+By+zy+ky+Vy}))}function Ky(){wn=new qy.Circle("#progress_overlay",{color:"rgba(255, 128, 64, 0.75)",strokeWidth:5,trailColor:"rgba(255, 128, 64, 0.333)",trailWidth:3,svgStyle:{display:"block",width:"100%"},text:{value:"",className:"progressbar__label",style:{color:"rgba(169, 85, 42, 1.0)",position:"absolute",fontWeight:"bold",left:"50%",top:"50%",padding:0,margin:0,transform:{prefix:!0,value:"translate(-50%, -50%)"}},autoStyleContainer:!0,alignToBottom:!0},fill:null,duration:2e3,easing:"linear",from:{color:"rgba( 0,   0,  0, 0.0)"},to:{color:"rgba(32, 255, 32, 1.0)"},warnings:!0}),wn.set(0),wn.setText(""),_a=!1,ls=null,Un=null,fc=null,hc=null,ct=new Xh({antialias:!0,preserveDrawingBuffer:!0}),ct.setPixelRatio(window.devicePixelRatio),ct.setClearColor(594970),ct.setSize(window.innerWidth,window.innerHeight),ct.outputColorSpace=Kt,ct.shadowMap.enabled=!0,ct.shadowMapSoft=!0,ct.shadowMap.type=ph,ct.physicallyBasedShading=!0;const e=ct.getContext().getExtension("KHR_parallel_shader_compile");console.log(e?"Parallel shader compilation enabled":"Parallel shader compilation not supported - shader compilation may be slow"),document.body.appendChild(ct.domElement),on=!1,ms=new lx,document.body.appendChild(ms.dom);let t=document.getElementById("samples");t.style.visibility="visible";let n=document.getElementById("info");n.style.visibility="visible",ai=null,uc=!1,Wn=new jy,ga(D.scene_name)}function uh(r){Jn.background=si,si.mapping=xo,si.colorSpace=Ut,on?(wt.envMap=si,wt.uniforms.envMap.value=si):(qn.envMap=si,qn.uniforms.envMap.value=si,Sr.envMap=si,Sr.uniforms.envMap.value=si),Wn.load(r+"/neutral_objects.glb").then(()=>{on||Wn.result.scene.traverse(e=>{e.isMesh&&(e.material=qn,e.receiveShadow=!0,e.castShadow=!1,e.material.side=jn)}),Jn.add(Wn.result.scene),Un=Wn.result.mesh,on&&(hc=Wn.result.bvh,wt.uniforms.bvh_props.value.updateFrom(hc),wt.uniforms.has_normals_props.value=!1,wt.uniforms.has_tangents_props.value=!1,Un.geometry.attributes.normal&&(wt.uniforms.normalAttribute_props.value.updateFrom(Un.geometry.attributes.normal),wt.uniforms.has_normals_props.value=!0),Un.geometry.attributes.tangent&&(wt.uniforms.tangentAttribute_props.value.updateFrom(Un.geometry.attributes.tangent),wt.uniforms.has_tangents_props.value=!0),console.log("  has_normals_scene:  ",wt.uniforms.has_normals_props),console.log("  has_tangents_scene: ",wt.uniforms.has_tangents_props)),wn.animate(.5),Wn.reset(),Wn.load(r+"/openpbr_objects.glb").then(()=>{on||Wn.result.scene.traverse(n=>{n.isMesh&&(n.material=Sr,n.receiveShadow=!0,n.castShadow=!0)}),Jn.add(Wn.result.scene),ls=Wn.result.mesh,on&&(fc=Wn.result.bvh,wt.uniforms.bvh_surface.value.updateFrom(fc),wt.uniforms.has_normals_surface.value=!1,wt.uniforms.has_tangents_surface.value=!1,ls.geometry.attributes.normal&&(wt.uniforms.normalAttribute_surface.value.updateFrom(ls.geometry.attributes.normal),wt.uniforms.has_normals_surface.value=!0),ls.geometry.attributes.tangent&&(wt.uniforms.tangentAttribute_surface.value.updateFrom(ls.geometry.attributes.tangent),wt.uniforms.has_tangents_surface.value=!0),console.log("  has_normals_surface:  ",wt.uniforms.has_normals_surface),console.log("  has_tangents_surface: ",wt.uniforms.has_tangents_surface),console.log("===> LOADED"));const t=new Sc().load("textures/ground.png");if(t.wrapS=tr,t.wrapT=tr,t.colorSpace=Ut,on)wt.uniforms.ground_texture.value=t;else{t.repeat.set(2,2),t.offset.set(.5,.5);const n=new Fo(200,200),i=new X0({map:t,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),s=new Sn(n,i);s.rotation.x=-Math.PI/2,s.position.y=.01,s.receiveShadow=!0,Jn.add(s)}_a=!0,Jy(),wn.animate(1),document.getElementById("progress_overlay"),Ic=performance.now()})})}function ga(r){if(console.log("Loading scene: ",r),_a=!1,$y(),Jn=new F0,wn.setText("loading meshes..."),wn.animate(0),si)uh(r);else{const e=new Sc;let t="textures/envmaps/etzwihl_16k.jpg";e.load(t,function(n){console.log("-> loaded env map: ",t),si=n,uh(r)})}}function Nc(r){let e=23.6701655,t=.01,n=1e3;bt=new yn(e,window.innerWidth/window.innerHeight,t,n),zt=new wb(bt,ct.domElement),zt.addEventListener("change",()=>{Ae()});let i=new Ne;r=="standard-shader-ball"?i.set(.9396926207859084,0,-.3420201433256687,0,-.2203032561704394,.7649214009184319,-.6052782217606094,0,.26161852717499334,.6441236297613865,.7187909959242699,0,6.531538924716362,19.5,17.948521838355774,1):r=="glavenus"?i.set(.4848291963218869,-6938893903907228e-33,-.8746088556571293,0,-.07533009256065425,.9962839037303908,-.041758356319859954,0,.8713587249512548,.08613003638530015,.4830275243540376,0,23.076273094000275,6.7653774216248,14.822630983786677,1):r=="terrain"?i.set(.7242953632536803,-11102230246251565e-32,-.6894898307946385,0,-.4511571209928634,.7562050657737049,-.4739315886028461,0,.5213957028463604,.6543346991396579,.5477158228088388,0,8.561709328489492,11.460860759783042,8.95672568146927,1):r=="bearded-man"&&i.set(.6586894440882616,-13877787807814457e-33,.752414922929295,0,.13367205033823076,.9840924050751759,-.11702102901499911,0,-.7404458111199431,.17765736200156684,.648211279230448,0,-20.089277049402824,9.131027464916848,18.02162149148976,1),i.transpose(),bt.matrixAutoUpdate=!1,bt.applyMatrix4(i),bt.matrixAutoUpdate=!0,bt.updateMatrixWorld();let s=new C;bt.getWorldDirection(s);let a=bt.position.clone();a.addScaledVector(s,23.39613),zt.target.copy(a),zt.zoomSpeed=1.5,zt.flySpeed=.01,zt.update()}function Zy(){ai&&ai.destroy(),ai=new Pc({width:300});const r=ai.addFolder("Material"),e=r.addFolder("Base");e.add(D,"base_weight",0,1).onChange(f=>{Ae()}),e.addColor(D,"base_color").onChange(f=>{Ae()}),e.add(D,"base_diffuse_roughness",0,1).onChange(f=>{Ae()}),e.add(D,"base_metalness",0,1).onChange(f=>{Ae()});const t=r.addFolder("Specular");t.add(D,"specular_weight",0,1).onChange(f=>{Ae()}),t.addColor(D,"specular_color").onChange(f=>{Ae()}),t.add(D,"specular_roughness",0,1).onChange(f=>{Ae()}),t.add(D,"specular_ior",1,5).onChange(f=>{Ae()}),t.add(D,"specular_anisotropy",0,1).onChange(f=>{Ae()}),t.add(D,"specular_haze",0,1).onChange(f=>{Ae()}),t.add(D,"specular_haze_spread",0,1).onChange(f=>{Ae()}),t.add(D,"specular_retroreflectivity",0,1).onChange(f=>{Ae()});const n=r.addFolder("Transmission");n.add(D,"transmission_weight",0,1).onChange(f=>{Ae()}),n.addColor(D,"transmission_color").onChange(f=>{Ae()}),n.add(D,"transmission_depth",0,1).onChange(f=>{Ae()}),n.addColor(D,"transmission_scatter").onChange(f=>{Ae()}),n.add(D,"transmission_scatter_anisotropy",-1,1).onChange(f=>{Ae()}),n.add(D,"transmission_dispersion_abbe_number",9,91).onChange(f=>{Ae()}),n.add(D,"transmission_dispersion_scale",0,1).onChange(f=>{Ae()}),n.close();const i=r.addFolder("Subsurface");i.add(D,"subsurface_weight",0,1).onChange(f=>{Ae()}),i.addColor(D,"subsurface_color").onChange(f=>{Ae()}),i.add(D,"subsurface_radius",0,1).onChange(f=>{Ae()}),i.addColor(D,"subsurface_radius_scale").onChange(f=>{Ae()}),i.add(D,"subsurface_anisotropy",-1,1).onChange(f=>{Ae()}),i.close();const s=r.addFolder("Coat");s.add(D,"coat_weight",0,1).onChange(f=>{Ae()}),s.addColor(D,"coat_color").onChange(f=>{Ae()}),s.add(D,"coat_roughness",0,1).onChange(f=>{Ae()}),s.add(D,"coat_ior",1,3).onChange(f=>{Ae()}),s.add(D,"coat_anisotropy",0,1).onChange(f=>{Ae()}),s.add(D,"coat_darkening",0,1).onChange(f=>{Ae()}),s.close();const a=r.addFolder("Fuzz");a.add(D,"fuzz_weight",0,1).onChange(f=>{Ae()}),a.addColor(D,"fuzz_color").onChange(f=>{Ae()}),a.add(D,"fuzz_roughness",0,1).onChange(f=>{Ae()}),a.close();const o=r.addFolder("Emission");o.add(D,"emission_weight",0,1).onChange(f=>{Ae()}),o.add(D,"emission_luminance",0,10).onChange(f=>{Ae()}),o.addColor(D,"emission_color").onChange(f=>{Ae()}),o.close();const l=r.addFolder("Thin Film");l.add(D,"thin_film_weight",0,1).onChange(f=>{Ae()}),l.add(D,"thin_film_thickness",0,2e4).onChange(f=>{Ae()}),l.add(D,"thin_film_ior",1,3).onChange(f=>{Ae()}),l.close();const c=r.addFolder("Geometry");c.add(D,"geometry_opacity",0,1).onChange(f=>{Ae()}),c.add(D,"geometry_thin_walled").onChange(f=>{Ae()}),c.close();const u=ai.addFolder("Lighting");u.add(D,"skyPower",0,2).onChange(f=>{Ae()}),u.addColor(D,"skyColor").onChange(f=>{Ae()}),u.add(D,"sunPower",-4,4).onChange(f=>{Ae()}),u.add(D,"sunAngularSize",0,40).onChange(f=>{Ae()}),u.add(D,"sunLatitude",0,90).onChange(f=>{Ae()}),u.add(D,"sunLongitude",0,360).onChange(f=>{Ae()}),u.addColor(D,"sunColor").onChange(f=>{Ae()}),u.close();const h=ai.addFolder("Renderer");h.add(D,"scene_name",Yy).onChange(f=>{ga(f)}),h.add(D,"smooth_normals").onChange(f=>{Ae()}),h.add(D,"wireframe").onChange(f=>{Ae()}),h.addColor(D,"neutral_color").onChange(f=>{Ae()}),h.add(D,"bounces",0,100,1).onChange(f=>{Ae()}),h.add(D,"max_samples").onChange(f=>{ga(D.scene_name)}),h.add(D,"max_volume_steps",1,100,1).onChange(f=>{Ae()}),h.add(D,"firefly_clamp",1,1e3).onChange(f=>{Ae()}),h.close(),ai.add(D,"reset_camera"),ai.open()}function Jy(){if(console.log(Jn),!on){rn=new Jh(16777215,1),hd();let r=20;rn.position.set(Un.position[0]+r*D.sunDir[0],Un.position[1]+r*D.sunDir[1],Un.position[2]+r*D.sunDir[2]),rn.target.position.copy(Un.position),rn.castShadow=!0,rn.shadow.mapSize.width=2048,rn.shadow.mapSize.height=2048;let e=9;rn.shadow.camera.left=-e,rn.shadow.camera.right=e,rn.shadow.camera.bottom=-e,rn.shadow.camera.top=e,rn.shadow.camera.near=10,rn.shadow.camera.far=100,rn.shadowDarkness=0,Jn.add(rn),Ro=new ub(0),Jn.add(Ro)}on&&(fs=new Nf(wt),wt.transparent=!0,wt.depthWrite=!1,Ms=new nr(1,1,{format:fn,type:En,colorSpace:Kt}),fd=new Nf(new Zi({map:Ms.texture}))),md(),uc||Nc(D.scene_name),uc=!0,Zy(),window.addEventListener("resize",fh,!1),fh()}function md(){let r=new xa(-1,1,1,-1,0,1);Qy();let e=[ct.compileAsync(Jn,r)];on&&fs&&e.push(ct.compileAsync(fs._mesh,r)),Promise.all(e).then(()=>{console.log("shaders successfully compiled."),on&&fs&&Ms&&(ct.setRenderTarget(Ms),fs.render(ct),ct.setRenderTarget(null),Ae()),ew()}).catch(t=>{console.log("shader compilation error: "+t)})}function Qy(){console.log("startCompilationProgress");let r=document.getElementById("progress_overlay");r.style.display="block",r.style.opacity=1,wn.set(0),wn.setText("shaders compiling..."),ra=!0}function ew(){console.log("finishCompilationProgress"),wn.set(1),Ic=performance.now(),ra=!1}function fh(){bt.aspect=window.innerWidth/window.innerHeight,bt.updateProjectionMatrix();const r=window.innerWidth,e=window.innerHeight;ct.setSize(r,e),ct.setPixelRatio(1),on&&Ms.setSize(r,e),Ae()}function un(r){return new C(r[0],r[1],r[2])}function Ae(){br=0;let r=!1;r=r||sn.FUZZ_ENABLED!=sa(),r=r||sn.COAT_ENABLED!=aa(),r=r||sn.TRANSMISSION_ENABLED!=la(),r=r||sn.VOLUME_ENABLED!=oa(),r=r||sn.THIN_FILM_ENABLED!=ca(),r=r||sn.HAZE_ENABLED!=dd(),r=r||sn.RETRO_ENABLED!=pd(),r&&(ga(D.scene_name),md())}function tw(r){let e=document.getElementById("progress_overlay");var t=setInterval(function(){e.style.opacity||(e.style.opacity=1),e.style.opacity>0?e.style.opacity-=.025:(e.style.display="none",e.style.opacity=0,clearInterval(t))},r)}function hh(r){const e=window.innerWidth,t=window.innerHeight;r.cameraWorldMatrix.value.copy(bt.matrixWorld),r.invProjectionMatrix.value.copy(bt.projectionMatrixInverse),r.invModelMatrix.value.copy(Jn.matrixWorld).invert();let n=new Fe(e,t);r.resolution.value.copy(n),r.accumulation_weight.value=1/(br+1),r.samples.value=br,r.wireframe.value=D.wireframe,r.neutral_color.value.copy(un(D.neutral_color)),r.smooth_normals.value=D.smooth_normals,r.bounces&&(r.bounces.value=D.bounces),r.max_volume_steps&&(r.max_volume_steps.value=D.max_volume_steps),r.firefly_clamp&&(r.firefly_clamp.value=D.firefly_clamp),r.base_weight.value=D.base_weight,r.base_color.value.copy(un(D.base_color)),r.base_diffuse_roughness.value=D.base_diffuse_roughness,r.base_metalness.value=D.base_metalness,r.specular_weight.value=D.specular_weight,r.specular_color.value.copy(un(D.specular_color)),r.specular_roughness.value=D.specular_roughness,r.specular_anisotropy.value=D.specular_anisotropy,r.specular_ior.value=D.specular_ior,r.specular_haze.value=D.specular_haze,r.specular_haze_spread.value=D.specular_haze_spread,r.specular_retroreflectivity.value=D.specular_retroreflectivity,r.transmission_weight.value=D.transmission_weight,r.transmission_color.value.copy(un(D.transmission_color)),r.transmission_depth.value=D.transmission_depth,r.transmission_scatter.value.copy(un(D.transmission_scatter)),r.transmission_scatter_anisotropy.value=D.transmission_scatter_anisotropy,r.transmission_dispersion_abbe_number.value=D.transmission_dispersion_abbe_number,r.transmission_dispersion_scale.value=D.transmission_dispersion_scale,r.subsurface_weight.value=D.subsurface_weight,r.subsurface_color.value.copy(un(D.subsurface_color)),r.subsurface_radius.value=D.subsurface_radius,r.subsurface_radius_scale.value.copy(un(D.subsurface_radius_scale)),r.subsurface_anisotropy.value=D.subsurface_anisotropy,r.coat_weight.value=D.coat_weight,r.coat_color.value.copy(un(D.coat_color)),r.coat_roughness.value=D.coat_roughness,r.coat_anisotropy.value=D.coat_anisotropy,r.coat_ior.value=D.coat_ior,r.coat_darkening.value=D.coat_darkening,r.fuzz_weight.value=D.fuzz_weight,r.fuzz_color.value.copy(un(D.fuzz_color)),r.fuzz_roughness.value=D.fuzz_roughness,r.emission_weight.value=D.emission_weight,r.emission_luminance.value=D.emission_luminance,r.emission_color.value.copy(un(D.emission_color)),r.thin_film_weight.value=D.thin_film_weight,r.thin_film_thickness.value=D.thin_film_thickness,r.thin_film_ior.value=D.thin_film_ior,r.geometry_opacity.value=D.geometry_opacity,r.geometry_thin_walled.value=D.geometry_thin_walled,r.skyPower.value=D.skyPower,r.skyColor.value.copy(un(D.skyColor)),r.sunPower.value=Math.pow(10,D.sunPower),r.sunAngularSize.value=D.sunAngularSize,r.sunColor.value.copy(un(D.sunColor)),hd(),r.sunDir.value.copy(un(D.sunDir)),r.fuzz_enabled.value=sa(),r.coat_enabled.value=aa(),r.transmission_enabled.value=la(),r.volume_enabled.value=oa(),r.thin_film_enabled.value=ca()}function ua(){if(console.log("render()"),!_a){console.log("not LOADED"),requestAnimationFrame(ua);return}if(ct.domElement.style.imageRendering="auto",br>=D.max_samples){requestAnimationFrame(ua);return}if(!ra&&_a)if(bt.updateMatrixWorld(),on)hh(wt.uniforms),ct.autoClear=br===0,ct.setRenderTarget(Ms),fs.render(ct),ct.setRenderTarget(null),ct.autoClear=!0,fd.render(ct),br++;else{ct.setRenderTarget(null),hh(Sr.uniforms),qn.uniforms.neutral_color.value.copy(un(D.neutral_color)),qn.uniforms.skyPower.value=D.skyPower,qn.uniforms.skyColor.value.copy(un(D.skyColor)),qn.uniforms.sunPower.value=Math.pow(10,D.sunPower),qn.uniforms.sunColor.value.copy(un(D.sunColor)),qn.uniforms.sunDir.value.copy(un(D.sunDir));let t=20;rn.position.set(Un.position.x+t*D.sunDir[0],Un.position.y+t*D.sunDir[1],Un.position.z+t*D.sunDir[2]),rn.intensity=Math.pow(10,D.sunPower);let n=new Ye(D.sunColor[0],D.sunColor[1],D.sunColor[2]);rn.color.copy(n),rn.updateMatrix();let i=new Ye(D.skyColor[0],D.skyColor[1],D.skyColor[2]);Ro.color.copy(i),Ro.intensity=D.skyPower,ct.shadowMap.needsUpdate=!0,bt.updateProjectionMatrix(),bt.clearViewOffset(),ct.setRenderTarget(null),ct.autoClear=!0,ct.render(Jn,bt)}else Ae(),bt.updateProjectionMatrix(),bt.clearViewOffset(),ct.render(Jn,bt),ct.autoClear=!0;let r=document.getElementById("samples"),e=document.getElementById("info");on?(r.style.visibility="visible",r.innerText=`samples: ${br}`,e.innerText="OpenPBR viewer, pathtracing mode (press 'R' for rasterization)"):(r.style.visibility="hidden",e.innerText="OpenPBR viewer, rasterization mode (press 'R' for pathtracing)"),ra||document.getElementById("progress_overlay").style.display!="none"&&performance.now()-Ic>300&&tw(300),ra&&(console.log("COMPILING..."),wn.value()<.01?wn.animate(1):wn.value()>.99&&(wn.set(0),wn.animate(1))),ms.update(),requestAnimationFrame(ua)}document.onkeydown=function(r){r=r||window.event;var e=r.which?r.which:r.keyCode;switch(e){case 122:{var t=document.body;"webkitCancelFullScreen"in document?t.webkitRequestFullScreen():"mozCancelFullScreen"in document?t.mozRequestFullScreen():console.assert(!1),zt.update(),Ae();break}case 70:{Nc(D.scene_name);break}case 72:{ai.show(ai._hidden),document.body.contains(ms.dom)?document.body.removeChild(ms.dom):document.body.appendChild(ms.dom);let o=document.getElementById("info");o.style.visibility=="visible"?o.style.visibility="hidden":o.style.visibility="visible";let l=document.getElementById("samples");l.style.visibility=="visible"?l.style.visibility="hidden":l.style.visibility="visible";break}case 87:{let o=new C;o.copy(zt.target),o.sub(bt.position);let l=o.length();o.normalize();var n=new C;n.copy(o),n.multiplyScalar(zt.flySpeed*l),bt.position.add(n),zt.target.add(n),zt.update(),Ae();break}case 65:{let o=new C;o.copy(zt.target),o.sub(bt.position);let l=o.length();var i=new C(1,0,0),s=i.transformDirection(bt.matrix),n=new C;n.copy(s),n.multiplyScalar(-zt.flySpeed*l),bt.position.add(n),zt.target.add(n),zt.update(),Ae();break}case 83:{let o=new C;o.copy(zt.target),o.sub(bt.position);let l=o.length();o.normalize();var n=new C;n.copy(o),n.multiplyScalar(-zt.flySpeed*l),bt.position.add(n),zt.target.add(n),zt.update(),Ae();break}case 68:{let o=new C;o.copy(zt.target),o.sub(bt.position);let l=o.length();var i=new C(1,0,0),s=i.transformDirection(bt.matrix),n=new C;n.copy(s),n.multiplyScalar(zt.flySpeed*l),bt.position.add(n),zt.target.add(n),zt.update(),Ae();break}case 80:{var a=document.createElement("a");let o="openpbr-viewer-screenshot.png";a.download=o,ct.domElement.toBlob(function(l){a.href=URL.createObjectURL(l);var c=new MouseEvent("click");a.dispatchEvent(c),requestAnimationFrame(ua)},"image/png",1);break}case 82:{on=!on,ga(D.scene_name);break}}};
