var Uh=Object.defineProperty;var Bh=(o,t,e)=>t in o?Uh(o,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):o[t]=e;var F=(o,t,e)=>Bh(o,typeof t!="symbol"?t+"":t,e);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function e(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=e(i);fetch(i.href,s)}})();/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const _a="170",Fh=0,qa=1,Oh=2,Dl=1,Nl=2,In=3,Fn=0,Oe=1,Qe=2,Zn=0,Gi=1,Xa=2,Ya=3,$a=4,zh=5,ui=100,kh=101,Gh=102,Hh=103,Vh=104,Wh=200,qh=201,Xh=202,Yh=203,Dr=204,Nr=205,$h=206,jh=207,Kh=208,Zh=209,Jh=210,Qh=211,tu=212,eu=213,nu=214,Ur=0,Br=1,Fr=2,Yi=3,Or=4,zr=5,kr=6,Gr=7,Ul=0,iu=1,su=2,Jn=0,ou=1,ru=2,au=3,Bl=4,cu=5,lu=6,hu=7,Fl=300,$i=301,ji=302,Hr=303,Vr=304,Bo=306,Cs=1e3,pi=1001,Wr=1002,ze=1003,uu=1004,zs=1005,vn=1006,Ho=1007,mi=1008,On=1009,Ol=1010,zl=1011,Rs=1012,ya=1013,vi=1014,xn=1015,Ds=1016,Sa=1017,Ma=1018,Ki=1020,kl=35902,Gl=1021,Hl=1022,en=1023,Vl=1024,Wl=1025,Hi=1026,Zi=1027,wa=1028,ba=1029,ql=1030,Ea=1031,Ta=1033,Mo=33776,wo=33777,bo=33778,Eo=33779,qr=35840,Xr=35841,Yr=35842,$r=35843,jr=36196,Kr=37492,Zr=37496,Jr=37808,Qr=37809,ta=37810,ea=37811,na=37812,ia=37813,sa=37814,oa=37815,ra=37816,aa=37817,ca=37818,la=37819,ha=37820,ua=37821,To=36492,da=36494,fa=36495,Xl=36283,pa=36284,ma=36285,ga=36286,du=3200,fu=3201,Yl=0,pu=1,Kn="",Ye="srgb",ts="srgb-linear",Fo="linear",re="srgb",Mi=7680,ja=519,mu=512,gu=513,vu=514,$l=515,xu=516,_u=517,yu=518,Su=519,Ka=35044,Za="300 es",Nn=2e3,Po=2001;class es{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const s=i.indexOf(e);s!==-1&&i.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}}const Ie=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ja=1234567;const Vi=Math.PI/180,Ps=180/Math.PI;function ns(){const o=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ie[o&255]+Ie[o>>8&255]+Ie[o>>16&255]+Ie[o>>24&255]+"-"+Ie[t&255]+Ie[t>>8&255]+"-"+Ie[t>>16&15|64]+Ie[t>>24&255]+"-"+Ie[e&63|128]+Ie[e>>8&255]+"-"+Ie[e>>16&255]+Ie[e>>24&255]+Ie[n&255]+Ie[n>>8&255]+Ie[n>>16&255]+Ie[n>>24&255]).toLowerCase()}function Re(o,t,e){return Math.max(t,Math.min(e,o))}function Aa(o,t){return(o%t+t)%t}function Mu(o,t,e,n,i){return n+(o-t)*(i-n)/(e-t)}function wu(o,t,e){return o!==t?(e-o)/(t-o):0}function bs(o,t,e){return(1-e)*o+e*t}function bu(o,t,e,n){return bs(o,t,1-Math.exp(-e*n))}function Eu(o,t=1){return t-Math.abs(Aa(o,t*2)-t)}function Tu(o,t,e){return o<=t?0:o>=e?1:(o=(o-t)/(e-t),o*o*(3-2*o))}function Au(o,t,e){return o<=t?0:o>=e?1:(o=(o-t)/(e-t),o*o*o*(o*(o*6-15)+10))}function Cu(o,t){return o+Math.floor(Math.random()*(t-o+1))}function Ru(o,t){return o+Math.random()*(t-o)}function Pu(o){return o*(.5-Math.random())}function Lu(o){o!==void 0&&(Ja=o);let t=Ja+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Iu(o){return o*Vi}function Du(o){return o*Ps}function Nu(o){return(o&o-1)===0&&o!==0}function Uu(o){return Math.pow(2,Math.ceil(Math.log(o)/Math.LN2))}function Bu(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function Fu(o,t,e,n,i){const s=Math.cos,r=Math.sin,a=s(e/2),c=r(e/2),l=s((t+n)/2),h=r((t+n)/2),d=s((t-n)/2),u=r((t-n)/2),f=s((n-t)/2),g=r((n-t)/2);switch(i){case"XYX":o.set(a*h,c*d,c*u,a*l);break;case"YZY":o.set(c*u,a*h,c*d,a*l);break;case"ZXZ":o.set(c*d,c*u,a*h,a*l);break;case"XZX":o.set(a*h,c*g,c*f,a*l);break;case"YXY":o.set(c*f,a*h,c*g,a*l);break;case"ZYZ":o.set(c*g,c*f,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function zi(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function Be(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const ye={DEG2RAD:Vi,RAD2DEG:Ps,generateUUID:ns,clamp:Re,euclideanModulo:Aa,mapLinear:Mu,inverseLerp:wu,lerp:bs,damp:bu,pingpong:Eu,smoothstep:Tu,smootherstep:Au,randInt:Cu,randFloat:Ru,randFloatSpread:Pu,seededRandom:Lu,degToRad:Iu,radToDeg:Du,isPowerOfTwo:Nu,ceilPowerOfTwo:Uu,floorPowerOfTwo:Bu,setQuaternionFromProperEuler:Fu,normalize:Be,denormalize:zi};class ht{constructor(t=0,e=0){ht.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class kt{constructor(t,e,n,i,s,r,a,c,l){kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,a,c,l)}set(t,e,n,i,s,r,a,c,l){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=s,h[5]=c,h[6]=n,h[7]=r,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],f=n[5],g=n[8],v=i[0],m=i[3],p=i[6],x=i[1],y=i[4],_=i[7],C=i[2],E=i[5],A=i[8];return s[0]=r*v+a*x+c*C,s[3]=r*m+a*y+c*E,s[6]=r*p+a*_+c*A,s[1]=l*v+h*x+d*C,s[4]=l*m+h*y+d*E,s[7]=l*p+h*_+d*A,s[2]=u*v+f*x+g*C,s[5]=u*m+f*y+g*E,s[8]=u*p+f*_+g*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*r*h-e*a*l-n*s*h+n*a*c+i*s*l-i*r*c}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*r-a*l,u=a*c-h*s,f=l*s-r*c,g=e*d+n*u+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=d*v,t[1]=(i*l-h*n)*v,t[2]=(a*n-i*r)*v,t[3]=u*v,t[4]=(h*e-i*c)*v,t[5]=(i*s-a*e)*v,t[6]=f*v,t[7]=(n*c-l*e)*v,t[8]=(r*e-n*s)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,a){const c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*r+l*a)+r+t,-i*l,i*c,-i*(-l*r+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Vo.makeScale(t,e)),this}rotate(t){return this.premultiply(Vo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Vo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Vo=new kt;function jl(o){for(let t=o.length-1;t>=0;--t)if(o[t]>=65535)return!0;return!1}function Lo(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function Ou(){const o=Lo("canvas");return o.style.display="block",o}const Qa={};function Ss(o){o in Qa||(Qa[o]=!0,console.warn(o))}function zu(o,t,e){return new Promise(function(n,i){function s(){switch(o.clientWaitSync(t,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:i();break;case o.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:n()}}setTimeout(s,e)})}function ku(o){const t=o.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Gu(o){const t=o.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Zt={enabled:!0,workingColorSpace:ts,spaces:{},convert:function(o,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===re&&(o.r=Bn(o.r),o.g=Bn(o.g),o.b=Bn(o.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(o.applyMatrix3(this.spaces[t].toXYZ),o.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===re&&(o.r=Wi(o.r),o.g=Wi(o.g),o.b=Wi(o.b))),o},fromWorkingColorSpace:function(o,t){return this.convert(o,this.workingColorSpace,t)},toWorkingColorSpace:function(o,t){return this.convert(o,t,this.workingColorSpace)},getPrimaries:function(o){return this.spaces[o].primaries},getTransfer:function(o){return o===Kn?Fo:this.spaces[o].transfer},getLuminanceCoefficients:function(o,t=this.workingColorSpace){return o.fromArray(this.spaces[t].luminanceCoefficients)},define:function(o){Object.assign(this.spaces,o)},_getMatrix:function(o,t,e){return o.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(o){return this.spaces[o].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(o=this.workingColorSpace){return this.spaces[o].workingColorSpaceConfig.unpackColorSpace}};function Bn(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function Wi(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}const tc=[.64,.33,.3,.6,.15,.06],ec=[.2126,.7152,.0722],nc=[.3127,.329],ic=new kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),sc=new kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Zt.define({[ts]:{primaries:tc,whitePoint:nc,transfer:Fo,toXYZ:ic,fromXYZ:sc,luminanceCoefficients:ec,workingColorSpaceConfig:{unpackColorSpace:Ye},outputColorSpaceConfig:{drawingBufferColorSpace:Ye}},[Ye]:{primaries:tc,whitePoint:nc,transfer:re,toXYZ:ic,fromXYZ:sc,luminanceCoefficients:ec,outputColorSpaceConfig:{drawingBufferColorSpace:Ye}}});let wi;class Hu{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{wi===void 0&&(wi=Lo("canvas")),wi.width=t.width,wi.height=t.height;const n=wi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=wi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Lo("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=Bn(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Bn(e[n]/255)*255):e[n]=Bn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Vu=0;class Kl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Vu++}),this.uuid=ns(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,a=i.length;r<a;r++)i[r].isDataTexture?s.push(Wo(i[r].image)):s.push(Wo(i[r]))}else s=Wo(i);n.url=s}return e||(t.images[this.uuid]=n),n}}function Wo(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?Hu.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Wu=0;class Ue extends es{constructor(t=Ue.DEFAULT_IMAGE,e=Ue.DEFAULT_MAPPING,n=pi,i=pi,s=vn,r=mi,a=en,c=On,l=Ue.DEFAULT_ANISOTROPY,h=Kn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=ns(),this.name="",this.source=new Kl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new ht(0,0),this.repeat=new ht(1,1),this.center=new ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Cs:t.x=t.x-Math.floor(t.x);break;case pi:t.x=t.x<0?0:1;break;case Wr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Cs:t.y=t.y-Math.floor(t.y);break;case pi:t.y=t.y<0?0:1;break;case Wr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ue.DEFAULT_IMAGE=null;Ue.DEFAULT_MAPPING=Fl;Ue.DEFAULT_ANISOTROPY=1;class xe{constructor(t=0,e=0,n=0,i=1){xe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,s;const c=t.elements,l=c[0],h=c[4],d=c[8],u=c[1],f=c[5],g=c[9],v=c[2],m=c[6],p=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const y=(l+1)/2,_=(f+1)/2,C=(p+1)/2,E=(h+u)/4,A=(d+v)/4,R=(g+m)/4;return y>_&&y>C?y<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(y),i=E/n,s=A/n):_>C?_<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(_),n=E/i,s=R/i):C<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(C),n=A/s,i=R/s),this.set(n,i,s,e),this}let x=Math.sqrt((m-g)*(m-g)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(d-v)/x,this.z=(u-h)/x,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class qu extends es{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:vn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const s=new Ue(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let a=0;a<r;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Kl(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class xi extends qu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Zl extends Ue{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=ze,this.minFilter=ze,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Xu extends Ue{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=ze,this.minFilter=ze,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}let is=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,a){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3];const u=s[r+0],f=s[r+1],g=s[r+2],v=s[r+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=u,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(d!==v||c!==u||l!==f||h!==g){let m=1-a;const p=c*u+l*f+h*g+d*v,x=p>=0?1:-1,y=1-p*p;if(y>Number.EPSILON){const C=Math.sqrt(y),E=Math.atan2(C,p*x);m=Math.sin(m*E)/C,a=Math.sin(a*E)/C}const _=a*x;if(c=c*m+u*_,l=l*m+f*_,h=h*m+g*_,d=d*m+v*_,m===1-a){const C=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=C,l*=C,h*=C,d*=C}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,s,r){const a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=s[r],u=s[r+1],f=s[r+2],g=s[r+3];return t[e]=a*g+h*d+c*f-l*u,t[e+1]=c*g+h*u+l*d-a*f,t[e+2]=l*g+h*f+a*u-c*d,t[e+3]=h*g-a*d-c*u-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,s=t._z,r=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),d=a(s/2),u=c(n/2),f=c(i/2),g=c(s/2);switch(r){case"XYZ":this._x=u*h*d+l*f*g,this._y=l*f*d-u*h*g,this._z=l*h*g+u*f*d,this._w=l*h*d-u*f*g;break;case"YXZ":this._x=u*h*d+l*f*g,this._y=l*f*d-u*h*g,this._z=l*h*g-u*f*d,this._w=l*h*d+u*f*g;break;case"ZXY":this._x=u*h*d-l*f*g,this._y=l*f*d+u*h*g,this._z=l*h*g+u*f*d,this._w=l*h*d-u*f*g;break;case"ZYX":this._x=u*h*d-l*f*g,this._y=l*f*d+u*h*g,this._z=l*h*g-u*f*d,this._w=l*h*d+u*f*g;break;case"YZX":this._x=u*h*d+l*f*g,this._y=l*f*d+u*h*g,this._z=l*h*g-u*f*d,this._w=l*h*d-u*f*g;break;case"XZY":this._x=u*h*d-l*f*g,this._y=l*f*d-u*h*g,this._z=l*h*g+u*f*d,this._w=l*h*d+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],u=n+a+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(r-i)*f}else if(n>a&&n>d){const f=2*Math.sqrt(1+n-a-d);this._w=(h-c)/f,this._x=.25*f,this._y=(i+r)/f,this._z=(s+l)/f}else if(a>d){const f=2*Math.sqrt(1+a-n-d);this._w=(s-l)/f,this._x=(i+r)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+d-n-a);this._w=(r-i)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Re(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,s=t._z,r=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+r*a+i*l-s*c,this._y=i*h+r*c+s*a-n*l,this._z=s*h+r*l+n*c-i*a,this._w=r*h-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,s=this._z,r=this._w;let a=r*t._w+n*t._x+i*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-e;return this._w=f*r+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*s+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-e)*h)/l,u=Math.sin(e*h)/l;return this._w=r*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(oc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(oc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,a=t.z,c=t.w,l=2*(r*i-a*n),h=2*(a*e-s*i),d=2*(s*n-r*e);return this.x=e+c*l+r*d-a*h,this.y=n+c*h+a*l-s*d,this.z=i+c*d+s*h-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,s=t.z,r=e.x,a=e.y,c=e.z;return this.x=i*c-s*a,this.y=s*r-n*c,this.z=n*a-i*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return qo.copy(this).projectOnVector(t),this.sub(qo)}reflect(t){return this.sub(qo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const qo=new D,oc=new is;class _i{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(on.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(on.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=on.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=s.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,on):on.fromBufferAttribute(s,r),on.applyMatrix4(t.matrixWorld),this.expandByPoint(on);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ks.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ks.copy(n.boundingBox)),ks.applyMatrix4(t.matrixWorld),this.union(ks)}const i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,on),on.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ls),Gs.subVectors(this.max,ls),bi.subVectors(t.a,ls),Ei.subVectors(t.b,ls),Ti.subVectors(t.c,ls),Vn.subVectors(Ei,bi),Wn.subVectors(Ti,Ei),ei.subVectors(bi,Ti);let e=[0,-Vn.z,Vn.y,0,-Wn.z,Wn.y,0,-ei.z,ei.y,Vn.z,0,-Vn.x,Wn.z,0,-Wn.x,ei.z,0,-ei.x,-Vn.y,Vn.x,0,-Wn.y,Wn.x,0,-ei.y,ei.x,0];return!Xo(e,bi,Ei,Ti,Gs)||(e=[1,0,0,0,1,0,0,0,1],!Xo(e,bi,Ei,Ti,Gs))?!1:(Hs.crossVectors(Vn,Wn),e=[Hs.x,Hs.y,Hs.z],Xo(e,bi,Ei,Ti,Gs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,on).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(on).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(wn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const wn=[new D,new D,new D,new D,new D,new D,new D,new D],on=new D,ks=new _i,bi=new D,Ei=new D,Ti=new D,Vn=new D,Wn=new D,ei=new D,ls=new D,Gs=new D,Hs=new D,ni=new D;function Xo(o,t,e,n,i){for(let s=0,r=o.length-3;s<=r;s+=3){ni.fromArray(o,s);const a=i.x*Math.abs(ni.x)+i.y*Math.abs(ni.y)+i.z*Math.abs(ni.z),c=t.dot(ni),l=e.dot(ni),h=n.dot(ni);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Yu=new _i,hs=new D,Yo=new D;let ss=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Yu.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;hs.subVectors(t,this.center);const e=hs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(hs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Yo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(hs.copy(t.center).add(Yo)),this.expandByPoint(hs.copy(t.center).sub(Yo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}};const bn=new D,$o=new D,Vs=new D,qn=new D,jo=new D,Ws=new D,Ko=new D;let Jl=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,bn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=bn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(bn.copy(this.origin).addScaledVector(this.direction,e),bn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){$o.copy(t).add(e).multiplyScalar(.5),Vs.copy(e).sub(t).normalize(),qn.copy(this.origin).sub($o);const s=t.distanceTo(e)*.5,r=-this.direction.dot(Vs),a=qn.dot(this.direction),c=-qn.dot(Vs),l=qn.lengthSq(),h=Math.abs(1-r*r);let d,u,f,g;if(h>0)if(d=r*c-a,u=r*a-c,g=s*h,d>=0)if(u>=-g)if(u<=g){const v=1/h;d*=v,u*=v,f=d*(d+r*u+2*a)+u*(r*d+u+2*c)+l}else u=s,d=Math.max(0,-(r*u+a)),f=-d*d+u*(u+2*c)+l;else u=-s,d=Math.max(0,-(r*u+a)),f=-d*d+u*(u+2*c)+l;else u<=-g?(d=Math.max(0,-(-r*s+a)),u=d>0?-s:Math.min(Math.max(-s,-c),s),f=-d*d+u*(u+2*c)+l):u<=g?(d=0,u=Math.min(Math.max(-s,-c),s),f=u*(u+2*c)+l):(d=Math.max(0,-(r*s+a)),u=d>0?s:Math.min(Math.max(-s,-c),s),f=-d*d+u*(u+2*c)+l);else u=r>0?-s:s,d=Math.max(0,-(r*u+a)),f=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy($o).addScaledVector(Vs,u),f}intersectSphere(t,e){bn.subVectors(t.center,this.origin);const n=bn.dot(this.direction),i=bn.dot(bn)-n*n,s=t.radius*t.radius;if(i>s)return null;const r=Math.sqrt(s-i),a=n-r,c=n+r;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,s,r,a,c;const l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,i=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,i=(t.min.x-u.x)*l),h>=0?(s=(t.min.y-u.y)*h,r=(t.max.y-u.y)*h):(s=(t.max.y-u.y)*h,r=(t.min.y-u.y)*h),n>r||s>i||((s>n||isNaN(n))&&(n=s),(r<i||isNaN(i))&&(i=r),d>=0?(a=(t.min.z-u.z)*d,c=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,c=(t.min.z-u.z)*d),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,bn)!==null}intersectTriangle(t,e,n,i,s){jo.subVectors(e,t),Ws.subVectors(n,t),Ko.crossVectors(jo,Ws);let r=this.direction.dot(Ko),a;if(r>0){if(i)return null;a=1}else if(r<0)a=-1,r=-r;else return null;qn.subVectors(this.origin,t);const c=a*this.direction.dot(Ws.crossVectors(qn,Ws));if(c<0)return null;const l=a*this.direction.dot(jo.cross(qn));if(l<0||c+l>r)return null;const h=-a*qn.dot(Ko);return h<0?null:this.at(h/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}};class le{constructor(t,e,n,i,s,r,a,c,l,h,d,u,f,g,v,m){le.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,s,r,a,c,l,h,d,u,f,g,v,m)}set(t,e,n,i,s,r,a,c,l,h,d,u,f,g,v,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=s,p[5]=r,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=d,p[14]=u,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new le().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Ai.setFromMatrixColumn(t,0).length(),s=1/Ai.setFromMatrixColumn(t,1).length(),r=1/Ai.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,s=t.z,r=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),d=Math.sin(s);if(t.order==="XYZ"){const u=r*h,f=r*d,g=a*h,v=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=f+g*l,e[5]=u-v*l,e[9]=-a*c,e[2]=v-u*l,e[6]=g+f*l,e[10]=r*c}else if(t.order==="YXZ"){const u=c*h,f=c*d,g=l*h,v=l*d;e[0]=u+v*a,e[4]=g*a-f,e[8]=r*l,e[1]=r*d,e[5]=r*h,e[9]=-a,e[2]=f*a-g,e[6]=v+u*a,e[10]=r*c}else if(t.order==="ZXY"){const u=c*h,f=c*d,g=l*h,v=l*d;e[0]=u-v*a,e[4]=-r*d,e[8]=g+f*a,e[1]=f+g*a,e[5]=r*h,e[9]=v-u*a,e[2]=-r*l,e[6]=a,e[10]=r*c}else if(t.order==="ZYX"){const u=r*h,f=r*d,g=a*h,v=a*d;e[0]=c*h,e[4]=g*l-f,e[8]=u*l+v,e[1]=c*d,e[5]=v*l+u,e[9]=f*l-g,e[2]=-l,e[6]=a*c,e[10]=r*c}else if(t.order==="YZX"){const u=r*c,f=r*l,g=a*c,v=a*l;e[0]=c*h,e[4]=v-u*d,e[8]=g*d+f,e[1]=d,e[5]=r*h,e[9]=-a*h,e[2]=-l*h,e[6]=f*d+g,e[10]=u-v*d}else if(t.order==="XZY"){const u=r*c,f=r*l,g=a*c,v=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=u*d+v,e[5]=r*h,e[9]=f*d-g,e[2]=g*d-f,e[6]=a*h,e[10]=v*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose($u,t,ju)}lookAt(t,e,n){const i=this.elements;return qe.subVectors(t,e),qe.lengthSq()===0&&(qe.z=1),qe.normalize(),Xn.crossVectors(n,qe),Xn.lengthSq()===0&&(Math.abs(n.z)===1?qe.x+=1e-4:qe.z+=1e-4,qe.normalize(),Xn.crossVectors(n,qe)),Xn.normalize(),qs.crossVectors(qe,Xn),i[0]=Xn.x,i[4]=qs.x,i[8]=qe.x,i[1]=Xn.y,i[5]=qs.y,i[9]=qe.y,i[2]=Xn.z,i[6]=qs.z,i[10]=qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],x=n[3],y=n[7],_=n[11],C=n[15],E=i[0],A=i[4],R=i[8],w=i[12],S=i[1],L=i[5],O=i[9],I=i[13],B=i[2],k=i[6],N=i[10],W=i[14],U=i[3],j=i[7],rt=i[11],ut=i[15];return s[0]=r*E+a*S+c*B+l*U,s[4]=r*A+a*L+c*k+l*j,s[8]=r*R+a*O+c*N+l*rt,s[12]=r*w+a*I+c*W+l*ut,s[1]=h*E+d*S+u*B+f*U,s[5]=h*A+d*L+u*k+f*j,s[9]=h*R+d*O+u*N+f*rt,s[13]=h*w+d*I+u*W+f*ut,s[2]=g*E+v*S+m*B+p*U,s[6]=g*A+v*L+m*k+p*j,s[10]=g*R+v*O+m*N+p*rt,s[14]=g*w+v*I+m*W+p*ut,s[3]=x*E+y*S+_*B+C*U,s[7]=x*A+y*L+_*k+C*j,s[11]=x*R+y*O+_*N+C*rt,s[15]=x*w+y*I+_*W+C*ut,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],u=t[10],f=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+s*c*d-i*l*d-s*a*u+n*l*u+i*a*f-n*c*f)+v*(+e*c*f-e*l*u+s*r*u-i*r*f+i*l*h-s*c*h)+m*(+e*l*d-e*a*f-s*r*d+n*r*f+s*a*h-n*l*h)+p*(-i*a*h-e*c*d+e*a*u+i*r*d-n*r*u+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],u=t[10],f=t[11],g=t[12],v=t[13],m=t[14],p=t[15],x=d*m*l-v*u*l+v*c*f-a*m*f-d*c*p+a*u*p,y=g*u*l-h*m*l-g*c*f+r*m*f+h*c*p-r*u*p,_=h*v*l-g*d*l+g*a*f-r*v*f-h*a*p+r*d*p,C=g*d*c-h*v*c-g*a*u+r*v*u+h*a*m-r*d*m,E=e*x+n*y+i*_+s*C;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/E;return t[0]=x*A,t[1]=(v*u*s-d*m*s-v*i*f+n*m*f+d*i*p-n*u*p)*A,t[2]=(a*m*s-v*c*s+v*i*l-n*m*l-a*i*p+n*c*p)*A,t[3]=(d*c*s-a*u*s-d*i*l+n*u*l+a*i*f-n*c*f)*A,t[4]=y*A,t[5]=(h*m*s-g*u*s+g*i*f-e*m*f-h*i*p+e*u*p)*A,t[6]=(g*c*s-r*m*s-g*i*l+e*m*l+r*i*p-e*c*p)*A,t[7]=(r*u*s-h*c*s+h*i*l-e*u*l-r*i*f+e*c*f)*A,t[8]=_*A,t[9]=(g*d*s-h*v*s-g*n*f+e*v*f+h*n*p-e*d*p)*A,t[10]=(r*v*s-g*a*s+g*n*l-e*v*l-r*n*p+e*a*p)*A,t[11]=(h*a*s-r*d*s-h*n*l+e*d*l+r*n*f-e*a*f)*A,t[12]=C*A,t[13]=(h*v*i-g*d*i+g*n*u-e*v*u-h*n*m+e*d*m)*A,t[14]=(g*a*i-r*v*i-g*n*c+e*v*c+r*n*m-e*a*m)*A,t[15]=(r*d*i-h*a*i+h*n*c-e*d*c-r*n*u+e*a*u)*A,this}scale(t){const e=this.elements,n=t.x,i=t.y,s=t.z;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),s=1-n,r=t.x,a=t.y,c=t.z,l=s*r,h=s*a;return this.set(l*r+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*r,0,l*c-i*a,h*c+i*r,s*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,s=e._x,r=e._y,a=e._z,c=e._w,l=s+s,h=r+r,d=a+a,u=s*l,f=s*h,g=s*d,v=r*h,m=r*d,p=a*d,x=c*l,y=c*h,_=c*d,C=n.x,E=n.y,A=n.z;return i[0]=(1-(v+p))*C,i[1]=(f+_)*C,i[2]=(g-y)*C,i[3]=0,i[4]=(f-_)*E,i[5]=(1-(u+p))*E,i[6]=(m+x)*E,i[7]=0,i[8]=(g+y)*A,i[9]=(m-x)*A,i[10]=(1-(u+v))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let s=Ai.set(i[0],i[1],i[2]).length();const r=Ai.set(i[4],i[5],i[6]).length(),a=Ai.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),t.x=i[12],t.y=i[13],t.z=i[14],rn.copy(this);const l=1/s,h=1/r,d=1/a;return rn.elements[0]*=l,rn.elements[1]*=l,rn.elements[2]*=l,rn.elements[4]*=h,rn.elements[5]*=h,rn.elements[6]*=h,rn.elements[8]*=d,rn.elements[9]*=d,rn.elements[10]*=d,e.setFromRotationMatrix(rn),n.x=s,n.y=r,n.z=a,this}makePerspective(t,e,n,i,s,r,a=Nn){const c=this.elements,l=2*s/(e-t),h=2*s/(n-i),d=(e+t)/(e-t),u=(n+i)/(n-i);let f,g;if(a===Nn)f=-(r+s)/(r-s),g=-2*r*s/(r-s);else if(a===Po)f=-r/(r-s),g=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,s,r,a=Nn){const c=this.elements,l=1/(e-t),h=1/(n-i),d=1/(r-s),u=(e+t)*l,f=(n+i)*h;let g,v;if(a===Nn)g=(r+s)*d,v=-2*d;else if(a===Po)g=s*d,v=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=v,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Ai=new D,rn=new le,$u=new D(0,0,0),ju=new D(1,1,1),Xn=new D,qs=new D,qe=new D,rc=new le,ac=new is;class zn{constructor(t=0,e=0,n=0,i=zn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,s=i[0],r=i[4],a=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Re(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Re(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-r,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Re(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-r,l));break;case"YZX":this._z=Math.asin(Re(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Re(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return rc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(rc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ac.setFromEuler(this),this.setFromQuaternion(ac,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}zn.DEFAULT_ORDER="XYZ";class Ql{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Ku=0;const cc=new D,Ci=new is,En=new le,Xs=new D,us=new D,Zu=new D,Ju=new is,lc=new D(1,0,0),hc=new D(0,1,0),uc=new D(0,0,1),dc={type:"added"},Qu={type:"removed"},Ri={type:"childadded",child:null},Zo={type:"childremoved",child:null};class Se extends es{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=ns(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Se.DEFAULT_UP.clone();const t=new D,e=new zn,n=new is,i=new D(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new le},normalMatrix:{value:new kt}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=Se.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Se.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ql,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ci.setFromAxisAngle(t,e),this.quaternion.multiply(Ci),this}rotateOnWorldAxis(t,e){return Ci.setFromAxisAngle(t,e),this.quaternion.premultiply(Ci),this}rotateX(t){return this.rotateOnAxis(lc,t)}rotateY(t){return this.rotateOnAxis(hc,t)}rotateZ(t){return this.rotateOnAxis(uc,t)}translateOnAxis(t,e){return cc.copy(t).applyQuaternion(this.quaternion),this.position.add(cc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(lc,t)}translateY(t){return this.translateOnAxis(hc,t)}translateZ(t){return this.translateOnAxis(uc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(En.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Xs.copy(t):Xs.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),us.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?En.lookAt(us,Xs,this.up):En.lookAt(Xs,us,this.up),this.quaternion.setFromRotationMatrix(En),i&&(En.extractRotation(i.matrixWorld),Ci.setFromRotationMatrix(En),this.quaternion.premultiply(Ci.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(dc),Ri.child=t,this.dispatchEvent(Ri),Ri.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Qu),Zo.child=t,this.dispatchEvent(Zo),Zo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),En.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),En.multiply(t.parent.matrixWorld)),t.applyMatrix4(En),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(dc),Ri.child=t,this.dispatchEvent(Ri),Ri.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(us,t,Zu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(us,Ju,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const d=c[l];s(t.shapes,d)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(t.materials,this.material[c]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];i.animations.push(s(t.animations,c))}}if(e){const a=r(t.geometries),c=r(t.materials),l=r(t.textures),h=r(t.images),d=r(t.shapes),u=r(t.skeletons),f=r(t.animations),g=r(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function r(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Se.DEFAULT_UP=new D(0,1,0);Se.DEFAULT_MATRIX_AUTO_UPDATE=!0;Se.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const an=new D,Tn=new D,Jo=new D,An=new D,Pi=new D,Li=new D,fc=new D,Qo=new D,tr=new D,er=new D,nr=new xe,ir=new xe,sr=new xe;class tn{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),an.subVectors(t,e),i.cross(an);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(t,e,n,i,s){an.subVectors(i,e),Tn.subVectors(n,e),Jo.subVectors(t,e);const r=an.dot(an),a=an.dot(Tn),c=an.dot(Jo),l=Tn.dot(Tn),h=Tn.dot(Jo),d=r*l-a*a;if(d===0)return s.set(0,0,0),null;const u=1/d,f=(l*c-a*h)*u,g=(r*h-a*c)*u;return s.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,An)===null?!1:An.x>=0&&An.y>=0&&An.x+An.y<=1}static getInterpolation(t,e,n,i,s,r,a,c){return this.getBarycoord(t,e,n,i,An)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,An.x),c.addScaledVector(r,An.y),c.addScaledVector(a,An.z),c)}static getInterpolatedAttribute(t,e,n,i,s,r){return nr.setScalar(0),ir.setScalar(0),sr.setScalar(0),nr.fromBufferAttribute(t,e),ir.fromBufferAttribute(t,n),sr.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(nr,s.x),r.addScaledVector(ir,s.y),r.addScaledVector(sr,s.z),r}static isFrontFacing(t,e,n,i){return an.subVectors(n,e),Tn.subVectors(t,e),an.cross(Tn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return an.subVectors(this.c,this.b),Tn.subVectors(this.a,this.b),an.cross(Tn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return tn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return tn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return tn.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return tn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return tn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,s=this.c;let r,a;Pi.subVectors(i,n),Li.subVectors(s,n),Qo.subVectors(t,n);const c=Pi.dot(Qo),l=Li.dot(Qo);if(c<=0&&l<=0)return e.copy(n);tr.subVectors(t,i);const h=Pi.dot(tr),d=Li.dot(tr);if(h>=0&&d<=h)return e.copy(i);const u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return r=c/(c-h),e.copy(n).addScaledVector(Pi,r);er.subVectors(t,s);const f=Pi.dot(er),g=Li.dot(er);if(g>=0&&f<=g)return e.copy(s);const v=f*l-c*g;if(v<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(Li,a);const m=h*g-f*d;if(m<=0&&d-h>=0&&f-g>=0)return fc.subVectors(s,i),a=(d-h)/(d-h+(f-g)),e.copy(i).addScaledVector(fc,a);const p=1/(m+v+u);return r=v*p,a=u*p,e.copy(n).addScaledVector(Pi,r).addScaledVector(Li,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const th={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yn={h:0,s:0,l:0},Ys={h:0,s:0,l:0};function or(o,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?o+(t-o)*6*e:e<1/2?t:e<2/3?o+(t-o)*6*(2/3-e):o}class Wt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ye){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Zt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Zt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Zt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Zt.workingColorSpace){if(t=Aa(t,1),e=Re(e,0,1),n=Re(n,0,1),e===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=or(r,s,t+1/3),this.g=or(r,s,t),this.b=or(r,s,t-1/3)}return Zt.toWorkingColorSpace(this,i),this}setStyle(t,e=Ye){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ye){const n=th[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Bn(t.r),this.g=Bn(t.g),this.b=Bn(t.b),this}copyLinearToSRGB(t){return this.r=Wi(t.r),this.g=Wi(t.g),this.b=Wi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ye){return Zt.fromWorkingColorSpace(De.copy(this),t),Math.round(Re(De.r*255,0,255))*65536+Math.round(Re(De.g*255,0,255))*256+Math.round(Re(De.b*255,0,255))}getHexString(t=Ye){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Zt.workingColorSpace){Zt.fromWorkingColorSpace(De.copy(this),e);const n=De.r,i=De.g,s=De.b,r=Math.max(n,i,s),a=Math.min(n,i,s);let c,l;const h=(a+r)/2;if(a===r)c=0,l=0;else{const d=r-a;switch(l=h<=.5?d/(r+a):d/(2-r-a),r){case n:c=(i-s)/d+(i<s?6:0);break;case i:c=(s-n)/d+2;break;case s:c=(n-i)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Zt.workingColorSpace){return Zt.fromWorkingColorSpace(De.copy(this),e),t.r=De.r,t.g=De.g,t.b=De.b,t}getStyle(t=Ye){Zt.fromWorkingColorSpace(De.copy(this),t);const e=De.r,n=De.g,i=De.b;return t!==Ye?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Yn),this.setHSL(Yn.h+t,Yn.s+e,Yn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Yn),t.getHSL(Ys);const n=bs(Yn.h,Ys.h,e),i=bs(Yn.s,Ys.s,e),s=bs(Yn.l,Ys.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const De=new Wt;Wt.NAMES=th;let td=0,os=class extends es{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:td++}),this.uuid=ns(),this.name="",this.blending=Gi,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Dr,this.blendDst=Nr,this.blendEquation=ui,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Wt(0,0,0),this.blendAlpha=0,this.depthFunc=Yi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ja,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Mi,this.stencilZFail=Mi,this.stencilZPass=Mi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Gi&&(n.blending=this.blending),this.side!==Fn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Dr&&(n.blendSrc=this.blendSrc),this.blendDst!==Nr&&(n.blendDst=this.blendDst),this.blendEquation!==ui&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Yi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ja&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Mi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Mi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Mi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const r=[];for(const a in s){const c=s[a];delete c.metadata,r.push(c)}return r}if(e){const s=i(t.textures),r=i(t.images);s.length>0&&(n.textures=s),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}};class Ve extends os{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Wt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=Ul,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Me=new D,$s=new ht;class hn{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ka,this.updateRanges=[],this.gpuType=xn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)$s.fromBufferAttribute(this,e),$s.applyMatrix3(t),this.setXY(e,$s.x,$s.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix3(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix4(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyNormalMatrix(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.transformDirection(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=zi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Be(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=zi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Be(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=zi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Be(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=zi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Be(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=zi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Be(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Be(e,this.array),n=Be(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Be(e,this.array),n=Be(n,this.array),i=Be(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){return t*=this.itemSize,this.normalized&&(e=Be(e,this.array),n=Be(n,this.array),i=Be(i,this.array),s=Be(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ka&&(t.usage=this.usage),t}}class eh extends hn{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class nh extends hn{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ce extends hn{constructor(t,e,n){super(new Float32Array(t),e,n)}}let ed=0;const Ze=new le,rr=new Se,Ii=new D,Xe=new _i,ds=new _i,Ce=new D;class ke extends es{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ed++}),this.uuid=ns(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(jl(t)?nh:eh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new kt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ze.makeRotationFromQuaternion(t),this.applyMatrix4(Ze),this}rotateX(t){return Ze.makeRotationX(t),this.applyMatrix4(Ze),this}rotateY(t){return Ze.makeRotationY(t),this.applyMatrix4(Ze),this}rotateZ(t){return Ze.makeRotationZ(t),this.applyMatrix4(Ze),this}translate(t,e,n){return Ze.makeTranslation(t,e,n),this.applyMatrix4(Ze),this}scale(t,e,n){return Ze.makeScale(t,e,n),this.applyMatrix4(Ze),this}lookAt(t){return rr.lookAt(t),rr.updateMatrix(),this.applyMatrix4(rr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ii).negate(),this.translate(Ii.x,Ii.y,Ii.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ce(n,3))}else{for(let n=0,i=e.count;n<i;n++){const s=t[n];e.setXYZ(n,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _i);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const s=e[n];Xe.setFromBufferAttribute(s),this.morphTargetsRelative?(Ce.addVectors(this.boundingBox.min,Xe.min),this.boundingBox.expandByPoint(Ce),Ce.addVectors(this.boundingBox.max,Xe.max),this.boundingBox.expandByPoint(Ce)):(this.boundingBox.expandByPoint(Xe.min),this.boundingBox.expandByPoint(Xe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ss);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Xe.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){const a=e[s];ds.setFromBufferAttribute(a),this.morphTargetsRelative?(Ce.addVectors(Xe.min,ds.min),Xe.expandByPoint(Ce),Ce.addVectors(Xe.max,ds.max),Xe.expandByPoint(Ce)):(Xe.expandByPoint(ds.min),Xe.expandByPoint(ds.max))}Xe.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)Ce.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(Ce));if(e)for(let s=0,r=e.length;s<r;s++){const a=e[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Ce.fromBufferAttribute(a,l),c&&(Ii.fromBufferAttribute(t,l),Ce.add(Ii)),i=Math.max(i,n.distanceToSquared(Ce))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new hn(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),a=[],c=[];for(let R=0;R<n.count;R++)a[R]=new D,c[R]=new D;const l=new D,h=new D,d=new D,u=new ht,f=new ht,g=new ht,v=new D,m=new D;function p(R,w,S){l.fromBufferAttribute(n,R),h.fromBufferAttribute(n,w),d.fromBufferAttribute(n,S),u.fromBufferAttribute(s,R),f.fromBufferAttribute(s,w),g.fromBufferAttribute(s,S),h.sub(l),d.sub(l),f.sub(u),g.sub(u);const L=1/(f.x*g.y-g.x*f.y);isFinite(L)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(d,-f.y).multiplyScalar(L),m.copy(d).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(L),a[R].add(v),a[w].add(v),a[S].add(v),c[R].add(m),c[w].add(m),c[S].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let R=0,w=x.length;R<w;++R){const S=x[R],L=S.start,O=S.count;for(let I=L,B=L+O;I<B;I+=3)p(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const y=new D,_=new D,C=new D,E=new D;function A(R){C.fromBufferAttribute(i,R),E.copy(C);const w=a[R];y.copy(w),y.sub(C.multiplyScalar(C.dot(w))).normalize(),_.crossVectors(E,w);const L=_.dot(c[R])<0?-1:1;r.setXYZW(R,y.x,y.y,y.z,L)}for(let R=0,w=x.length;R<w;++R){const S=x[R],L=S.start,O=S.count;for(let I=L,B=L+O;I<B;I+=3)A(t.getX(I+0)),A(t.getX(I+1)),A(t.getX(I+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new hn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new D,s=new D,r=new D,a=new D,c=new D,l=new D,h=new D,d=new D;if(t)for(let u=0,f=t.count;u<f;u+=3){const g=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);i.fromBufferAttribute(e,g),s.fromBufferAttribute(e,v),r.fromBufferAttribute(e,m),h.subVectors(r,s),d.subVectors(i,s),h.cross(d),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=e.count;u<f;u+=3)i.fromBufferAttribute(e,u+0),s.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),h.subVectors(r,s),d.subVectors(i,s),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ce.fromBufferAttribute(t,e),Ce.normalize(),t.setXYZ(e,Ce.x,Ce.y,Ce.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,d=a.normalized,u=new l.constructor(c.length*h);let f=0,g=0;for(let v=0,m=c.length;v<m;v++){a.isInterleavedBufferAttribute?f=c[v]*a.data.stride+a.offset:f=c[v]*h;for(let p=0;p<h;p++)u[g++]=l[f++]}return new hn(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ke,n=this.index.array,i=this.attributes;for(const a in i){const c=i[a],l=t(c,n);e.setAttribute(a,l)}const s=this.morphAttributes;for(const a in s){const c=[],l=s[a];for(let h=0,d=l.length;h<d;h++){const u=l[h],f=t(u,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,c=r.length;a<c;a++){const l=r[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const i={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){const f=l[d];h.push(f.toJSON(t.data))}h.length>0&&(i[c]=h,s=!0)}s&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(e))}const s=t.morphAttributes;for(const l in s){const h=[],d=s[l];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let l=0,h=r.length;l<h;l++){const d=r[l];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const pc=new le,ii=new Jl,js=new ss,mc=new D,Ks=new D,Zs=new D,Js=new D,ar=new D,Qs=new D,gc=new D,to=new D;class Z extends Se{constructor(t=new ke,e=new Ve){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(s&&a){Qs.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=a[c],d=s[c];h!==0&&(ar.fromBufferAttribute(d,t),r?Qs.addScaledVector(ar,h):Qs.addScaledVector(ar.sub(e),h))}e.add(Qs)}return e}raycast(t,e){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),js.copy(n.boundingSphere),js.applyMatrix4(s),ii.copy(t.ray).recast(t.near),!(js.containsPoint(ii.origin)===!1&&(ii.intersectSphere(js,mc)===null||ii.origin.distanceToSquared(mc)>(t.far-t.near)**2))&&(pc.copy(s).invert(),ii.copy(t.ray).applyMatrix4(pc),!(n.boundingBox!==null&&ii.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ii)))}_computeIntersections(t,e,n){let i;const s=this.geometry,r=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(r))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=r[m.materialIndex],x=Math.max(m.start,f.start),y=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let _=x,C=y;_<C;_+=3){const E=a.getX(_),A=a.getX(_+1),R=a.getX(_+2);i=eo(this,p,t,n,l,h,d,E,A,R),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const x=a.getX(m),y=a.getX(m+1),_=a.getX(m+2);i=eo(this,r,t,n,l,h,d,x,y,_),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(r))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=r[m.materialIndex],x=Math.max(m.start,f.start),y=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let _=x,C=y;_<C;_+=3){const E=_,A=_+1,R=_+2;i=eo(this,p,t,n,l,h,d,E,A,R),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const x=m,y=m+1,_=m+2;i=eo(this,r,t,n,l,h,d,x,y,_),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function nd(o,t,e,n,i,s,r,a){let c;if(t.side===Oe?c=n.intersectTriangle(r,s,i,!0,a):c=n.intersectTriangle(i,s,r,t.side===Fn,a),c===null)return null;to.copy(a),to.applyMatrix4(o.matrixWorld);const l=e.ray.origin.distanceTo(to);return l<e.near||l>e.far?null:{distance:l,point:to.clone(),object:o}}function eo(o,t,e,n,i,s,r,a,c,l){o.getVertexPosition(a,Ks),o.getVertexPosition(c,Zs),o.getVertexPosition(l,Js);const h=nd(o,t,e,n,Ks,Zs,Js,gc);if(h){const d=new D;tn.getBarycoord(gc,Ks,Zs,Js,d),i&&(h.uv=tn.getInterpolatedAttribute(i,a,c,l,d,new ht)),s&&(h.uv1=tn.getInterpolatedAttribute(s,a,c,l,d,new ht)),r&&(h.normal=tn.getInterpolatedAttribute(r,a,c,l,d,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a,b:c,c:l,normal:new D,materialIndex:0};tn.getNormal(Ks,Zs,Js,u.normal),h.face=u,h.barycoord=d}return h}class Xt extends ke{constructor(t=1,e=1,n=1,i=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};const a=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);const c=[],l=[],h=[],d=[];let u=0,f=0;g("z","y","x",-1,-1,n,e,t,r,s,0),g("z","y","x",1,-1,n,e,-t,r,s,1),g("x","z","y",1,1,t,n,e,i,r,2),g("x","z","y",1,-1,t,n,-e,i,r,3),g("x","y","z",1,-1,t,e,n,i,s,4),g("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new ce(l,3)),this.setAttribute("normal",new ce(h,3)),this.setAttribute("uv",new ce(d,2));function g(v,m,p,x,y,_,C,E,A,R,w){const S=_/A,L=C/R,O=_/2,I=C/2,B=E/2,k=A+1,N=R+1;let W=0,U=0;const j=new D;for(let rt=0;rt<N;rt++){const ut=rt*L-I;for(let st=0;st<k;st++){const Gt=st*S-O;j[v]=Gt*x,j[m]=ut*y,j[p]=B,l.push(j.x,j.y,j.z),j[v]=0,j[m]=0,j[p]=E>0?1:-1,h.push(j.x,j.y,j.z),d.push(st/A),d.push(1-rt/R),W+=1}}for(let rt=0;rt<R;rt++)for(let ut=0;ut<A;ut++){const st=u+ut+k*rt,Gt=u+ut+k*(rt+1),K=u+(ut+1)+k*(rt+1),J=u+(ut+1)+k*rt;c.push(st,Gt,J),c.push(Gt,K,J),U+=6}a.addGroup(f,U,w),f+=U,u+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Xt(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ji(o){const t={};for(const e in o){t[e]={};for(const n in o[e]){const i=o[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Fe(o){const t={};for(let e=0;e<o.length;e++){const n=Ji(o[e]);for(const i in n)t[i]=n[i]}return t}function id(o){const t=[];for(let e=0;e<o.length;e++)t.push(o[e].clone());return t}function ih(o){const t=o.getRenderTarget();return t===null?o.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Zt.workingColorSpace}const sh={clone:Ji,merge:Fe};var sd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,od=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class kn extends os{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=sd,this.fragmentShader=od,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ji(t.uniforms),this.uniformsGroups=id(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const r=this.uniforms[i].value;r&&r.isTexture?e.uniforms[i]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[i]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[i]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[i]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[i]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[i]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[i]={type:"m4",value:r.toArray()}:e.uniforms[i]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class oh extends Se{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new le,this.projectionMatrix=new le,this.projectionMatrixInverse=new le,this.coordinateSystem=Nn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const $n=new D,vc=new ht,xc=new ht;class Je extends oh{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ps*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Vi*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ps*2*Math.atan(Math.tan(Vi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){$n.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set($n.x,$n.y).multiplyScalar(-t/$n.z),$n.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set($n.x,$n.y).multiplyScalar(-t/$n.z)}getViewSize(t,e){return this.getViewBounds(t,vc,xc),e.subVectors(xc,vc)}setViewOffset(t,e,n,i,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Vi*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-.5*i;const r=this.view;if(this.view!==null&&this.view.enabled){const c=r.fullWidth,l=r.fullHeight;s+=r.offsetX*i/c,e-=r.offsetY*n/l,i*=r.width/c,n*=r.height/l}const a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Di=-90,Ni=1;class rd extends Se{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Je(Di,Ni,t,e);i.layers=this.layers,this.add(i);const s=new Je(Di,Ni,t,e);s.layers=this.layers,this.add(s);const r=new Je(Di,Ni,t,e);r.layers=this.layers,this.add(r);const a=new Je(Di,Ni,t,e);a.layers=this.layers,this.add(a);const c=new Je(Di,Ni,t,e);c.layers=this.layers,this.add(c);const l=new Je(Di,Ni,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,s,r,a,c]=e;for(const l of e)this.remove(l);if(t===Nn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Po)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,r,a,c,l,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,s),t.setRenderTarget(n,1,i),t.render(e,r),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,c),t.setRenderTarget(n,4,i),t.render(e,l),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class rh extends Ue{constructor(t,e,n,i,s,r,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:$i,super(t,e,n,i,s,r,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class ad extends xi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new rh(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:vn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Xt(5,5,5),s=new kn({name:"CubemapFromEquirect",uniforms:Ji(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:Zn});s.uniforms.tEquirect.value=e;const r=new Z(i,s),a=e.minFilter;return e.minFilter===mi&&(e.minFilter=vn),new rd(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e,n,i){const s=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(s)}}const cr=new D,cd=new D,ld=new kt;class li{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=cr.subVectors(n,e).cross(cd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(cr),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ld.getNormalMatrix(t),i=this.coplanarPoint(cr).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const si=new ss,no=new D;class Ca{constructor(t=new li,e=new li,n=new li,i=new li,s=new li,r=new li){this.planes=[t,e,n,i,s,r]}set(t,e,n,i,s,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(r),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Nn){const n=this.planes,i=t.elements,s=i[0],r=i[1],a=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],f=i[8],g=i[9],v=i[10],m=i[11],p=i[12],x=i[13],y=i[14],_=i[15];if(n[0].setComponents(c-s,u-l,m-f,_-p).normalize(),n[1].setComponents(c+s,u+l,m+f,_+p).normalize(),n[2].setComponents(c+r,u+h,m+g,_+x).normalize(),n[3].setComponents(c-r,u-h,m-g,_-x).normalize(),n[4].setComponents(c-a,u-d,m-v,_-y).normalize(),e===Nn)n[5].setComponents(c+a,u+d,m+v,_+y).normalize();else if(e===Po)n[5].setComponents(a,d,v,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),si.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),si.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(si)}intersectsSprite(t){return si.center.set(0,0,0),si.radius=.7071067811865476,si.applyMatrix4(t.matrixWorld),this.intersectsSphere(si)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(no.x=i.normal.x>0?t.max.x:t.min.x,no.y=i.normal.y>0?t.max.y:t.min.y,no.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(no)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function ah(){let o=null,t=!1,e=null,n=null;function i(s,r){e(s,r),n=o.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=o.requestAnimationFrame(i),t=!0)},stop:function(){o.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){o=s}}}function hd(o){const t=new WeakMap;function e(a,c){const l=a.array,h=a.usage,d=l.byteLength,u=o.createBuffer();o.bindBuffer(c,u),o.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=o.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=o.HALF_FLOAT:f=o.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=o.SHORT;else if(l instanceof Uint32Array)f=o.UNSIGNED_INT;else if(l instanceof Int32Array)f=o.INT;else if(l instanceof Int8Array)f=o.BYTE;else if(l instanceof Uint8Array)f=o.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,c,l){const h=c.array,d=c.updateRanges;if(o.bindBuffer(l,a),d.length===0)o.bufferSubData(l,0,h);else{d.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<d.length;f++){const g=d[u],v=d[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,g=d.length;f<g;f++){const v=d[f];o.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(o.deleteBuffer(c.buffer),t.delete(a))}function r(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:s,update:r}}class Qn extends ke{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const s=t/2,r=e/2,a=Math.floor(n),c=Math.floor(i),l=a+1,h=c+1,d=t/a,u=e/c,f=[],g=[],v=[],m=[];for(let p=0;p<h;p++){const x=p*u-r;for(let y=0;y<l;y++){const _=y*d-s;g.push(_,-x,0),v.push(0,0,1),m.push(y/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let x=0;x<a;x++){const y=x+l*p,_=x+l*(p+1),C=x+1+l*(p+1),E=x+1+l*p;f.push(y,_,E),f.push(_,C,E)}this.setIndex(f),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qn(t.width,t.height,t.widthSegments,t.heightSegments)}}var ud=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dd=`#ifdef USE_ALPHAHASH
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
#endif`,fd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,pd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,md=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,gd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vd=`#ifdef USE_AOMAP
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
#endif`,xd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_d=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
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
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,yd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Sd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Md=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,bd=`#ifdef USE_IRIDESCENCE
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
#endif`,Ed=`#ifdef USE_BUMPMAP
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
#endif`,Td=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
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
	#endif
#endif`,Ad=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Rd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Pd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ld=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Id=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Dd=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Nd=`#define PI 3.141592653589793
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
} // validated`,Ud=`#ifdef ENVMAP_TYPE_CUBE_UV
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
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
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
#endif`,Bd=`vec3 transformedNormal = objectNormal;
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
#endif`,Fd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Od=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,kd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Gd="gl_FragColor = linearToOutputTexel( gl_FragColor );",Hd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Vd=`#ifdef USE_ENVMAP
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
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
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
#endif`,Wd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,qd=`#ifdef USE_ENVMAP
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
#endif`,Xd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yd=`#ifdef USE_ENVMAP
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
#endif`,$d=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,jd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Kd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Zd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Jd=`#ifdef USE_GRADIENTMAP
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
}`,Qd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ef=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nf=`uniform bool receiveShadow;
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
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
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
#endif`,sf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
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
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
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
#endif`,of=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,rf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,af=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lf=`PhysicalMaterial material;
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
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
#endif`,hf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
}`,uf=`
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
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
#endif`,df=`#if defined( RE_IndirectDiffuse )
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
#endif`,ff=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,pf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,xf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,_f=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Sf=`#if defined( USE_POINTS_UV )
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
#endif`,Mf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,wf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,bf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ef=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Tf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Af=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Cf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Rf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Pf=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Lf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,If=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Df=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Nf=`#ifdef USE_NORMALMAP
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
#endif`,Uf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Bf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ff=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Of=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,zf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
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
}`,Gf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Hf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Vf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,qf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Xf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
			float shadowIntensity;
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
			float shadowIntensity;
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
			float shadowIntensity;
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
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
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
		return mix( 1.0, shadow, shadowIntensity );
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
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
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
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,$f=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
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
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,jf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Kf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Zf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Jf=`#ifdef USE_SKINNING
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
#endif`,Qf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tp=`#ifdef USE_SKINNING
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
#endif`,ep=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,np=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ip=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,sp=`#ifndef saturate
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
vec3 CineonToneMapping( vec3 color ) {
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
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,op=`#ifdef USE_TRANSMISSION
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
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,rp=`#ifdef USE_TRANSMISSION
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
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,ap=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,hp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const up=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,dp=`uniform sampler2D t2D;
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
}`,fp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,pp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vp=`#include <common>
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
	#include <morphinstance_vertex>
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
}`,xp=`#if DEPTH_PACKING == 3200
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
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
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
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,_p=`#define DISTANCE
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
	#include <morphinstance_vertex>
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
}`,yp=`#define DISTANCE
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
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Sp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Mp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wp=`uniform float scale;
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
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,bp=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ep=`#include <common>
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
	#include <morphinstance_vertex>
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
}`,Tp=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Ap=`#define LAMBERT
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
	#include <morphinstance_vertex>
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
}`,Cp=`#define LAMBERT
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Rp=`#define MATCAP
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
	#include <morphinstance_vertex>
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
}`,Pp=`#define MATCAP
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Lp=`#define NORMAL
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
	#include <morphinstance_vertex>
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
}`,Ip=`#define NORMAL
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
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Dp=`#define PHONG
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
	#include <morphinstance_vertex>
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
}`,Np=`#define PHONG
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Up=`#define STANDARD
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
	#include <morphinstance_vertex>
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
}`,Bp=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Fp=`#define TOON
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
	#include <morphinstance_vertex>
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
}`,Op=`#define TOON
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,zp=`uniform float size;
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
	#include <morphinstance_vertex>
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
}`,kp=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,Gp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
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
}`,Hp=`uniform vec3 color;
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
}`,Vp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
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
}`,Wp=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,Vt={alphahash_fragment:ud,alphahash_pars_fragment:dd,alphamap_fragment:fd,alphamap_pars_fragment:pd,alphatest_fragment:md,alphatest_pars_fragment:gd,aomap_fragment:vd,aomap_pars_fragment:xd,batching_pars_vertex:_d,batching_vertex:yd,begin_vertex:Sd,beginnormal_vertex:Md,bsdfs:wd,iridescence_fragment:bd,bumpmap_pars_fragment:Ed,clipping_planes_fragment:Td,clipping_planes_pars_fragment:Ad,clipping_planes_pars_vertex:Cd,clipping_planes_vertex:Rd,color_fragment:Pd,color_pars_fragment:Ld,color_pars_vertex:Id,color_vertex:Dd,common:Nd,cube_uv_reflection_fragment:Ud,defaultnormal_vertex:Bd,displacementmap_pars_vertex:Fd,displacementmap_vertex:Od,emissivemap_fragment:zd,emissivemap_pars_fragment:kd,colorspace_fragment:Gd,colorspace_pars_fragment:Hd,envmap_fragment:Vd,envmap_common_pars_fragment:Wd,envmap_pars_fragment:qd,envmap_pars_vertex:Xd,envmap_physical_pars_fragment:sf,envmap_vertex:Yd,fog_vertex:$d,fog_pars_vertex:jd,fog_fragment:Kd,fog_pars_fragment:Zd,gradientmap_pars_fragment:Jd,lightmap_pars_fragment:Qd,lights_lambert_fragment:tf,lights_lambert_pars_fragment:ef,lights_pars_begin:nf,lights_toon_fragment:of,lights_toon_pars_fragment:rf,lights_phong_fragment:af,lights_phong_pars_fragment:cf,lights_physical_fragment:lf,lights_physical_pars_fragment:hf,lights_fragment_begin:uf,lights_fragment_maps:df,lights_fragment_end:ff,logdepthbuf_fragment:pf,logdepthbuf_pars_fragment:mf,logdepthbuf_pars_vertex:gf,logdepthbuf_vertex:vf,map_fragment:xf,map_pars_fragment:_f,map_particle_fragment:yf,map_particle_pars_fragment:Sf,metalnessmap_fragment:Mf,metalnessmap_pars_fragment:wf,morphinstance_vertex:bf,morphcolor_vertex:Ef,morphnormal_vertex:Tf,morphtarget_pars_vertex:Af,morphtarget_vertex:Cf,normal_fragment_begin:Rf,normal_fragment_maps:Pf,normal_pars_fragment:Lf,normal_pars_vertex:If,normal_vertex:Df,normalmap_pars_fragment:Nf,clearcoat_normal_fragment_begin:Uf,clearcoat_normal_fragment_maps:Bf,clearcoat_pars_fragment:Ff,iridescence_pars_fragment:Of,opaque_fragment:zf,packing:kf,premultiplied_alpha_fragment:Gf,project_vertex:Hf,dithering_fragment:Vf,dithering_pars_fragment:Wf,roughnessmap_fragment:qf,roughnessmap_pars_fragment:Xf,shadowmap_pars_fragment:Yf,shadowmap_pars_vertex:$f,shadowmap_vertex:jf,shadowmask_pars_fragment:Kf,skinbase_vertex:Zf,skinning_pars_vertex:Jf,skinning_vertex:Qf,skinnormal_vertex:tp,specularmap_fragment:ep,specularmap_pars_fragment:np,tonemapping_fragment:ip,tonemapping_pars_fragment:sp,transmission_fragment:op,transmission_pars_fragment:rp,uv_pars_fragment:ap,uv_pars_vertex:cp,uv_vertex:lp,worldpos_vertex:hp,background_vert:up,background_frag:dp,backgroundCube_vert:fp,backgroundCube_frag:pp,cube_vert:mp,cube_frag:gp,depth_vert:vp,depth_frag:xp,distanceRGBA_vert:_p,distanceRGBA_frag:yp,equirect_vert:Sp,equirect_frag:Mp,linedashed_vert:wp,linedashed_frag:bp,meshbasic_vert:Ep,meshbasic_frag:Tp,meshlambert_vert:Ap,meshlambert_frag:Cp,meshmatcap_vert:Rp,meshmatcap_frag:Pp,meshnormal_vert:Lp,meshnormal_frag:Ip,meshphong_vert:Dp,meshphong_frag:Np,meshphysical_vert:Up,meshphysical_frag:Bp,meshtoon_vert:Fp,meshtoon_frag:Op,points_vert:zp,points_frag:kp,shadow_vert:Gp,shadow_frag:Hp,sprite_vert:Vp,sprite_frag:Wp},dt={common:{diffuse:{value:new Wt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new kt}},envmap:{envMap:{value:null},envMapRotation:{value:new kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new kt},normalScale:{value:new ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Wt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Wt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0},uvTransform:{value:new kt}},sprite:{diffuse:{value:new Wt(16777215)},opacity:{value:1},center:{value:new ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new kt},alphaMap:{value:null},alphaMapTransform:{value:new kt},alphaTest:{value:0}}},gn={basic:{uniforms:Fe([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:Fe([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Wt(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:Fe([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Wt(0)},specular:{value:new Wt(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:Fe([dt.common,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.roughnessmap,dt.metalnessmap,dt.fog,dt.lights,{emissive:{value:new Wt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:Fe([dt.common,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.gradientmap,dt.fog,dt.lights,{emissive:{value:new Wt(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:Fe([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:Fe([dt.points,dt.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:Fe([dt.common,dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:Fe([dt.common,dt.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:Fe([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:Fe([dt.sprite,dt.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new kt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:Fe([dt.common,dt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:Fe([dt.lights,dt.fog,{color:{value:new Wt(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};gn.physical={uniforms:Fe([gn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new kt},clearcoatNormalScale:{value:new ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new kt},sheen:{value:0},sheenColor:{value:new Wt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new kt},transmissionSamplerSize:{value:new ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new kt},attenuationDistance:{value:0},attenuationColor:{value:new Wt(0)},specularColor:{value:new Wt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new kt},anisotropyVector:{value:new ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new kt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};const io={r:0,b:0,g:0},oi=new zn,qp=new le;function Xp(o,t,e,n,i,s,r){const a=new Wt(0);let c=s===!0?0:1,l,h,d=null,u=0,f=null;function g(x){let y=x.isScene===!0?x.background:null;return y&&y.isTexture&&(y=(x.backgroundBlurriness>0?e:t).get(y)),y}function v(x){let y=!1;const _=g(x);_===null?p(a,c):_&&_.isColor&&(p(_,1),y=!0);const C=o.xr.getEnvironmentBlendMode();C==="additive"?n.buffers.color.setClear(0,0,0,1,r):C==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(o.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function m(x,y){const _=g(y);_&&(_.isCubeTexture||_.mapping===Bo)?(h===void 0&&(h=new Z(new Xt(1,1,1),new kn({name:"BackgroundCubeMaterial",uniforms:Ji(gn.backgroundCube.uniforms),vertexShader:gn.backgroundCube.vertexShader,fragmentShader:gn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),oi.copy(y.backgroundRotation),oi.x*=-1,oi.y*=-1,oi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(oi.y*=-1,oi.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(qp.makeRotationFromEuler(oi)),h.material.toneMapped=Zt.getTransfer(_.colorSpace)!==re,(d!==_||u!==_.version||f!==o.toneMapping)&&(h.material.needsUpdate=!0,d=_,u=_.version,f=o.toneMapping),h.layers.enableAll(),x.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Z(new Qn(2,2),new kn({name:"BackgroundMaterial",uniforms:Ji(gn.background.uniforms),vertexShader:gn.background.vertexShader,fragmentShader:gn.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Zt.getTransfer(_.colorSpace)!==re,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(d!==_||u!==_.version||f!==o.toneMapping)&&(l.material.needsUpdate=!0,d=_,u=_.version,f=o.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function p(x,y){x.getRGB(io,ih(o)),n.buffers.color.setClear(io.r,io.g,io.b,y,r)}return{getClearColor:function(){return a},setClearColor:function(x,y=1){a.set(x),c=y,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(x){c=x,p(a,c)},render:v,addToRenderList:m}}function Yp(o,t){const e=o.getParameter(o.MAX_VERTEX_ATTRIBS),n={},i=u(null);let s=i,r=!1;function a(S,L,O,I,B){let k=!1;const N=d(I,O,L);s!==N&&(s=N,l(s.object)),k=f(S,I,O,B),k&&g(S,I,O,B),B!==null&&t.update(B,o.ELEMENT_ARRAY_BUFFER),(k||r)&&(r=!1,_(S,L,O,I),B!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return o.createVertexArray()}function l(S){return o.bindVertexArray(S)}function h(S){return o.deleteVertexArray(S)}function d(S,L,O){const I=O.wireframe===!0;let B=n[S.id];B===void 0&&(B={},n[S.id]=B);let k=B[L.id];k===void 0&&(k={},B[L.id]=k);let N=k[I];return N===void 0&&(N=u(c()),k[I]=N),N}function u(S){const L=[],O=[],I=[];for(let B=0;B<e;B++)L[B]=0,O[B]=0,I[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:O,attributeDivisors:I,object:S,attributes:{},index:null}}function f(S,L,O,I){const B=s.attributes,k=L.attributes;let N=0;const W=O.getAttributes();for(const U in W)if(W[U].location>=0){const rt=B[U];let ut=k[U];if(ut===void 0&&(U==="instanceMatrix"&&S.instanceMatrix&&(ut=S.instanceMatrix),U==="instanceColor"&&S.instanceColor&&(ut=S.instanceColor)),rt===void 0||rt.attribute!==ut||ut&&rt.data!==ut.data)return!0;N++}return s.attributesNum!==N||s.index!==I}function g(S,L,O,I){const B={},k=L.attributes;let N=0;const W=O.getAttributes();for(const U in W)if(W[U].location>=0){let rt=k[U];rt===void 0&&(U==="instanceMatrix"&&S.instanceMatrix&&(rt=S.instanceMatrix),U==="instanceColor"&&S.instanceColor&&(rt=S.instanceColor));const ut={};ut.attribute=rt,rt&&rt.data&&(ut.data=rt.data),B[U]=ut,N++}s.attributes=B,s.attributesNum=N,s.index=I}function v(){const S=s.newAttributes;for(let L=0,O=S.length;L<O;L++)S[L]=0}function m(S){p(S,0)}function p(S,L){const O=s.newAttributes,I=s.enabledAttributes,B=s.attributeDivisors;O[S]=1,I[S]===0&&(o.enableVertexAttribArray(S),I[S]=1),B[S]!==L&&(o.vertexAttribDivisor(S,L),B[S]=L)}function x(){const S=s.newAttributes,L=s.enabledAttributes;for(let O=0,I=L.length;O<I;O++)L[O]!==S[O]&&(o.disableVertexAttribArray(O),L[O]=0)}function y(S,L,O,I,B,k,N){N===!0?o.vertexAttribIPointer(S,L,O,B,k):o.vertexAttribPointer(S,L,O,I,B,k)}function _(S,L,O,I){v();const B=I.attributes,k=O.getAttributes(),N=L.defaultAttributeValues;for(const W in k){const U=k[W];if(U.location>=0){let j=B[W];if(j===void 0&&(W==="instanceMatrix"&&S.instanceMatrix&&(j=S.instanceMatrix),W==="instanceColor"&&S.instanceColor&&(j=S.instanceColor)),j!==void 0){const rt=j.normalized,ut=j.itemSize,st=t.get(j);if(st===void 0)continue;const Gt=st.buffer,K=st.type,J=st.bytesPerElement,ot=K===o.INT||K===o.UNSIGNED_INT||j.gpuType===ya;if(j.isInterleavedBufferAttribute){const it=j.data,xt=it.stride,bt=j.offset;if(it.isInstancedInterleavedBuffer){for(let It=0;It<U.locationSize;It++)p(U.location+It,it.meshPerAttribute);S.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let It=0;It<U.locationSize;It++)m(U.location+It);o.bindBuffer(o.ARRAY_BUFFER,Gt);for(let It=0;It<U.locationSize;It++)y(U.location+It,ut/U.locationSize,K,rt,xt*J,(bt+ut/U.locationSize*It)*J,ot)}else{if(j.isInstancedBufferAttribute){for(let it=0;it<U.locationSize;it++)p(U.location+it,j.meshPerAttribute);S.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let it=0;it<U.locationSize;it++)m(U.location+it);o.bindBuffer(o.ARRAY_BUFFER,Gt);for(let it=0;it<U.locationSize;it++)y(U.location+it,ut/U.locationSize,K,rt,ut*J,ut/U.locationSize*it*J,ot)}}else if(N!==void 0){const rt=N[W];if(rt!==void 0)switch(rt.length){case 2:o.vertexAttrib2fv(U.location,rt);break;case 3:o.vertexAttrib3fv(U.location,rt);break;case 4:o.vertexAttrib4fv(U.location,rt);break;default:o.vertexAttrib1fv(U.location,rt)}}}}x()}function C(){R();for(const S in n){const L=n[S];for(const O in L){const I=L[O];for(const B in I)h(I[B].object),delete I[B];delete L[O]}delete n[S]}}function E(S){if(n[S.id]===void 0)return;const L=n[S.id];for(const O in L){const I=L[O];for(const B in I)h(I[B].object),delete I[B];delete L[O]}delete n[S.id]}function A(S){for(const L in n){const O=n[L];if(O[S.id]===void 0)continue;const I=O[S.id];for(const B in I)h(I[B].object),delete I[B];delete O[S.id]}}function R(){w(),r=!0,s!==i&&(s=i,l(s.object))}function w(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:R,resetDefaultState:w,dispose:C,releaseStatesOfGeometry:E,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:m,disableUnusedAttributes:x}}function $p(o,t,e){let n;function i(l){n=l}function s(l,h){o.drawArrays(n,l,h),e.update(h,n,1)}function r(l,h,d){d!==0&&(o.drawArraysInstanced(n,l,h,d),e.update(h,n,d))}function a(l,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,d);let f=0;for(let g=0;g<d;g++)f+=h[g];e.update(f,n,1)}function c(l,h,d,u){if(d===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)r(l[g],h[g],u[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,u,0,d);let g=0;for(let v=0;v<d;v++)g+=h[v]*u[v];e.update(g,n,1)}}this.setMode=i,this.render=s,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function jp(o,t,e,n){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");i=o.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(A){return!(A!==en&&n.convert(A)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){const R=A===Ds&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==On&&n.convert(A)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==xn&&!R)}function c(A){if(A==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),g=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=o.getParameter(o.MAX_TEXTURE_SIZE),m=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),p=o.getParameter(o.MAX_VERTEX_ATTRIBS),x=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),y=o.getParameter(o.MAX_VARYING_VECTORS),_=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),C=g>0,E=o.getParameter(o.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:r,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:x,maxVaryings:y,maxFragmentUniforms:_,vertexTextures:C,maxSamples:E}}function Kp(o){const t=this;let e=null,n=0,i=!1,s=!1;const r=new li,a=new kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){const g=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,p=o.get(d);if(!i||g===null||g.length===0||s&&!m)s?h(null):l();else{const x=s?0:n,y=x*4;let _=p.clippingState||null;c.value=_,_=h(g,u,y,f);for(let C=0;C!==y;++C)_[C]=e[C];p.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,g){const v=d!==null?d.length:0;let m=null;if(v!==0){if(m=c.value,g!==!0||m===null){const p=f+v*4,x=u.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<p)&&(m=new Float32Array(p));for(let y=0,_=f;y!==v;++y,_+=4)r.copy(d[y]).applyMatrix4(x,a),r.normal.toArray(m,_),m[_+3]=r.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function Zp(o){let t=new WeakMap;function e(r,a){return a===Hr?r.mapping=$i:a===Vr&&(r.mapping=ji),r}function n(r){if(r&&r.isTexture){const a=r.mapping;if(a===Hr||a===Vr)if(t.has(r)){const c=t.get(r).texture;return e(c,r.mapping)}else{const c=r.image;if(c&&c.height>0){const l=new ad(c.height);return l.fromEquirectangularTexture(o,r),t.set(r,l),r.addEventListener("dispose",i),e(l.texture,r.mapping)}else return null}}return r}function i(r){const a=r.target;a.removeEventListener("dispose",i);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function s(){t=new WeakMap}return{get:n,dispose:s}}class ch extends oh{constructor(t=-1,e=1,n=1,i=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-t,r=n+t,a=i+e,c=i-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ki=4,_c=[.125,.215,.35,.446,.526,.582],di=20,lr=new ch,yc=new Wt;let hr=null,ur=0,dr=0,fr=!1;const hi=(1+Math.sqrt(5))/2,Ui=1/hi,Sc=[new D(-hi,Ui,0),new D(hi,Ui,0),new D(-Ui,0,hi),new D(Ui,0,hi),new D(0,hi,-Ui),new D(0,hi,Ui),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)];class Mc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){hr=this._renderer.getRenderTarget(),ur=this._renderer.getActiveCubeFace(),dr=this._renderer.getActiveMipmapLevel(),fr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,n,i,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ec(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=bc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(hr,ur,dr),this._renderer.xr.enabled=fr,t.scissorTest=!1,so(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===$i||t.mapping===ji?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),hr=this._renderer.getRenderTarget(),ur=this._renderer.getActiveCubeFace(),dr=this._renderer.getActiveMipmapLevel(),fr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:vn,minFilter:vn,generateMipmaps:!1,type:Ds,format:en,colorSpace:ts,depthBuffer:!1},i=wc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=wc(t,e,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Jp(s)),this._blurMaterial=Qp(s,t,e)}return i}_compileMaterial(t){const e=new Z(this._lodPlanes[0],t);this._renderer.compile(e,lr)}_sceneToCubeUV(t,e,n,i){const a=new Je(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(yc),h.toneMapping=Jn,h.autoClear=!1;const f=new Ve({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),g=new Z(new Xt,f);let v=!1;const m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,v=!0):(f.color.copy(yc),v=!0);for(let p=0;p<6;p++){const x=p%3;x===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):x===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const y=this._cubeSize;so(i,x*y,p>2?y:0,y,y),h.setRenderTarget(i),v&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=u,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===$i||t.mapping===ji;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ec()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=bc());const s=i?this._cubemapMaterial:this._equirectMaterial,r=new Z(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;const c=this._cubeSize;so(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(r,lr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let s=1;s<i;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Sc[(i-s-1)%Sc.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,i,s){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,i,"latitudinal",s),this._halfBlur(r,t,n,n,i,"longitudinal",s)}_halfBlur(t,e,n,i,s,r,a){const c=this._renderer,l=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new Z(this._lodPlanes[i],l),u=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*di-1),v=s/g,m=isFinite(s)?1+Math.floor(h*v):di;m>di&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${di}`);const p=[];let x=0;for(let A=0;A<di;++A){const R=A/v,w=Math.exp(-R*R/2);p.push(w),A===0?x+=w:A<m&&(x+=2*w)}for(let A=0;A<p.length;A++)p[A]=p[A]/x;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=r==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:y}=this;u.dTheta.value=g,u.mipInt.value=y-n;const _=this._sizeLods[i],C=3*_*(i>y-ki?i-y+ki:0),E=4*(this._cubeSize-_);so(e,C,E,3*_,2*_),c.setRenderTarget(e),c.render(d,lr)}}function Jp(o){const t=[],e=[],n=[];let i=o;const s=o-ki+1+_c.length;for(let r=0;r<s;r++){const a=Math.pow(2,i);e.push(a);let c=1/a;r>o-ki?c=_c[r-o+ki-1]:r===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,d=1+l,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,g=6,v=3,m=2,p=1,x=new Float32Array(v*g*f),y=new Float32Array(m*g*f),_=new Float32Array(p*g*f);for(let E=0;E<f;E++){const A=E%3*2/3-1,R=E>2?0:-1,w=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];x.set(w,v*g*E),y.set(u,m*g*E);const S=[E,E,E,E,E,E];_.set(S,p*g*E)}const C=new ke;C.setAttribute("position",new hn(x,v)),C.setAttribute("uv",new hn(y,m)),C.setAttribute("faceIndex",new hn(_,p)),t.push(C),i>ki&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function wc(o,t,e){const n=new xi(o,t,e);return n.texture.mapping=Bo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function so(o,t,e,n,i){o.viewport.set(t,e,n,i),o.scissor.set(t,e,n,i)}function Qp(o,t,e){const n=new Float32Array(di),i=new D(0,1,0);return new kn({name:"SphericalGaussianBlur",defines:{n:di,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Ra(),fragmentShader:`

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
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function bc(){return new kn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ra(),fragmentShader:`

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
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Ec(){return new kn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ra(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Ra(){return`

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
	`}function tm(o){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Hr||c===Vr,h=c===$i||c===ji;if(l||h){let d=t.get(a);const u=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new Mc(o)),d=l?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{const f=a.image;return l&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new Mc(o)),d=l?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",s),d.texture):null}}}return a}function i(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function s(a){const c=a.target;c.removeEventListener("dispose",s);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:r}}function em(o){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=o.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Ss("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function nm(o,t,e,n){const i={},s=new WeakMap;function r(d){const u=d.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);for(const g in u.morphAttributes){const v=u.morphAttributes[g];for(let m=0,p=v.length;m<p;m++)t.remove(v[m])}u.removeEventListener("dispose",r),delete i[u.id];const f=s.get(u);f&&(t.remove(f),s.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(d,u){return i[u.id]===!0||(u.addEventListener("dispose",r),i[u.id]=!0,e.memory.geometries++),u}function c(d){const u=d.attributes;for(const g in u)t.update(u[g],o.ARRAY_BUFFER);const f=d.morphAttributes;for(const g in f){const v=f[g];for(let m=0,p=v.length;m<p;m++)t.update(v[m],o.ARRAY_BUFFER)}}function l(d){const u=[],f=d.index,g=d.attributes.position;let v=0;if(f!==null){const x=f.array;v=f.version;for(let y=0,_=x.length;y<_;y+=3){const C=x[y+0],E=x[y+1],A=x[y+2];u.push(C,E,E,A,A,C)}}else if(g!==void 0){const x=g.array;v=g.version;for(let y=0,_=x.length/3-1;y<_;y+=3){const C=y+0,E=y+1,A=y+2;u.push(C,E,E,A,A,C)}}else return;const m=new(jl(u)?nh:eh)(u,1);m.version=v;const p=s.get(d);p&&t.remove(p),s.set(d,m)}function h(d){const u=s.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&l(d)}else l(d);return s.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function im(o,t,e){let n;function i(u){n=u}let s,r;function a(u){s=u.type,r=u.bytesPerElement}function c(u,f){o.drawElements(n,f,s,u*r),e.update(f,n,1)}function l(u,f,g){g!==0&&(o.drawElementsInstanced(n,f,s,u*r,g),e.update(f,n,g))}function h(u,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,s,u,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function d(u,f,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)l(u[p]/r,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,s,u,0,v,0,g);let p=0;for(let x=0;x<g;x++)p+=f[x]*v[x];e.update(p,n,1)}}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function sm(o){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,r,a){switch(e.calls++,r){case o.TRIANGLES:e.triangles+=a*(s/3);break;case o.LINES:e.lines+=a*(s/2);break;case o.LINE_STRIP:e.lines+=a*(s-1);break;case o.LINE_LOOP:e.lines+=a*s;break;case o.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function om(o,t,e){const n=new WeakMap,i=new xe;function s(r,a,c){const l=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(a);if(u===void 0||u.count!==d){let S=function(){R.dispose(),n.delete(a),a.removeEventListener("dispose",S)};var f=S;u!==void 0&&u.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],y=a.morphAttributes.color||[];let _=0;g===!0&&(_=1),v===!0&&(_=2),m===!0&&(_=3);let C=a.attributes.position.count*_,E=1;C>t.maxTextureSize&&(E=Math.ceil(C/t.maxTextureSize),C=t.maxTextureSize);const A=new Float32Array(C*E*4*d),R=new Zl(A,C,E,d);R.type=xn,R.needsUpdate=!0;const w=_*4;for(let L=0;L<d;L++){const O=p[L],I=x[L],B=y[L],k=C*E*4*L;for(let N=0;N<O.count;N++){const W=N*w;g===!0&&(i.fromBufferAttribute(O,N),A[k+W+0]=i.x,A[k+W+1]=i.y,A[k+W+2]=i.z,A[k+W+3]=0),v===!0&&(i.fromBufferAttribute(I,N),A[k+W+4]=i.x,A[k+W+5]=i.y,A[k+W+6]=i.z,A[k+W+7]=0),m===!0&&(i.fromBufferAttribute(B,N),A[k+W+8]=i.x,A[k+W+9]=i.y,A[k+W+10]=i.z,A[k+W+11]=B.itemSize===4?i.w:1)}}u={count:d,texture:R,size:new ht(C,E)},n.set(a,u),a.addEventListener("dispose",S)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)c.getUniforms().setValue(o,"morphTexture",r.morphTexture,e);else{let g=0;for(let m=0;m<l.length;m++)g+=l[m];const v=a.morphTargetsRelative?1:1-g;c.getUniforms().setValue(o,"morphTargetBaseInfluence",v),c.getUniforms().setValue(o,"morphTargetInfluences",l)}c.getUniforms().setValue(o,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(o,"morphTargetsTextureSize",u.size)}return{update:s}}function rm(o,t,e,n){let i=new WeakMap;function s(c){const l=n.render.frame,h=c.geometry,d=t.get(c,h);if(i.get(d)!==l&&(t.update(d),i.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),i.get(c)!==l&&(e.update(c.instanceMatrix,o.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,o.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;i.get(u)!==l&&(u.update(),i.set(u,l))}return d}function r(){i=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:s,dispose:r}}class lh extends Ue{constructor(t,e,n,i,s,r,a,c,l,h=Hi){if(h!==Hi&&h!==Zi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Hi&&(n=vi),n===void 0&&h===Zi&&(n=Ki),super(null,i,s,r,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:ze,this.minFilter=c!==void 0?c:ze,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const hh=new Ue,Tc=new lh(1,1),uh=new Zl,dh=new Xu,fh=new rh,Ac=[],Cc=[],Rc=new Float32Array(16),Pc=new Float32Array(9),Lc=new Float32Array(4);function rs(o,t,e){const n=o[0];if(n<=0||n>0)return o;const i=t*e;let s=Ac[i];if(s===void 0&&(s=new Float32Array(i),Ac[i]=s),t!==0){n.toArray(s,0);for(let r=1,a=0;r!==t;++r)a+=e,o[r].toArray(s,a)}return s}function Te(o,t){if(o.length!==t.length)return!1;for(let e=0,n=o.length;e<n;e++)if(o[e]!==t[e])return!1;return!0}function Ae(o,t){for(let e=0,n=t.length;e<n;e++)o[e]=t[e]}function Oo(o,t){let e=Cc[t];e===void 0&&(e=new Int32Array(t),Cc[t]=e);for(let n=0;n!==t;++n)e[n]=o.allocateTextureUnit();return e}function am(o,t){const e=this.cache;e[0]!==t&&(o.uniform1f(this.addr,t),e[0]=t)}function cm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;o.uniform2fv(this.addr,t),Ae(e,t)}}function lm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(o.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;o.uniform3fv(this.addr,t),Ae(e,t)}}function hm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;o.uniform4fv(this.addr,t),Ae(e,t)}}function um(o,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;o.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;Lc.set(n),o.uniformMatrix2fv(this.addr,!1,Lc),Ae(e,n)}}function dm(o,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;o.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;Pc.set(n),o.uniformMatrix3fv(this.addr,!1,Pc),Ae(e,n)}}function fm(o,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;o.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;Rc.set(n),o.uniformMatrix4fv(this.addr,!1,Rc),Ae(e,n)}}function pm(o,t){const e=this.cache;e[0]!==t&&(o.uniform1i(this.addr,t),e[0]=t)}function mm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;o.uniform2iv(this.addr,t),Ae(e,t)}}function gm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;o.uniform3iv(this.addr,t),Ae(e,t)}}function vm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;o.uniform4iv(this.addr,t),Ae(e,t)}}function xm(o,t){const e=this.cache;e[0]!==t&&(o.uniform1ui(this.addr,t),e[0]=t)}function _m(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;o.uniform2uiv(this.addr,t),Ae(e,t)}}function ym(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;o.uniform3uiv(this.addr,t),Ae(e,t)}}function Sm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;o.uniform4uiv(this.addr,t),Ae(e,t)}}function Mm(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i);let s;this.type===o.SAMPLER_2D_SHADOW?(Tc.compareFunction=$l,s=Tc):s=hh,e.setTexture2D(t||s,i)}function wm(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||dh,i)}function bm(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||fh,i)}function Em(o,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(o.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||uh,i)}function Tm(o){switch(o){case 5126:return am;case 35664:return cm;case 35665:return lm;case 35666:return hm;case 35674:return um;case 35675:return dm;case 35676:return fm;case 5124:case 35670:return pm;case 35667:case 35671:return mm;case 35668:case 35672:return gm;case 35669:case 35673:return vm;case 5125:return xm;case 36294:return _m;case 36295:return ym;case 36296:return Sm;case 35678:case 36198:case 36298:case 36306:case 35682:return Mm;case 35679:case 36299:case 36307:return wm;case 35680:case 36300:case 36308:case 36293:return bm;case 36289:case 36303:case 36311:case 36292:return Em}}function Am(o,t){o.uniform1fv(this.addr,t)}function Cm(o,t){const e=rs(t,this.size,2);o.uniform2fv(this.addr,e)}function Rm(o,t){const e=rs(t,this.size,3);o.uniform3fv(this.addr,e)}function Pm(o,t){const e=rs(t,this.size,4);o.uniform4fv(this.addr,e)}function Lm(o,t){const e=rs(t,this.size,4);o.uniformMatrix2fv(this.addr,!1,e)}function Im(o,t){const e=rs(t,this.size,9);o.uniformMatrix3fv(this.addr,!1,e)}function Dm(o,t){const e=rs(t,this.size,16);o.uniformMatrix4fv(this.addr,!1,e)}function Nm(o,t){o.uniform1iv(this.addr,t)}function Um(o,t){o.uniform2iv(this.addr,t)}function Bm(o,t){o.uniform3iv(this.addr,t)}function Fm(o,t){o.uniform4iv(this.addr,t)}function Om(o,t){o.uniform1uiv(this.addr,t)}function zm(o,t){o.uniform2uiv(this.addr,t)}function km(o,t){o.uniform3uiv(this.addr,t)}function Gm(o,t){o.uniform4uiv(this.addr,t)}function Hm(o,t,e){const n=this.cache,i=t.length,s=Oo(e,i);Te(n,s)||(o.uniform1iv(this.addr,s),Ae(n,s));for(let r=0;r!==i;++r)e.setTexture2D(t[r]||hh,s[r])}function Vm(o,t,e){const n=this.cache,i=t.length,s=Oo(e,i);Te(n,s)||(o.uniform1iv(this.addr,s),Ae(n,s));for(let r=0;r!==i;++r)e.setTexture3D(t[r]||dh,s[r])}function Wm(o,t,e){const n=this.cache,i=t.length,s=Oo(e,i);Te(n,s)||(o.uniform1iv(this.addr,s),Ae(n,s));for(let r=0;r!==i;++r)e.setTextureCube(t[r]||fh,s[r])}function qm(o,t,e){const n=this.cache,i=t.length,s=Oo(e,i);Te(n,s)||(o.uniform1iv(this.addr,s),Ae(n,s));for(let r=0;r!==i;++r)e.setTexture2DArray(t[r]||uh,s[r])}function Xm(o){switch(o){case 5126:return Am;case 35664:return Cm;case 35665:return Rm;case 35666:return Pm;case 35674:return Lm;case 35675:return Im;case 35676:return Dm;case 5124:case 35670:return Nm;case 35667:case 35671:return Um;case 35668:case 35672:return Bm;case 35669:case 35673:return Fm;case 5125:return Om;case 36294:return zm;case 36295:return km;case 36296:return Gm;case 35678:case 36198:case 36298:case 36306:case 35682:return Hm;case 35679:case 36299:case 36307:return Vm;case 35680:case 36300:case 36308:case 36293:return Wm;case 36289:case 36303:case 36311:case 36292:return qm}}class Ym{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Tm(e.type)}}class $m{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Xm(e.type)}}class jm{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let s=0,r=i.length;s!==r;++s){const a=i[s];a.setValue(t,e[a.id],n)}}}const pr=/(\w+)(\])?(\[|\.)?/g;function Ic(o,t){o.seq.push(t),o.map[t.id]=t}function Km(o,t,e){const n=o.name,i=n.length;for(pr.lastIndex=0;;){const s=pr.exec(n),r=pr.lastIndex;let a=s[1];const c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&r+2===i){Ic(e,l===void 0?new Ym(a,o,t):new $m(a,o,t));break}else{let d=e.map[a];d===void 0&&(d=new jm(a),Ic(e,d)),e=d}}}class Ao{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=t.getActiveUniform(e,i),r=t.getUniformLocation(e,s.name);Km(s,r,this)}}setValue(t,e,n,i){const s=this.map[e];s!==void 0&&s.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,r=e.length;s!==r;++s){const a=e[s],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,s=t.length;i!==s;++i){const r=t[i];r.id in e&&n.push(r)}return n}}function Dc(o,t,e){const n=o.createShader(t);return o.shaderSource(n,e),o.compileShader(n),n}const Zm=37297;let Jm=0;function Qm(o,t){const e=o.split(`
`),n=[],i=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let r=i;r<s;r++){const a=r+1;n.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return n.join(`
`)}const Nc=new kt;function tg(o){Zt._getMatrix(Nc,Zt.workingColorSpace,o);const t=`mat3( ${Nc.elements.map(e=>e.toFixed(4))} )`;switch(Zt.getTransfer(o)){case Fo:return[t,"LinearTransferOETF"];case re:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",o),[t,"LinearTransferOETF"]}}function Uc(o,t,e){const n=o.getShaderParameter(t,o.COMPILE_STATUS),i=o.getShaderInfoLog(t).trim();if(n&&i==="")return"";const s=/ERROR: 0:(\d+)/.exec(i);if(s){const r=parseInt(s[1]);return e.toUpperCase()+`

`+i+`

`+Qm(o.getShaderSource(t),r)}else return i}function eg(o,t){const e=tg(t);return[`vec4 ${o}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function ng(o,t){let e;switch(t){case ou:e="Linear";break;case ru:e="Reinhard";break;case au:e="Cineon";break;case Bl:e="ACESFilmic";break;case lu:e="AgX";break;case hu:e="Neutral";break;case cu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+o+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const oo=new D;function ig(){Zt.getLuminanceCoefficients(oo);const o=oo.x.toFixed(4),t=oo.y.toFixed(4),e=oo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sg(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ms).join(`
`)}function og(o){const t=[];for(const e in o){const n=o[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function rg(o,t){const e={},n=o.getProgramParameter(t,o.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=o.getActiveAttrib(t,i),r=s.name;let a=1;s.type===o.FLOAT_MAT2&&(a=2),s.type===o.FLOAT_MAT3&&(a=3),s.type===o.FLOAT_MAT4&&(a=4),e[r]={type:s.type,location:o.getAttribLocation(t,r),locationSize:a}}return e}function Ms(o){return o!==""}function Bc(o,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Fc(o,t){return o.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const ag=/^[ \t]*#include +<([\w\d./]+)>/gm;function va(o){return o.replace(ag,lg)}const cg=new Map;function lg(o,t){let e=Vt[t];if(e===void 0){const n=cg.get(t);if(n!==void 0)e=Vt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return va(e)}const hg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Oc(o){return o.replace(hg,ug)}function ug(o,t,e,n){let i="";for(let s=parseInt(t);s<parseInt(e);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function zc(o){let t=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?t+=`
#define HIGH_PRECISION`:o.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function dg(o){let t="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===Dl?t="SHADOWMAP_TYPE_PCF":o.shadowMapType===Nl?t="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===In&&(t="SHADOWMAP_TYPE_VSM"),t}function fg(o){let t="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case $i:case ji:t="ENVMAP_TYPE_CUBE";break;case Bo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function pg(o){let t="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case ji:t="ENVMAP_MODE_REFRACTION";break}return t}function mg(o){let t="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case Ul:t="ENVMAP_BLENDING_MULTIPLY";break;case iu:t="ENVMAP_BLENDING_MIX";break;case su:t="ENVMAP_BLENDING_ADD";break}return t}function gg(o){const t=o.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function vg(o,t,e,n){const i=o.getContext(),s=e.defines;let r=e.vertexShader,a=e.fragmentShader;const c=dg(e),l=fg(e),h=pg(e),d=mg(e),u=gg(e),f=sg(e),g=og(s),v=i.createProgram();let m,p,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ms).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ms).join(`
`),p.length>0&&(p+=`
`)):(m=[zc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ms).join(`
`),p=[zc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Jn?"#define TONE_MAPPING":"",e.toneMapping!==Jn?Vt.tonemapping_pars_fragment:"",e.toneMapping!==Jn?ng("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,eg("linearToOutputTexel",e.outputColorSpace),ig(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ms).join(`
`)),r=va(r),r=Bc(r,e),r=Fc(r,e),a=va(a),a=Bc(a,e),a=Fc(a,e),r=Oc(r),a=Oc(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Za?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Za?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const y=x+m+r,_=x+p+a,C=Dc(i,i.VERTEX_SHADER,y),E=Dc(i,i.FRAGMENT_SHADER,_);i.attachShader(v,C),i.attachShader(v,E),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function A(L){if(o.debug.checkShaderErrors){const O=i.getProgramInfoLog(v).trim(),I=i.getShaderInfoLog(C).trim(),B=i.getShaderInfoLog(E).trim();let k=!0,N=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(k=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(i,v,C,E);else{const W=Uc(i,C,"vertex"),U=Uc(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+O+`
`+W+`
`+U)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(I===""||B==="")&&(N=!1);N&&(L.diagnostics={runnable:k,programLog:O,vertexShader:{log:I,prefix:m},fragmentShader:{log:B,prefix:p}})}i.deleteShader(C),i.deleteShader(E),R=new Ao(i,v),w=rg(i,v)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let w;this.getAttributes=function(){return w===void 0&&A(this),w};let S=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=i.getProgramParameter(v,Zm)),S},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jm++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=C,this.fragmentShader=E,this}let xg=0;class _g{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),s=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);return r.has(i)===!1&&(r.add(i),i.usedTimes++),r.has(s)===!1&&(r.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new yg(t),e.set(t,n)),n}}class yg{constructor(t){this.id=xg++,this.code=t,this.usedTimes=0}}function Sg(o,t,e,n,i,s,r){const a=new Ql,c=new _g,l=new Set,h=[],d=i.logarithmicDepthBuffer,u=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(w){return l.add(w),w===0?"uv":`uv${w}`}function m(w,S,L,O,I){const B=O.fog,k=I.geometry,N=w.isMeshStandardMaterial?O.environment:null,W=(w.isMeshStandardMaterial?e:t).get(w.envMap||N),U=W&&W.mapping===Bo?W.image.height:null,j=g[w.type];w.precision!==null&&(f=i.getMaxPrecision(w.precision),f!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",f,"instead."));const rt=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ut=rt!==void 0?rt.length:0;let st=0;k.morphAttributes.position!==void 0&&(st=1),k.morphAttributes.normal!==void 0&&(st=2),k.morphAttributes.color!==void 0&&(st=3);let Gt,K,J,ot;if(j){const oe=gn[j];Gt=oe.vertexShader,K=oe.fragmentShader}else Gt=w.vertexShader,K=w.fragmentShader,c.update(w),J=c.getVertexShaderID(w),ot=c.getFragmentShaderID(w);const it=o.getRenderTarget(),xt=o.state.buffers.depth.getReversed(),bt=I.isInstancedMesh===!0,It=I.isBatchedMesh===!0,he=!!w.map,qt=!!w.matcap,_e=!!W,V=!!w.aoMap,je=!!w.lightMap,Yt=!!w.bumpMap,$t=!!w.normalMap,Lt=!!w.displacementMap,fe=!!w.emissiveMap,Pt=!!w.metalnessMap,P=!!w.roughnessMap,b=w.anisotropy>0,q=w.clearcoat>0,tt=w.dispersion>0,nt=w.iridescence>0,Q=w.sheen>0,Ct=w.transmission>0,pt=b&&!!w.anisotropyMap,St=q&&!!w.clearcoatMap,Kt=q&&!!w.clearcoatNormalMap,at=q&&!!w.clearcoatRoughnessMap,Mt=nt&&!!w.iridescenceMap,Dt=nt&&!!w.iridescenceThicknessMap,Nt=Q&&!!w.sheenColorMap,wt=Q&&!!w.sheenRoughnessMap,jt=!!w.specularMap,Ht=!!w.specularColorMap,ue=!!w.specularIntensityMap,z=Ct&&!!w.transmissionMap,ft=Ct&&!!w.thicknessMap,$=!!w.gradientMap,et=!!w.alphaMap,_t=w.alphaTest>0,mt=!!w.alphaHash,Ot=!!w.extensions;let ve=Jn;w.toneMapped&&(it===null||it.isXRRenderTarget===!0)&&(ve=o.toneMapping);const Le={shaderID:j,shaderType:w.type,shaderName:w.name,vertexShader:Gt,fragmentShader:K,defines:w.defines,customVertexShaderID:J,customFragmentShaderID:ot,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:f,batching:It,batchingColor:It&&I._colorsTexture!==null,instancing:bt,instancingColor:bt&&I.instanceColor!==null,instancingMorph:bt&&I.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:it===null?o.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ts,alphaToCoverage:!!w.alphaToCoverage,map:he,matcap:qt,envMap:_e,envMapMode:_e&&W.mapping,envMapCubeUVHeight:U,aoMap:V,lightMap:je,bumpMap:Yt,normalMap:$t,displacementMap:u&&Lt,emissiveMap:fe,normalMapObjectSpace:$t&&w.normalMapType===pu,normalMapTangentSpace:$t&&w.normalMapType===Yl,metalnessMap:Pt,roughnessMap:P,anisotropy:b,anisotropyMap:pt,clearcoat:q,clearcoatMap:St,clearcoatNormalMap:Kt,clearcoatRoughnessMap:at,dispersion:tt,iridescence:nt,iridescenceMap:Mt,iridescenceThicknessMap:Dt,sheen:Q,sheenColorMap:Nt,sheenRoughnessMap:wt,specularMap:jt,specularColorMap:Ht,specularIntensityMap:ue,transmission:Ct,transmissionMap:z,thicknessMap:ft,gradientMap:$,opaque:w.transparent===!1&&w.blending===Gi&&w.alphaToCoverage===!1,alphaMap:et,alphaTest:_t,alphaHash:mt,combine:w.combine,mapUv:he&&v(w.map.channel),aoMapUv:V&&v(w.aoMap.channel),lightMapUv:je&&v(w.lightMap.channel),bumpMapUv:Yt&&v(w.bumpMap.channel),normalMapUv:$t&&v(w.normalMap.channel),displacementMapUv:Lt&&v(w.displacementMap.channel),emissiveMapUv:fe&&v(w.emissiveMap.channel),metalnessMapUv:Pt&&v(w.metalnessMap.channel),roughnessMapUv:P&&v(w.roughnessMap.channel),anisotropyMapUv:pt&&v(w.anisotropyMap.channel),clearcoatMapUv:St&&v(w.clearcoatMap.channel),clearcoatNormalMapUv:Kt&&v(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:at&&v(w.clearcoatRoughnessMap.channel),iridescenceMapUv:Mt&&v(w.iridescenceMap.channel),iridescenceThicknessMapUv:Dt&&v(w.iridescenceThicknessMap.channel),sheenColorMapUv:Nt&&v(w.sheenColorMap.channel),sheenRoughnessMapUv:wt&&v(w.sheenRoughnessMap.channel),specularMapUv:jt&&v(w.specularMap.channel),specularColorMapUv:Ht&&v(w.specularColorMap.channel),specularIntensityMapUv:ue&&v(w.specularIntensityMap.channel),transmissionMapUv:z&&v(w.transmissionMap.channel),thicknessMapUv:ft&&v(w.thicknessMap.channel),alphaMapUv:et&&v(w.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&($t||b),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!k.attributes.uv&&(he||et),fog:!!B,useFog:w.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:xt,skinning:I.isSkinnedMesh===!0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:ut,morphTextureStride:st,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:w.dithering,shadowMapEnabled:o.shadowMap.enabled&&L.length>0,shadowMapType:o.shadowMap.type,toneMapping:ve,decodeVideoTexture:he&&w.map.isVideoTexture===!0&&Zt.getTransfer(w.map.colorSpace)===re,decodeVideoTextureEmissive:fe&&w.emissiveMap.isVideoTexture===!0&&Zt.getTransfer(w.emissiveMap.colorSpace)===re,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===Qe,flipSided:w.side===Oe,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:Ot&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ot&&w.extensions.multiDraw===!0||It)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return Le.vertexUv1s=l.has(1),Le.vertexUv2s=l.has(2),Le.vertexUv3s=l.has(3),l.clear(),Le}function p(w){const S=[];if(w.shaderID?S.push(w.shaderID):(S.push(w.customVertexShaderID),S.push(w.customFragmentShaderID)),w.defines!==void 0)for(const L in w.defines)S.push(L),S.push(w.defines[L]);return w.isRawShaderMaterial===!1&&(x(S,w),y(S,w),S.push(o.outputColorSpace)),S.push(w.customProgramCacheKey),S.join()}function x(w,S){w.push(S.precision),w.push(S.outputColorSpace),w.push(S.envMapMode),w.push(S.envMapCubeUVHeight),w.push(S.mapUv),w.push(S.alphaMapUv),w.push(S.lightMapUv),w.push(S.aoMapUv),w.push(S.bumpMapUv),w.push(S.normalMapUv),w.push(S.displacementMapUv),w.push(S.emissiveMapUv),w.push(S.metalnessMapUv),w.push(S.roughnessMapUv),w.push(S.anisotropyMapUv),w.push(S.clearcoatMapUv),w.push(S.clearcoatNormalMapUv),w.push(S.clearcoatRoughnessMapUv),w.push(S.iridescenceMapUv),w.push(S.iridescenceThicknessMapUv),w.push(S.sheenColorMapUv),w.push(S.sheenRoughnessMapUv),w.push(S.specularMapUv),w.push(S.specularColorMapUv),w.push(S.specularIntensityMapUv),w.push(S.transmissionMapUv),w.push(S.thicknessMapUv),w.push(S.combine),w.push(S.fogExp2),w.push(S.sizeAttenuation),w.push(S.morphTargetsCount),w.push(S.morphAttributeCount),w.push(S.numDirLights),w.push(S.numPointLights),w.push(S.numSpotLights),w.push(S.numSpotLightMaps),w.push(S.numHemiLights),w.push(S.numRectAreaLights),w.push(S.numDirLightShadows),w.push(S.numPointLightShadows),w.push(S.numSpotLightShadows),w.push(S.numSpotLightShadowsWithMaps),w.push(S.numLightProbes),w.push(S.shadowMapType),w.push(S.toneMapping),w.push(S.numClippingPlanes),w.push(S.numClipIntersection),w.push(S.depthPacking)}function y(w,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),w.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),w.push(a.mask)}function _(w){const S=g[w.type];let L;if(S){const O=gn[S];L=sh.clone(O.uniforms)}else L=w.uniforms;return L}function C(w,S){let L;for(let O=0,I=h.length;O<I;O++){const B=h[O];if(B.cacheKey===S){L=B,++L.usedTimes;break}}return L===void 0&&(L=new vg(o,S,w,s),h.push(L)),L}function E(w){if(--w.usedTimes===0){const S=h.indexOf(w);h[S]=h[h.length-1],h.pop(),w.destroy()}}function A(w){c.remove(w)}function R(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:_,acquireProgram:C,releaseProgram:E,releaseShaderCache:A,programs:h,dispose:R}}function Mg(){let o=new WeakMap;function t(r){return o.has(r)}function e(r){let a=o.get(r);return a===void 0&&(a={},o.set(r,a)),a}function n(r){o.delete(r)}function i(r,a,c){o.get(r)[a]=c}function s(){o=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:s}}function wg(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.material.id!==t.material.id?o.material.id-t.material.id:o.z!==t.z?o.z-t.z:o.id-t.id}function kc(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.z!==t.z?t.z-o.z:o.id-t.id}function Gc(){const o=[];let t=0;const e=[],n=[],i=[];function s(){t=0,e.length=0,n.length=0,i.length=0}function r(d,u,f,g,v,m){let p=o[t];return p===void 0?(p={id:d.id,object:d,geometry:u,material:f,groupOrder:g,renderOrder:d.renderOrder,z:v,group:m},o[t]=p):(p.id=d.id,p.object=d,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=d.renderOrder,p.z=v,p.group=m),t++,p}function a(d,u,f,g,v,m){const p=r(d,u,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function c(d,u,f,g,v,m){const p=r(d,u,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function l(d,u){e.length>1&&e.sort(d||wg),n.length>1&&n.sort(u||kc),i.length>1&&i.sort(u||kc)}function h(){for(let d=t,u=o.length;d<u;d++){const f=o[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:s,push:a,unshift:c,finish:h,sort:l}}function bg(){let o=new WeakMap;function t(n,i){const s=o.get(n);let r;return s===void 0?(r=new Gc,o.set(n,[r])):i>=s.length?(r=new Gc,s.push(r)):r=s[i],r}function e(){o=new WeakMap}return{get:t,dispose:e}}function Eg(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Wt};break;case"SpotLight":e={position:new D,direction:new D,color:new Wt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Wt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Wt,groundColor:new Wt};break;case"RectAreaLight":e={color:new Wt,position:new D,halfWidth:new D,halfHeight:new D};break}return o[t.id]=e,e}}}function Tg(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[t.id]=e,e}}}let Ag=0;function Cg(o,t){return(t.castShadow?2:0)-(o.castShadow?2:0)+(t.map?1:0)-(o.map?1:0)}function Rg(o){const t=new Eg,e=Tg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);const i=new D,s=new le,r=new le;function a(l){let h=0,d=0,u=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,x=0,y=0,_=0,C=0,E=0,A=0;l.sort(Cg);for(let w=0,S=l.length;w<S;w++){const L=l[w],O=L.color,I=L.intensity,B=L.distance,k=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=O.r*I,d+=O.g*I,u+=O.b*I;else if(L.isLightProbe){for(let N=0;N<9;N++)n.probe[N].addScaledVector(L.sh.coefficients[N],I);A++}else if(L.isDirectionalLight){const N=t.get(L);if(N.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const W=L.shadow,U=e.get(L);U.shadowIntensity=W.intensity,U.shadowBias=W.bias,U.shadowNormalBias=W.normalBias,U.shadowRadius=W.radius,U.shadowMapSize=W.mapSize,n.directionalShadow[f]=U,n.directionalShadowMap[f]=k,n.directionalShadowMatrix[f]=L.shadow.matrix,x++}n.directional[f]=N,f++}else if(L.isSpotLight){const N=t.get(L);N.position.setFromMatrixPosition(L.matrixWorld),N.color.copy(O).multiplyScalar(I),N.distance=B,N.coneCos=Math.cos(L.angle),N.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),N.decay=L.decay,n.spot[v]=N;const W=L.shadow;if(L.map&&(n.spotLightMap[C]=L.map,C++,W.updateMatrices(L),L.castShadow&&E++),n.spotLightMatrix[v]=W.matrix,L.castShadow){const U=e.get(L);U.shadowIntensity=W.intensity,U.shadowBias=W.bias,U.shadowNormalBias=W.normalBias,U.shadowRadius=W.radius,U.shadowMapSize=W.mapSize,n.spotShadow[v]=U,n.spotShadowMap[v]=k,_++}v++}else if(L.isRectAreaLight){const N=t.get(L);N.color.copy(O).multiplyScalar(I),N.halfWidth.set(L.width*.5,0,0),N.halfHeight.set(0,L.height*.5,0),n.rectArea[m]=N,m++}else if(L.isPointLight){const N=t.get(L);if(N.color.copy(L.color).multiplyScalar(L.intensity),N.distance=L.distance,N.decay=L.decay,L.castShadow){const W=L.shadow,U=e.get(L);U.shadowIntensity=W.intensity,U.shadowBias=W.bias,U.shadowNormalBias=W.normalBias,U.shadowRadius=W.radius,U.shadowMapSize=W.mapSize,U.shadowCameraNear=W.camera.near,U.shadowCameraFar=W.camera.far,n.pointShadow[g]=U,n.pointShadowMap[g]=k,n.pointShadowMatrix[g]=L.shadow.matrix,y++}n.point[g]=N,g++}else if(L.isHemisphereLight){const N=t.get(L);N.skyColor.copy(L.color).multiplyScalar(I),N.groundColor.copy(L.groundColor).multiplyScalar(I),n.hemi[p]=N,p++}}m>0&&(o.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=dt.LTC_FLOAT_1,n.rectAreaLTC2=dt.LTC_FLOAT_2):(n.rectAreaLTC1=dt.LTC_HALF_1,n.rectAreaLTC2=dt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const R=n.hash;(R.directionalLength!==f||R.pointLength!==g||R.spotLength!==v||R.rectAreaLength!==m||R.hemiLength!==p||R.numDirectionalShadows!==x||R.numPointShadows!==y||R.numSpotShadows!==_||R.numSpotMaps!==C||R.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=x,n.directionalShadowMap.length=x,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=x,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=_+C-E,n.spotLightMap.length=C,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=A,R.directionalLength=f,R.pointLength=g,R.spotLength=v,R.rectAreaLength=m,R.hemiLength=p,R.numDirectionalShadows=x,R.numPointShadows=y,R.numSpotShadows=_,R.numSpotMaps=C,R.numLightProbes=A,n.version=Ag++)}function c(l,h){let d=0,u=0,f=0,g=0,v=0;const m=h.matrixWorldInverse;for(let p=0,x=l.length;p<x;p++){const y=l[p];if(y.isDirectionalLight){const _=n.directional[d];_.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(m),d++}else if(y.isSpotLight){const _=n.spot[f];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),_.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),_.direction.sub(i),_.direction.transformDirection(m),f++}else if(y.isRectAreaLight){const _=n.rectArea[g];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),r.identity(),s.copy(y.matrixWorld),s.premultiply(m),r.extractRotation(s),_.halfWidth.set(y.width*.5,0,0),_.halfHeight.set(0,y.height*.5,0),_.halfWidth.applyMatrix4(r),_.halfHeight.applyMatrix4(r),g++}else if(y.isPointLight){const _=n.point[u];_.position.setFromMatrixPosition(y.matrixWorld),_.position.applyMatrix4(m),u++}else if(y.isHemisphereLight){const _=n.hemi[v];_.direction.setFromMatrixPosition(y.matrixWorld),_.direction.transformDirection(m),v++}}}return{setup:a,setupView:c,state:n}}function Hc(o){const t=new Rg(o),e=[],n=[];function i(h){l.camera=h,e.length=0,n.length=0}function s(h){e.push(h)}function r(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:r}}function Pg(o){let t=new WeakMap;function e(i,s=0){const r=t.get(i);let a;return r===void 0?(a=new Hc(o),t.set(i,[a])):s>=r.length?(a=new Hc(o),r.push(a)):a=r[s],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class Lg extends os{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=du,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Ig extends os{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Dg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ng=`uniform sampler2D shadow_pass;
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
}`;function Ug(o,t,e){let n=new Ca;const i=new ht,s=new ht,r=new xe,a=new Lg({depthPacking:fu}),c=new Ig,l={},h=e.maxTextureSize,d={[Fn]:Oe,[Oe]:Fn,[Qe]:Qe},u=new kn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ht},radius:{value:4}},vertexShader:Dg,fragmentShader:Ng}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new ke;g.setAttribute("position",new hn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Z(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dl;let p=this.type;this.render=function(E,A,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;const w=o.getRenderTarget(),S=o.getActiveCubeFace(),L=o.getActiveMipmapLevel(),O=o.state;O.setBlending(Zn),O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const I=p!==In&&this.type===In,B=p===In&&this.type!==In;for(let k=0,N=E.length;k<N;k++){const W=E[k],U=W.shadow;if(U===void 0){console.warn("THREE.WebGLShadowMap:",W,"has no shadow.");continue}if(U.autoUpdate===!1&&U.needsUpdate===!1)continue;i.copy(U.mapSize);const j=U.getFrameExtents();if(i.multiply(j),s.copy(U.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/j.x),i.x=s.x*j.x,U.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/j.y),i.y=s.y*j.y,U.mapSize.y=s.y)),U.map===null||I===!0||B===!0){const ut=this.type!==In?{minFilter:ze,magFilter:ze}:{};U.map!==null&&U.map.dispose(),U.map=new xi(i.x,i.y,ut),U.map.texture.name=W.name+".shadowMap",U.camera.updateProjectionMatrix()}o.setRenderTarget(U.map),o.clear();const rt=U.getViewportCount();for(let ut=0;ut<rt;ut++){const st=U.getViewport(ut);r.set(s.x*st.x,s.y*st.y,s.x*st.z,s.y*st.w),O.viewport(r),U.updateMatrices(W,ut),n=U.getFrustum(),_(A,R,U.camera,W,this.type)}U.isPointLightShadow!==!0&&this.type===In&&x(U,R),U.needsUpdate=!1}p=this.type,m.needsUpdate=!1,o.setRenderTarget(w,S,L)};function x(E,A){const R=t.update(v);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new xi(i.x,i.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,o.setRenderTarget(E.mapPass),o.clear(),o.renderBufferDirect(A,null,R,u,v,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,o.setRenderTarget(E.map),o.clear(),o.renderBufferDirect(A,null,R,f,v,null)}function y(E,A,R,w){let S=null;const L=R.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(L!==void 0)S=L;else if(S=R.isPointLight===!0?c:a,o.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const O=S.uuid,I=A.uuid;let B=l[O];B===void 0&&(B={},l[O]=B);let k=B[I];k===void 0&&(k=S.clone(),B[I]=k,A.addEventListener("dispose",C)),S=k}if(S.visible=A.visible,S.wireframe=A.wireframe,w===In?S.side=A.shadowSide!==null?A.shadowSide:A.side:S.side=A.shadowSide!==null?A.shadowSide:d[A.side],S.alphaMap=A.alphaMap,S.alphaTest=A.alphaTest,S.map=A.map,S.clipShadows=A.clipShadows,S.clippingPlanes=A.clippingPlanes,S.clipIntersection=A.clipIntersection,S.displacementMap=A.displacementMap,S.displacementScale=A.displacementScale,S.displacementBias=A.displacementBias,S.wireframeLinewidth=A.wireframeLinewidth,S.linewidth=A.linewidth,R.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const O=o.properties.get(S);O.light=R}return S}function _(E,A,R,w,S){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&S===In)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,E.matrixWorld);const I=t.update(E),B=E.material;if(Array.isArray(B)){const k=I.groups;for(let N=0,W=k.length;N<W;N++){const U=k[N],j=B[U.materialIndex];if(j&&j.visible){const rt=y(E,j,w,S);E.onBeforeShadow(o,E,A,R,I,rt,U),o.renderBufferDirect(R,null,I,rt,E,U),E.onAfterShadow(o,E,A,R,I,rt,U)}}}else if(B.visible){const k=y(E,B,w,S);E.onBeforeShadow(o,E,A,R,I,k,null),o.renderBufferDirect(R,null,I,k,E,null),E.onAfterShadow(o,E,A,R,I,k,null)}}const O=E.children;for(let I=0,B=O.length;I<B;I++)_(O[I],A,R,w,S)}function C(E){E.target.removeEventListener("dispose",C);for(const R in l){const w=l[R],S=E.target.uuid;S in w&&(w[S].dispose(),delete w[S])}}}const Bg={[Ur]:Br,[Fr]:kr,[Or]:Gr,[Yi]:zr,[Br]:Ur,[kr]:Fr,[Gr]:Or,[zr]:Yi};function Fg(o,t){function e(){let z=!1;const ft=new xe;let $=null;const et=new xe(0,0,0,0);return{setMask:function(_t){$!==_t&&!z&&(o.colorMask(_t,_t,_t,_t),$=_t)},setLocked:function(_t){z=_t},setClear:function(_t,mt,Ot,ve,Le){Le===!0&&(_t*=ve,mt*=ve,Ot*=ve),ft.set(_t,mt,Ot,ve),et.equals(ft)===!1&&(o.clearColor(_t,mt,Ot,ve),et.copy(ft))},reset:function(){z=!1,$=null,et.set(-1,0,0,0)}}}function n(){let z=!1,ft=!1,$=null,et=null,_t=null;return{setReversed:function(mt){if(ft!==mt){const Ot=t.get("EXT_clip_control");ft?Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.ZERO_TO_ONE_EXT):Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.NEGATIVE_ONE_TO_ONE_EXT);const ve=_t;_t=null,this.setClear(ve)}ft=mt},getReversed:function(){return ft},setTest:function(mt){mt?it(o.DEPTH_TEST):xt(o.DEPTH_TEST)},setMask:function(mt){$!==mt&&!z&&(o.depthMask(mt),$=mt)},setFunc:function(mt){if(ft&&(mt=Bg[mt]),et!==mt){switch(mt){case Ur:o.depthFunc(o.NEVER);break;case Br:o.depthFunc(o.ALWAYS);break;case Fr:o.depthFunc(o.LESS);break;case Yi:o.depthFunc(o.LEQUAL);break;case Or:o.depthFunc(o.EQUAL);break;case zr:o.depthFunc(o.GEQUAL);break;case kr:o.depthFunc(o.GREATER);break;case Gr:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}et=mt}},setLocked:function(mt){z=mt},setClear:function(mt){_t!==mt&&(ft&&(mt=1-mt),o.clearDepth(mt),_t=mt)},reset:function(){z=!1,$=null,et=null,_t=null,ft=!1}}}function i(){let z=!1,ft=null,$=null,et=null,_t=null,mt=null,Ot=null,ve=null,Le=null;return{setTest:function(oe){z||(oe?it(o.STENCIL_TEST):xt(o.STENCIL_TEST))},setMask:function(oe){ft!==oe&&!z&&(o.stencilMask(oe),ft=oe)},setFunc:function(oe,nn,Sn){($!==oe||et!==nn||_t!==Sn)&&(o.stencilFunc(oe,nn,Sn),$=oe,et=nn,_t=Sn)},setOp:function(oe,nn,Sn){(mt!==oe||Ot!==nn||ve!==Sn)&&(o.stencilOp(oe,nn,Sn),mt=oe,Ot=nn,ve=Sn)},setLocked:function(oe){z=oe},setClear:function(oe){Le!==oe&&(o.clearStencil(oe),Le=oe)},reset:function(){z=!1,ft=null,$=null,et=null,_t=null,mt=null,Ot=null,ve=null,Le=null}}}const s=new e,r=new n,a=new i,c=new WeakMap,l=new WeakMap;let h={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,x=null,y=null,_=null,C=null,E=null,A=new Wt(0,0,0),R=0,w=!1,S=null,L=null,O=null,I=null,B=null;const k=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let N=!1,W=0;const U=o.getParameter(o.VERSION);U.indexOf("WebGL")!==-1?(W=parseFloat(/^WebGL (\d)/.exec(U)[1]),N=W>=1):U.indexOf("OpenGL ES")!==-1&&(W=parseFloat(/^OpenGL ES (\d)/.exec(U)[1]),N=W>=2);let j=null,rt={};const ut=o.getParameter(o.SCISSOR_BOX),st=o.getParameter(o.VIEWPORT),Gt=new xe().fromArray(ut),K=new xe().fromArray(st);function J(z,ft,$,et){const _t=new Uint8Array(4),mt=o.createTexture();o.bindTexture(z,mt),o.texParameteri(z,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(z,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Ot=0;Ot<$;Ot++)z===o.TEXTURE_3D||z===o.TEXTURE_2D_ARRAY?o.texImage3D(ft,0,o.RGBA,1,1,et,0,o.RGBA,o.UNSIGNED_BYTE,_t):o.texImage2D(ft+Ot,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,_t);return mt}const ot={};ot[o.TEXTURE_2D]=J(o.TEXTURE_2D,o.TEXTURE_2D,1),ot[o.TEXTURE_CUBE_MAP]=J(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),ot[o.TEXTURE_2D_ARRAY]=J(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),ot[o.TEXTURE_3D]=J(o.TEXTURE_3D,o.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),a.setClear(0),it(o.DEPTH_TEST),r.setFunc(Yi),Yt(!1),$t(qa),it(o.CULL_FACE),V(Zn);function it(z){h[z]!==!0&&(o.enable(z),h[z]=!0)}function xt(z){h[z]!==!1&&(o.disable(z),h[z]=!1)}function bt(z,ft){return d[z]!==ft?(o.bindFramebuffer(z,ft),d[z]=ft,z===o.DRAW_FRAMEBUFFER&&(d[o.FRAMEBUFFER]=ft),z===o.FRAMEBUFFER&&(d[o.DRAW_FRAMEBUFFER]=ft),!0):!1}function It(z,ft){let $=f,et=!1;if(z){$=u.get(ft),$===void 0&&($=[],u.set(ft,$));const _t=z.textures;if($.length!==_t.length||$[0]!==o.COLOR_ATTACHMENT0){for(let mt=0,Ot=_t.length;mt<Ot;mt++)$[mt]=o.COLOR_ATTACHMENT0+mt;$.length=_t.length,et=!0}}else $[0]!==o.BACK&&($[0]=o.BACK,et=!0);et&&o.drawBuffers($)}function he(z){return g!==z?(o.useProgram(z),g=z,!0):!1}const qt={[ui]:o.FUNC_ADD,[kh]:o.FUNC_SUBTRACT,[Gh]:o.FUNC_REVERSE_SUBTRACT};qt[Hh]=o.MIN,qt[Vh]=o.MAX;const _e={[Wh]:o.ZERO,[qh]:o.ONE,[Xh]:o.SRC_COLOR,[Dr]:o.SRC_ALPHA,[Jh]:o.SRC_ALPHA_SATURATE,[Kh]:o.DST_COLOR,[$h]:o.DST_ALPHA,[Yh]:o.ONE_MINUS_SRC_COLOR,[Nr]:o.ONE_MINUS_SRC_ALPHA,[Zh]:o.ONE_MINUS_DST_COLOR,[jh]:o.ONE_MINUS_DST_ALPHA,[Qh]:o.CONSTANT_COLOR,[tu]:o.ONE_MINUS_CONSTANT_COLOR,[eu]:o.CONSTANT_ALPHA,[nu]:o.ONE_MINUS_CONSTANT_ALPHA};function V(z,ft,$,et,_t,mt,Ot,ve,Le,oe){if(z===Zn){v===!0&&(xt(o.BLEND),v=!1);return}if(v===!1&&(it(o.BLEND),v=!0),z!==zh){if(z!==m||oe!==w){if((p!==ui||_!==ui)&&(o.blendEquation(o.FUNC_ADD),p=ui,_=ui),oe)switch(z){case Gi:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Xa:o.blendFunc(o.ONE,o.ONE);break;case Ya:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case $a:o.blendFuncSeparate(o.ZERO,o.SRC_COLOR,o.ZERO,o.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case Gi:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Xa:o.blendFunc(o.SRC_ALPHA,o.ONE);break;case Ya:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case $a:o.blendFunc(o.ZERO,o.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}x=null,y=null,C=null,E=null,A.set(0,0,0),R=0,m=z,w=oe}return}_t=_t||ft,mt=mt||$,Ot=Ot||et,(ft!==p||_t!==_)&&(o.blendEquationSeparate(qt[ft],qt[_t]),p=ft,_=_t),($!==x||et!==y||mt!==C||Ot!==E)&&(o.blendFuncSeparate(_e[$],_e[et],_e[mt],_e[Ot]),x=$,y=et,C=mt,E=Ot),(ve.equals(A)===!1||Le!==R)&&(o.blendColor(ve.r,ve.g,ve.b,Le),A.copy(ve),R=Le),m=z,w=!1}function je(z,ft){z.side===Qe?xt(o.CULL_FACE):it(o.CULL_FACE);let $=z.side===Oe;ft&&($=!$),Yt($),z.blending===Gi&&z.transparent===!1?V(Zn):V(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),r.setFunc(z.depthFunc),r.setTest(z.depthTest),r.setMask(z.depthWrite),s.setMask(z.colorWrite);const et=z.stencilWrite;a.setTest(et),et&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),fe(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?it(o.SAMPLE_ALPHA_TO_COVERAGE):xt(o.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(z){S!==z&&(z?o.frontFace(o.CW):o.frontFace(o.CCW),S=z)}function $t(z){z!==Fh?(it(o.CULL_FACE),z!==L&&(z===qa?o.cullFace(o.BACK):z===Oh?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):xt(o.CULL_FACE),L=z}function Lt(z){z!==O&&(N&&o.lineWidth(z),O=z)}function fe(z,ft,$){z?(it(o.POLYGON_OFFSET_FILL),(I!==ft||B!==$)&&(o.polygonOffset(ft,$),I=ft,B=$)):xt(o.POLYGON_OFFSET_FILL)}function Pt(z){z?it(o.SCISSOR_TEST):xt(o.SCISSOR_TEST)}function P(z){z===void 0&&(z=o.TEXTURE0+k-1),j!==z&&(o.activeTexture(z),j=z)}function b(z,ft,$){$===void 0&&(j===null?$=o.TEXTURE0+k-1:$=j);let et=rt[$];et===void 0&&(et={type:void 0,texture:void 0},rt[$]=et),(et.type!==z||et.texture!==ft)&&(j!==$&&(o.activeTexture($),j=$),o.bindTexture(z,ft||ot[z]),et.type=z,et.texture=ft)}function q(){const z=rt[j];z!==void 0&&z.type!==void 0&&(o.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function tt(){try{o.compressedTexImage2D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function nt(){try{o.compressedTexImage3D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Q(){try{o.texSubImage2D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Ct(){try{o.texSubImage3D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function pt(){try{o.compressedTexSubImage2D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function St(){try{o.compressedTexSubImage3D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Kt(){try{o.texStorage2D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function at(){try{o.texStorage3D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Mt(){try{o.texImage2D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Dt(){try{o.texImage3D.apply(o,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Nt(z){Gt.equals(z)===!1&&(o.scissor(z.x,z.y,z.z,z.w),Gt.copy(z))}function wt(z){K.equals(z)===!1&&(o.viewport(z.x,z.y,z.z,z.w),K.copy(z))}function jt(z,ft){let $=l.get(ft);$===void 0&&($=new WeakMap,l.set(ft,$));let et=$.get(z);et===void 0&&(et=o.getUniformBlockIndex(ft,z.name),$.set(z,et))}function Ht(z,ft){const et=l.get(ft).get(z);c.get(ft)!==et&&(o.uniformBlockBinding(ft,et,z.__bindingPointIndex),c.set(ft,et))}function ue(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),r.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),h={},j=null,rt={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,x=null,y=null,_=null,C=null,E=null,A=new Wt(0,0,0),R=0,w=!1,S=null,L=null,O=null,I=null,B=null,Gt.set(0,0,o.canvas.width,o.canvas.height),K.set(0,0,o.canvas.width,o.canvas.height),s.reset(),r.reset(),a.reset()}return{buffers:{color:s,depth:r,stencil:a},enable:it,disable:xt,bindFramebuffer:bt,drawBuffers:It,useProgram:he,setBlending:V,setMaterial:je,setFlipSided:Yt,setCullFace:$t,setLineWidth:Lt,setPolygonOffset:fe,setScissorTest:Pt,activeTexture:P,bindTexture:b,unbindTexture:q,compressedTexImage2D:tt,compressedTexImage3D:nt,texImage2D:Mt,texImage3D:Dt,updateUBOMapping:jt,uniformBlockBinding:Ht,texStorage2D:Kt,texStorage3D:at,texSubImage2D:Q,texSubImage3D:Ct,compressedTexSubImage2D:pt,compressedTexSubImage3D:St,scissor:Nt,viewport:wt,reset:ue}}function Vc(o,t,e,n){const i=Og(n);switch(e){case Gl:return o*t;case Vl:return o*t;case Wl:return o*t*2;case wa:return o*t/i.components*i.byteLength;case ba:return o*t/i.components*i.byteLength;case ql:return o*t*2/i.components*i.byteLength;case Ea:return o*t*2/i.components*i.byteLength;case Hl:return o*t*3/i.components*i.byteLength;case en:return o*t*4/i.components*i.byteLength;case Ta:return o*t*4/i.components*i.byteLength;case Mo:case wo:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case bo:case Eo:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case Xr:case $r:return Math.max(o,16)*Math.max(t,8)/4;case qr:case Yr:return Math.max(o,8)*Math.max(t,8)/2;case jr:case Kr:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case Zr:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case Jr:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case Qr:return Math.floor((o+4)/5)*Math.floor((t+3)/4)*16;case ta:return Math.floor((o+4)/5)*Math.floor((t+4)/5)*16;case ea:return Math.floor((o+5)/6)*Math.floor((t+4)/5)*16;case na:return Math.floor((o+5)/6)*Math.floor((t+5)/6)*16;case ia:return Math.floor((o+7)/8)*Math.floor((t+4)/5)*16;case sa:return Math.floor((o+7)/8)*Math.floor((t+5)/6)*16;case oa:return Math.floor((o+7)/8)*Math.floor((t+7)/8)*16;case ra:return Math.floor((o+9)/10)*Math.floor((t+4)/5)*16;case aa:return Math.floor((o+9)/10)*Math.floor((t+5)/6)*16;case ca:return Math.floor((o+9)/10)*Math.floor((t+7)/8)*16;case la:return Math.floor((o+9)/10)*Math.floor((t+9)/10)*16;case ha:return Math.floor((o+11)/12)*Math.floor((t+9)/10)*16;case ua:return Math.floor((o+11)/12)*Math.floor((t+11)/12)*16;case To:case da:case fa:return Math.ceil(o/4)*Math.ceil(t/4)*16;case Xl:case pa:return Math.ceil(o/4)*Math.ceil(t/4)*8;case ma:case ga:return Math.ceil(o/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Og(o){switch(o){case On:case Ol:return{byteLength:1,components:1};case Rs:case zl:case Ds:return{byteLength:2,components:1};case Sa:case Ma:return{byteLength:2,components:4};case vi:case ya:case xn:return{byteLength:4,components:1};case kl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${o}.`)}function zg(o,t,e,n,i,s,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ht,h=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,b){return f?new OffscreenCanvas(P,b):Lo("canvas")}function v(P,b,q){let tt=1;const nt=Pt(P);if((nt.width>q||nt.height>q)&&(tt=q/Math.max(nt.width,nt.height)),tt<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const Q=Math.floor(tt*nt.width),Ct=Math.floor(tt*nt.height);d===void 0&&(d=g(Q,Ct));const pt=b?g(Q,Ct):d;return pt.width=Q,pt.height=Ct,pt.getContext("2d").drawImage(P,0,0,Q,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+Q+"x"+Ct+")."),pt}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),P;return P}function m(P){return P.generateMipmaps}function p(P){o.generateMipmap(P)}function x(P){return P.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?o.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function y(P,b,q,tt,nt=!1){if(P!==null){if(o[P]!==void 0)return o[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Q=b;if(b===o.RED&&(q===o.FLOAT&&(Q=o.R32F),q===o.HALF_FLOAT&&(Q=o.R16F),q===o.UNSIGNED_BYTE&&(Q=o.R8)),b===o.RED_INTEGER&&(q===o.UNSIGNED_BYTE&&(Q=o.R8UI),q===o.UNSIGNED_SHORT&&(Q=o.R16UI),q===o.UNSIGNED_INT&&(Q=o.R32UI),q===o.BYTE&&(Q=o.R8I),q===o.SHORT&&(Q=o.R16I),q===o.INT&&(Q=o.R32I)),b===o.RG&&(q===o.FLOAT&&(Q=o.RG32F),q===o.HALF_FLOAT&&(Q=o.RG16F),q===o.UNSIGNED_BYTE&&(Q=o.RG8)),b===o.RG_INTEGER&&(q===o.UNSIGNED_BYTE&&(Q=o.RG8UI),q===o.UNSIGNED_SHORT&&(Q=o.RG16UI),q===o.UNSIGNED_INT&&(Q=o.RG32UI),q===o.BYTE&&(Q=o.RG8I),q===o.SHORT&&(Q=o.RG16I),q===o.INT&&(Q=o.RG32I)),b===o.RGB_INTEGER&&(q===o.UNSIGNED_BYTE&&(Q=o.RGB8UI),q===o.UNSIGNED_SHORT&&(Q=o.RGB16UI),q===o.UNSIGNED_INT&&(Q=o.RGB32UI),q===o.BYTE&&(Q=o.RGB8I),q===o.SHORT&&(Q=o.RGB16I),q===o.INT&&(Q=o.RGB32I)),b===o.RGBA_INTEGER&&(q===o.UNSIGNED_BYTE&&(Q=o.RGBA8UI),q===o.UNSIGNED_SHORT&&(Q=o.RGBA16UI),q===o.UNSIGNED_INT&&(Q=o.RGBA32UI),q===o.BYTE&&(Q=o.RGBA8I),q===o.SHORT&&(Q=o.RGBA16I),q===o.INT&&(Q=o.RGBA32I)),b===o.RGB&&q===o.UNSIGNED_INT_5_9_9_9_REV&&(Q=o.RGB9_E5),b===o.RGBA){const Ct=nt?Fo:Zt.getTransfer(tt);q===o.FLOAT&&(Q=o.RGBA32F),q===o.HALF_FLOAT&&(Q=o.RGBA16F),q===o.UNSIGNED_BYTE&&(Q=Ct===re?o.SRGB8_ALPHA8:o.RGBA8),q===o.UNSIGNED_SHORT_4_4_4_4&&(Q=o.RGBA4),q===o.UNSIGNED_SHORT_5_5_5_1&&(Q=o.RGB5_A1)}return(Q===o.R16F||Q===o.R32F||Q===o.RG16F||Q===o.RG32F||Q===o.RGBA16F||Q===o.RGBA32F)&&t.get("EXT_color_buffer_float"),Q}function _(P,b){let q;return P?b===null||b===vi||b===Ki?q=o.DEPTH24_STENCIL8:b===xn?q=o.DEPTH32F_STENCIL8:b===Rs&&(q=o.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===vi||b===Ki?q=o.DEPTH_COMPONENT24:b===xn?q=o.DEPTH_COMPONENT32F:b===Rs&&(q=o.DEPTH_COMPONENT16),q}function C(P,b){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==ze&&P.minFilter!==vn?Math.log2(Math.max(b.width,b.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?b.mipmaps.length:1}function E(P){const b=P.target;b.removeEventListener("dispose",E),R(b),b.isVideoTexture&&h.delete(b)}function A(P){const b=P.target;b.removeEventListener("dispose",A),S(b)}function R(P){const b=n.get(P);if(b.__webglInit===void 0)return;const q=P.source,tt=u.get(q);if(tt){const nt=tt[b.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&w(P),Object.keys(tt).length===0&&u.delete(q)}n.remove(P)}function w(P){const b=n.get(P);o.deleteTexture(b.__webglTexture);const q=P.source,tt=u.get(q);delete tt[b.__cacheKey],r.memory.textures--}function S(P){const b=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(b.__webglFramebuffer[tt]))for(let nt=0;nt<b.__webglFramebuffer[tt].length;nt++)o.deleteFramebuffer(b.__webglFramebuffer[tt][nt]);else o.deleteFramebuffer(b.__webglFramebuffer[tt]);b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer[tt])}else{if(Array.isArray(b.__webglFramebuffer))for(let tt=0;tt<b.__webglFramebuffer.length;tt++)o.deleteFramebuffer(b.__webglFramebuffer[tt]);else o.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&o.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&o.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let tt=0;tt<b.__webglColorRenderbuffer.length;tt++)b.__webglColorRenderbuffer[tt]&&o.deleteRenderbuffer(b.__webglColorRenderbuffer[tt]);b.__webglDepthRenderbuffer&&o.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const q=P.textures;for(let tt=0,nt=q.length;tt<nt;tt++){const Q=n.get(q[tt]);Q.__webglTexture&&(o.deleteTexture(Q.__webglTexture),r.memory.textures--),n.remove(q[tt])}n.remove(P)}let L=0;function O(){L=0}function I(){const P=L;return P>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+i.maxTextures),L+=1,P}function B(P){const b=[];return b.push(P.wrapS),b.push(P.wrapT),b.push(P.wrapR||0),b.push(P.magFilter),b.push(P.minFilter),b.push(P.anisotropy),b.push(P.internalFormat),b.push(P.format),b.push(P.type),b.push(P.generateMipmaps),b.push(P.premultiplyAlpha),b.push(P.flipY),b.push(P.unpackAlignment),b.push(P.colorSpace),b.join()}function k(P,b){const q=n.get(P);if(P.isVideoTexture&&Lt(P),P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){const tt=P.image;if(tt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(q,P,b);return}}e.bindTexture(o.TEXTURE_2D,q.__webglTexture,o.TEXTURE0+b)}function N(P,b){const q=n.get(P);if(P.version>0&&q.__version!==P.version){K(q,P,b);return}e.bindTexture(o.TEXTURE_2D_ARRAY,q.__webglTexture,o.TEXTURE0+b)}function W(P,b){const q=n.get(P);if(P.version>0&&q.__version!==P.version){K(q,P,b);return}e.bindTexture(o.TEXTURE_3D,q.__webglTexture,o.TEXTURE0+b)}function U(P,b){const q=n.get(P);if(P.version>0&&q.__version!==P.version){J(q,P,b);return}e.bindTexture(o.TEXTURE_CUBE_MAP,q.__webglTexture,o.TEXTURE0+b)}const j={[Cs]:o.REPEAT,[pi]:o.CLAMP_TO_EDGE,[Wr]:o.MIRRORED_REPEAT},rt={[ze]:o.NEAREST,[uu]:o.NEAREST_MIPMAP_NEAREST,[zs]:o.NEAREST_MIPMAP_LINEAR,[vn]:o.LINEAR,[Ho]:o.LINEAR_MIPMAP_NEAREST,[mi]:o.LINEAR_MIPMAP_LINEAR},ut={[mu]:o.NEVER,[Su]:o.ALWAYS,[gu]:o.LESS,[$l]:o.LEQUAL,[vu]:o.EQUAL,[yu]:o.GEQUAL,[xu]:o.GREATER,[_u]:o.NOTEQUAL};function st(P,b){if(b.type===xn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===vn||b.magFilter===Ho||b.magFilter===zs||b.magFilter===mi||b.minFilter===vn||b.minFilter===Ho||b.minFilter===zs||b.minFilter===mi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(P,o.TEXTURE_WRAP_S,j[b.wrapS]),o.texParameteri(P,o.TEXTURE_WRAP_T,j[b.wrapT]),(P===o.TEXTURE_3D||P===o.TEXTURE_2D_ARRAY)&&o.texParameteri(P,o.TEXTURE_WRAP_R,j[b.wrapR]),o.texParameteri(P,o.TEXTURE_MAG_FILTER,rt[b.magFilter]),o.texParameteri(P,o.TEXTURE_MIN_FILTER,rt[b.minFilter]),b.compareFunction&&(o.texParameteri(P,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(P,o.TEXTURE_COMPARE_FUNC,ut[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===ze||b.minFilter!==zs&&b.minFilter!==mi||b.type===xn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){const q=t.get("EXT_texture_filter_anisotropic");o.texParameterf(P,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,i.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Gt(P,b){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,b.addEventListener("dispose",E));const tt=b.source;let nt=u.get(tt);nt===void 0&&(nt={},u.set(tt,nt));const Q=B(b);if(Q!==P.__cacheKey){nt[Q]===void 0&&(nt[Q]={texture:o.createTexture(),usedTimes:0},r.memory.textures++,q=!0),nt[Q].usedTimes++;const Ct=nt[P.__cacheKey];Ct!==void 0&&(nt[P.__cacheKey].usedTimes--,Ct.usedTimes===0&&w(b)),P.__cacheKey=Q,P.__webglTexture=nt[Q].texture}return q}function K(P,b,q){let tt=o.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(tt=o.TEXTURE_2D_ARRAY),b.isData3DTexture&&(tt=o.TEXTURE_3D);const nt=Gt(P,b),Q=b.source;e.bindTexture(tt,P.__webglTexture,o.TEXTURE0+q);const Ct=n.get(Q);if(Q.version!==Ct.__version||nt===!0){e.activeTexture(o.TEXTURE0+q);const pt=Zt.getPrimaries(Zt.workingColorSpace),St=b.colorSpace===Kn?null:Zt.getPrimaries(b.colorSpace),Kt=b.colorSpace===Kn||pt===St?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,Kt);let at=v(b.image,!1,i.maxTextureSize);at=fe(b,at);const Mt=s.convert(b.format,b.colorSpace),Dt=s.convert(b.type);let Nt=y(b.internalFormat,Mt,Dt,b.colorSpace,b.isVideoTexture);st(tt,b);let wt;const jt=b.mipmaps,Ht=b.isVideoTexture!==!0,ue=Ct.__version===void 0||nt===!0,z=Q.dataReady,ft=C(b,at);if(b.isDepthTexture)Nt=_(b.format===Zi,b.type),ue&&(Ht?e.texStorage2D(o.TEXTURE_2D,1,Nt,at.width,at.height):e.texImage2D(o.TEXTURE_2D,0,Nt,at.width,at.height,0,Mt,Dt,null));else if(b.isDataTexture)if(jt.length>0){Ht&&ue&&e.texStorage2D(o.TEXTURE_2D,ft,Nt,jt[0].width,jt[0].height);for(let $=0,et=jt.length;$<et;$++)wt=jt[$],Ht?z&&e.texSubImage2D(o.TEXTURE_2D,$,0,0,wt.width,wt.height,Mt,Dt,wt.data):e.texImage2D(o.TEXTURE_2D,$,Nt,wt.width,wt.height,0,Mt,Dt,wt.data);b.generateMipmaps=!1}else Ht?(ue&&e.texStorage2D(o.TEXTURE_2D,ft,Nt,at.width,at.height),z&&e.texSubImage2D(o.TEXTURE_2D,0,0,0,at.width,at.height,Mt,Dt,at.data)):e.texImage2D(o.TEXTURE_2D,0,Nt,at.width,at.height,0,Mt,Dt,at.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Ht&&ue&&e.texStorage3D(o.TEXTURE_2D_ARRAY,ft,Nt,jt[0].width,jt[0].height,at.depth);for(let $=0,et=jt.length;$<et;$++)if(wt=jt[$],b.format!==en)if(Mt!==null)if(Ht){if(z)if(b.layerUpdates.size>0){const _t=Vc(wt.width,wt.height,b.format,b.type);for(const mt of b.layerUpdates){const Ot=wt.data.subarray(mt*_t/wt.data.BYTES_PER_ELEMENT,(mt+1)*_t/wt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,$,0,0,mt,wt.width,wt.height,1,Mt,Ot)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,$,0,0,0,wt.width,wt.height,at.depth,Mt,wt.data)}else e.compressedTexImage3D(o.TEXTURE_2D_ARRAY,$,Nt,wt.width,wt.height,at.depth,0,wt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ht?z&&e.texSubImage3D(o.TEXTURE_2D_ARRAY,$,0,0,0,wt.width,wt.height,at.depth,Mt,Dt,wt.data):e.texImage3D(o.TEXTURE_2D_ARRAY,$,Nt,wt.width,wt.height,at.depth,0,Mt,Dt,wt.data)}else{Ht&&ue&&e.texStorage2D(o.TEXTURE_2D,ft,Nt,jt[0].width,jt[0].height);for(let $=0,et=jt.length;$<et;$++)wt=jt[$],b.format!==en?Mt!==null?Ht?z&&e.compressedTexSubImage2D(o.TEXTURE_2D,$,0,0,wt.width,wt.height,Mt,wt.data):e.compressedTexImage2D(o.TEXTURE_2D,$,Nt,wt.width,wt.height,0,wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ht?z&&e.texSubImage2D(o.TEXTURE_2D,$,0,0,wt.width,wt.height,Mt,Dt,wt.data):e.texImage2D(o.TEXTURE_2D,$,Nt,wt.width,wt.height,0,Mt,Dt,wt.data)}else if(b.isDataArrayTexture)if(Ht){if(ue&&e.texStorage3D(o.TEXTURE_2D_ARRAY,ft,Nt,at.width,at.height,at.depth),z)if(b.layerUpdates.size>0){const $=Vc(at.width,at.height,b.format,b.type);for(const et of b.layerUpdates){const _t=at.data.subarray(et*$/at.data.BYTES_PER_ELEMENT,(et+1)*$/at.data.BYTES_PER_ELEMENT);e.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,et,at.width,at.height,1,Mt,Dt,_t)}b.clearLayerUpdates()}else e.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,Mt,Dt,at.data)}else e.texImage3D(o.TEXTURE_2D_ARRAY,0,Nt,at.width,at.height,at.depth,0,Mt,Dt,at.data);else if(b.isData3DTexture)Ht?(ue&&e.texStorage3D(o.TEXTURE_3D,ft,Nt,at.width,at.height,at.depth),z&&e.texSubImage3D(o.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,Mt,Dt,at.data)):e.texImage3D(o.TEXTURE_3D,0,Nt,at.width,at.height,at.depth,0,Mt,Dt,at.data);else if(b.isFramebufferTexture){if(ue)if(Ht)e.texStorage2D(o.TEXTURE_2D,ft,Nt,at.width,at.height);else{let $=at.width,et=at.height;for(let _t=0;_t<ft;_t++)e.texImage2D(o.TEXTURE_2D,_t,Nt,$,et,0,Mt,Dt,null),$>>=1,et>>=1}}else if(jt.length>0){if(Ht&&ue){const $=Pt(jt[0]);e.texStorage2D(o.TEXTURE_2D,ft,Nt,$.width,$.height)}for(let $=0,et=jt.length;$<et;$++)wt=jt[$],Ht?z&&e.texSubImage2D(o.TEXTURE_2D,$,0,0,Mt,Dt,wt):e.texImage2D(o.TEXTURE_2D,$,Nt,Mt,Dt,wt);b.generateMipmaps=!1}else if(Ht){if(ue){const $=Pt(at);e.texStorage2D(o.TEXTURE_2D,ft,Nt,$.width,$.height)}z&&e.texSubImage2D(o.TEXTURE_2D,0,0,0,Mt,Dt,at)}else e.texImage2D(o.TEXTURE_2D,0,Nt,Mt,Dt,at);m(b)&&p(tt),Ct.__version=Q.version,b.onUpdate&&b.onUpdate(b)}P.__version=b.version}function J(P,b,q){if(b.image.length!==6)return;const tt=Gt(P,b),nt=b.source;e.bindTexture(o.TEXTURE_CUBE_MAP,P.__webglTexture,o.TEXTURE0+q);const Q=n.get(nt);if(nt.version!==Q.__version||tt===!0){e.activeTexture(o.TEXTURE0+q);const Ct=Zt.getPrimaries(Zt.workingColorSpace),pt=b.colorSpace===Kn?null:Zt.getPrimaries(b.colorSpace),St=b.colorSpace===Kn||Ct===pt?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,b.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,b.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,St);const Kt=b.isCompressedTexture||b.image[0].isCompressedTexture,at=b.image[0]&&b.image[0].isDataTexture,Mt=[];for(let et=0;et<6;et++)!Kt&&!at?Mt[et]=v(b.image[et],!0,i.maxCubemapSize):Mt[et]=at?b.image[et].image:b.image[et],Mt[et]=fe(b,Mt[et]);const Dt=Mt[0],Nt=s.convert(b.format,b.colorSpace),wt=s.convert(b.type),jt=y(b.internalFormat,Nt,wt,b.colorSpace),Ht=b.isVideoTexture!==!0,ue=Q.__version===void 0||tt===!0,z=nt.dataReady;let ft=C(b,Dt);st(o.TEXTURE_CUBE_MAP,b);let $;if(Kt){Ht&&ue&&e.texStorage2D(o.TEXTURE_CUBE_MAP,ft,jt,Dt.width,Dt.height);for(let et=0;et<6;et++){$=Mt[et].mipmaps;for(let _t=0;_t<$.length;_t++){const mt=$[_t];b.format!==en?Nt!==null?Ht?z&&e.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t,0,0,mt.width,mt.height,Nt,mt.data):e.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t,jt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ht?z&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t,0,0,mt.width,mt.height,Nt,wt,mt.data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t,jt,mt.width,mt.height,0,Nt,wt,mt.data)}}}else{if($=b.mipmaps,Ht&&ue){$.length>0&&ft++;const et=Pt(Mt[0]);e.texStorage2D(o.TEXTURE_CUBE_MAP,ft,jt,et.width,et.height)}for(let et=0;et<6;et++)if(at){Ht?z&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Mt[et].width,Mt[et].height,Nt,wt,Mt[et].data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,jt,Mt[et].width,Mt[et].height,0,Nt,wt,Mt[et].data);for(let _t=0;_t<$.length;_t++){const Ot=$[_t].image[et].image;Ht?z&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t+1,0,0,Ot.width,Ot.height,Nt,wt,Ot.data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t+1,jt,Ot.width,Ot.height,0,Nt,wt,Ot.data)}}else{Ht?z&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Nt,wt,Mt[et]):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,jt,Nt,wt,Mt[et]);for(let _t=0;_t<$.length;_t++){const mt=$[_t];Ht?z&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t+1,0,0,Nt,wt,mt.image[et]):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+et,_t+1,jt,Nt,wt,mt.image[et])}}}m(b)&&p(o.TEXTURE_CUBE_MAP),Q.__version=nt.version,b.onUpdate&&b.onUpdate(b)}P.__version=b.version}function ot(P,b,q,tt,nt,Q){const Ct=s.convert(q.format,q.colorSpace),pt=s.convert(q.type),St=y(q.internalFormat,Ct,pt,q.colorSpace),Kt=n.get(b),at=n.get(q);if(at.__renderTarget=b,!Kt.__hasExternalTextures){const Mt=Math.max(1,b.width>>Q),Dt=Math.max(1,b.height>>Q);nt===o.TEXTURE_3D||nt===o.TEXTURE_2D_ARRAY?e.texImage3D(nt,Q,St,Mt,Dt,b.depth,0,Ct,pt,null):e.texImage2D(nt,Q,St,Mt,Dt,0,Ct,pt,null)}e.bindFramebuffer(o.FRAMEBUFFER,P),$t(b)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,tt,nt,at.__webglTexture,0,Yt(b)):(nt===o.TEXTURE_2D||nt>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,tt,nt,at.__webglTexture,Q),e.bindFramebuffer(o.FRAMEBUFFER,null)}function it(P,b,q){if(o.bindRenderbuffer(o.RENDERBUFFER,P),b.depthBuffer){const tt=b.depthTexture,nt=tt&&tt.isDepthTexture?tt.type:null,Q=_(b.stencilBuffer,nt),Ct=b.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,pt=Yt(b);$t(b)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,pt,Q,b.width,b.height):q?o.renderbufferStorageMultisample(o.RENDERBUFFER,pt,Q,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,Q,b.width,b.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,Ct,o.RENDERBUFFER,P)}else{const tt=b.textures;for(let nt=0;nt<tt.length;nt++){const Q=tt[nt],Ct=s.convert(Q.format,Q.colorSpace),pt=s.convert(Q.type),St=y(Q.internalFormat,Ct,pt,Q.colorSpace),Kt=Yt(b);q&&$t(b)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,Kt,St,b.width,b.height):$t(b)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Kt,St,b.width,b.height):o.renderbufferStorage(o.RENDERBUFFER,St,b.width,b.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function xt(P,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(o.FRAMEBUFFER,P),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const tt=n.get(b.depthTexture);tt.__renderTarget=b,(!tt.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),k(b.depthTexture,0);const nt=tt.__webglTexture,Q=Yt(b);if(b.depthTexture.format===Hi)$t(b)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,nt,0,Q):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,nt,0);else if(b.depthTexture.format===Zi)$t(b)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,nt,0,Q):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function bt(P){const b=n.get(P),q=P.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==P.depthTexture){const tt=P.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),tt){const nt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,tt.removeEventListener("dispose",nt)};tt.addEventListener("dispose",nt),b.__depthDisposeCallback=nt}b.__boundDepthTexture=tt}if(P.depthTexture&&!b.__autoAllocateDepthBuffer){if(q)throw new Error("target.depthTexture not supported in Cube render targets");xt(b.__webglFramebuffer,P)}else if(q){b.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer[tt]),b.__webglDepthbuffer[tt]===void 0)b.__webglDepthbuffer[tt]=o.createRenderbuffer(),it(b.__webglDepthbuffer[tt],P,!1);else{const nt=P.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Q=b.__webglDepthbuffer[tt];o.bindRenderbuffer(o.RENDERBUFFER,Q),o.framebufferRenderbuffer(o.FRAMEBUFFER,nt,o.RENDERBUFFER,Q)}}else if(e.bindFramebuffer(o.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=o.createRenderbuffer(),it(b.__webglDepthbuffer,P,!1);else{const tt=P.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,nt=b.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,nt),o.framebufferRenderbuffer(o.FRAMEBUFFER,tt,o.RENDERBUFFER,nt)}e.bindFramebuffer(o.FRAMEBUFFER,null)}function It(P,b,q){const tt=n.get(P);b!==void 0&&ot(tt.__webglFramebuffer,P,P.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),q!==void 0&&bt(P)}function he(P){const b=P.texture,q=n.get(P),tt=n.get(b);P.addEventListener("dispose",A);const nt=P.textures,Q=P.isWebGLCubeRenderTarget===!0,Ct=nt.length>1;if(Ct||(tt.__webglTexture===void 0&&(tt.__webglTexture=o.createTexture()),tt.__version=b.version,r.memory.textures++),Q){q.__webglFramebuffer=[];for(let pt=0;pt<6;pt++)if(b.mipmaps&&b.mipmaps.length>0){q.__webglFramebuffer[pt]=[];for(let St=0;St<b.mipmaps.length;St++)q.__webglFramebuffer[pt][St]=o.createFramebuffer()}else q.__webglFramebuffer[pt]=o.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){q.__webglFramebuffer=[];for(let pt=0;pt<b.mipmaps.length;pt++)q.__webglFramebuffer[pt]=o.createFramebuffer()}else q.__webglFramebuffer=o.createFramebuffer();if(Ct)for(let pt=0,St=nt.length;pt<St;pt++){const Kt=n.get(nt[pt]);Kt.__webglTexture===void 0&&(Kt.__webglTexture=o.createTexture(),r.memory.textures++)}if(P.samples>0&&$t(P)===!1){q.__webglMultisampledFramebuffer=o.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(o.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let pt=0;pt<nt.length;pt++){const St=nt[pt];q.__webglColorRenderbuffer[pt]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,q.__webglColorRenderbuffer[pt]);const Kt=s.convert(St.format,St.colorSpace),at=s.convert(St.type),Mt=y(St.internalFormat,Kt,at,St.colorSpace,P.isXRRenderTarget===!0),Dt=Yt(P);o.renderbufferStorageMultisample(o.RENDERBUFFER,Dt,Mt,P.width,P.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+pt,o.RENDERBUFFER,q.__webglColorRenderbuffer[pt])}o.bindRenderbuffer(o.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=o.createRenderbuffer(),it(q.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(o.FRAMEBUFFER,null)}}if(Q){e.bindTexture(o.TEXTURE_CUBE_MAP,tt.__webglTexture),st(o.TEXTURE_CUBE_MAP,b);for(let pt=0;pt<6;pt++)if(b.mipmaps&&b.mipmaps.length>0)for(let St=0;St<b.mipmaps.length;St++)ot(q.__webglFramebuffer[pt][St],P,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+pt,St);else ot(q.__webglFramebuffer[pt],P,b,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0);m(b)&&p(o.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let pt=0,St=nt.length;pt<St;pt++){const Kt=nt[pt],at=n.get(Kt);e.bindTexture(o.TEXTURE_2D,at.__webglTexture),st(o.TEXTURE_2D,Kt),ot(q.__webglFramebuffer,P,Kt,o.COLOR_ATTACHMENT0+pt,o.TEXTURE_2D,0),m(Kt)&&p(o.TEXTURE_2D)}e.unbindTexture()}else{let pt=o.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(pt=P.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),e.bindTexture(pt,tt.__webglTexture),st(pt,b),b.mipmaps&&b.mipmaps.length>0)for(let St=0;St<b.mipmaps.length;St++)ot(q.__webglFramebuffer[St],P,b,o.COLOR_ATTACHMENT0,pt,St);else ot(q.__webglFramebuffer,P,b,o.COLOR_ATTACHMENT0,pt,0);m(b)&&p(pt),e.unbindTexture()}P.depthBuffer&&bt(P)}function qt(P){const b=P.textures;for(let q=0,tt=b.length;q<tt;q++){const nt=b[q];if(m(nt)){const Q=x(P),Ct=n.get(nt).__webglTexture;e.bindTexture(Q,Ct),p(Q),e.unbindTexture()}}}const _e=[],V=[];function je(P){if(P.samples>0){if($t(P)===!1){const b=P.textures,q=P.width,tt=P.height;let nt=o.COLOR_BUFFER_BIT;const Q=P.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Ct=n.get(P),pt=b.length>1;if(pt)for(let St=0;St<b.length;St++)e.bindFramebuffer(o.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+St,o.RENDERBUFFER,null),e.bindFramebuffer(o.FRAMEBUFFER,Ct.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+St,o.TEXTURE_2D,null,0);e.bindFramebuffer(o.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let St=0;St<b.length;St++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(nt|=o.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(nt|=o.STENCIL_BUFFER_BIT)),pt){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Ct.__webglColorRenderbuffer[St]);const Kt=n.get(b[St]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,Kt,0)}o.blitFramebuffer(0,0,q,tt,0,0,q,tt,nt,o.NEAREST),c===!0&&(_e.length=0,V.length=0,_e.push(o.COLOR_ATTACHMENT0+St),P.depthBuffer&&P.resolveDepthBuffer===!1&&(_e.push(Q),V.push(Q),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,V)),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,_e))}if(e.bindFramebuffer(o.READ_FRAMEBUFFER,null),e.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),pt)for(let St=0;St<b.length;St++){e.bindFramebuffer(o.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+St,o.RENDERBUFFER,Ct.__webglColorRenderbuffer[St]);const Kt=n.get(b[St]).__webglTexture;e.bindFramebuffer(o.FRAMEBUFFER,Ct.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+St,o.TEXTURE_2D,Kt,0)}e.bindFramebuffer(o.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){const b=P.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[b])}}}function Yt(P){return Math.min(i.maxSamples,P.samples)}function $t(P){const b=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Lt(P){const b=r.render.frame;h.get(P)!==b&&(h.set(P,b),P.update())}function fe(P,b){const q=P.colorSpace,tt=P.format,nt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||q!==ts&&q!==Kn&&(Zt.getTransfer(q)===re?(tt!==en||nt!==On)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",q)),b}function Pt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=I,this.resetTextureUnits=O,this.setTexture2D=k,this.setTexture2DArray=N,this.setTexture3D=W,this.setTextureCube=U,this.rebindTextures=It,this.setupRenderTarget=he,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=bt,this.setupFrameBufferTexture=ot,this.useMultisampledRTT=$t}function kg(o,t){function e(n,i=Kn){let s;const r=Zt.getTransfer(i);if(n===On)return o.UNSIGNED_BYTE;if(n===Sa)return o.UNSIGNED_SHORT_4_4_4_4;if(n===Ma)return o.UNSIGNED_SHORT_5_5_5_1;if(n===kl)return o.UNSIGNED_INT_5_9_9_9_REV;if(n===Ol)return o.BYTE;if(n===zl)return o.SHORT;if(n===Rs)return o.UNSIGNED_SHORT;if(n===ya)return o.INT;if(n===vi)return o.UNSIGNED_INT;if(n===xn)return o.FLOAT;if(n===Ds)return o.HALF_FLOAT;if(n===Gl)return o.ALPHA;if(n===Hl)return o.RGB;if(n===en)return o.RGBA;if(n===Vl)return o.LUMINANCE;if(n===Wl)return o.LUMINANCE_ALPHA;if(n===Hi)return o.DEPTH_COMPONENT;if(n===Zi)return o.DEPTH_STENCIL;if(n===wa)return o.RED;if(n===ba)return o.RED_INTEGER;if(n===ql)return o.RG;if(n===Ea)return o.RG_INTEGER;if(n===Ta)return o.RGBA_INTEGER;if(n===Mo||n===wo||n===bo||n===Eo)if(r===re)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Mo)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===wo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===bo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Eo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Mo)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===wo)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===bo)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Eo)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===qr||n===Xr||n===Yr||n===$r)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===qr)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Xr)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Yr)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===$r)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===jr||n===Kr||n===Zr)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(n===jr||n===Kr)return r===re?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Zr)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Jr||n===Qr||n===ta||n===ea||n===na||n===ia||n===sa||n===oa||n===ra||n===aa||n===ca||n===la||n===ha||n===ua)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Jr)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Qr)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ta)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ea)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===na)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ia)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===sa)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===oa)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ra)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===aa)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ca)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===la)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ha)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ua)return r===re?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===To||n===da||n===fa)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(n===To)return r===re?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===da)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===fa)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Xl||n===pa||n===ma||n===ga)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(n===To)return s.COMPRESSED_RED_RGTC1_EXT;if(n===pa)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ma)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ga)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ki?o.UNSIGNED_INT_24_8:o[n]!==void 0?o[n]:null}return{convert:e}}class Gg extends Je{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Jt extends Se{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Hg={type:"move"};class mr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Jt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Jt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Jt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,s=null,r=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),p=this._getHandJoint(l,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,g=.005;l.inputState.pinching&&u>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Hg)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Jt;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Vg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Wg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class qg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Ue,s=t.properties.get(i);s.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new kn({vertexShader:Vg,fragmentShader:Wg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Z(new Qn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Xg extends es{constructor(t,e){super();const n=this;let i=null,s=1,r=null,a="local-floor",c=1,l=null,h=null,d=null,u=null,f=null,g=null;const v=new qg,m=e.getContextAttributes();let p=null,x=null;const y=[],_=[],C=new ht;let E=null;const A=new Je;A.viewport=new xe;const R=new Je;R.viewport=new xe;const w=[A,R],S=new Gg;let L=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let J=y[K];return J===void 0&&(J=new mr,y[K]=J),J.getTargetRaySpace()},this.getControllerGrip=function(K){let J=y[K];return J===void 0&&(J=new mr,y[K]=J),J.getGripSpace()},this.getHand=function(K){let J=y[K];return J===void 0&&(J=new mr,y[K]=J),J.getHandSpace()};function I(K){const J=_.indexOf(K.inputSource);if(J===-1)return;const ot=y[J];ot!==void 0&&(ot.update(K.inputSource,K.frame,l||r),ot.dispatchEvent({type:K.type,data:K.inputSource}))}function B(){i.removeEventListener("select",I),i.removeEventListener("selectstart",I),i.removeEventListener("selectend",I),i.removeEventListener("squeeze",I),i.removeEventListener("squeezestart",I),i.removeEventListener("squeezeend",I),i.removeEventListener("end",B),i.removeEventListener("inputsourceschange",k);for(let K=0;K<y.length;K++){const J=_[K];J!==null&&(_[K]=null,y[K].disconnect(J))}L=null,O=null,v.reset(),t.setRenderTarget(p),f=null,u=null,d=null,i=null,x=null,Gt.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(K){if(i=K,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",I),i.addEventListener("selectstart",I),i.addEventListener("selectend",I),i.addEventListener("squeeze",I),i.addEventListener("squeezestart",I),i.addEventListener("squeezeend",I),i.addEventListener("end",B),i.addEventListener("inputsourceschange",k),m.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(C),i.renderState.layers===void 0){const J={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,e,J),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),x=new xi(f.framebufferWidth,f.framebufferHeight,{format:en,type:On,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let J=null,ot=null,it=null;m.depth&&(it=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,J=m.stencil?Zi:Hi,ot=m.stencil?Ki:vi);const xt={colorFormat:e.RGBA8,depthFormat:it,scaleFactor:s};d=new XRWebGLBinding(i,e),u=d.createProjectionLayer(xt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),x=new xi(u.textureWidth,u.textureHeight,{format:en,type:On,depthTexture:new lh(u.textureWidth,u.textureHeight,ot,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,r=await i.requestReferenceSpace(a),Gt.setContext(i),Gt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function k(K){for(let J=0;J<K.removed.length;J++){const ot=K.removed[J],it=_.indexOf(ot);it>=0&&(_[it]=null,y[it].disconnect(ot))}for(let J=0;J<K.added.length;J++){const ot=K.added[J];let it=_.indexOf(ot);if(it===-1){for(let bt=0;bt<y.length;bt++)if(bt>=_.length){_.push(ot),it=bt;break}else if(_[bt]===null){_[bt]=ot,it=bt;break}if(it===-1)break}const xt=y[it];xt&&xt.connect(ot)}}const N=new D,W=new D;function U(K,J,ot){N.setFromMatrixPosition(J.matrixWorld),W.setFromMatrixPosition(ot.matrixWorld);const it=N.distanceTo(W),xt=J.projectionMatrix.elements,bt=ot.projectionMatrix.elements,It=xt[14]/(xt[10]-1),he=xt[14]/(xt[10]+1),qt=(xt[9]+1)/xt[5],_e=(xt[9]-1)/xt[5],V=(xt[8]-1)/xt[0],je=(bt[8]+1)/bt[0],Yt=It*V,$t=It*je,Lt=it/(-V+je),fe=Lt*-V;if(J.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(fe),K.translateZ(Lt),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),xt[10]===-1)K.projectionMatrix.copy(J.projectionMatrix),K.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{const Pt=It+Lt,P=he+Lt,b=Yt-fe,q=$t+(it-fe),tt=qt*he/P*Pt,nt=_e*he/P*Pt;K.projectionMatrix.makePerspective(b,q,tt,nt,Pt,P),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function j(K,J){J===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(J.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(i===null)return;let J=K.near,ot=K.far;v.texture!==null&&(v.depthNear>0&&(J=v.depthNear),v.depthFar>0&&(ot=v.depthFar)),S.near=R.near=A.near=J,S.far=R.far=A.far=ot,(L!==S.near||O!==S.far)&&(i.updateRenderState({depthNear:S.near,depthFar:S.far}),L=S.near,O=S.far),A.layers.mask=K.layers.mask|2,R.layers.mask=K.layers.mask|4,S.layers.mask=A.layers.mask|R.layers.mask;const it=K.parent,xt=S.cameras;j(S,it);for(let bt=0;bt<xt.length;bt++)j(xt[bt],it);xt.length===2?U(S,A,R):S.projectionMatrix.copy(A.projectionMatrix),rt(K,S,it)};function rt(K,J,ot){ot===null?K.matrix.copy(J.matrixWorld):(K.matrix.copy(ot.matrixWorld),K.matrix.invert(),K.matrix.multiply(J.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(J.projectionMatrix),K.projectionMatrixInverse.copy(J.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Ps*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(K){c=K,u!==null&&(u.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(S)};let ut=null;function st(K,J){if(h=J.getViewerPose(l||r),g=J,h!==null){const ot=h.views;f!==null&&(t.setRenderTargetFramebuffer(x,f.framebuffer),t.setRenderTarget(x));let it=!1;ot.length!==S.cameras.length&&(S.cameras.length=0,it=!0);for(let bt=0;bt<ot.length;bt++){const It=ot[bt];let he=null;if(f!==null)he=f.getViewport(It);else{const _e=d.getViewSubImage(u,It);he=_e.viewport,bt===0&&(t.setRenderTargetTextures(x,_e.colorTexture,u.ignoreDepthValues?void 0:_e.depthStencilTexture),t.setRenderTarget(x))}let qt=w[bt];qt===void 0&&(qt=new Je,qt.layers.enable(bt),qt.viewport=new xe,w[bt]=qt),qt.matrix.fromArray(It.transform.matrix),qt.matrix.decompose(qt.position,qt.quaternion,qt.scale),qt.projectionMatrix.fromArray(It.projectionMatrix),qt.projectionMatrixInverse.copy(qt.projectionMatrix).invert(),qt.viewport.set(he.x,he.y,he.width,he.height),bt===0&&(S.matrix.copy(qt.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),it===!0&&S.cameras.push(qt)}const xt=i.enabledFeatures;if(xt&&xt.includes("depth-sensing")){const bt=d.getDepthInformation(ot[0]);bt&&bt.isValid&&bt.texture&&v.init(t,bt,i.renderState)}}for(let ot=0;ot<y.length;ot++){const it=_[ot],xt=y[ot];it!==null&&xt!==void 0&&xt.update(it,J,l||r)}ut&&ut(K,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),g=null}const Gt=new ah;Gt.setAnimationLoop(st),this.setAnimationLoop=function(K){ut=K},this.dispose=function(){}}}const ri=new zn,Yg=new le;function $g(o,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,ih(o)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,x,y,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),d(m,p)):p.isMeshPhongMaterial?(s(m,p),h(m,p)):p.isMeshStandardMaterial?(s(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,_)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),v(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(r(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,x,y):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Oe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Oe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const x=t.get(p),y=x.envMap,_=x.envMapRotation;y&&(m.envMap.value=y,ri.copy(_),ri.x*=-1,ri.y*=-1,ri.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(ri.y*=-1,ri.z*=-1),m.envMapRotation.value.setFromMatrix4(Yg.makeRotationFromEuler(ri)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function r(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,x,y){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*x,m.scale.value=y*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,x){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const x=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function jg(o,t,e,n){let i={},s={},r=[];const a=o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,y){const _=y.program;n.uniformBlockBinding(x,_)}function l(x,y){let _=i[x.id];_===void 0&&(g(x),_=h(x),i[x.id]=_,x.addEventListener("dispose",m));const C=y.program;n.updateUBOMapping(x,C);const E=t.render.frame;s[x.id]!==E&&(u(x),s[x.id]=E)}function h(x){const y=d();x.__bindingPointIndex=y;const _=o.createBuffer(),C=x.__size,E=x.usage;return o.bindBuffer(o.UNIFORM_BUFFER,_),o.bufferData(o.UNIFORM_BUFFER,C,E),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,y,_),_}function d(){for(let x=0;x<a;x++)if(r.indexOf(x)===-1)return r.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){const y=i[x.id],_=x.uniforms,C=x.__cache;o.bindBuffer(o.UNIFORM_BUFFER,y);for(let E=0,A=_.length;E<A;E++){const R=Array.isArray(_[E])?_[E]:[_[E]];for(let w=0,S=R.length;w<S;w++){const L=R[w];if(f(L,E,w,C)===!0){const O=L.__offset,I=Array.isArray(L.value)?L.value:[L.value];let B=0;for(let k=0;k<I.length;k++){const N=I[k],W=v(N);typeof N=="number"||typeof N=="boolean"?(L.__data[0]=N,o.bufferSubData(o.UNIFORM_BUFFER,O+B,L.__data)):N.isMatrix3?(L.__data[0]=N.elements[0],L.__data[1]=N.elements[1],L.__data[2]=N.elements[2],L.__data[3]=0,L.__data[4]=N.elements[3],L.__data[5]=N.elements[4],L.__data[6]=N.elements[5],L.__data[7]=0,L.__data[8]=N.elements[6],L.__data[9]=N.elements[7],L.__data[10]=N.elements[8],L.__data[11]=0):(N.toArray(L.__data,B),B+=W.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,O,L.__data)}}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function f(x,y,_,C){const E=x.value,A=y+"_"+_;if(C[A]===void 0)return typeof E=="number"||typeof E=="boolean"?C[A]=E:C[A]=E.clone(),!0;{const R=C[A];if(typeof E=="number"||typeof E=="boolean"){if(R!==E)return C[A]=E,!0}else if(R.equals(E)===!1)return R.copy(E),!0}return!1}function g(x){const y=x.uniforms;let _=0;const C=16;for(let A=0,R=y.length;A<R;A++){const w=Array.isArray(y[A])?y[A]:[y[A]];for(let S=0,L=w.length;S<L;S++){const O=w[S],I=Array.isArray(O.value)?O.value:[O.value];for(let B=0,k=I.length;B<k;B++){const N=I[B],W=v(N),U=_%C,j=U%W.boundary,rt=U+j;_+=j,rt!==0&&C-rt<W.storage&&(_+=C-rt),O.__data=new Float32Array(W.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=_,_+=W.storage}}}const E=_%C;return E>0&&(_+=C-E),x.__size=_,x.__cache={},this}function v(x){const y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=48,y.storage=48):x.isMatrix4?(y.boundary=64,y.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),y}function m(x){const y=x.target;y.removeEventListener("dispose",m);const _=r.indexOf(y.__bindingPointIndex);r.splice(_,1),o.deleteBuffer(i[y.id]),delete i[y.id],delete s[y.id]}function p(){for(const x in i)o.deleteBuffer(i[x]);r=[],i={},s={}}return{bind:c,update:l,dispose:p}}class Kg{constructor(t={}){const{canvas:e=Ou(),context:n=null,depth:i=!0,stencil:s=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const x=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ye,this.toneMapping=Jn,this.toneMappingExposure=1;const _=this;let C=!1,E=0,A=0,R=null,w=-1,S=null;const L=new xe,O=new xe;let I=null;const B=new Wt(0);let k=0,N=e.width,W=e.height,U=1,j=null,rt=null;const ut=new xe(0,0,N,W),st=new xe(0,0,N,W);let Gt=!1;const K=new Ca;let J=!1,ot=!1;const it=new le,xt=new le,bt=new D,It=new xe,he={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let qt=!1;function _e(){return R===null?U:1}let V=n;function je(T,G){return e.getContext(T,G)}try{const T={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${_a}`),e.addEventListener("webglcontextlost",et,!1),e.addEventListener("webglcontextrestored",_t,!1),e.addEventListener("webglcontextcreationerror",mt,!1),V===null){const G="webgl2";if(V=je(G,T),V===null)throw je(G)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let Yt,$t,Lt,fe,Pt,P,b,q,tt,nt,Q,Ct,pt,St,Kt,at,Mt,Dt,Nt,wt,jt,Ht,ue,z;function ft(){Yt=new em(V),Yt.init(),Ht=new kg(V,Yt),$t=new jp(V,Yt,t,Ht),Lt=new Fg(V,Yt),$t.reverseDepthBuffer&&u&&Lt.buffers.depth.setReversed(!0),fe=new sm(V),Pt=new Mg,P=new zg(V,Yt,Lt,Pt,$t,Ht,fe),b=new Zp(_),q=new tm(_),tt=new hd(V),ue=new Yp(V,tt),nt=new nm(V,tt,fe,ue),Q=new rm(V,nt,tt,fe),Nt=new om(V,$t,P),at=new Kp(Pt),Ct=new Sg(_,b,q,Yt,$t,ue,at),pt=new $g(_,Pt),St=new bg,Kt=new Pg(Yt),Dt=new Xp(_,b,q,Lt,Q,f,c),Mt=new Ug(_,Q,$t),z=new jg(V,fe,$t,Lt),wt=new $p(V,Yt,fe),jt=new im(V,Yt,fe),fe.programs=Ct.programs,_.capabilities=$t,_.extensions=Yt,_.properties=Pt,_.renderLists=St,_.shadowMap=Mt,_.state=Lt,_.info=fe}ft();const $=new Xg(_,V);this.xr=$,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){const T=Yt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=Yt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return U},this.setPixelRatio=function(T){T!==void 0&&(U=T,this.setSize(N,W,!1))},this.getSize=function(T){return T.set(N,W)},this.setSize=function(T,G,X=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=T,W=G,e.width=Math.floor(T*U),e.height=Math.floor(G*U),X===!0&&(e.style.width=T+"px",e.style.height=G+"px"),this.setViewport(0,0,T,G)},this.getDrawingBufferSize=function(T){return T.set(N*U,W*U).floor()},this.setDrawingBufferSize=function(T,G,X){N=T,W=G,U=X,e.width=Math.floor(T*X),e.height=Math.floor(G*X),this.setViewport(0,0,T,G)},this.getCurrentViewport=function(T){return T.copy(L)},this.getViewport=function(T){return T.copy(ut)},this.setViewport=function(T,G,X,Y){T.isVector4?ut.set(T.x,T.y,T.z,T.w):ut.set(T,G,X,Y),Lt.viewport(L.copy(ut).multiplyScalar(U).round())},this.getScissor=function(T){return T.copy(st)},this.setScissor=function(T,G,X,Y){T.isVector4?st.set(T.x,T.y,T.z,T.w):st.set(T,G,X,Y),Lt.scissor(O.copy(st).multiplyScalar(U).round())},this.getScissorTest=function(){return Gt},this.setScissorTest=function(T){Lt.setScissorTest(Gt=T)},this.setOpaqueSort=function(T){j=T},this.setTransparentSort=function(T){rt=T},this.getClearColor=function(T){return T.copy(Dt.getClearColor())},this.setClearColor=function(){Dt.setClearColor.apply(Dt,arguments)},this.getClearAlpha=function(){return Dt.getClearAlpha()},this.setClearAlpha=function(){Dt.setClearAlpha.apply(Dt,arguments)},this.clear=function(T=!0,G=!0,X=!0){let Y=0;if(T){let H=!1;if(R!==null){const ct=R.texture.format;H=ct===Ta||ct===Ea||ct===ba}if(H){const ct=R.texture.type,gt=ct===On||ct===vi||ct===Rs||ct===Ki||ct===Sa||ct===Ma,Et=Dt.getClearColor(),Tt=Dt.getClearAlpha(),Ut=Et.r,zt=Et.g,At=Et.b;gt?(g[0]=Ut,g[1]=zt,g[2]=At,g[3]=Tt,V.clearBufferuiv(V.COLOR,0,g)):(v[0]=Ut,v[1]=zt,v[2]=At,v[3]=Tt,V.clearBufferiv(V.COLOR,0,v))}else Y|=V.COLOR_BUFFER_BIT}G&&(Y|=V.DEPTH_BUFFER_BIT),X&&(Y|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),V.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",et,!1),e.removeEventListener("webglcontextrestored",_t,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),St.dispose(),Kt.dispose(),Pt.dispose(),b.dispose(),q.dispose(),Q.dispose(),ue.dispose(),z.dispose(),Ct.dispose(),$.dispose(),$.removeEventListener("sessionstart",Fa),$.removeEventListener("sessionend",Oa),ti.stop()};function et(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function _t(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const T=fe.autoReset,G=Mt.enabled,X=Mt.autoUpdate,Y=Mt.needsUpdate,H=Mt.type;ft(),fe.autoReset=T,Mt.enabled=G,Mt.autoUpdate=X,Mt.needsUpdate=Y,Mt.type=H}function mt(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ot(T){const G=T.target;G.removeEventListener("dispose",Ot),ve(G)}function ve(T){Le(T),Pt.remove(T)}function Le(T){const G=Pt.get(T).programs;G!==void 0&&(G.forEach(function(X){Ct.releaseProgram(X)}),T.isShaderMaterial&&Ct.releaseShaderCache(T))}this.renderBufferDirect=function(T,G,X,Y,H,ct){G===null&&(G=he);const gt=H.isMesh&&H.matrixWorld.determinant()<0,Et=Ih(T,G,X,Y,H);Lt.setMaterial(Y,gt);let Tt=X.index,Ut=1;if(Y.wireframe===!0){if(Tt=nt.getWireframeAttribute(X),Tt===void 0)return;Ut=2}const zt=X.drawRange,At=X.attributes.position;let Qt=zt.start*Ut,de=(zt.start+zt.count)*Ut;ct!==null&&(Qt=Math.max(Qt,ct.start*Ut),de=Math.min(de,(ct.start+ct.count)*Ut)),Tt!==null?(Qt=Math.max(Qt,0),de=Math.min(de,Tt.count)):At!=null&&(Qt=Math.max(Qt,0),de=Math.min(de,At.count));const pe=de-Qt;if(pe<0||pe===1/0)return;ue.setup(H,Y,Et,X,Tt);let Ge,ne=wt;if(Tt!==null&&(Ge=tt.get(Tt),ne=jt,ne.setIndex(Ge)),H.isMesh)Y.wireframe===!0?(Lt.setLineWidth(Y.wireframeLinewidth*_e()),ne.setMode(V.LINES)):ne.setMode(V.TRIANGLES);else if(H.isLine){let Rt=Y.linewidth;Rt===void 0&&(Rt=1),Lt.setLineWidth(Rt*_e()),H.isLineSegments?ne.setMode(V.LINES):H.isLineLoop?ne.setMode(V.LINE_LOOP):ne.setMode(V.LINE_STRIP)}else H.isPoints?ne.setMode(V.POINTS):H.isSprite&&ne.setMode(V.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)ne.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))ne.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Rt=H._multiDrawStarts,Mn=H._multiDrawCounts,ie=H._multiDrawCount,sn=Tt?tt.get(Tt).bytesPerElement:1,Si=Pt.get(Y).currentProgram.getUniforms();for(let We=0;We<ie;We++)Si.setValue(V,"_gl_DrawID",We),ne.render(Rt[We]/sn,Mn[We])}else if(H.isInstancedMesh)ne.renderInstances(Qt,pe,H.count);else if(X.isInstancedBufferGeometry){const Rt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Mn=Math.min(X.instanceCount,Rt);ne.renderInstances(Qt,pe,Mn)}else ne.render(Qt,pe)};function oe(T,G,X){T.transparent===!0&&T.side===Qe&&T.forceSinglePass===!1?(T.side=Oe,T.needsUpdate=!0,Os(T,G,X),T.side=Fn,T.needsUpdate=!0,Os(T,G,X),T.side=Qe):Os(T,G,X)}this.compile=function(T,G,X=null){X===null&&(X=T),p=Kt.get(X),p.init(G),y.push(p),X.traverseVisible(function(H){H.isLight&&H.layers.test(G.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),T!==X&&T.traverseVisible(function(H){H.isLight&&H.layers.test(G.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),p.setupLights();const Y=new Set;return T.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const ct=H.material;if(ct)if(Array.isArray(ct))for(let gt=0;gt<ct.length;gt++){const Et=ct[gt];oe(Et,X,H),Y.add(Et)}else oe(ct,X,H),Y.add(ct)}),y.pop(),p=null,Y},this.compileAsync=function(T,G,X=null){const Y=this.compile(T,G,X);return new Promise(H=>{function ct(){if(Y.forEach(function(gt){Pt.get(gt).currentProgram.isReady()&&Y.delete(gt)}),Y.size===0){H(T);return}setTimeout(ct,10)}Yt.get("KHR_parallel_shader_compile")!==null?ct():setTimeout(ct,10)})};let nn=null;function Sn(T){nn&&nn(T)}function Fa(){ti.stop()}function Oa(){ti.start()}const ti=new ah;ti.setAnimationLoop(Sn),typeof self<"u"&&ti.setContext(self),this.setAnimationLoop=function(T){nn=T,$.setAnimationLoop(T),T===null?ti.stop():ti.start()},$.addEventListener("sessionstart",Fa),$.addEventListener("sessionend",Oa),this.render=function(T,G){if(G!==void 0&&G.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(G),G=$.getCamera()),T.isScene===!0&&T.onBeforeRender(_,T,G,R),p=Kt.get(T,y.length),p.init(G),y.push(p),xt.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),K.setFromProjectionMatrix(xt),ot=this.localClippingEnabled,J=at.init(this.clippingPlanes,ot),m=St.get(T,x.length),m.init(),x.push(m),$.enabled===!0&&$.isPresenting===!0){const ct=_.xr.getDepthSensingMesh();ct!==null&&Go(ct,G,-1/0,_.sortObjects)}Go(T,G,0,_.sortObjects),m.finish(),_.sortObjects===!0&&m.sort(j,rt),qt=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,qt&&Dt.addToRenderList(m,T),this.info.render.frame++,J===!0&&at.beginShadows();const X=p.state.shadowsArray;Mt.render(X,T,G),J===!0&&at.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=m.opaque,H=m.transmissive;if(p.setupLights(),G.isArrayCamera){const ct=G.cameras;if(H.length>0)for(let gt=0,Et=ct.length;gt<Et;gt++){const Tt=ct[gt];ka(Y,H,T,Tt)}qt&&Dt.render(T);for(let gt=0,Et=ct.length;gt<Et;gt++){const Tt=ct[gt];za(m,T,Tt,Tt.viewport)}}else H.length>0&&ka(Y,H,T,G),qt&&Dt.render(T),za(m,T,G);R!==null&&(P.updateMultisampleRenderTarget(R),P.updateRenderTargetMipmap(R)),T.isScene===!0&&T.onAfterRender(_,T,G),ue.resetDefaultState(),w=-1,S=null,y.pop(),y.length>0?(p=y[y.length-1],J===!0&&at.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function Go(T,G,X,Y){if(T.visible===!1)return;if(T.layers.test(G.layers)){if(T.isGroup)X=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(G);else if(T.isLight)p.pushLight(T),T.castShadow&&p.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||K.intersectsSprite(T)){Y&&It.setFromMatrixPosition(T.matrixWorld).applyMatrix4(xt);const gt=Q.update(T),Et=T.material;Et.visible&&m.push(T,gt,Et,X,It.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||K.intersectsObject(T))){const gt=Q.update(T),Et=T.material;if(Y&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),It.copy(T.boundingSphere.center)):(gt.boundingSphere===null&&gt.computeBoundingSphere(),It.copy(gt.boundingSphere.center)),It.applyMatrix4(T.matrixWorld).applyMatrix4(xt)),Array.isArray(Et)){const Tt=gt.groups;for(let Ut=0,zt=Tt.length;Ut<zt;Ut++){const At=Tt[Ut],Qt=Et[At.materialIndex];Qt&&Qt.visible&&m.push(T,gt,Qt,X,It.z,At)}}else Et.visible&&m.push(T,gt,Et,X,It.z,null)}}const ct=T.children;for(let gt=0,Et=ct.length;gt<Et;gt++)Go(ct[gt],G,X,Y)}function za(T,G,X,Y){const H=T.opaque,ct=T.transmissive,gt=T.transparent;p.setupLightsView(X),J===!0&&at.setGlobalState(_.clippingPlanes,X),Y&&Lt.viewport(L.copy(Y)),H.length>0&&Fs(H,G,X),ct.length>0&&Fs(ct,G,X),gt.length>0&&Fs(gt,G,X),Lt.buffers.depth.setTest(!0),Lt.buffers.depth.setMask(!0),Lt.buffers.color.setMask(!0),Lt.setPolygonOffset(!1)}function ka(T,G,X,Y){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[Y.id]===void 0&&(p.state.transmissionRenderTarget[Y.id]=new xi(1,1,{generateMipmaps:!0,type:Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float")?Ds:On,minFilter:mi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Zt.workingColorSpace}));const ct=p.state.transmissionRenderTarget[Y.id],gt=Y.viewport||L;ct.setSize(gt.z,gt.w);const Et=_.getRenderTarget();_.setRenderTarget(ct),_.getClearColor(B),k=_.getClearAlpha(),k<1&&_.setClearColor(16777215,.5),_.clear(),qt&&Dt.render(X);const Tt=_.toneMapping;_.toneMapping=Jn;const Ut=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),p.setupLightsView(Y),J===!0&&at.setGlobalState(_.clippingPlanes,Y),Fs(T,X,Y),P.updateMultisampleRenderTarget(ct),P.updateRenderTargetMipmap(ct),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let At=0,Qt=G.length;At<Qt;At++){const de=G[At],pe=de.object,Ge=de.geometry,ne=de.material,Rt=de.group;if(ne.side===Qe&&pe.layers.test(Y.layers)){const Mn=ne.side;ne.side=Oe,ne.needsUpdate=!0,Ga(pe,X,Y,Ge,ne,Rt),ne.side=Mn,ne.needsUpdate=!0,zt=!0}}zt===!0&&(P.updateMultisampleRenderTarget(ct),P.updateRenderTargetMipmap(ct))}_.setRenderTarget(Et),_.setClearColor(B,k),Ut!==void 0&&(Y.viewport=Ut),_.toneMapping=Tt}function Fs(T,G,X){const Y=G.isScene===!0?G.overrideMaterial:null;for(let H=0,ct=T.length;H<ct;H++){const gt=T[H],Et=gt.object,Tt=gt.geometry,Ut=Y===null?gt.material:Y,zt=gt.group;Et.layers.test(X.layers)&&Ga(Et,G,X,Tt,Ut,zt)}}function Ga(T,G,X,Y,H,ct){T.onBeforeRender(_,G,X,Y,H,ct),T.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),H.onBeforeRender(_,G,X,Y,T,ct),H.transparent===!0&&H.side===Qe&&H.forceSinglePass===!1?(H.side=Oe,H.needsUpdate=!0,_.renderBufferDirect(X,G,Y,H,T,ct),H.side=Fn,H.needsUpdate=!0,_.renderBufferDirect(X,G,Y,H,T,ct),H.side=Qe):_.renderBufferDirect(X,G,Y,H,T,ct),T.onAfterRender(_,G,X,Y,H,ct)}function Os(T,G,X){G.isScene!==!0&&(G=he);const Y=Pt.get(T),H=p.state.lights,ct=p.state.shadowsArray,gt=H.state.version,Et=Ct.getParameters(T,H.state,ct,G,X),Tt=Ct.getProgramCacheKey(Et);let Ut=Y.programs;Y.environment=T.isMeshStandardMaterial?G.environment:null,Y.fog=G.fog,Y.envMap=(T.isMeshStandardMaterial?q:b).get(T.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&T.envMap===null?G.environmentRotation:T.envMapRotation,Ut===void 0&&(T.addEventListener("dispose",Ot),Ut=new Map,Y.programs=Ut);let zt=Ut.get(Tt);if(zt!==void 0){if(Y.currentProgram===zt&&Y.lightsStateVersion===gt)return Va(T,Et),zt}else Et.uniforms=Ct.getUniforms(T),T.onBeforeCompile(Et,_),zt=Ct.acquireProgram(Et,Tt),Ut.set(Tt,zt),Y.uniforms=Et.uniforms;const At=Y.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(At.clippingPlanes=at.uniform),Va(T,Et),Y.needsLights=Nh(T),Y.lightsStateVersion=gt,Y.needsLights&&(At.ambientLightColor.value=H.state.ambient,At.lightProbe.value=H.state.probe,At.directionalLights.value=H.state.directional,At.directionalLightShadows.value=H.state.directionalShadow,At.spotLights.value=H.state.spot,At.spotLightShadows.value=H.state.spotShadow,At.rectAreaLights.value=H.state.rectArea,At.ltc_1.value=H.state.rectAreaLTC1,At.ltc_2.value=H.state.rectAreaLTC2,At.pointLights.value=H.state.point,At.pointLightShadows.value=H.state.pointShadow,At.hemisphereLights.value=H.state.hemi,At.directionalShadowMap.value=H.state.directionalShadowMap,At.directionalShadowMatrix.value=H.state.directionalShadowMatrix,At.spotShadowMap.value=H.state.spotShadowMap,At.spotLightMatrix.value=H.state.spotLightMatrix,At.spotLightMap.value=H.state.spotLightMap,At.pointShadowMap.value=H.state.pointShadowMap,At.pointShadowMatrix.value=H.state.pointShadowMatrix),Y.currentProgram=zt,Y.uniformsList=null,zt}function Ha(T){if(T.uniformsList===null){const G=T.currentProgram.getUniforms();T.uniformsList=Ao.seqWithValue(G.seq,T.uniforms)}return T.uniformsList}function Va(T,G){const X=Pt.get(T);X.outputColorSpace=G.outputColorSpace,X.batching=G.batching,X.batchingColor=G.batchingColor,X.instancing=G.instancing,X.instancingColor=G.instancingColor,X.instancingMorph=G.instancingMorph,X.skinning=G.skinning,X.morphTargets=G.morphTargets,X.morphNormals=G.morphNormals,X.morphColors=G.morphColors,X.morphTargetsCount=G.morphTargetsCount,X.numClippingPlanes=G.numClippingPlanes,X.numIntersection=G.numClipIntersection,X.vertexAlphas=G.vertexAlphas,X.vertexTangents=G.vertexTangents,X.toneMapping=G.toneMapping}function Ih(T,G,X,Y,H){G.isScene!==!0&&(G=he),P.resetTextureUnits();const ct=G.fog,gt=Y.isMeshStandardMaterial?G.environment:null,Et=R===null?_.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:ts,Tt=(Y.isMeshStandardMaterial?q:b).get(Y.envMap||gt),Ut=Y.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,zt=!!X.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),At=!!X.morphAttributes.position,Qt=!!X.morphAttributes.normal,de=!!X.morphAttributes.color;let pe=Jn;Y.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(pe=_.toneMapping);const Ge=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,ne=Ge!==void 0?Ge.length:0,Rt=Pt.get(Y),Mn=p.state.lights;if(J===!0&&(ot===!0||T!==S)){const Ke=T===S&&Y.id===w;at.setState(Y,T,Ke)}let ie=!1;Y.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==Mn.state.version||Rt.outputColorSpace!==Et||H.isBatchedMesh&&Rt.batching===!1||!H.isBatchedMesh&&Rt.batching===!0||H.isBatchedMesh&&Rt.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Rt.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Rt.instancing===!1||!H.isInstancedMesh&&Rt.instancing===!0||H.isSkinnedMesh&&Rt.skinning===!1||!H.isSkinnedMesh&&Rt.skinning===!0||H.isInstancedMesh&&Rt.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Rt.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Rt.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Rt.instancingMorph===!1&&H.morphTexture!==null||Rt.envMap!==Tt||Y.fog===!0&&Rt.fog!==ct||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==at.numPlanes||Rt.numIntersection!==at.numIntersection)||Rt.vertexAlphas!==Ut||Rt.vertexTangents!==zt||Rt.morphTargets!==At||Rt.morphNormals!==Qt||Rt.morphColors!==de||Rt.toneMapping!==pe||Rt.morphTargetsCount!==ne)&&(ie=!0):(ie=!0,Rt.__version=Y.version);let sn=Rt.currentProgram;ie===!0&&(sn=Os(Y,G,H));let Si=!1,We=!1,as=!1;const me=sn.getUniforms(),dn=Rt.uniforms;if(Lt.useProgram(sn.program)&&(Si=!0,We=!0,as=!0),Y.id!==w&&(w=Y.id,We=!0),Si||S!==T){Lt.buffers.depth.getReversed()?(it.copy(T.projectionMatrix),ku(it),Gu(it),me.setValue(V,"projectionMatrix",it)):me.setValue(V,"projectionMatrix",T.projectionMatrix),me.setValue(V,"viewMatrix",T.matrixWorldInverse);const Gn=me.map.cameraPosition;Gn!==void 0&&Gn.setValue(V,bt.setFromMatrixPosition(T.matrixWorld)),$t.logarithmicDepthBuffer&&me.setValue(V,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&me.setValue(V,"isOrthographic",T.isOrthographicCamera===!0),S!==T&&(S=T,We=!0,as=!0)}if(H.isSkinnedMesh){me.setOptional(V,H,"bindMatrix"),me.setOptional(V,H,"bindMatrixInverse");const Ke=H.skeleton;Ke&&(Ke.boneTexture===null&&Ke.computeBoneTexture(),me.setValue(V,"boneTexture",Ke.boneTexture,P))}H.isBatchedMesh&&(me.setOptional(V,H,"batchingTexture"),me.setValue(V,"batchingTexture",H._matricesTexture,P),me.setOptional(V,H,"batchingIdTexture"),me.setValue(V,"batchingIdTexture",H._indirectTexture,P),me.setOptional(V,H,"batchingColorTexture"),H._colorsTexture!==null&&me.setValue(V,"batchingColorTexture",H._colorsTexture,P));const cs=X.morphAttributes;if((cs.position!==void 0||cs.normal!==void 0||cs.color!==void 0)&&Nt.update(H,X,sn),(We||Rt.receiveShadow!==H.receiveShadow)&&(Rt.receiveShadow=H.receiveShadow,me.setValue(V,"receiveShadow",H.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(dn.envMap.value=Tt,dn.flipEnvMap.value=Tt.isCubeTexture&&Tt.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&G.environment!==null&&(dn.envMapIntensity.value=G.environmentIntensity),We&&(me.setValue(V,"toneMappingExposure",_.toneMappingExposure),Rt.needsLights&&Dh(dn,as),ct&&Y.fog===!0&&pt.refreshFogUniforms(dn,ct),pt.refreshMaterialUniforms(dn,Y,U,W,p.state.transmissionRenderTarget[T.id]),Ao.upload(V,Ha(Rt),dn,P)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Ao.upload(V,Ha(Rt),dn,P),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&me.setValue(V,"center",H.center),me.setValue(V,"modelViewMatrix",H.modelViewMatrix),me.setValue(V,"normalMatrix",H.normalMatrix),me.setValue(V,"modelMatrix",H.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const Ke=Y.uniformsGroups;for(let Gn=0,Hn=Ke.length;Gn<Hn;Gn++){const Wa=Ke[Gn];z.update(Wa,sn),z.bind(Wa,sn)}}return sn}function Dh(T,G){T.ambientLightColor.needsUpdate=G,T.lightProbe.needsUpdate=G,T.directionalLights.needsUpdate=G,T.directionalLightShadows.needsUpdate=G,T.pointLights.needsUpdate=G,T.pointLightShadows.needsUpdate=G,T.spotLights.needsUpdate=G,T.spotLightShadows.needsUpdate=G,T.rectAreaLights.needsUpdate=G,T.hemisphereLights.needsUpdate=G}function Nh(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(T,G,X){Pt.get(T.texture).__webglTexture=G,Pt.get(T.depthTexture).__webglTexture=X;const Y=Pt.get(T);Y.__hasExternalTextures=!0,Y.__autoAllocateDepthBuffer=X===void 0,Y.__autoAllocateDepthBuffer||Yt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Y.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,G){const X=Pt.get(T);X.__webglFramebuffer=G,X.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(T,G=0,X=0){R=T,E=G,A=X;let Y=!0,H=null,ct=!1,gt=!1;if(T){const Tt=Pt.get(T);if(Tt.__useDefaultFramebuffer!==void 0)Lt.bindFramebuffer(V.FRAMEBUFFER,null),Y=!1;else if(Tt.__webglFramebuffer===void 0)P.setupRenderTarget(T);else if(Tt.__hasExternalTextures)P.rebindTextures(T,Pt.get(T.texture).__webglTexture,Pt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const At=T.depthTexture;if(Tt.__boundDepthTexture!==At){if(At!==null&&Pt.has(At)&&(T.width!==At.image.width||T.height!==At.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");P.setupDepthRenderbuffer(T)}}const Ut=T.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(gt=!0);const zt=Pt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(zt[G])?H=zt[G][X]:H=zt[G],ct=!0):T.samples>0&&P.useMultisampledRTT(T)===!1?H=Pt.get(T).__webglMultisampledFramebuffer:Array.isArray(zt)?H=zt[X]:H=zt,L.copy(T.viewport),O.copy(T.scissor),I=T.scissorTest}else L.copy(ut).multiplyScalar(U).floor(),O.copy(st).multiplyScalar(U).floor(),I=Gt;if(Lt.bindFramebuffer(V.FRAMEBUFFER,H)&&Y&&Lt.drawBuffers(T,H),Lt.viewport(L),Lt.scissor(O),Lt.setScissorTest(I),ct){const Tt=Pt.get(T.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+G,Tt.__webglTexture,X)}else if(gt){const Tt=Pt.get(T.texture),Ut=G||0;V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,Tt.__webglTexture,X||0,Ut)}w=-1},this.readRenderTargetPixels=function(T,G,X,Y,H,ct,gt){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Et=Pt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&gt!==void 0&&(Et=Et[gt]),Et){Lt.bindFramebuffer(V.FRAMEBUFFER,Et);try{const Tt=T.texture,Ut=Tt.format,zt=Tt.type;if(!$t.textureFormatReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!$t.textureTypeReadable(zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=T.width-Y&&X>=0&&X<=T.height-H&&V.readPixels(G,X,Y,H,Ht.convert(Ut),Ht.convert(zt),ct)}finally{const Tt=R!==null?Pt.get(R).__webglFramebuffer:null;Lt.bindFramebuffer(V.FRAMEBUFFER,Tt)}}},this.readRenderTargetPixelsAsync=async function(T,G,X,Y,H,ct,gt){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Et=Pt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&gt!==void 0&&(Et=Et[gt]),Et){const Tt=T.texture,Ut=Tt.format,zt=Tt.type;if(!$t.textureFormatReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!$t.textureTypeReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(G>=0&&G<=T.width-Y&&X>=0&&X<=T.height-H){Lt.bindFramebuffer(V.FRAMEBUFFER,Et);const At=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,At),V.bufferData(V.PIXEL_PACK_BUFFER,ct.byteLength,V.STREAM_READ),V.readPixels(G,X,Y,H,Ht.convert(Ut),Ht.convert(zt),0);const Qt=R!==null?Pt.get(R).__webglFramebuffer:null;Lt.bindFramebuffer(V.FRAMEBUFFER,Qt);const de=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await zu(V,de,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,At),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,ct),V.deleteBuffer(At),V.deleteSync(de),ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,G=null,X=0){T.isTexture!==!0&&(Ss("WebGLRenderer: copyFramebufferToTexture function signature has changed."),G=arguments[0]||null,T=arguments[1]);const Y=Math.pow(2,-X),H=Math.floor(T.image.width*Y),ct=Math.floor(T.image.height*Y),gt=G!==null?G.x:0,Et=G!==null?G.y:0;P.setTexture2D(T,0),V.copyTexSubImage2D(V.TEXTURE_2D,X,0,0,gt,Et,H,ct),Lt.unbindTexture()},this.copyTextureToTexture=function(T,G,X=null,Y=null,H=0){T.isTexture!==!0&&(Ss("WebGLRenderer: copyTextureToTexture function signature has changed."),Y=arguments[0]||null,T=arguments[1],G=arguments[2],H=arguments[3]||0,X=null);let ct,gt,Et,Tt,Ut,zt,At,Qt,de;const pe=T.isCompressedTexture?T.mipmaps[H]:T.image;X!==null?(ct=X.max.x-X.min.x,gt=X.max.y-X.min.y,Et=X.isBox3?X.max.z-X.min.z:1,Tt=X.min.x,Ut=X.min.y,zt=X.isBox3?X.min.z:0):(ct=pe.width,gt=pe.height,Et=pe.depth||1,Tt=0,Ut=0,zt=0),Y!==null?(At=Y.x,Qt=Y.y,de=Y.z):(At=0,Qt=0,de=0);const Ge=Ht.convert(G.format),ne=Ht.convert(G.type);let Rt;G.isData3DTexture?(P.setTexture3D(G,0),Rt=V.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(P.setTexture2DArray(G,0),Rt=V.TEXTURE_2D_ARRAY):(P.setTexture2D(G,0),Rt=V.TEXTURE_2D),V.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,G.flipY),V.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),V.pixelStorei(V.UNPACK_ALIGNMENT,G.unpackAlignment);const Mn=V.getParameter(V.UNPACK_ROW_LENGTH),ie=V.getParameter(V.UNPACK_IMAGE_HEIGHT),sn=V.getParameter(V.UNPACK_SKIP_PIXELS),Si=V.getParameter(V.UNPACK_SKIP_ROWS),We=V.getParameter(V.UNPACK_SKIP_IMAGES);V.pixelStorei(V.UNPACK_ROW_LENGTH,pe.width),V.pixelStorei(V.UNPACK_IMAGE_HEIGHT,pe.height),V.pixelStorei(V.UNPACK_SKIP_PIXELS,Tt),V.pixelStorei(V.UNPACK_SKIP_ROWS,Ut),V.pixelStorei(V.UNPACK_SKIP_IMAGES,zt);const as=T.isDataArrayTexture||T.isData3DTexture,me=G.isDataArrayTexture||G.isData3DTexture;if(T.isRenderTargetTexture||T.isDepthTexture){const dn=Pt.get(T),cs=Pt.get(G),Ke=Pt.get(dn.__renderTarget),Gn=Pt.get(cs.__renderTarget);Lt.bindFramebuffer(V.READ_FRAMEBUFFER,Ke.__webglFramebuffer),Lt.bindFramebuffer(V.DRAW_FRAMEBUFFER,Gn.__webglFramebuffer);for(let Hn=0;Hn<Et;Hn++)as&&V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Pt.get(T).__webglTexture,H,zt+Hn),T.isDepthTexture?(me&&V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,Pt.get(G).__webglTexture,H,de+Hn),V.blitFramebuffer(Tt,Ut,ct,gt,At,Qt,ct,gt,V.DEPTH_BUFFER_BIT,V.NEAREST)):me?V.copyTexSubImage3D(Rt,H,At,Qt,de+Hn,Tt,Ut,ct,gt):V.copyTexSubImage2D(Rt,H,At,Qt,de+Hn,Tt,Ut,ct,gt);Lt.bindFramebuffer(V.READ_FRAMEBUFFER,null),Lt.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else me?T.isDataTexture||T.isData3DTexture?V.texSubImage3D(Rt,H,At,Qt,de,ct,gt,Et,Ge,ne,pe.data):G.isCompressedArrayTexture?V.compressedTexSubImage3D(Rt,H,At,Qt,de,ct,gt,Et,Ge,pe.data):V.texSubImage3D(Rt,H,At,Qt,de,ct,gt,Et,Ge,ne,pe):T.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,H,At,Qt,ct,gt,Ge,ne,pe.data):T.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,H,At,Qt,pe.width,pe.height,Ge,pe.data):V.texSubImage2D(V.TEXTURE_2D,H,At,Qt,ct,gt,Ge,ne,pe);V.pixelStorei(V.UNPACK_ROW_LENGTH,Mn),V.pixelStorei(V.UNPACK_IMAGE_HEIGHT,ie),V.pixelStorei(V.UNPACK_SKIP_PIXELS,sn),V.pixelStorei(V.UNPACK_SKIP_ROWS,Si),V.pixelStorei(V.UNPACK_SKIP_IMAGES,We),H===0&&G.generateMipmaps&&V.generateMipmap(Rt),Lt.unbindTexture()},this.copyTextureToTexture3D=function(T,G,X=null,Y=null,H=0){return T.isTexture!==!0&&(Ss("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,Y=arguments[1]||null,T=arguments[2],G=arguments[3],H=arguments[4]||0),Ss('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,G,X,Y,H)},this.initRenderTarget=function(T){Pt.get(T).__webglFramebuffer===void 0&&P.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?P.setTextureCube(T,0):T.isData3DTexture?P.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?P.setTexture2DArray(T,0):P.setTexture2D(T,0),Lt.unbindTexture()},this.resetState=function(){E=0,A=0,R=null,Lt.reset(),ue.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Nn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Zt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Zt._getUnpackColorSpace()}}class Pa{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Wt(t),this.density=e}clone(){return new Pa(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Zg extends Se{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zn,this.environmentIntensity=1,this.environmentRotation=new zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ph extends Ue{constructor(t=null,e=1,n=1,i,s,r,a,c,l=ze,h=ze,d,u){super(null,r,a,c,l,h,i,s,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Wc extends hn{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Bi=new le,qc=new le,ro=[],Xc=new _i,Jg=new le,fs=new Z,ps=new ss;class gr extends Z{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Wc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Jg)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new _i),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Bi),Xc.copy(t.boundingBox).applyMatrix4(Bi),this.boundingBox.union(Xc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ss),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Bi),ps.copy(t.boundingSphere).applyMatrix4(Bi),this.boundingSphere.union(ps)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=t*s+1;for(let a=0;a<n.length;a++)n[a]=i[r+a]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(fs.geometry=this.geometry,fs.material=this.material,fs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ps.copy(this.boundingSphere),ps.applyMatrix4(n),t.ray.intersectsSphere(ps)!==!1))for(let s=0;s<i;s++){this.getMatrixAt(s,Bi),qc.multiplyMatrices(n,Bi),fs.matrixWorld=qc,fs.raycast(t,ro);for(let r=0,a=ro.length;r<a;r++){const c=ro[r];c.instanceId=s,c.object=this,e.push(c)}ro.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Wc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new ph(new Float32Array(i*this.count),i,this.count,wa,xn));const s=this.morphTexture.source.data.data;let r=0;for(let l=0;l<n.length;l++)r+=n[l];const a=this.geometry.morphTargetsRelative?1:1-r,c=i*t;s[c]=a,s.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class mh extends os{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Wt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Io=new D,Do=new D,Yc=new le,ms=new Jl,ao=new ss,vr=new D,$c=new D;class Qg extends Se{constructor(t=new ke,e=new mh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,s=e.count;i<s;i++)Io.fromBufferAttribute(e,i-1),Do.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Io.distanceTo(Do);t.setAttribute("lineDistance",new ce(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,s=t.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ao.copy(n.boundingSphere),ao.applyMatrix4(i),ao.radius+=s,t.ray.intersectsSphere(ao)===!1)return;Yc.copy(i).invert(),ms.copy(t.ray).applyMatrix4(Yc);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){const f=Math.max(0,r.start),g=Math.min(h.count,r.start+r.count);for(let v=f,m=g-1;v<m;v+=l){const p=h.getX(v),x=h.getX(v+1),y=co(this,t,ms,c,p,x);y&&e.push(y)}if(this.isLineLoop){const v=h.getX(g-1),m=h.getX(f),p=co(this,t,ms,c,v,m);p&&e.push(p)}}else{const f=Math.max(0,r.start),g=Math.min(u.count,r.start+r.count);for(let v=f,m=g-1;v<m;v+=l){const p=co(this,t,ms,c,v,v+1);p&&e.push(p)}if(this.isLineLoop){const v=co(this,t,ms,c,g-1,f);v&&e.push(v)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function co(o,t,e,n,i,s){const r=o.geometry.attributes.position;if(Io.fromBufferAttribute(r,i),Do.fromBufferAttribute(r,s),e.distanceSqToSegment(Io,Do,vr,$c)>n)return;vr.applyMatrix4(o.matrixWorld);const c=t.ray.origin.distanceTo(vr);if(!(c<t.near||c>t.far))return{distance:c,point:$c.clone().applyMatrix4(o.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:o}}const jc=new D,Kc=new D;class t0 extends Qg{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,s=e.count;i<s;i+=2)jc.fromBufferAttribute(e,i),Kc.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+jc.distanceTo(Kc);t.setAttribute("lineDistance",new ce(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class e0 extends Ue{constructor(t,e,n,i,s,r,a,c,l){super(t,e,n,i,s,r,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class _n{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),s=0;e.push(0);for(let r=1;r<=t;r++)n=this.getPoint(r/t),s+=n.distanceTo(i),e.push(s),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let i=0;const s=n.length;let r;e?r=e:r=t*n[s-1];let a=0,c=s-1,l;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),l=n[i]-r,l<0)a=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===r)return i/(s-1);const h=n[i],u=n[i+1]-h,f=(r-h)/u;return(i+f)/(s-1)}getTangent(t,e){let i=t-1e-4,s=t+1e-4;i<0&&(i=0),s>1&&(s=1);const r=this.getPoint(i),a=this.getPoint(s),c=e||(r.isVector2?new ht:new D);return c.copy(a).sub(r).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new D,i=[],s=[],r=[],a=new D,c=new le;for(let f=0;f<=t;f++){const g=f/t;i[f]=this.getTangentAt(g,new D)}s[0]=new D,r[0]=new D;let l=Number.MAX_VALUE;const h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),u<=l&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),r[0].crossVectors(i[0],s[0]);for(let f=1;f<=t;f++){if(s[f]=s[f-1].clone(),r[f]=r[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(Re(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(a,g))}r[f].crossVectors(i[f],s[f])}if(e===!0){let f=Math.acos(Re(s[0].dot(s[t]),-1,1));f/=t,i[0].dot(a.crossVectors(s[0],s[t]))>0&&(f=-f);for(let g=1;g<=t;g++)s[g].applyMatrix4(c.makeRotationAxis(i[g],f*g)),r[g].crossVectors(i[g],s[g])}return{tangents:i,normals:s,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class La extends _n{constructor(t=0,e=0,n=1,i=1,s=0,r=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=s,this.aEndAngle=r,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new ht){const n=e,i=Math.PI*2;let s=this.aEndAngle-this.aStartAngle;const r=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=i;for(;s>i;)s-=i;s<Number.EPSILON&&(r?s=0:s=i),this.aClockwise===!0&&!r&&(s===i?s=-i:s=s-i);const a=this.aStartAngle+t*s;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*h-f*d+this.aX,l=u*d+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class n0 extends La{constructor(t,e,n,i,s,r){super(t,e,n,n,i,s,r),this.isArcCurve=!0,this.type="ArcCurve"}}function Ia(){let o=0,t=0,e=0,n=0;function i(s,r,a,c){o=s,t=a,e=-3*s+3*r-2*a-c,n=2*s-2*r+a+c}return{initCatmullRom:function(s,r,a,c,l){i(r,a,l*(a-s),l*(c-r))},initNonuniformCatmullRom:function(s,r,a,c,l,h,d){let u=(r-s)/l-(a-s)/(l+h)+(a-r)/h,f=(a-r)/h-(c-r)/(h+d)+(c-a)/d;u*=h,f*=h,i(r,a,u,f)},calc:function(s){const r=s*s,a=r*s;return o+t*s+e*r+n*a}}}const lo=new D,xr=new Ia,_r=new Ia,yr=new Ia;class i0 extends _n{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new D){const n=e,i=this.points,s=i.length,r=(s-(this.closed?0:1))*t;let a=Math.floor(r),c=r-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,h;this.closed||a>0?l=i[(a-1)%s]:(lo.subVectors(i[0],i[1]).add(i[0]),l=lo);const d=i[a%s],u=i[(a+1)%s];if(this.closed||a+2<s?h=i[(a+2)%s]:(lo.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=lo),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),xr.initNonuniformCatmullRom(l.x,d.x,u.x,h.x,g,v,m),_r.initNonuniformCatmullRom(l.y,d.y,u.y,h.y,g,v,m),yr.initNonuniformCatmullRom(l.z,d.z,u.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(xr.initCatmullRom(l.x,d.x,u.x,h.x,this.tension),_r.initCatmullRom(l.y,d.y,u.y,h.y,this.tension),yr.initCatmullRom(l.z,d.z,u.z,h.z,this.tension));return n.set(xr.calc(c),_r.calc(c),yr.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new D().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Zc(o,t,e,n,i){const s=(n-t)*.5,r=(i-e)*.5,a=o*o,c=o*a;return(2*e-2*n+s+r)*c+(-3*e+3*n-2*s-r)*a+s*o+e}function s0(o,t){const e=1-o;return e*e*t}function o0(o,t){return 2*(1-o)*o*t}function r0(o,t){return o*o*t}function Es(o,t,e,n){return s0(o,t)+o0(o,e)+r0(o,n)}function a0(o,t){const e=1-o;return e*e*e*t}function c0(o,t){const e=1-o;return 3*e*e*o*t}function l0(o,t){return 3*(1-o)*o*o*t}function h0(o,t){return o*o*o*t}function Ts(o,t,e,n,i){return a0(o,t)+c0(o,e)+l0(o,n)+h0(o,i)}class gh extends _n{constructor(t=new ht,e=new ht,n=new ht,i=new ht){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ht){const n=e,i=this.v0,s=this.v1,r=this.v2,a=this.v3;return n.set(Ts(t,i.x,s.x,r.x,a.x),Ts(t,i.y,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class u0 extends _n{constructor(t=new D,e=new D,n=new D,i=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new D){const n=e,i=this.v0,s=this.v1,r=this.v2,a=this.v3;return n.set(Ts(t,i.x,s.x,r.x,a.x),Ts(t,i.y,s.y,r.y,a.y),Ts(t,i.z,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class vh extends _n{constructor(t=new ht,e=new ht){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ht){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ht){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class d0 extends _n{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class xh extends _n{constructor(t=new ht,e=new ht,n=new ht){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ht){const n=e,i=this.v0,s=this.v1,r=this.v2;return n.set(Es(t,i.x,s.x,r.x),Es(t,i.y,s.y,r.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class f0 extends _n{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,i=this.v0,s=this.v1,r=this.v2;return n.set(Es(t,i.x,s.x,r.x),Es(t,i.y,s.y,r.y),Es(t,i.z,s.z,r.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class _h extends _n{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ht){const n=e,i=this.points,s=(i.length-1)*t,r=Math.floor(s),a=s-r,c=i[r===0?r:r-1],l=i[r],h=i[r>i.length-2?i.length-1:r+1],d=i[r>i.length-3?i.length-1:r+2];return n.set(Zc(a,c.x,l.x,h.x,d.x),Zc(a,c.y,l.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new ht().fromArray(i))}return this}}var Jc=Object.freeze({__proto__:null,ArcCurve:n0,CatmullRomCurve3:i0,CubicBezierCurve:gh,CubicBezierCurve3:u0,EllipseCurve:La,LineCurve:vh,LineCurve3:d0,QuadraticBezierCurve:xh,QuadraticBezierCurve3:f0,SplineCurve:_h});class p0 extends _n{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Jc[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let s=0;for(;s<i.length;){if(i[s]>=n){const r=i[s]-n,a=this.curves[s],c=a.getLength(),l=c===0?0:1-r/c;return a.getPointAt(l,e)}s++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,s=this.curves;i<s.length;i++){const r=s[i],a=r.isEllipseCurve?t*2:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,c=r.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new Jc[i.type]().fromJSON(i))}return this}}class m0 extends p0{constructor(t){super(),this.type="Path",this.currentPoint=new ht,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new vh(this.currentPoint.clone(),new ht(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const s=new xh(this.currentPoint.clone(),new ht(t,e),new ht(n,i));return this.curves.push(s),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,s,r){const a=new gh(this.currentPoint.clone(),new ht(t,e),new ht(n,i),new ht(s,r));return this.curves.push(a),this.currentPoint.set(s,r),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new _h(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,s,r){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,i,s,r),this}absarc(t,e,n,i,s,r){return this.absellipse(t,e,n,n,i,s,r),this}ellipse(t,e,n,i,s,r,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,i,s,r,a,c),this}absellipse(t,e,n,i,s,r,a,c){const l=new La(t,e,n,i,s,r,a,c);if(this.curves.length>0){const d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Ns extends ke{constructor(t=[new ht(0,-.5),new ht(.5,0),new ht(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Re(i,0,Math.PI*2);const s=[],r=[],a=[],c=[],l=[],h=1/e,d=new D,u=new ht,f=new D,g=new D,v=new D;let m=0,p=0;for(let x=0;x<=t.length-1;x++)switch(x){case 0:m=t[x+1].x-t[x].x,p=t[x+1].y-t[x].y,f.x=p*1,f.y=-m,f.z=p*0,v.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:c.push(v.x,v.y,v.z);break;default:m=t[x+1].x-t[x].x,p=t[x+1].y-t[x].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),c.push(f.x,f.y,f.z),v.copy(g)}for(let x=0;x<=e;x++){const y=n+x*h*i,_=Math.sin(y),C=Math.cos(y);for(let E=0;E<=t.length-1;E++){d.x=t[E].x*_,d.y=t[E].y,d.z=t[E].x*C,r.push(d.x,d.y,d.z),u.x=x/e,u.y=E/(t.length-1),a.push(u.x,u.y);const A=c[3*E+0]*_,R=c[3*E+1],w=c[3*E+0]*C;l.push(A,R,w)}}for(let x=0;x<e;x++)for(let y=0;y<t.length-1;y++){const _=y+x*t.length,C=_,E=_+t.length,A=_+t.length+1,R=_+1;s.push(C,E,R),s.push(A,R,E)}this.setIndex(s),this.setAttribute("position",new ce(r,3)),this.setAttribute("uv",new ce(a,2)),this.setAttribute("normal",new ce(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ns(t.points,t.segments,t.phiStart,t.phiLength)}}class Ls extends Ns{constructor(t=1,e=1,n=4,i=8){const s=new m0;s.absarc(0,-e/2,t,Math.PI*1.5,0),s.absarc(0,e/2,t,0,Math.PI*.5),super(s.getPoints(n),i),this.type="CapsuleGeometry",this.parameters={radius:t,length:e,capSegments:n,radialSegments:i}}static fromJSON(t){return new Ls(t.radius,t.length,t.capSegments,t.radialSegments)}}class zo extends ke{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const s=[],r=[],a=[],c=[],l=new D,h=new ht;r.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){const f=n+d/e*i;l.x=t*Math.cos(f),l.y=t*Math.sin(f),r.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(r[u]/t+1)/2,h.y=(r[u+1]/t+1)/2,c.push(h.x,h.y)}for(let d=1;d<=e;d++)s.push(d,d+1,0);this.setIndex(s),this.setAttribute("position",new ce(r,3)),this.setAttribute("normal",new ce(a,3)),this.setAttribute("uv",new ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new zo(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class ae extends ke{constructor(t=1,e=1,n=1,i=32,s=1,r=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:c};const l=this;i=Math.floor(i),s=Math.floor(s);const h=[],d=[],u=[],f=[];let g=0;const v=[],m=n/2;let p=0;x(),r===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new ce(d,3)),this.setAttribute("normal",new ce(u,3)),this.setAttribute("uv",new ce(f,2));function x(){const _=new D,C=new D;let E=0;const A=(e-t)/n;for(let R=0;R<=s;R++){const w=[],S=R/s,L=S*(e-t)+t;for(let O=0;O<=i;O++){const I=O/i,B=I*c+a,k=Math.sin(B),N=Math.cos(B);C.x=L*k,C.y=-S*n+m,C.z=L*N,d.push(C.x,C.y,C.z),_.set(k,A,N).normalize(),u.push(_.x,_.y,_.z),f.push(I,1-S),w.push(g++)}v.push(w)}for(let R=0;R<i;R++)for(let w=0;w<s;w++){const S=v[w][R],L=v[w+1][R],O=v[w+1][R+1],I=v[w][R+1];(t>0||w!==0)&&(h.push(S,L,I),E+=3),(e>0||w!==s-1)&&(h.push(L,O,I),E+=3)}l.addGroup(p,E,0),p+=E}function y(_){const C=g,E=new ht,A=new D;let R=0;const w=_===!0?t:e,S=_===!0?1:-1;for(let O=1;O<=i;O++)d.push(0,m*S,0),u.push(0,S,0),f.push(.5,.5),g++;const L=g;for(let O=0;O<=i;O++){const B=O/i*c+a,k=Math.cos(B),N=Math.sin(B);A.x=w*N,A.y=m*S,A.z=w*k,d.push(A.x,A.y,A.z),u.push(0,S,0),E.x=k*.5+.5,E.y=N*.5*S+.5,f.push(E.x,E.y),g++}for(let O=0;O<i;O++){const I=C+O,B=L+O;_===!0?h.push(B,B+1,I):h.push(B+1,B,I),R+=3}l.addGroup(p,R,_===!0?1:2),p+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ae(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class gi extends ae{constructor(t=1,e=1,n=32,i=1,s=!1,r=0,a=Math.PI*2){super(0,t,e,n,i,s,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:s,thetaStart:r,thetaLength:a}}static fromJSON(t){return new gi(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Da extends ke{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const s=[],r=[];a(i),l(n),h(),this.setAttribute("position",new ce(s,3)),this.setAttribute("normal",new ce(s.slice(),3)),this.setAttribute("uv",new ce(r,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(x){const y=new D,_=new D,C=new D;for(let E=0;E<e.length;E+=3)f(e[E+0],y),f(e[E+1],_),f(e[E+2],C),c(y,_,C,x)}function c(x,y,_,C){const E=C+1,A=[];for(let R=0;R<=E;R++){A[R]=[];const w=x.clone().lerp(_,R/E),S=y.clone().lerp(_,R/E),L=E-R;for(let O=0;O<=L;O++)O===0&&R===E?A[R][O]=w:A[R][O]=w.clone().lerp(S,O/L)}for(let R=0;R<E;R++)for(let w=0;w<2*(E-R)-1;w++){const S=Math.floor(w/2);w%2===0?(u(A[R][S+1]),u(A[R+1][S]),u(A[R][S])):(u(A[R][S+1]),u(A[R+1][S+1]),u(A[R+1][S]))}}function l(x){const y=new D;for(let _=0;_<s.length;_+=3)y.x=s[_+0],y.y=s[_+1],y.z=s[_+2],y.normalize().multiplyScalar(x),s[_+0]=y.x,s[_+1]=y.y,s[_+2]=y.z}function h(){const x=new D;for(let y=0;y<s.length;y+=3){x.x=s[y+0],x.y=s[y+1],x.z=s[y+2];const _=m(x)/2/Math.PI+.5,C=p(x)/Math.PI+.5;r.push(_,1-C)}g(),d()}function d(){for(let x=0;x<r.length;x+=6){const y=r[x+0],_=r[x+2],C=r[x+4],E=Math.max(y,_,C),A=Math.min(y,_,C);E>.9&&A<.1&&(y<.2&&(r[x+0]+=1),_<.2&&(r[x+2]+=1),C<.2&&(r[x+4]+=1))}}function u(x){s.push(x.x,x.y,x.z)}function f(x,y){const _=x*3;y.x=t[_+0],y.y=t[_+1],y.z=t[_+2]}function g(){const x=new D,y=new D,_=new D,C=new D,E=new ht,A=new ht,R=new ht;for(let w=0,S=0;w<s.length;w+=9,S+=6){x.set(s[w+0],s[w+1],s[w+2]),y.set(s[w+3],s[w+4],s[w+5]),_.set(s[w+6],s[w+7],s[w+8]),E.set(r[S+0],r[S+1]),A.set(r[S+2],r[S+3]),R.set(r[S+4],r[S+5]),C.copy(x).add(y).add(_).divideScalar(3);const L=m(C);v(E,S+0,x,L),v(A,S+2,y,L),v(R,S+4,_,L)}}function v(x,y,_,C){C<0&&x.x===1&&(r[y]=x.x-1),_.x===0&&_.z===0&&(r[y]=C/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Da(t.vertices,t.indices,t.radius,t.details)}}const ho=new D,uo=new D,Sr=new D,fo=new tn;class g0 extends ke{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const i=Math.pow(10,4),s=Math.cos(Vi*e),r=t.getIndex(),a=t.getAttribute("position"),c=r?r.count:a.count,l=[0,0,0],h=["a","b","c"],d=new Array(3),u={},f=[];for(let g=0;g<c;g+=3){r?(l[0]=r.getX(g),l[1]=r.getX(g+1),l[2]=r.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);const{a:v,b:m,c:p}=fo;if(v.fromBufferAttribute(a,l[0]),m.fromBufferAttribute(a,l[1]),p.fromBufferAttribute(a,l[2]),fo.getNormal(Sr),d[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,d[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,d[2]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let x=0;x<3;x++){const y=(x+1)%3,_=d[x],C=d[y],E=fo[h[x]],A=fo[h[y]],R=`${_}_${C}`,w=`${C}_${_}`;w in u&&u[w]?(Sr.dot(u[w].normal)<=s&&(f.push(E.x,E.y,E.z),f.push(A.x,A.y,A.z)),u[w]=null):R in u||(u[R]={index0:l[x],index1:l[y],normal:Sr.clone()})}}for(const g in u)if(u[g]){const{index0:v,index1:m}=u[g];ho.fromBufferAttribute(a,v),uo.fromBufferAttribute(a,m),f.push(ho.x,ho.y,ho.z),f.push(uo.x,uo.y,uo.z)}this.setAttribute("position",new ce(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class No extends Da{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new No(t.radius,t.detail)}}class se extends ke{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,r=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(r+a,Math.PI);let l=0;const h=[],d=new D,u=new D,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const x=[],y=p/n;let _=0;p===0&&r===0?_=.5/e:p===n&&c===Math.PI&&(_=-.5/e);for(let C=0;C<=e;C++){const E=C/e;d.x=-t*Math.cos(i+E*s)*Math.sin(r+y*a),d.y=t*Math.cos(r+y*a),d.z=t*Math.sin(i+E*s)*Math.sin(r+y*a),g.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),m.push(E+_,1-y),x.push(l++)}h.push(x)}for(let p=0;p<n;p++)for(let x=0;x<e;x++){const y=h[p][x+1],_=h[p][x],C=h[p+1][x],E=h[p+1][x+1];(p!==0||r>0)&&f.push(y,_,E),(p!==n-1||c<Math.PI)&&f.push(_,C,E)}this.setIndex(f),this.setAttribute("position",new ce(g,3)),this.setAttribute("normal",new ce(v,3)),this.setAttribute("uv",new ce(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new se(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Un extends ke{constructor(t=1,e=.4,n=12,i=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);const r=[],a=[],c=[],l=[],h=new D,d=new D,u=new D;for(let f=0;f<=n;f++)for(let g=0;g<=i;g++){const v=g/i*s,m=f/n*Math.PI*2;d.x=(t+e*Math.cos(m))*Math.cos(v),d.y=(t+e*Math.cos(m))*Math.sin(v),d.z=e*Math.sin(m),a.push(d.x,d.y,d.z),h.x=t*Math.cos(v),h.y=t*Math.sin(v),u.subVectors(d,h).normalize(),c.push(u.x,u.y,u.z),l.push(g/i),l.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=i;g++){const v=(i+1)*f+g-1,m=(i+1)*(f-1)+g-1,p=(i+1)*(f-1)+g,x=(i+1)*f+g;r.push(v,m,x),r.push(m,p,x)}this.setIndex(r),this.setAttribute("position",new ce(a,3)),this.setAttribute("normal",new ce(c,3)),this.setAttribute("uv",new ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Un(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class v0 extends os{static get type(){return"MeshToonMaterial"}constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.color=new Wt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Wt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yl,this.normalScale=new ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}class yh extends Se{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Wt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class x0 extends yh{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Wt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Mr=new le,Qc=new D,tl=new D;class _0{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ht(512,512),this.map=null,this.mapPass=null,this.matrix=new le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ca,this._frameExtents=new ht(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Qc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Qc),tl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(tl),e.updateMatrixWorld(),Mr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Mr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class y0 extends _0{constructor(){super(new ch(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class S0 extends yh{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.target=new Se,this.shadow=new y0}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:_a}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=_a);class ln{constructor(t){t===void 0&&(t=[0,0,0,0,0,0,0,0,0]),this.elements=t}identity(){const t=this.elements;t[0]=1,t[1]=0,t[2]=0,t[3]=0,t[4]=1,t[5]=0,t[6]=0,t[7]=0,t[8]=1}setZero(){const t=this.elements;t[0]=0,t[1]=0,t[2]=0,t[3]=0,t[4]=0,t[5]=0,t[6]=0,t[7]=0,t[8]=0}setTrace(t){const e=this.elements;e[0]=t.x,e[4]=t.y,e[8]=t.z}getTrace(t){t===void 0&&(t=new M);const e=this.elements;return t.x=e[0],t.y=e[4],t.z=e[8],t}vmult(t,e){e===void 0&&(e=new M);const n=this.elements,i=t.x,s=t.y,r=t.z;return e.x=n[0]*i+n[1]*s+n[2]*r,e.y=n[3]*i+n[4]*s+n[5]*r,e.z=n[6]*i+n[7]*s+n[8]*r,e}smult(t){for(let e=0;e<this.elements.length;e++)this.elements[e]*=t}mmult(t,e){e===void 0&&(e=new ln);const n=this.elements,i=t.elements,s=e.elements,r=n[0],a=n[1],c=n[2],l=n[3],h=n[4],d=n[5],u=n[6],f=n[7],g=n[8],v=i[0],m=i[1],p=i[2],x=i[3],y=i[4],_=i[5],C=i[6],E=i[7],A=i[8];return s[0]=r*v+a*x+c*C,s[1]=r*m+a*y+c*E,s[2]=r*p+a*_+c*A,s[3]=l*v+h*x+d*C,s[4]=l*m+h*y+d*E,s[5]=l*p+h*_+d*A,s[6]=u*v+f*x+g*C,s[7]=u*m+f*y+g*E,s[8]=u*p+f*_+g*A,e}scale(t,e){e===void 0&&(e=new ln);const n=this.elements,i=e.elements;for(let s=0;s!==3;s++)i[3*s+0]=t.x*n[3*s+0],i[3*s+1]=t.y*n[3*s+1],i[3*s+2]=t.z*n[3*s+2];return e}solve(t,e){e===void 0&&(e=new M);const n=3,i=4,s=[];let r,a;for(r=0;r<n*i;r++)s.push(0);for(r=0;r<3;r++)for(a=0;a<3;a++)s[r+i*a]=this.elements[r+3*a];s[3]=t.x,s[7]=t.y,s[11]=t.z;let c=3;const l=c;let h;const d=4;let u;do{if(r=l-c,s[r+i*r]===0){for(a=r+1;a<l;a++)if(s[r+i*a]!==0){h=d;do u=d-h,s[u+i*r]+=s[u+i*a];while(--h);break}}if(s[r+i*r]!==0)for(a=r+1;a<l;a++){const f=s[r+i*a]/s[r+i*r];h=d;do u=d-h,s[u+i*a]=u<=r?0:s[u+i*a]-s[u+i*r]*f;while(--h)}}while(--c);if(e.z=s[2*i+3]/s[2*i+2],e.y=(s[1*i+3]-s[1*i+2]*e.z)/s[1*i+1],e.x=(s[0*i+3]-s[0*i+2]*e.z-s[0*i+1]*e.y)/s[0*i+0],isNaN(e.x)||isNaN(e.y)||isNaN(e.z)||e.x===1/0||e.y===1/0||e.z===1/0)throw`Could not solve equation! Got x=[${e.toString()}], b=[${t.toString()}], A=[${this.toString()}]`;return e}e(t,e,n){if(n===void 0)return this.elements[e+3*t];this.elements[e+3*t]=n}copy(t){for(let e=0;e<t.elements.length;e++)this.elements[e]=t.elements[e];return this}toString(){let t="";for(let n=0;n<9;n++)t+=this.elements[n]+",";return t}reverse(t){t===void 0&&(t=new ln);const e=3,n=6,i=M0;let s,r;for(s=0;s<3;s++)for(r=0;r<3;r++)i[s+n*r]=this.elements[s+3*r];i[3]=1,i[9]=0,i[15]=0,i[4]=0,i[10]=1,i[16]=0,i[5]=0,i[11]=0,i[17]=1;let a=3;const c=a;let l;const h=n;let d;do{if(s=c-a,i[s+n*s]===0){for(r=s+1;r<c;r++)if(i[s+n*r]!==0){l=h;do d=h-l,i[d+n*s]+=i[d+n*r];while(--l);break}}if(i[s+n*s]!==0)for(r=s+1;r<c;r++){const u=i[s+n*r]/i[s+n*s];l=h;do d=h-l,i[d+n*r]=d<=s?0:i[d+n*r]-i[d+n*s]*u;while(--l)}}while(--a);s=2;do{r=s-1;do{const u=i[s+n*r]/i[s+n*s];l=n;do d=n-l,i[d+n*r]=i[d+n*r]-i[d+n*s]*u;while(--l)}while(r--)}while(--s);s=2;do{const u=1/i[s+n*s];l=n;do d=n-l,i[d+n*s]=i[d+n*s]*u;while(--l)}while(s--);s=2;do{r=2;do{if(d=i[e+r+n*s],isNaN(d)||d===1/0)throw`Could not reverse! A=[${this.toString()}]`;t.e(s,r,d)}while(r--)}while(s--);return t}setRotationFromQuaternion(t){const e=t.x,n=t.y,i=t.z,s=t.w,r=e+e,a=n+n,c=i+i,l=e*r,h=e*a,d=e*c,u=n*a,f=n*c,g=i*c,v=s*r,m=s*a,p=s*c,x=this.elements;return x[0]=1-(u+g),x[1]=h-p,x[2]=d+m,x[3]=h+p,x[4]=1-(l+g),x[5]=f-v,x[6]=d-m,x[7]=f+v,x[8]=1-(l+u),this}transpose(t){t===void 0&&(t=new ln);const e=this.elements,n=t.elements;let i;return n[0]=e[0],n[4]=e[4],n[8]=e[8],i=e[1],n[1]=e[3],n[3]=i,i=e[2],n[2]=e[6],n[6]=i,i=e[5],n[5]=e[7],n[7]=i,t}}const M0=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];class M{constructor(t,e,n){t===void 0&&(t=0),e===void 0&&(e=0),n===void 0&&(n=0),this.x=t,this.y=e,this.z=n}cross(t,e){e===void 0&&(e=new M);const n=t.x,i=t.y,s=t.z,r=this.x,a=this.y,c=this.z;return e.x=a*s-c*i,e.y=c*n-r*s,e.z=r*i-a*n,e}set(t,e,n){return this.x=t,this.y=e,this.z=n,this}setZero(){this.x=this.y=this.z=0}vadd(t,e){if(e)e.x=t.x+this.x,e.y=t.y+this.y,e.z=t.z+this.z;else return new M(this.x+t.x,this.y+t.y,this.z+t.z)}vsub(t,e){if(e)e.x=this.x-t.x,e.y=this.y-t.y,e.z=this.z-t.z;else return new M(this.x-t.x,this.y-t.y,this.z-t.z)}crossmat(){return new ln([0,-this.z,this.y,this.z,0,-this.x,-this.y,this.x,0])}normalize(){const t=this.x,e=this.y,n=this.z,i=Math.sqrt(t*t+e*e+n*n);if(i>0){const s=1/i;this.x*=s,this.y*=s,this.z*=s}else this.x=0,this.y=0,this.z=0;return i}unit(t){t===void 0&&(t=new M);const e=this.x,n=this.y,i=this.z;let s=Math.sqrt(e*e+n*n+i*i);return s>0?(s=1/s,t.x=e*s,t.y=n*s,t.z=i*s):(t.x=1,t.y=0,t.z=0),t}length(){const t=this.x,e=this.y,n=this.z;return Math.sqrt(t*t+e*e+n*n)}lengthSquared(){return this.dot(this)}distanceTo(t){const e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,a=t.z;return Math.sqrt((s-e)*(s-e)+(r-n)*(r-n)+(a-i)*(a-i))}distanceSquared(t){const e=this.x,n=this.y,i=this.z,s=t.x,r=t.y,a=t.z;return(s-e)*(s-e)+(r-n)*(r-n)+(a-i)*(a-i)}scale(t,e){e===void 0&&(e=new M);const n=this.x,i=this.y,s=this.z;return e.x=t*n,e.y=t*i,e.z=t*s,e}vmul(t,e){return e===void 0&&(e=new M),e.x=t.x*this.x,e.y=t.y*this.y,e.z=t.z*this.z,e}addScaledVector(t,e,n){return n===void 0&&(n=new M),n.x=this.x+t*e.x,n.y=this.y+t*e.y,n.z=this.z+t*e.z,n}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}isZero(){return this.x===0&&this.y===0&&this.z===0}negate(t){return t===void 0&&(t=new M),t.x=-this.x,t.y=-this.y,t.z=-this.z,t}tangents(t,e){const n=this.length();if(n>0){const i=w0,s=1/n;i.set(this.x*s,this.y*s,this.z*s);const r=b0;Math.abs(i.x)<.9?(r.set(1,0,0),i.cross(r,t)):(r.set(0,1,0),i.cross(r,t)),i.cross(t,e)}else t.set(1,0,0),e.set(0,1,0)}toString(){return`${this.x},${this.y},${this.z}`}toArray(){return[this.x,this.y,this.z]}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}lerp(t,e,n){const i=this.x,s=this.y,r=this.z;n.x=i+(t.x-i)*e,n.y=s+(t.y-s)*e,n.z=r+(t.z-r)*e}almostEquals(t,e){return e===void 0&&(e=1e-6),!(Math.abs(this.x-t.x)>e||Math.abs(this.y-t.y)>e||Math.abs(this.z-t.z)>e)}almostZero(t){return t===void 0&&(t=1e-6),!(Math.abs(this.x)>t||Math.abs(this.y)>t||Math.abs(this.z)>t)}isAntiparallelTo(t,e){return this.negate(el),el.almostEquals(t,e)}clone(){return new M(this.x,this.y,this.z)}}M.ZERO=new M(0,0,0);M.UNIT_X=new M(1,0,0);M.UNIT_Y=new M(0,1,0);M.UNIT_Z=new M(0,0,1);const w0=new M,b0=new M,el=new M;class $e{constructor(t){t===void 0&&(t={}),this.lowerBound=new M,this.upperBound=new M,t.lowerBound&&this.lowerBound.copy(t.lowerBound),t.upperBound&&this.upperBound.copy(t.upperBound)}setFromPoints(t,e,n,i){const s=this.lowerBound,r=this.upperBound,a=n;s.copy(t[0]),a&&a.vmult(s,s),r.copy(s);for(let c=1;c<t.length;c++){let l=t[c];a&&(a.vmult(l,nl),l=nl),l.x>r.x&&(r.x=l.x),l.x<s.x&&(s.x=l.x),l.y>r.y&&(r.y=l.y),l.y<s.y&&(s.y=l.y),l.z>r.z&&(r.z=l.z),l.z<s.z&&(s.z=l.z)}return e&&(e.vadd(s,s),e.vadd(r,r)),i&&(s.x-=i,s.y-=i,s.z-=i,r.x+=i,r.y+=i,r.z+=i),this}copy(t){return this.lowerBound.copy(t.lowerBound),this.upperBound.copy(t.upperBound),this}clone(){return new $e().copy(this)}extend(t){this.lowerBound.x=Math.min(this.lowerBound.x,t.lowerBound.x),this.upperBound.x=Math.max(this.upperBound.x,t.upperBound.x),this.lowerBound.y=Math.min(this.lowerBound.y,t.lowerBound.y),this.upperBound.y=Math.max(this.upperBound.y,t.upperBound.y),this.lowerBound.z=Math.min(this.lowerBound.z,t.lowerBound.z),this.upperBound.z=Math.max(this.upperBound.z,t.upperBound.z)}overlaps(t){const e=this.lowerBound,n=this.upperBound,i=t.lowerBound,s=t.upperBound,r=i.x<=n.x&&n.x<=s.x||e.x<=s.x&&s.x<=n.x,a=i.y<=n.y&&n.y<=s.y||e.y<=s.y&&s.y<=n.y,c=i.z<=n.z&&n.z<=s.z||e.z<=s.z&&s.z<=n.z;return r&&a&&c}volume(){const t=this.lowerBound,e=this.upperBound;return(e.x-t.x)*(e.y-t.y)*(e.z-t.z)}contains(t){const e=this.lowerBound,n=this.upperBound,i=t.lowerBound,s=t.upperBound;return e.x<=i.x&&n.x>=s.x&&e.y<=i.y&&n.y>=s.y&&e.z<=i.z&&n.z>=s.z}getCorners(t,e,n,i,s,r,a,c){const l=this.lowerBound,h=this.upperBound;t.copy(l),e.set(h.x,l.y,l.z),n.set(h.x,h.y,l.z),i.set(l.x,h.y,h.z),s.set(h.x,l.y,h.z),r.set(l.x,h.y,l.z),a.set(l.x,l.y,h.z),c.copy(h)}toLocalFrame(t,e){const n=il,i=n[0],s=n[1],r=n[2],a=n[3],c=n[4],l=n[5],h=n[6],d=n[7];this.getCorners(i,s,r,a,c,l,h,d);for(let u=0;u!==8;u++){const f=n[u];t.pointToLocal(f,f)}return e.setFromPoints(n)}toWorldFrame(t,e){const n=il,i=n[0],s=n[1],r=n[2],a=n[3],c=n[4],l=n[5],h=n[6],d=n[7];this.getCorners(i,s,r,a,c,l,h,d);for(let u=0;u!==8;u++){const f=n[u];t.pointToWorld(f,f)}return e.setFromPoints(n)}overlapsRay(t){const{direction:e,from:n}=t,i=1/e.x,s=1/e.y,r=1/e.z,a=(this.lowerBound.x-n.x)*i,c=(this.upperBound.x-n.x)*i,l=(this.lowerBound.y-n.y)*s,h=(this.upperBound.y-n.y)*s,d=(this.lowerBound.z-n.z)*r,u=(this.upperBound.z-n.z)*r,f=Math.max(Math.max(Math.min(a,c),Math.min(l,h)),Math.min(d,u)),g=Math.min(Math.min(Math.max(a,c),Math.max(l,h)),Math.max(d,u));return!(g<0||f>g)}}const nl=new M,il=[new M,new M,new M,new M,new M,new M,new M,new M];class sl{constructor(){this.matrix=[]}get(t,e){let{index:n}=t,{index:i}=e;if(i>n){const s=i;i=n,n=s}return this.matrix[(n*(n+1)>>1)+i-1]}set(t,e,n){let{index:i}=t,{index:s}=e;if(s>i){const r=s;s=i,i=r}this.matrix[(i*(i+1)>>1)+s-1]=n?1:0}reset(){for(let t=0,e=this.matrix.length;t!==e;t++)this.matrix[t]=0}setNumObjects(t){this.matrix.length=t*(t-1)>>1}}class Sh{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;return n[t]===void 0&&(n[t]=[]),n[t].includes(e)||n[t].push(e),this}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return!!(n[t]!==void 0&&n[t].includes(e))}hasAnyEventListener(t){return this._listeners===void 0?!1:this._listeners[t]!==void 0}removeEventListener(t,e){if(this._listeners===void 0)return this;const n=this._listeners;if(n[t]===void 0)return this;const i=n[t].indexOf(e);return i!==-1&&n[t].splice(i,1),this}dispatchEvent(t){if(this._listeners===void 0)return this;const n=this._listeners[t.type];if(n!==void 0){t.target=this;for(let i=0,s=n.length;i<s;i++)n[i].call(this,t)}return this}}class be{constructor(t,e,n,i){t===void 0&&(t=0),e===void 0&&(e=0),n===void 0&&(n=0),i===void 0&&(i=1),this.x=t,this.y=e,this.z=n,this.w=i}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}toString(){return`${this.x},${this.y},${this.z},${this.w}`}toArray(){return[this.x,this.y,this.z,this.w]}setFromAxisAngle(t,e){const n=Math.sin(e*.5);return this.x=t.x*n,this.y=t.y*n,this.z=t.z*n,this.w=Math.cos(e*.5),this}toAxisAngle(t){t===void 0&&(t=new M),this.normalize();const e=2*Math.acos(this.w),n=Math.sqrt(1-this.w*this.w);return n<.001?(t.x=this.x,t.y=this.y,t.z=this.z):(t.x=this.x/n,t.y=this.y/n,t.z=this.z/n),[t,e]}setFromVectors(t,e){if(t.isAntiparallelTo(e)){const n=E0,i=T0;t.tangents(n,i),this.setFromAxisAngle(n,Math.PI)}else{const n=t.cross(e);this.x=n.x,this.y=n.y,this.z=n.z,this.w=Math.sqrt(t.length()**2*e.length()**2)+t.dot(e),this.normalize()}return this}mult(t,e){e===void 0&&(e=new be);const n=this.x,i=this.y,s=this.z,r=this.w,a=t.x,c=t.y,l=t.z,h=t.w;return e.x=n*h+r*a+i*l-s*c,e.y=i*h+r*c+s*a-n*l,e.z=s*h+r*l+n*c-i*a,e.w=r*h-n*a-i*c-s*l,e}inverse(t){t===void 0&&(t=new be);const e=this.x,n=this.y,i=this.z,s=this.w;this.conjugate(t);const r=1/(e*e+n*n+i*i+s*s);return t.x*=r,t.y*=r,t.z*=r,t.w*=r,t}conjugate(t){return t===void 0&&(t=new be),t.x=-this.x,t.y=-this.y,t.z=-this.z,t.w=this.w,t}normalize(){let t=Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w);return t===0?(this.x=0,this.y=0,this.z=0,this.w=0):(t=1/t,this.x*=t,this.y*=t,this.z*=t,this.w*=t),this}normalizeFast(){const t=(3-(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w))/2;return t===0?(this.x=0,this.y=0,this.z=0,this.w=0):(this.x*=t,this.y*=t,this.z*=t,this.w*=t),this}vmult(t,e){e===void 0&&(e=new M);const n=t.x,i=t.y,s=t.z,r=this.x,a=this.y,c=this.z,l=this.w,h=l*n+a*s-c*i,d=l*i+c*n-r*s,u=l*s+r*i-a*n,f=-r*n-a*i-c*s;return e.x=h*l+f*-r+d*-c-u*-a,e.y=d*l+f*-a+u*-r-h*-c,e.z=u*l+f*-c+h*-a-d*-r,e}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w,this}toEuler(t,e){e===void 0&&(e="YZX");let n,i,s;const r=this.x,a=this.y,c=this.z,l=this.w;switch(e){case"YZX":const h=r*a+c*l;if(h>.499&&(n=2*Math.atan2(r,l),i=Math.PI/2,s=0),h<-.499&&(n=-2*Math.atan2(r,l),i=-Math.PI/2,s=0),n===void 0){const d=r*r,u=a*a,f=c*c;n=Math.atan2(2*a*l-2*r*c,1-2*u-2*f),i=Math.asin(2*h),s=Math.atan2(2*r*l-2*a*c,1-2*d-2*f)}break;default:throw new Error(`Euler order ${e} not supported yet.`)}t.y=n,t.z=i,t.x=s}setFromEuler(t,e,n,i){i===void 0&&(i="XYZ");const s=Math.cos(t/2),r=Math.cos(e/2),a=Math.cos(n/2),c=Math.sin(t/2),l=Math.sin(e/2),h=Math.sin(n/2);return i==="XYZ"?(this.x=c*r*a+s*l*h,this.y=s*l*a-c*r*h,this.z=s*r*h+c*l*a,this.w=s*r*a-c*l*h):i==="YXZ"?(this.x=c*r*a+s*l*h,this.y=s*l*a-c*r*h,this.z=s*r*h-c*l*a,this.w=s*r*a+c*l*h):i==="ZXY"?(this.x=c*r*a-s*l*h,this.y=s*l*a+c*r*h,this.z=s*r*h+c*l*a,this.w=s*r*a-c*l*h):i==="ZYX"?(this.x=c*r*a-s*l*h,this.y=s*l*a+c*r*h,this.z=s*r*h-c*l*a,this.w=s*r*a+c*l*h):i==="YZX"?(this.x=c*r*a+s*l*h,this.y=s*l*a+c*r*h,this.z=s*r*h-c*l*a,this.w=s*r*a-c*l*h):i==="XZY"&&(this.x=c*r*a-s*l*h,this.y=s*l*a-c*r*h,this.z=s*r*h+c*l*a,this.w=s*r*a+c*l*h),this}clone(){return new be(this.x,this.y,this.z,this.w)}slerp(t,e,n){n===void 0&&(n=new be);const i=this.x,s=this.y,r=this.z,a=this.w;let c=t.x,l=t.y,h=t.z,d=t.w,u,f,g,v,m;return f=i*c+s*l+r*h+a*d,f<0&&(f=-f,c=-c,l=-l,h=-h,d=-d),1-f>1e-6?(u=Math.acos(f),g=Math.sin(u),v=Math.sin((1-e)*u)/g,m=Math.sin(e*u)/g):(v=1-e,m=e),n.x=v*i+m*c,n.y=v*s+m*l,n.z=v*r+m*h,n.w=v*a+m*d,n}integrate(t,e,n,i){i===void 0&&(i=new be);const s=t.x*n.x,r=t.y*n.y,a=t.z*n.z,c=this.x,l=this.y,h=this.z,d=this.w,u=e*.5;return i.x+=u*(s*d+r*h-a*l),i.y+=u*(r*d+a*c-s*h),i.z+=u*(a*d+s*l-r*c),i.w+=u*(-s*c-r*l-a*h),i}}const E0=new M,T0=new M,A0={SPHERE:1,PLANE:2,BOX:4,COMPOUND:8,CONVEXPOLYHEDRON:16,HEIGHTFIELD:32,PARTICLE:64,CYLINDER:128,TRIMESH:256};class yt{constructor(t){t===void 0&&(t={}),this.id=yt.idCounter++,this.type=t.type||0,this.boundingSphereRadius=0,this.collisionResponse=t.collisionResponse?t.collisionResponse:!0,this.collisionFilterGroup=t.collisionFilterGroup!==void 0?t.collisionFilterGroup:1,this.collisionFilterMask=t.collisionFilterMask!==void 0?t.collisionFilterMask:-1,this.material=t.material?t.material:null,this.body=null}updateBoundingSphereRadius(){throw`computeBoundingSphereRadius() not implemented for shape type ${this.type}`}volume(){throw`volume() not implemented for shape type ${this.type}`}calculateLocalInertia(t,e){throw`calculateLocalInertia() not implemented for shape type ${this.type}`}calculateWorldAABB(t,e,n,i){throw`calculateWorldAABB() not implemented for shape type ${this.type}`}}yt.idCounter=0;yt.types=A0;class ee{constructor(t){t===void 0&&(t={}),this.position=new M,this.quaternion=new be,t.position&&this.position.copy(t.position),t.quaternion&&this.quaternion.copy(t.quaternion)}pointToLocal(t,e){return ee.pointToLocalFrame(this.position,this.quaternion,t,e)}pointToWorld(t,e){return ee.pointToWorldFrame(this.position,this.quaternion,t,e)}vectorToWorldFrame(t,e){return e===void 0&&(e=new M),this.quaternion.vmult(t,e),e}static pointToLocalFrame(t,e,n,i){return i===void 0&&(i=new M),n.vsub(t,i),e.conjugate(ol),ol.vmult(i,i),i}static pointToWorldFrame(t,e,n,i){return i===void 0&&(i=new M),e.vmult(n,i),i.vadd(t,i),i}static vectorToWorldFrame(t,e,n){return n===void 0&&(n=new M),t.vmult(e,n),n}static vectorToLocalFrame(t,e,n,i){return i===void 0&&(i=new M),e.w*=-1,e.vmult(n,i),e.w*=-1,i}}const ol=new be;class qi extends yt{constructor(t){t===void 0&&(t={});const{vertices:e=[],faces:n=[],normals:i=[],axes:s,boundingSphereRadius:r}=t;super({type:yt.types.CONVEXPOLYHEDRON}),this.vertices=e,this.faces=n,this.faceNormals=i,this.faceNormals.length===0&&this.computeNormals(),r?this.boundingSphereRadius=r:this.updateBoundingSphereRadius(),this.worldVertices=[],this.worldVerticesNeedsUpdate=!0,this.worldFaceNormals=[],this.worldFaceNormalsNeedsUpdate=!0,this.uniqueAxes=s?s.slice():null,this.uniqueEdges=[],this.computeEdges()}computeEdges(){const t=this.faces,e=this.vertices,n=this.uniqueEdges;n.length=0;const i=new M;for(let s=0;s!==t.length;s++){const r=t[s],a=r.length;for(let c=0;c!==a;c++){const l=(c+1)%a;e[r[c]].vsub(e[r[l]],i),i.normalize();let h=!1;for(let d=0;d!==n.length;d++)if(n[d].almostEquals(i)||n[d].almostEquals(i)){h=!0;break}h||n.push(i.clone())}}}computeNormals(){this.faceNormals.length=this.faces.length;for(let t=0;t<this.faces.length;t++){for(let i=0;i<this.faces[t].length;i++)if(!this.vertices[this.faces[t][i]])throw new Error(`Vertex ${this.faces[t][i]} not found!`);const e=this.faceNormals[t]||new M;this.getFaceNormal(t,e),e.negate(e),this.faceNormals[t]=e;const n=this.vertices[this.faces[t][0]];if(e.dot(n)<0){console.error(`.faceNormals[${t}] = Vec3(${e.toString()}) looks like it points into the shape? The vertices follow. Make sure they are ordered CCW around the normal, using the right hand rule.`);for(let i=0;i<this.faces[t].length;i++)console.warn(`.vertices[${this.faces[t][i]}] = Vec3(${this.vertices[this.faces[t][i]].toString()})`)}}}getFaceNormal(t,e){const n=this.faces[t],i=this.vertices[n[0]],s=this.vertices[n[1]],r=this.vertices[n[2]];qi.computeNormal(i,s,r,e)}static computeNormal(t,e,n,i){const s=new M,r=new M;e.vsub(t,r),n.vsub(e,s),s.cross(r,i),i.isZero()||i.normalize()}clipAgainstHull(t,e,n,i,s,r,a,c,l){const h=new M;let d=-1,u=-Number.MAX_VALUE;for(let g=0;g<n.faces.length;g++){h.copy(n.faceNormals[g]),s.vmult(h,h);const v=h.dot(r);v>u&&(u=v,d=g)}const f=[];for(let g=0;g<n.faces[d].length;g++){const v=n.vertices[n.faces[d][g]],m=new M;m.copy(v),s.vmult(m,m),i.vadd(m,m),f.push(m)}d>=0&&this.clipFaceAgainstHull(r,t,e,f,a,c,l)}findSeparatingAxis(t,e,n,i,s,r,a,c){const l=new M,h=new M,d=new M,u=new M,f=new M,g=new M;let v=Number.MAX_VALUE;const m=this;if(m.uniqueAxes)for(let p=0;p!==m.uniqueAxes.length;p++){n.vmult(m.uniqueAxes[p],l);const x=m.testSepAxis(l,t,e,n,i,s);if(x===!1)return!1;x<v&&(v=x,r.copy(l))}else{const p=a?a.length:m.faces.length;for(let x=0;x<p;x++){const y=a?a[x]:x;l.copy(m.faceNormals[y]),n.vmult(l,l);const _=m.testSepAxis(l,t,e,n,i,s);if(_===!1)return!1;_<v&&(v=_,r.copy(l))}}if(t.uniqueAxes)for(let p=0;p!==t.uniqueAxes.length;p++){s.vmult(t.uniqueAxes[p],h);const x=m.testSepAxis(h,t,e,n,i,s);if(x===!1)return!1;x<v&&(v=x,r.copy(h))}else{const p=c?c.length:t.faces.length;for(let x=0;x<p;x++){const y=c?c[x]:x;h.copy(t.faceNormals[y]),s.vmult(h,h);const _=m.testSepAxis(h,t,e,n,i,s);if(_===!1)return!1;_<v&&(v=_,r.copy(h))}}for(let p=0;p!==m.uniqueEdges.length;p++){n.vmult(m.uniqueEdges[p],u);for(let x=0;x!==t.uniqueEdges.length;x++)if(s.vmult(t.uniqueEdges[x],f),u.cross(f,g),!g.almostZero()){g.normalize();const y=m.testSepAxis(g,t,e,n,i,s);if(y===!1)return!1;y<v&&(v=y,r.copy(g))}}return i.vsub(e,d),d.dot(r)>0&&r.negate(r),!0}testSepAxis(t,e,n,i,s,r){const a=this;qi.project(a,t,n,i,wr),qi.project(e,t,s,r,br);const c=wr[0],l=wr[1],h=br[0],d=br[1];if(c<d||h<l)return!1;const u=c-d,f=h-l;return u<f?u:f}calculateLocalInertia(t,e){const n=new M,i=new M;this.computeLocalAABB(i,n);const s=n.x-i.x,r=n.y-i.y,a=n.z-i.z;e.x=1/12*t*(2*r*2*r+2*a*2*a),e.y=1/12*t*(2*s*2*s+2*a*2*a),e.z=1/12*t*(2*r*2*r+2*s*2*s)}getPlaneConstantOfFace(t){const e=this.faces[t],n=this.faceNormals[t],i=this.vertices[e[0]];return-n.dot(i)}clipFaceAgainstHull(t,e,n,i,s,r,a){const c=new M,l=new M,h=new M,d=new M,u=new M,f=new M,g=new M,v=new M,m=this,p=[],x=i,y=p;let _=-1,C=Number.MAX_VALUE;for(let S=0;S<m.faces.length;S++){c.copy(m.faceNormals[S]),n.vmult(c,c);const L=c.dot(t);L<C&&(C=L,_=S)}if(_<0)return;const E=m.faces[_];E.connectedFaces=[];for(let S=0;S<m.faces.length;S++)for(let L=0;L<m.faces[S].length;L++)E.indexOf(m.faces[S][L])!==-1&&S!==_&&E.connectedFaces.indexOf(S)===-1&&E.connectedFaces.push(S);const A=E.length;for(let S=0;S<A;S++){const L=m.vertices[E[S]],O=m.vertices[E[(S+1)%A]];L.vsub(O,l),h.copy(l),n.vmult(h,h),e.vadd(h,h),d.copy(this.faceNormals[_]),n.vmult(d,d),e.vadd(d,d),h.cross(d,u),u.negate(u),f.copy(L),n.vmult(f,f),e.vadd(f,f);const I=E.connectedFaces[S];g.copy(this.faceNormals[I]);const B=this.getPlaneConstantOfFace(I);v.copy(g),n.vmult(v,v);const k=B-v.dot(e);for(this.clipFaceAgainstPlane(x,y,v,k);x.length;)x.shift();for(;y.length;)x.push(y.shift())}g.copy(this.faceNormals[_]);const R=this.getPlaneConstantOfFace(_);v.copy(g),n.vmult(v,v);const w=R-v.dot(e);for(let S=0;S<x.length;S++){let L=v.dot(x[S])+w;if(L<=s&&(console.log(`clamped: depth=${L} to minDist=${s}`),L=s),L<=r){const O=x[S];if(L<=1e-6){const I={point:O,normal:v,depth:L};a.push(I)}}}}clipFaceAgainstPlane(t,e,n,i){let s,r;const a=t.length;if(a<2)return e;let c=t[t.length-1],l=t[0];s=n.dot(c)+i;for(let h=0;h<a;h++){if(l=t[h],r=n.dot(l)+i,s<0)if(r<0){const d=new M;d.copy(l),e.push(d)}else{const d=new M;c.lerp(l,s/(s-r),d),e.push(d)}else if(r<0){const d=new M;c.lerp(l,s/(s-r),d),e.push(d),e.push(l)}c=l,s=r}return e}computeWorldVertices(t,e){for(;this.worldVertices.length<this.vertices.length;)this.worldVertices.push(new M);const n=this.vertices,i=this.worldVertices;for(let s=0;s!==this.vertices.length;s++)e.vmult(n[s],i[s]),t.vadd(i[s],i[s]);this.worldVerticesNeedsUpdate=!1}computeLocalAABB(t,e){const n=this.vertices;t.set(Number.MAX_VALUE,Number.MAX_VALUE,Number.MAX_VALUE),e.set(-Number.MAX_VALUE,-Number.MAX_VALUE,-Number.MAX_VALUE);for(let i=0;i<this.vertices.length;i++){const s=n[i];s.x<t.x?t.x=s.x:s.x>e.x&&(e.x=s.x),s.y<t.y?t.y=s.y:s.y>e.y&&(e.y=s.y),s.z<t.z?t.z=s.z:s.z>e.z&&(e.z=s.z)}}computeWorldFaceNormals(t){const e=this.faceNormals.length;for(;this.worldFaceNormals.length<e;)this.worldFaceNormals.push(new M);const n=this.faceNormals,i=this.worldFaceNormals;for(let s=0;s!==e;s++)t.vmult(n[s],i[s]);this.worldFaceNormalsNeedsUpdate=!1}updateBoundingSphereRadius(){let t=0;const e=this.vertices;for(let n=0;n!==e.length;n++){const i=e[n].lengthSquared();i>t&&(t=i)}this.boundingSphereRadius=Math.sqrt(t)}calculateWorldAABB(t,e,n,i){const s=this.vertices;let r,a,c,l,h,d,u=new M;for(let f=0;f<s.length;f++){u.copy(s[f]),e.vmult(u,u),t.vadd(u,u);const g=u;(r===void 0||g.x<r)&&(r=g.x),(l===void 0||g.x>l)&&(l=g.x),(a===void 0||g.y<a)&&(a=g.y),(h===void 0||g.y>h)&&(h=g.y),(c===void 0||g.z<c)&&(c=g.z),(d===void 0||g.z>d)&&(d=g.z)}n.set(r,a,c),i.set(l,h,d)}volume(){return 4*Math.PI*this.boundingSphereRadius/3}getAveragePointLocal(t){t===void 0&&(t=new M);const e=this.vertices;for(let n=0;n<e.length;n++)t.vadd(e[n],t);return t.scale(1/e.length,t),t}transformAllPoints(t,e){const n=this.vertices.length,i=this.vertices;if(e){for(let s=0;s<n;s++){const r=i[s];e.vmult(r,r)}for(let s=0;s<this.faceNormals.length;s++){const r=this.faceNormals[s];e.vmult(r,r)}}if(t)for(let s=0;s<n;s++){const r=i[s];r.vadd(t,r)}}pointIsInside(t){const e=this.vertices,n=this.faces,i=this.faceNormals,s=new M;this.getAveragePointLocal(s);for(let r=0;r<this.faces.length;r++){let a=i[r];const c=e[n[r][0]],l=new M;t.vsub(c,l);const h=a.dot(l),d=new M;s.vsub(c,d);const u=a.dot(d);if(h<0&&u>0||h>0&&u<0)return!1}return-1}static project(t,e,n,i,s){const r=t.vertices.length,a=C0;let c=0,l=0;const h=R0,d=t.vertices;h.setZero(),ee.vectorToLocalFrame(n,i,e,a),ee.pointToLocalFrame(n,i,h,h);const u=h.dot(a);l=c=d[0].dot(a);for(let f=1;f<r;f++){const g=d[f].dot(a);g>c&&(c=g),g<l&&(l=g)}if(l-=u,c-=u,l>c){const f=l;l=c,c=f}s[0]=c,s[1]=l}}const wr=[],br=[];new M;const C0=new M,R0=new M;class Dn extends yt{constructor(t){super({type:yt.types.BOX}),this.halfExtents=t,this.convexPolyhedronRepresentation=null,this.updateConvexPolyhedronRepresentation(),this.updateBoundingSphereRadius()}updateConvexPolyhedronRepresentation(){const t=this.halfExtents.x,e=this.halfExtents.y,n=this.halfExtents.z,i=M,s=[new i(-t,-e,-n),new i(t,-e,-n),new i(t,e,-n),new i(-t,e,-n),new i(-t,-e,n),new i(t,-e,n),new i(t,e,n),new i(-t,e,n)],r=[[3,2,1,0],[4,5,6,7],[5,4,0,1],[2,3,7,6],[0,4,7,3],[1,2,6,5]],a=[new i(0,0,1),new i(0,1,0),new i(1,0,0)],c=new qi({vertices:s,faces:r,axes:a});this.convexPolyhedronRepresentation=c,c.material=this.material}calculateLocalInertia(t,e){return e===void 0&&(e=new M),Dn.calculateInertia(this.halfExtents,t,e),e}static calculateInertia(t,e,n){const i=t;n.x=1/12*e*(2*i.y*2*i.y+2*i.z*2*i.z),n.y=1/12*e*(2*i.x*2*i.x+2*i.z*2*i.z),n.z=1/12*e*(2*i.y*2*i.y+2*i.x*2*i.x)}getSideNormals(t,e){const n=t,i=this.halfExtents;if(n[0].set(i.x,0,0),n[1].set(0,i.y,0),n[2].set(0,0,i.z),n[3].set(-i.x,0,0),n[4].set(0,-i.y,0),n[5].set(0,0,-i.z),e!==void 0)for(let s=0;s!==n.length;s++)e.vmult(n[s],n[s]);return n}volume(){return 8*this.halfExtents.x*this.halfExtents.y*this.halfExtents.z}updateBoundingSphereRadius(){this.boundingSphereRadius=this.halfExtents.length()}forEachWorldCorner(t,e,n){const i=this.halfExtents,s=[[i.x,i.y,i.z],[-i.x,i.y,i.z],[-i.x,-i.y,i.z],[-i.x,-i.y,-i.z],[i.x,-i.y,-i.z],[i.x,i.y,-i.z],[-i.x,i.y,-i.z],[i.x,-i.y,i.z]];for(let r=0;r<s.length;r++)jn.set(s[r][0],s[r][1],s[r][2]),e.vmult(jn,jn),t.vadd(jn,jn),n(jn.x,jn.y,jn.z)}calculateWorldAABB(t,e,n,i){const s=this.halfExtents;fn[0].set(s.x,s.y,s.z),fn[1].set(-s.x,s.y,s.z),fn[2].set(-s.x,-s.y,s.z),fn[3].set(-s.x,-s.y,-s.z),fn[4].set(s.x,-s.y,-s.z),fn[5].set(s.x,s.y,-s.z),fn[6].set(-s.x,s.y,-s.z),fn[7].set(s.x,-s.y,s.z);const r=fn[0];e.vmult(r,r),t.vadd(r,r),i.copy(r),n.copy(r);for(let a=1;a<8;a++){const c=fn[a];e.vmult(c,c),t.vadd(c,c);const l=c.x,h=c.y,d=c.z;l>i.x&&(i.x=l),h>i.y&&(i.y=h),d>i.z&&(i.z=d),l<n.x&&(n.x=l),h<n.y&&(n.y=h),d<n.z&&(n.z=d)}}}const jn=new M,fn=[new M,new M,new M,new M,new M,new M,new M,new M],Na={DYNAMIC:1,STATIC:2,KINEMATIC:4},Ua={AWAKE:0,SLEEPY:1,SLEEPING:2};class vt extends Sh{constructor(t){t===void 0&&(t={}),super(),this.id=vt.idCounter++,this.index=-1,this.world=null,this.vlambda=new M,this.collisionFilterGroup=typeof t.collisionFilterGroup=="number"?t.collisionFilterGroup:1,this.collisionFilterMask=typeof t.collisionFilterMask=="number"?t.collisionFilterMask:-1,this.collisionResponse=typeof t.collisionResponse=="boolean"?t.collisionResponse:!0,this.position=new M,this.previousPosition=new M,this.interpolatedPosition=new M,this.initPosition=new M,t.position&&(this.position.copy(t.position),this.previousPosition.copy(t.position),this.interpolatedPosition.copy(t.position),this.initPosition.copy(t.position)),this.velocity=new M,t.velocity&&this.velocity.copy(t.velocity),this.initVelocity=new M,this.force=new M;const e=typeof t.mass=="number"?t.mass:0;this.mass=e,this.invMass=e>0?1/e:0,this.material=t.material||null,this.linearDamping=typeof t.linearDamping=="number"?t.linearDamping:.01,this.type=e<=0?vt.STATIC:vt.DYNAMIC,typeof t.type==typeof vt.STATIC&&(this.type=t.type),this.allowSleep=typeof t.allowSleep<"u"?t.allowSleep:!0,this.sleepState=vt.AWAKE,this.sleepSpeedLimit=typeof t.sleepSpeedLimit<"u"?t.sleepSpeedLimit:.1,this.sleepTimeLimit=typeof t.sleepTimeLimit<"u"?t.sleepTimeLimit:1,this.timeLastSleepy=0,this.wakeUpAfterNarrowphase=!1,this.torque=new M,this.quaternion=new be,this.initQuaternion=new be,this.previousQuaternion=new be,this.interpolatedQuaternion=new be,t.quaternion&&(this.quaternion.copy(t.quaternion),this.initQuaternion.copy(t.quaternion),this.previousQuaternion.copy(t.quaternion),this.interpolatedQuaternion.copy(t.quaternion)),this.angularVelocity=new M,t.angularVelocity&&this.angularVelocity.copy(t.angularVelocity),this.initAngularVelocity=new M,this.shapes=[],this.shapeOffsets=[],this.shapeOrientations=[],this.inertia=new M,this.invInertia=new M,this.invInertiaWorld=new ln,this.invMassSolve=0,this.invInertiaSolve=new M,this.invInertiaWorldSolve=new ln,this.fixedRotation=typeof t.fixedRotation<"u"?t.fixedRotation:!1,this.angularDamping=typeof t.angularDamping<"u"?t.angularDamping:.01,this.linearFactor=new M(1,1,1),t.linearFactor&&this.linearFactor.copy(t.linearFactor),this.angularFactor=new M(1,1,1),t.angularFactor&&this.angularFactor.copy(t.angularFactor),this.aabb=new $e,this.aabbNeedsUpdate=!0,this.boundingRadius=0,this.wlambda=new M,this.isTrigger=!!t.isTrigger,t.shape&&this.addShape(t.shape),this.updateMassProperties()}wakeUp(){const t=this.sleepState;this.sleepState=vt.AWAKE,this.wakeUpAfterNarrowphase=!1,t===vt.SLEEPING&&this.dispatchEvent(vt.wakeupEvent)}sleep(){this.sleepState=vt.SLEEPING,this.velocity.set(0,0,0),this.angularVelocity.set(0,0,0),this.wakeUpAfterNarrowphase=!1}sleepTick(t){if(this.allowSleep){const e=this.sleepState,n=this.velocity.lengthSquared()+this.angularVelocity.lengthSquared(),i=this.sleepSpeedLimit**2;e===vt.AWAKE&&n<i?(this.sleepState=vt.SLEEPY,this.timeLastSleepy=t,this.dispatchEvent(vt.sleepyEvent)):e===vt.SLEEPY&&n>i?this.wakeUp():e===vt.SLEEPY&&t-this.timeLastSleepy>this.sleepTimeLimit&&(this.sleep(),this.dispatchEvent(vt.sleepEvent))}}updateSolveMassProperties(){this.sleepState===vt.SLEEPING||this.type===vt.KINEMATIC?(this.invMassSolve=0,this.invInertiaSolve.setZero(),this.invInertiaWorldSolve.setZero()):(this.invMassSolve=this.invMass,this.invInertiaSolve.copy(this.invInertia),this.invInertiaWorldSolve.copy(this.invInertiaWorld))}pointToLocalFrame(t,e){return e===void 0&&(e=new M),t.vsub(this.position,e),this.quaternion.conjugate().vmult(e,e),e}vectorToLocalFrame(t,e){return e===void 0&&(e=new M),this.quaternion.conjugate().vmult(t,e),e}pointToWorldFrame(t,e){return e===void 0&&(e=new M),this.quaternion.vmult(t,e),e.vadd(this.position,e),e}vectorToWorldFrame(t,e){return e===void 0&&(e=new M),this.quaternion.vmult(t,e),e}addShape(t,e,n){const i=new M,s=new be;return e&&i.copy(e),n&&s.copy(n),this.shapes.push(t),this.shapeOffsets.push(i),this.shapeOrientations.push(s),this.updateMassProperties(),this.updateBoundingRadius(),this.aabbNeedsUpdate=!0,t.body=this,this}removeShape(t){const e=this.shapes.indexOf(t);return e===-1?(console.warn("Shape does not belong to the body"),this):(this.shapes.splice(e,1),this.shapeOffsets.splice(e,1),this.shapeOrientations.splice(e,1),this.updateMassProperties(),this.updateBoundingRadius(),this.aabbNeedsUpdate=!0,t.body=null,this)}updateBoundingRadius(){const t=this.shapes,e=this.shapeOffsets,n=t.length;let i=0;for(let s=0;s!==n;s++){const r=t[s];r.updateBoundingSphereRadius();const a=e[s].length(),c=r.boundingSphereRadius;a+c>i&&(i=a+c)}this.boundingRadius=i}updateAABB(){const t=this.shapes,e=this.shapeOffsets,n=this.shapeOrientations,i=t.length,s=P0,r=L0,a=this.quaternion,c=this.aabb,l=I0;for(let h=0;h!==i;h++){const d=t[h];a.vmult(e[h],s),s.vadd(this.position,s),a.mult(n[h],r),d.calculateWorldAABB(s,r,l.lowerBound,l.upperBound),h===0?c.copy(l):c.extend(l)}this.aabbNeedsUpdate=!1}updateInertiaWorld(t){const e=this.invInertia;if(!(e.x===e.y&&e.y===e.z&&!t)){const n=D0,i=N0;n.setRotationFromQuaternion(this.quaternion),n.transpose(i),n.scale(e,n),n.mmult(i,this.invInertiaWorld)}}applyForce(t,e){if(e===void 0&&(e=new M),this.type!==vt.DYNAMIC)return;this.sleepState===vt.SLEEPING&&this.wakeUp();const n=U0;e.cross(t,n),this.force.vadd(t,this.force),this.torque.vadd(n,this.torque)}applyLocalForce(t,e){if(e===void 0&&(e=new M),this.type!==vt.DYNAMIC)return;const n=B0,i=F0;this.vectorToWorldFrame(t,n),this.vectorToWorldFrame(e,i),this.applyForce(n,i)}applyTorque(t){this.type===vt.DYNAMIC&&(this.sleepState===vt.SLEEPING&&this.wakeUp(),this.torque.vadd(t,this.torque))}applyImpulse(t,e){if(e===void 0&&(e=new M),this.type!==vt.DYNAMIC)return;this.sleepState===vt.SLEEPING&&this.wakeUp();const n=e,i=O0;i.copy(t),i.scale(this.invMass,i),this.velocity.vadd(i,this.velocity);const s=z0;n.cross(t,s),this.invInertiaWorld.vmult(s,s),this.angularVelocity.vadd(s,this.angularVelocity)}applyLocalImpulse(t,e){if(e===void 0&&(e=new M),this.type!==vt.DYNAMIC)return;const n=k0,i=G0;this.vectorToWorldFrame(t,n),this.vectorToWorldFrame(e,i),this.applyImpulse(n,i)}updateMassProperties(){const t=H0;this.invMass=this.mass>0?1/this.mass:0;const e=this.inertia,n=this.fixedRotation;this.updateAABB(),t.set((this.aabb.upperBound.x-this.aabb.lowerBound.x)/2,(this.aabb.upperBound.y-this.aabb.lowerBound.y)/2,(this.aabb.upperBound.z-this.aabb.lowerBound.z)/2),Dn.calculateInertia(t,this.mass,e),this.invInertia.set(e.x>0&&!n?1/e.x:0,e.y>0&&!n?1/e.y:0,e.z>0&&!n?1/e.z:0),this.updateInertiaWorld(!0)}getVelocityAtWorldPoint(t,e){const n=new M;return t.vsub(this.position,n),this.angularVelocity.cross(n,e),this.velocity.vadd(e,e),e}integrate(t,e,n){if(this.previousPosition.copy(this.position),this.previousQuaternion.copy(this.quaternion),!(this.type===vt.DYNAMIC||this.type===vt.KINEMATIC)||this.sleepState===vt.SLEEPING)return;const i=this.velocity,s=this.angularVelocity,r=this.position,a=this.force,c=this.torque,l=this.quaternion,h=this.invMass,d=this.invInertiaWorld,u=this.linearFactor,f=h*t;i.x+=a.x*f*u.x,i.y+=a.y*f*u.y,i.z+=a.z*f*u.z;const g=d.elements,v=this.angularFactor,m=c.x*v.x,p=c.y*v.y,x=c.z*v.z;s.x+=t*(g[0]*m+g[1]*p+g[2]*x),s.y+=t*(g[3]*m+g[4]*p+g[5]*x),s.z+=t*(g[6]*m+g[7]*p+g[8]*x),r.x+=i.x*t,r.y+=i.y*t,r.z+=i.z*t,l.integrate(this.angularVelocity,t,this.angularFactor,l),e&&(n?l.normalizeFast():l.normalize()),this.aabbNeedsUpdate=!0,this.updateInertiaWorld()}}vt.idCounter=0;vt.COLLIDE_EVENT_NAME="collide";vt.DYNAMIC=Na.DYNAMIC;vt.STATIC=Na.STATIC;vt.KINEMATIC=Na.KINEMATIC;vt.AWAKE=Ua.AWAKE;vt.SLEEPY=Ua.SLEEPY;vt.SLEEPING=Ua.SLEEPING;vt.wakeupEvent={type:"wakeup"};vt.sleepyEvent={type:"sleepy"};vt.sleepEvent={type:"sleep"};const P0=new M,L0=new be,I0=new $e,D0=new ln,N0=new ln;new ln;const U0=new M,B0=new M,F0=new M,O0=new M,z0=new M,k0=new M,G0=new M,H0=new M;class V0{constructor(){this.world=null,this.useBoundingBoxes=!1,this.dirty=!0}collisionPairs(t,e,n){throw new Error("collisionPairs not implemented for this BroadPhase class!")}needBroadphaseCollision(t,e){return!((t.collisionFilterGroup&e.collisionFilterMask)===0||(e.collisionFilterGroup&t.collisionFilterMask)===0||((t.type&vt.STATIC)!==0||t.sleepState===vt.SLEEPING)&&((e.type&vt.STATIC)!==0||e.sleepState===vt.SLEEPING))}intersectionTest(t,e,n,i){this.useBoundingBoxes?this.doBoundingBoxBroadphase(t,e,n,i):this.doBoundingSphereBroadphase(t,e,n,i)}doBoundingSphereBroadphase(t,e,n,i){const s=W0;e.position.vsub(t.position,s);const r=(t.boundingRadius+e.boundingRadius)**2;s.lengthSquared()<r&&(n.push(t),i.push(e))}doBoundingBoxBroadphase(t,e,n,i){t.aabbNeedsUpdate&&t.updateAABB(),e.aabbNeedsUpdate&&e.updateAABB(),t.aabb.overlaps(e.aabb)&&(n.push(t),i.push(e))}makePairsUnique(t,e){const n=q0,i=X0,s=Y0,r=t.length;for(let a=0;a!==r;a++)i[a]=t[a],s[a]=e[a];t.length=0,e.length=0;for(let a=0;a!==r;a++){const c=i[a].id,l=s[a].id,h=c<l?`${c},${l}`:`${l},${c}`;n[h]=a,n.keys.push(h)}for(let a=0;a!==n.keys.length;a++){const c=n.keys.pop(),l=n[c];t.push(i[l]),e.push(s[l]),delete n[c]}}setWorld(t){}static boundingSphereCheck(t,e){const n=new M;t.position.vsub(e.position,n);const i=t.shapes[0],s=e.shapes[0];return Math.pow(i.boundingSphereRadius+s.boundingSphereRadius,2)>n.lengthSquared()}aabbQuery(t,e,n){return console.warn(".aabbQuery is not implemented in this Broadphase subclass."),[]}}const W0=new M;new M;new be;new M;const q0={keys:[]},X0=[],Y0=[];new M;new M;new M;class $0 extends V0{constructor(){super()}collisionPairs(t,e,n){const i=t.bodies,s=i.length;let r,a;for(let c=0;c!==s;c++)for(let l=0;l!==c;l++)r=i[c],a=i[l],this.needBroadphaseCollision(r,a)&&this.intersectionTest(r,a,e,n)}aabbQuery(t,e,n){n===void 0&&(n=[]);for(let i=0;i<t.bodies.length;i++){const s=t.bodies[i];s.aabbNeedsUpdate&&s.updateAABB(),s.aabb.overlaps(e)&&n.push(s)}return n}}class Uo{constructor(){this.rayFromWorld=new M,this.rayToWorld=new M,this.hitNormalWorld=new M,this.hitPointWorld=new M,this.hasHit=!1,this.shape=null,this.body=null,this.hitFaceIndex=-1,this.distance=-1,this.shouldStop=!1}reset(){this.rayFromWorld.setZero(),this.rayToWorld.setZero(),this.hitNormalWorld.setZero(),this.hitPointWorld.setZero(),this.hasHit=!1,this.shape=null,this.body=null,this.hitFaceIndex=-1,this.distance=-1,this.shouldStop=!1}abort(){this.shouldStop=!0}set(t,e,n,i,s,r,a){this.rayFromWorld.copy(t),this.rayToWorld.copy(e),this.hitNormalWorld.copy(n),this.hitPointWorld.copy(i),this.shape=s,this.body=r,this.distance=a}}let Mh,wh,bh,Eh,Th,Ah,Ch;const Ba={CLOSEST:1,ANY:2,ALL:4};Mh=yt.types.SPHERE;wh=yt.types.PLANE;bh=yt.types.BOX;Eh=yt.types.CYLINDER;Th=yt.types.CONVEXPOLYHEDRON;Ah=yt.types.HEIGHTFIELD;Ch=yt.types.TRIMESH;class we{get[Mh](){return this._intersectSphere}get[wh](){return this._intersectPlane}get[bh](){return this._intersectBox}get[Eh](){return this._intersectConvex}get[Th](){return this._intersectConvex}get[Ah](){return this._intersectHeightfield}get[Ch](){return this._intersectTrimesh}constructor(t,e){t===void 0&&(t=new M),e===void 0&&(e=new M),this.from=t.clone(),this.to=e.clone(),this.direction=new M,this.precision=1e-4,this.checkCollisionResponse=!0,this.skipBackfaces=!1,this.collisionFilterMask=-1,this.collisionFilterGroup=-1,this.mode=we.ANY,this.result=new Uo,this.hasHit=!1,this.callback=n=>{}}intersectWorld(t,e){return this.mode=e.mode||we.ANY,this.result=e.result||new Uo,this.skipBackfaces=!!e.skipBackfaces,this.collisionFilterMask=typeof e.collisionFilterMask<"u"?e.collisionFilterMask:-1,this.collisionFilterGroup=typeof e.collisionFilterGroup<"u"?e.collisionFilterGroup:-1,this.checkCollisionResponse=typeof e.checkCollisionResponse<"u"?e.checkCollisionResponse:!0,e.from&&this.from.copy(e.from),e.to&&this.to.copy(e.to),this.callback=e.callback||(()=>{}),this.hasHit=!1,this.result.reset(),this.updateDirection(),this.getAABB(rl),Er.length=0,t.broadphase.aabbQuery(t,rl,Er),this.intersectBodies(Er),this.hasHit}intersectBody(t,e){e&&(this.result=e,this.updateDirection());const n=this.checkCollisionResponse;if(n&&!t.collisionResponse||(this.collisionFilterGroup&t.collisionFilterMask)===0||(t.collisionFilterGroup&this.collisionFilterMask)===0)return;const i=j0,s=K0;for(let r=0,a=t.shapes.length;r<a;r++){const c=t.shapes[r];if(!(n&&!c.collisionResponse)&&(t.quaternion.mult(t.shapeOrientations[r],s),t.quaternion.vmult(t.shapeOffsets[r],i),i.vadd(t.position,i),this.intersectShape(c,s,i,t),this.result.shouldStop))break}}intersectBodies(t,e){e&&(this.result=e,this.updateDirection());for(let n=0,i=t.length;!this.result.shouldStop&&n<i;n++)this.intersectBody(t[n])}updateDirection(){this.to.vsub(this.from,this.direction),this.direction.normalize()}intersectShape(t,e,n,i){const s=this.from;if(hv(s,this.direction,n)>t.boundingSphereRadius)return;const a=this[t.type];a&&a.call(this,t,e,n,i,t)}_intersectBox(t,e,n,i,s){return this._intersectConvex(t.convexPolyhedronRepresentation,e,n,i,s)}_intersectPlane(t,e,n,i,s){const r=this.from,a=this.to,c=this.direction,l=new M(0,0,1);e.vmult(l,l);const h=new M;r.vsub(n,h);const d=h.dot(l);a.vsub(n,h);const u=h.dot(l);if(d*u>0||r.distanceTo(a)<d)return;const f=l.dot(c);if(Math.abs(f)<this.precision)return;const g=new M,v=new M,m=new M;r.vsub(n,g);const p=-l.dot(g)/f;c.scale(p,v),r.vadd(v,m),this.reportIntersection(l,m,s,i,-1)}getAABB(t){const{lowerBound:e,upperBound:n}=t,i=this.to,s=this.from;e.x=Math.min(i.x,s.x),e.y=Math.min(i.y,s.y),e.z=Math.min(i.z,s.z),n.x=Math.max(i.x,s.x),n.y=Math.max(i.y,s.y),n.z=Math.max(i.z,s.z)}_intersectHeightfield(t,e,n,i,s){t.data,t.elementSize;const r=Z0;r.from.copy(this.from),r.to.copy(this.to),ee.pointToLocalFrame(n,e,r.from,r.from),ee.pointToLocalFrame(n,e,r.to,r.to),r.updateDirection();const a=J0;let c,l,h,d;c=l=0,h=d=t.data.length-1;const u=new $e;r.getAABB(u),t.getIndexOfPosition(u.lowerBound.x,u.lowerBound.y,a,!0),c=Math.max(c,a[0]),l=Math.max(l,a[1]),t.getIndexOfPosition(u.upperBound.x,u.upperBound.y,a,!0),h=Math.min(h,a[0]+1),d=Math.min(d,a[1]+1);for(let f=c;f<h;f++)for(let g=l;g<d;g++){if(this.result.shouldStop)return;if(t.getAabbAtIndex(f,g,u),!!u.overlapsRay(r)){if(t.getConvexTrianglePillar(f,g,!1),ee.pointToWorldFrame(n,e,t.pillarOffset,po),this._intersectConvex(t.pillarConvex,e,po,i,s,al),this.result.shouldStop)return;t.getConvexTrianglePillar(f,g,!0),ee.pointToWorldFrame(n,e,t.pillarOffset,po),this._intersectConvex(t.pillarConvex,e,po,i,s,al)}}}_intersectSphere(t,e,n,i,s){const r=this.from,a=this.to,c=t.radius,l=(a.x-r.x)**2+(a.y-r.y)**2+(a.z-r.z)**2,h=2*((a.x-r.x)*(r.x-n.x)+(a.y-r.y)*(r.y-n.y)+(a.z-r.z)*(r.z-n.z)),d=(r.x-n.x)**2+(r.y-n.y)**2+(r.z-n.z)**2-c**2,u=h**2-4*l*d,f=Q0,g=tv;if(!(u<0))if(u===0)r.lerp(a,u,f),f.vsub(n,g),g.normalize(),this.reportIntersection(g,f,s,i,-1);else{const v=(-h-Math.sqrt(u))/(2*l),m=(-h+Math.sqrt(u))/(2*l);if(v>=0&&v<=1&&(r.lerp(a,v,f),f.vsub(n,g),g.normalize(),this.reportIntersection(g,f,s,i,-1)),this.result.shouldStop)return;m>=0&&m<=1&&(r.lerp(a,m,f),f.vsub(n,g),g.normalize(),this.reportIntersection(g,f,s,i,-1))}}_intersectConvex(t,e,n,i,s,r){const a=ev,c=cl,l=r&&r.faceList||null,h=t.faces,d=t.vertices,u=t.faceNormals,f=this.direction,g=this.from,v=this.to,m=g.distanceTo(v),p=l?l.length:h.length,x=this.result;for(let y=0;!x.shouldStop&&y<p;y++){const _=l?l[y]:y,C=h[_],E=u[_],A=e,R=n;c.copy(d[C[0]]),A.vmult(c,c),c.vadd(R,c),c.vsub(g,c),A.vmult(E,a);const w=f.dot(a);if(Math.abs(w)<this.precision)continue;const S=a.dot(c)/w;if(!(S<0)){f.scale(S,He),He.vadd(g,He),cn.copy(d[C[0]]),A.vmult(cn,cn),R.vadd(cn,cn);for(let L=1;!x.shouldStop&&L<C.length-1;L++){pn.copy(d[C[L]]),mn.copy(d[C[L+1]]),A.vmult(pn,pn),A.vmult(mn,mn),R.vadd(pn,pn),R.vadd(mn,mn);const O=He.distanceTo(g);!(we.pointInTriangle(He,cn,pn,mn)||we.pointInTriangle(He,pn,cn,mn))||O>m||this.reportIntersection(a,He,s,i,_)}}}}_intersectTrimesh(t,e,n,i,s,r){const a=nv,c=cv,l=lv,h=cl,d=iv,u=sv,f=ov,g=av,v=rv,m=t.indices;t.vertices;const p=this.from,x=this.to,y=this.direction;l.position.copy(n),l.quaternion.copy(e),ee.vectorToLocalFrame(n,e,y,d),ee.pointToLocalFrame(n,e,p,u),ee.pointToLocalFrame(n,e,x,f),f.x*=t.scale.x,f.y*=t.scale.y,f.z*=t.scale.z,u.x*=t.scale.x,u.y*=t.scale.y,u.z*=t.scale.z,f.vsub(u,d),d.normalize();const _=u.distanceSquared(f);t.tree.rayQuery(this,l,c);for(let C=0,E=c.length;!this.result.shouldStop&&C!==E;C++){const A=c[C];t.getNormal(A,a),t.getVertex(m[A*3],cn),cn.vsub(u,h);const R=d.dot(a),w=a.dot(h)/R;if(w<0)continue;d.scale(w,He),He.vadd(u,He),t.getVertex(m[A*3+1],pn),t.getVertex(m[A*3+2],mn);const S=He.distanceSquared(u);!(we.pointInTriangle(He,pn,cn,mn)||we.pointInTriangle(He,cn,pn,mn))||S>_||(ee.vectorToWorldFrame(e,a,v),ee.pointToWorldFrame(n,e,He,g),this.reportIntersection(v,g,s,i,A))}c.length=0}reportIntersection(t,e,n,i,s){const r=this.from,a=this.to,c=r.distanceTo(e),l=this.result;if(!(this.skipBackfaces&&t.dot(this.direction)>0))switch(l.hitFaceIndex=typeof s<"u"?s:-1,this.mode){case we.ALL:this.hasHit=!0,l.set(r,a,t,e,n,i,c),l.hasHit=!0,this.callback(l);break;case we.CLOSEST:(c<l.distance||!l.hasHit)&&(this.hasHit=!0,l.hasHit=!0,l.set(r,a,t,e,n,i,c));break;case we.ANY:this.hasHit=!0,l.hasHit=!0,l.set(r,a,t,e,n,i,c),l.shouldStop=!0;break}}static pointInTriangle(t,e,n,i){i.vsub(e,fi),n.vsub(e,gs),t.vsub(e,Tr);const s=fi.dot(fi),r=fi.dot(gs),a=fi.dot(Tr),c=gs.dot(gs),l=gs.dot(Tr);let h,d;return(h=c*a-r*l)>=0&&(d=s*l-r*a)>=0&&h+d<s*c-r*r}}we.CLOSEST=Ba.CLOSEST;we.ANY=Ba.ANY;we.ALL=Ba.ALL;const rl=new $e,Er=[],gs=new M,Tr=new M,j0=new M,K0=new be,He=new M,cn=new M,pn=new M,mn=new M;new M;new Uo;const al={faceList:[0]},po=new M,Z0=new we,J0=[],Q0=new M,tv=new M,ev=new M;new M;new M;const cl=new M,nv=new M,iv=new M,sv=new M,ov=new M,rv=new M,av=new M;new $e;const cv=[],lv=new ee,fi=new M,mo=new M;function hv(o,t,e){e.vsub(o,fi);const n=fi.dot(t);return t.scale(n,mo),mo.vadd(o,mo),e.distanceTo(mo)}class Rh{static defaults(t,e){t===void 0&&(t={});for(let n in e)n in t||(t[n]=e[n]);return t}}class ko{constructor(t,e,n){n===void 0&&(n={}),n=Rh.defaults(n,{collideConnected:!0,wakeUpBodies:!0}),this.equations=[],this.bodyA=t,this.bodyB=e,this.id=ko.idCounter++,this.collideConnected=n.collideConnected,n.wakeUpBodies&&(t&&t.wakeUp(),e&&e.wakeUp())}update(){throw new Error("method update() not implmemented in this Constraint subclass!")}enable(){const t=this.equations;for(let e=0;e<t.length;e++)t[e].enabled=!0}disable(){const t=this.equations;for(let e=0;e<t.length;e++)t[e].enabled=!1}}ko.idCounter=0;class ll{constructor(){this.spatial=new M,this.rotational=new M}multiplyElement(t){return t.spatial.dot(this.spatial)+t.rotational.dot(this.rotational)}multiplyVectors(t,e){return t.dot(this.spatial)+e.dot(this.rotational)}}class Us{constructor(t,e,n,i){n===void 0&&(n=-1e6),i===void 0&&(i=1e6),this.id=Us.idCounter++,this.minForce=n,this.maxForce=i,this.bi=t,this.bj=e,this.a=0,this.b=0,this.eps=0,this.jacobianElementA=new ll,this.jacobianElementB=new ll,this.enabled=!0,this.multiplier=0,this.setSpookParams(1e7,4,1/60)}setSpookParams(t,e,n){const i=e,s=t,r=n;this.a=4/(r*(1+4*i)),this.b=4*i/(1+4*i),this.eps=4/(r*r*s*(1+4*i))}computeB(t,e,n){const i=this.computeGW(),s=this.computeGq(),r=this.computeGiMf();return-s*t-i*e-r*n}computeGq(){const t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.position,r=i.position;return t.spatial.dot(s)+e.spatial.dot(r)}computeGW(){const t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.velocity,r=i.velocity,a=n.angularVelocity,c=i.angularVelocity;return t.multiplyVectors(s,a)+e.multiplyVectors(r,c)}computeGWlambda(){const t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.vlambda,r=i.vlambda,a=n.wlambda,c=i.wlambda;return t.multiplyVectors(s,a)+e.multiplyVectors(r,c)}computeGiMf(){const t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.force,r=n.torque,a=i.force,c=i.torque,l=n.invMassSolve,h=i.invMassSolve;return s.scale(l,hl),a.scale(h,ul),n.invInertiaWorldSolve.vmult(r,dl),i.invInertiaWorldSolve.vmult(c,fl),t.multiplyVectors(hl,dl)+e.multiplyVectors(ul,fl)}computeGiMGt(){const t=this.jacobianElementA,e=this.jacobianElementB,n=this.bi,i=this.bj,s=n.invMassSolve,r=i.invMassSolve,a=n.invInertiaWorldSolve,c=i.invInertiaWorldSolve;let l=s+r;return a.vmult(t.rotational,go),l+=go.dot(t.rotational),c.vmult(e.rotational,go),l+=go.dot(e.rotational),l}addToWlambda(t){const e=this.jacobianElementA,n=this.jacobianElementB,i=this.bi,s=this.bj,r=uv;i.vlambda.addScaledVector(i.invMassSolve*t,e.spatial,i.vlambda),s.vlambda.addScaledVector(s.invMassSolve*t,n.spatial,s.vlambda),i.invInertiaWorldSolve.vmult(e.rotational,r),i.wlambda.addScaledVector(t,r,i.wlambda),s.invInertiaWorldSolve.vmult(n.rotational,r),s.wlambda.addScaledVector(t,r,s.wlambda)}computeC(){return this.computeGiMGt()+this.eps}}Us.idCounter=0;const hl=new M,ul=new M,dl=new M,fl=new M,go=new M,uv=new M;class Co extends Us{constructor(t,e,n){n===void 0&&(n=1e6),super(t,e,0,n),this.restitution=0,this.ri=new M,this.rj=new M,this.ni=new M}computeB(t){const e=this.a,n=this.b,i=this.bi,s=this.bj,r=this.ri,a=this.rj,c=dv,l=fv,h=i.velocity,d=i.angularVelocity;i.force,i.torque;const u=s.velocity,f=s.angularVelocity;s.force,s.torque;const g=pv,v=this.jacobianElementA,m=this.jacobianElementB,p=this.ni;r.cross(p,c),a.cross(p,l),p.negate(v.spatial),c.negate(v.rotational),m.spatial.copy(p),m.rotational.copy(l),g.copy(s.position),g.vadd(a,g),g.vsub(i.position,g),g.vsub(r,g);const x=p.dot(g),y=this.restitution+1,_=y*u.dot(p)-y*h.dot(p)+f.dot(l)-d.dot(c),C=this.computeGiMf();return-x*e-_*n-t*C}getImpactVelocityAlongNormal(){const t=mv,e=gv,n=vv,i=xv,s=_v;return this.bi.position.vadd(this.ri,n),this.bj.position.vadd(this.rj,i),this.bi.getVelocityAtWorldPoint(n,t),this.bj.getVelocityAtWorldPoint(i,e),t.vsub(e,s),this.ni.dot(s)}}const dv=new M,fv=new M,pv=new M,mv=new M,gv=new M,vv=new M,xv=new M,_v=new M;class Ph extends ko{constructor(t,e,n,i,s){e===void 0&&(e=new M),i===void 0&&(i=new M),s===void 0&&(s=1e6),super(t,n),this.pivotA=e.clone(),this.pivotB=i.clone();const r=this.equationX=new Co(t,n),a=this.equationY=new Co(t,n),c=this.equationZ=new Co(t,n);this.equations.push(r,a,c),r.minForce=a.minForce=c.minForce=-s,r.maxForce=a.maxForce=c.maxForce=s,r.ni.set(1,0,0),a.ni.set(0,1,0),c.ni.set(0,0,1)}update(){const t=this.bodyA,e=this.bodyB,n=this.equationX,i=this.equationY,s=this.equationZ;t.quaternion.vmult(this.pivotA,n.ri),e.quaternion.vmult(this.pivotB,n.rj),i.ri.copy(n.ri),i.rj.copy(n.rj),s.ri.copy(n.ri),s.rj.copy(n.rj)}}new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;class pl extends Us{constructor(t,e,n){super(t,e,-n,n),this.ri=new M,this.rj=new M,this.t=new M}computeB(t){this.a;const e=this.b;this.bi,this.bj;const n=this.ri,i=this.rj,s=yv,r=Sv,a=this.t;n.cross(a,s),i.cross(a,r);const c=this.jacobianElementA,l=this.jacobianElementB;a.negate(c.spatial),s.negate(c.rotational),l.spatial.copy(a),l.rotational.copy(r);const h=this.computeGW(),d=this.computeGiMf();return-h*e-t*d}}const yv=new M,Sv=new M;class Bs{constructor(t,e,n){n=Rh.defaults(n,{friction:.3,restitution:.3,contactEquationStiffness:1e7,contactEquationRelaxation:3,frictionEquationStiffness:1e7,frictionEquationRelaxation:3}),this.id=Bs.idCounter++,this.materials=[t,e],this.friction=n.friction,this.restitution=n.restitution,this.contactEquationStiffness=n.contactEquationStiffness,this.contactEquationRelaxation=n.contactEquationRelaxation,this.frictionEquationStiffness=n.frictionEquationStiffness,this.frictionEquationRelaxation=n.frictionEquationRelaxation}}Bs.idCounter=0;class Qi{constructor(t){t===void 0&&(t={});let e="";typeof t=="string"&&(e=t,t={}),this.name=e,this.id=Qi.idCounter++,this.friction=typeof t.friction<"u"?t.friction:-1,this.restitution=typeof t.restitution<"u"?t.restitution:-1}}Qi.idCounter=0;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new we;new M;new M;new M;new M(1,0,0),new M(0,1,0),new M(0,0,1);new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;class xa extends yt{constructor(t){if(super({type:yt.types.SPHERE}),this.radius=t!==void 0?t:1,this.radius<0)throw new Error("The sphere radius cannot be negative.");this.updateBoundingSphereRadius()}calculateLocalInertia(t,e){e===void 0&&(e=new M);const n=2*t*this.radius*this.radius/5;return e.x=n,e.y=n,e.z=n,e}volume(){return 4*Math.PI*Math.pow(this.radius,3)/3}updateBoundingSphereRadius(){this.boundingSphereRadius=this.radius}calculateWorldAABB(t,e,n,i){const s=this.radius,r=["x","y","z"];for(let a=0;a<r.length;a++){const c=r[a];n[c]=t[c]-s,i[c]=t[c]+s}}}new M;new M;new M;new M;new M;new M;new M;new M;new M;class Mv extends qi{constructor(t,e,n,i){if(t===void 0&&(t=1),e===void 0&&(e=1),n===void 0&&(n=1),i===void 0&&(i=8),t<0)throw new Error("The cylinder radiusTop cannot be negative.");if(e<0)throw new Error("The cylinder radiusBottom cannot be negative.");const s=i,r=[],a=[],c=[],l=[],h=[],d=Math.cos,u=Math.sin;r.push(new M(-e*u(0),-n*.5,e*d(0))),l.push(0),r.push(new M(-t*u(0),n*.5,t*d(0))),h.push(1);for(let g=0;g<s;g++){const v=2*Math.PI/s*(g+1),m=2*Math.PI/s*(g+.5);g<s-1?(r.push(new M(-e*u(v),-n*.5,e*d(v))),l.push(2*g+2),r.push(new M(-t*u(v),n*.5,t*d(v))),h.push(2*g+3),c.push([2*g,2*g+1,2*g+3,2*g+2])):c.push([2*g,2*g+1,1,0]),(s%2===1||g<s/2)&&a.push(new M(-u(m),0,d(m)))}c.push(l),a.push(new M(0,1,0));const f=[];for(let g=0;g<h.length;g++)f.push(h[h.length-g-1]);c.push(f),super({vertices:r,faces:c,axes:a}),this.type=yt.types.CYLINDER,this.radiusTop=t,this.radiusBottom=e,this.height=n,this.numSegments=i}}new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new M;new $e;new M;new $e;new M;new M;new M;new M;new M;new M;new M;new $e;new M;new ee;new $e;class wv{constructor(){this.equations=[]}solve(t,e){return 0}addEquation(t){t.enabled&&!t.bi.isTrigger&&!t.bj.isTrigger&&this.equations.push(t)}removeEquation(t){const e=this.equations,n=e.indexOf(t);n!==-1&&e.splice(n,1)}removeAllEquations(){this.equations.length=0}}class bv extends wv{constructor(){super(),this.iterations=10,this.tolerance=1e-7}solve(t,e){let n=0;const i=this.iterations,s=this.tolerance*this.tolerance,r=this.equations,a=r.length,c=e.bodies,l=c.length,h=t;let d,u,f,g,v,m;if(a!==0)for(let _=0;_!==l;_++)c[_].updateSolveMassProperties();const p=Tv,x=Av,y=Ev;p.length=a,x.length=a,y.length=a;for(let _=0;_!==a;_++){const C=r[_];y[_]=0,x[_]=C.computeB(h),p[_]=1/C.computeC()}if(a!==0){for(let E=0;E!==l;E++){const A=c[E],R=A.vlambda,w=A.wlambda;R.set(0,0,0),w.set(0,0,0)}for(n=0;n!==i;n++){g=0;for(let E=0;E!==a;E++){const A=r[E];d=x[E],u=p[E],m=y[E],v=A.computeGWlambda(),f=u*(d-v-A.eps*m),m+f<A.minForce?f=A.minForce-m:m+f>A.maxForce&&(f=A.maxForce-m),y[E]+=f,g+=f>0?f:-f,A.addToWlambda(f)}if(g*g<s)break}for(let E=0;E!==l;E++){const A=c[E],R=A.velocity,w=A.angularVelocity;A.vlambda.vmul(A.linearFactor,A.vlambda),R.vadd(A.vlambda,R),A.wlambda.vmul(A.angularFactor,A.wlambda),w.vadd(A.wlambda,w)}let _=r.length;const C=1/h;for(;_--;)r[_].multiplier=y[_]*C}return n}}const Ev=[],Tv=[],Av=[];class Cv{constructor(){this.objects=[],this.type=Object}release(){const t=arguments.length;for(let e=0;e!==t;e++)this.objects.push(e<0||arguments.length<=e?void 0:arguments[e]);return this}get(){return this.objects.length===0?this.constructObject():this.objects.pop()}constructObject(){throw new Error("constructObject() not implemented in this Pool subclass yet!")}resize(t){const e=this.objects;for(;e.length>t;)e.pop();for(;e.length<t;)e.push(this.constructObject());return this}}class Rv extends Cv{constructor(){super(...arguments),this.type=M}constructObject(){return new M}}const ge={sphereSphere:yt.types.SPHERE,spherePlane:yt.types.SPHERE|yt.types.PLANE,boxBox:yt.types.BOX|yt.types.BOX,sphereBox:yt.types.SPHERE|yt.types.BOX,planeBox:yt.types.PLANE|yt.types.BOX,convexConvex:yt.types.CONVEXPOLYHEDRON,sphereConvex:yt.types.SPHERE|yt.types.CONVEXPOLYHEDRON,planeConvex:yt.types.PLANE|yt.types.CONVEXPOLYHEDRON,boxConvex:yt.types.BOX|yt.types.CONVEXPOLYHEDRON,sphereHeightfield:yt.types.SPHERE|yt.types.HEIGHTFIELD,boxHeightfield:yt.types.BOX|yt.types.HEIGHTFIELD,convexHeightfield:yt.types.CONVEXPOLYHEDRON|yt.types.HEIGHTFIELD,sphereParticle:yt.types.PARTICLE|yt.types.SPHERE,planeParticle:yt.types.PLANE|yt.types.PARTICLE,boxParticle:yt.types.BOX|yt.types.PARTICLE,convexParticle:yt.types.PARTICLE|yt.types.CONVEXPOLYHEDRON,cylinderCylinder:yt.types.CYLINDER,sphereCylinder:yt.types.SPHERE|yt.types.CYLINDER,planeCylinder:yt.types.PLANE|yt.types.CYLINDER,boxCylinder:yt.types.BOX|yt.types.CYLINDER,convexCylinder:yt.types.CONVEXPOLYHEDRON|yt.types.CYLINDER,heightfieldCylinder:yt.types.HEIGHTFIELD|yt.types.CYLINDER,particleCylinder:yt.types.PARTICLE|yt.types.CYLINDER,sphereTrimesh:yt.types.SPHERE|yt.types.TRIMESH,planeTrimesh:yt.types.PLANE|yt.types.TRIMESH};class Pv{get[ge.sphereSphere](){return this.sphereSphere}get[ge.spherePlane](){return this.spherePlane}get[ge.boxBox](){return this.boxBox}get[ge.sphereBox](){return this.sphereBox}get[ge.planeBox](){return this.planeBox}get[ge.convexConvex](){return this.convexConvex}get[ge.sphereConvex](){return this.sphereConvex}get[ge.planeConvex](){return this.planeConvex}get[ge.boxConvex](){return this.boxConvex}get[ge.sphereHeightfield](){return this.sphereHeightfield}get[ge.boxHeightfield](){return this.boxHeightfield}get[ge.convexHeightfield](){return this.convexHeightfield}get[ge.sphereParticle](){return this.sphereParticle}get[ge.planeParticle](){return this.planeParticle}get[ge.boxParticle](){return this.boxParticle}get[ge.convexParticle](){return this.convexParticle}get[ge.cylinderCylinder](){return this.convexConvex}get[ge.sphereCylinder](){return this.sphereConvex}get[ge.planeCylinder](){return this.planeConvex}get[ge.boxCylinder](){return this.boxConvex}get[ge.convexCylinder](){return this.convexConvex}get[ge.heightfieldCylinder](){return this.heightfieldCylinder}get[ge.particleCylinder](){return this.particleCylinder}get[ge.sphereTrimesh](){return this.sphereTrimesh}get[ge.planeTrimesh](){return this.planeTrimesh}constructor(t){this.contactPointPool=[],this.frictionEquationPool=[],this.result=[],this.frictionResult=[],this.v3pool=new Rv,this.world=t,this.currentContactMaterial=t.defaultContactMaterial,this.enableFrictionReduction=!1}createContactEquation(t,e,n,i,s,r){let a;this.contactPointPool.length?(a=this.contactPointPool.pop(),a.bi=t,a.bj=e):a=new Co(t,e),a.enabled=t.collisionResponse&&e.collisionResponse&&n.collisionResponse&&i.collisionResponse;const c=this.currentContactMaterial;a.restitution=c.restitution,a.setSpookParams(c.contactEquationStiffness,c.contactEquationRelaxation,this.world.dt);const l=n.material||t.material,h=i.material||e.material;return l&&h&&l.restitution>=0&&h.restitution>=0&&(a.restitution=l.restitution*h.restitution),a.si=s||n,a.sj=r||i,a}createFrictionEquationsFromContact(t,e){const n=t.bi,i=t.bj,s=t.si,r=t.sj,a=this.world,c=this.currentContactMaterial;let l=c.friction;const h=s.material||n.material,d=r.material||i.material;if(h&&d&&h.friction>=0&&d.friction>=0&&(l=h.friction*d.friction),l>0){const u=l*(a.frictionGravity||a.gravity).length();let f=n.invMass+i.invMass;f>0&&(f=1/f);const g=this.frictionEquationPool,v=g.length?g.pop():new pl(n,i,u*f),m=g.length?g.pop():new pl(n,i,u*f);return v.bi=m.bi=n,v.bj=m.bj=i,v.minForce=m.minForce=-u*f,v.maxForce=m.maxForce=u*f,v.ri.copy(t.ri),v.rj.copy(t.rj),m.ri.copy(t.ri),m.rj.copy(t.rj),t.ni.tangents(v.t,m.t),v.setSpookParams(c.frictionEquationStiffness,c.frictionEquationRelaxation,a.dt),m.setSpookParams(c.frictionEquationStiffness,c.frictionEquationRelaxation,a.dt),v.enabled=m.enabled=t.enabled,e.push(v,m),!0}return!1}createFrictionFromAverage(t){let e=this.result[this.result.length-1];if(!this.createFrictionEquationsFromContact(e,this.frictionResult)||t===1)return;const n=this.frictionResult[this.frictionResult.length-2],i=this.frictionResult[this.frictionResult.length-1];ai.setZero(),Fi.setZero(),Oi.setZero();const s=e.bi;e.bj;for(let a=0;a!==t;a++)e=this.result[this.result.length-1-a],e.bi!==s?(ai.vadd(e.ni,ai),Fi.vadd(e.ri,Fi),Oi.vadd(e.rj,Oi)):(ai.vsub(e.ni,ai),Fi.vadd(e.rj,Fi),Oi.vadd(e.ri,Oi));const r=1/t;Fi.scale(r,n.ri),Oi.scale(r,n.rj),i.ri.copy(n.ri),i.rj.copy(n.rj),ai.normalize(),ai.tangents(n.t,i.t)}getContacts(t,e,n,i,s,r,a){this.contactPointPool=s,this.frictionEquationPool=a,this.result=i,this.frictionResult=r;const c=Dv,l=Nv,h=Lv,d=Iv;for(let u=0,f=t.length;u!==f;u++){const g=t[u],v=e[u];let m=null;g.material&&v.material&&(m=n.getContactMaterial(g.material,v.material)||null);const p=g.type&vt.KINEMATIC&&v.type&vt.STATIC||g.type&vt.STATIC&&v.type&vt.KINEMATIC||g.type&vt.KINEMATIC&&v.type&vt.KINEMATIC;for(let x=0;x<g.shapes.length;x++){g.quaternion.mult(g.shapeOrientations[x],c),g.quaternion.vmult(g.shapeOffsets[x],h),h.vadd(g.position,h);const y=g.shapes[x];for(let _=0;_<v.shapes.length;_++){v.quaternion.mult(v.shapeOrientations[_],l),v.quaternion.vmult(v.shapeOffsets[_],d),d.vadd(v.position,d);const C=v.shapes[_];if(!(y.collisionFilterMask&C.collisionFilterGroup&&C.collisionFilterMask&y.collisionFilterGroup)||h.distanceTo(d)>y.boundingSphereRadius+C.boundingSphereRadius)continue;let E=null;y.material&&C.material&&(E=n.getContactMaterial(y.material,C.material)||null),this.currentContactMaterial=E||m||n.defaultContactMaterial;const A=y.type|C.type,R=this[A];if(R){let w=!1;y.type<C.type?w=R.call(this,y,C,h,d,c,l,g,v,y,C,p):w=R.call(this,C,y,d,h,l,c,v,g,y,C,p),w&&p&&(n.shapeOverlapKeeper.set(y.id,C.id),n.bodyOverlapKeeper.set(g.id,v.id))}}}}}sphereSphere(t,e,n,i,s,r,a,c,l,h,d){if(d)return n.distanceSquared(i)<(t.radius+e.radius)**2;const u=this.createContactEquation(a,c,t,e,l,h);i.vsub(n,u.ni),u.ni.normalize(),u.ri.copy(u.ni),u.rj.copy(u.ni),u.ri.scale(t.radius,u.ri),u.rj.scale(-e.radius,u.rj),u.ri.vadd(n,u.ri),u.ri.vsub(a.position,u.ri),u.rj.vadd(i,u.rj),u.rj.vsub(c.position,u.rj),this.result.push(u),this.createFrictionEquationsFromContact(u,this.frictionResult)}spherePlane(t,e,n,i,s,r,a,c,l,h,d){const u=this.createContactEquation(a,c,t,e,l,h);if(u.ni.set(0,0,1),r.vmult(u.ni,u.ni),u.ni.negate(u.ni),u.ni.normalize(),u.ni.scale(t.radius,u.ri),n.vsub(i,vo),u.ni.scale(u.ni.dot(vo),ml),vo.vsub(ml,u.rj),-vo.dot(u.ni)<=t.radius){if(d)return!0;const f=u.ri,g=u.rj;f.vadd(n,f),f.vsub(a.position,f),g.vadd(i,g),g.vsub(c.position,g),this.result.push(u),this.createFrictionEquationsFromContact(u,this.frictionResult)}}boxBox(t,e,n,i,s,r,a,c,l,h,d){return t.convexPolyhedronRepresentation.material=t.material,e.convexPolyhedronRepresentation.material=e.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,e.convexPolyhedronRepresentation.collisionResponse=e.collisionResponse,this.convexConvex(t.convexPolyhedronRepresentation,e.convexPolyhedronRepresentation,n,i,s,r,a,c,t,e,d)}sphereBox(t,e,n,i,s,r,a,c,l,h,d){const u=this.v3pool,f=rx;n.vsub(i,xo),e.getSideNormals(f,r);const g=t.radius;let v=!1;const m=cx,p=lx,x=hx;let y=null,_=0,C=0,E=0,A=null;for(let N=0,W=f.length;N!==W&&v===!1;N++){const U=ix;U.copy(f[N]);const j=U.length();U.normalize();const rt=xo.dot(U);if(rt<j+g&&rt>0){const ut=sx,st=ox;ut.copy(f[(N+1)%3]),st.copy(f[(N+2)%3]);const Gt=ut.length(),K=st.length();ut.normalize(),st.normalize();const J=xo.dot(ut),ot=xo.dot(st);if(J<Gt&&J>-Gt&&ot<K&&ot>-K){const it=Math.abs(rt-j-g);if((A===null||it<A)&&(A=it,C=J,E=ot,y=j,m.copy(U),p.copy(ut),x.copy(st),_++,d))return!0}}}if(_){v=!0;const N=this.createContactEquation(a,c,t,e,l,h);m.scale(-g,N.ri),N.ni.copy(m),N.ni.negate(N.ni),m.scale(y,m),p.scale(C,p),m.vadd(p,m),x.scale(E,x),m.vadd(x,N.rj),N.ri.vadd(n,N.ri),N.ri.vsub(a.position,N.ri),N.rj.vadd(i,N.rj),N.rj.vsub(c.position,N.rj),this.result.push(N),this.createFrictionEquationsFromContact(N,this.frictionResult)}let R=u.get();const w=ax;for(let N=0;N!==2&&!v;N++)for(let W=0;W!==2&&!v;W++)for(let U=0;U!==2&&!v;U++)if(R.set(0,0,0),N?R.vadd(f[0],R):R.vsub(f[0],R),W?R.vadd(f[1],R):R.vsub(f[1],R),U?R.vadd(f[2],R):R.vsub(f[2],R),i.vadd(R,w),w.vsub(n,w),w.lengthSquared()<g*g){if(d)return!0;v=!0;const j=this.createContactEquation(a,c,t,e,l,h);j.ri.copy(w),j.ri.normalize(),j.ni.copy(j.ri),j.ri.scale(g,j.ri),j.rj.copy(R),j.ri.vadd(n,j.ri),j.ri.vsub(a.position,j.ri),j.rj.vadd(i,j.rj),j.rj.vsub(c.position,j.rj),this.result.push(j),this.createFrictionEquationsFromContact(j,this.frictionResult)}u.release(R),R=null;const S=u.get(),L=u.get(),O=u.get(),I=u.get(),B=u.get(),k=f.length;for(let N=0;N!==k&&!v;N++)for(let W=0;W!==k&&!v;W++)if(N%3!==W%3){f[W].cross(f[N],S),S.normalize(),f[N].vadd(f[W],L),O.copy(n),O.vsub(L,O),O.vsub(i,O);const U=O.dot(S);S.scale(U,I);let j=0;for(;j===N%3||j===W%3;)j++;B.copy(n),B.vsub(I,B),B.vsub(L,B),B.vsub(i,B);const rt=Math.abs(U),ut=B.length();if(rt<f[j].length()&&ut<g){if(d)return!0;v=!0;const st=this.createContactEquation(a,c,t,e,l,h);L.vadd(I,st.rj),st.rj.copy(st.rj),B.negate(st.ni),st.ni.normalize(),st.ri.copy(st.rj),st.ri.vadd(i,st.ri),st.ri.vsub(n,st.ri),st.ri.normalize(),st.ri.scale(g,st.ri),st.ri.vadd(n,st.ri),st.ri.vsub(a.position,st.ri),st.rj.vadd(i,st.rj),st.rj.vsub(c.position,st.rj),this.result.push(st),this.createFrictionEquationsFromContact(st,this.frictionResult)}}u.release(S,L,O,I,B)}planeBox(t,e,n,i,s,r,a,c,l,h,d){return e.convexPolyhedronRepresentation.material=e.material,e.convexPolyhedronRepresentation.collisionResponse=e.collisionResponse,e.convexPolyhedronRepresentation.id=e.id,this.planeConvex(t,e.convexPolyhedronRepresentation,n,i,s,r,a,c,t,e,d)}convexConvex(t,e,n,i,s,r,a,c,l,h,d,u,f){const g=Ex;if(!(n.distanceTo(i)>t.boundingSphereRadius+e.boundingSphereRadius)&&t.findSeparatingAxis(e,n,s,i,r,g,u,f)){const v=[],m=Tx;t.clipAgainstHull(n,s,e,i,r,g,-100,100,v);let p=0;for(let x=0;x!==v.length;x++){if(d)return!0;const y=this.createContactEquation(a,c,t,e,l,h),_=y.ri,C=y.rj;g.negate(y.ni),v[x].normal.negate(m),m.scale(v[x].depth,m),v[x].point.vadd(m,_),C.copy(v[x].point),_.vsub(n,_),C.vsub(i,C),_.vadd(n,_),_.vsub(a.position,_),C.vadd(i,C),C.vsub(c.position,C),this.result.push(y),p++,this.enableFrictionReduction||this.createFrictionEquationsFromContact(y,this.frictionResult)}this.enableFrictionReduction&&p&&this.createFrictionFromAverage(p)}}sphereConvex(t,e,n,i,s,r,a,c,l,h,d){const u=this.v3pool;n.vsub(i,ux);const f=e.faceNormals,g=e.faces,v=e.vertices,m=t.radius;let p=!1;for(let x=0;x!==v.length;x++){const y=v[x],_=mx;r.vmult(y,_),i.vadd(_,_);const C=px;if(_.vsub(n,C),C.lengthSquared()<m*m){if(d)return!0;p=!0;const E=this.createContactEquation(a,c,t,e,l,h);E.ri.copy(C),E.ri.normalize(),E.ni.copy(E.ri),E.ri.scale(m,E.ri),_.vsub(i,E.rj),E.ri.vadd(n,E.ri),E.ri.vsub(a.position,E.ri),E.rj.vadd(i,E.rj),E.rj.vsub(c.position,E.rj),this.result.push(E),this.createFrictionEquationsFromContact(E,this.frictionResult);return}}for(let x=0,y=g.length;x!==y&&p===!1;x++){const _=f[x],C=g[x],E=gx;r.vmult(_,E);const A=vx;r.vmult(v[C[0]],A),A.vadd(i,A);const R=xx;E.scale(-m,R),n.vadd(R,R);const w=_x;R.vsub(A,w);const S=w.dot(E),L=yx;if(n.vsub(A,L),S<0&&L.dot(E)>0){const O=[];for(let I=0,B=C.length;I!==B;I++){const k=u.get();r.vmult(v[C[I]],k),i.vadd(k,k),O.push(k)}if(nx(O,E,n)){if(d)return!0;p=!0;const I=this.createContactEquation(a,c,t,e,l,h);E.scale(-m,I.ri),E.negate(I.ni);const B=u.get();E.scale(-S,B);const k=u.get();E.scale(-m,k),n.vsub(i,I.rj),I.rj.vadd(k,I.rj),I.rj.vadd(B,I.rj),I.rj.vadd(i,I.rj),I.rj.vsub(c.position,I.rj),I.ri.vadd(n,I.ri),I.ri.vsub(a.position,I.ri),u.release(B),u.release(k),this.result.push(I),this.createFrictionEquationsFromContact(I,this.frictionResult);for(let N=0,W=O.length;N!==W;N++)u.release(O[N]);return}else for(let I=0;I!==C.length;I++){const B=u.get(),k=u.get();r.vmult(v[C[(I+1)%C.length]],B),r.vmult(v[C[(I+2)%C.length]],k),i.vadd(B,B),i.vadd(k,k);const N=dx;k.vsub(B,N);const W=fx;N.unit(W);const U=u.get(),j=u.get();n.vsub(B,j);const rt=j.dot(W);W.scale(rt,U),U.vadd(B,U);const ut=u.get();if(U.vsub(n,ut),rt>0&&rt*rt<N.lengthSquared()&&ut.lengthSquared()<m*m){if(d)return!0;const st=this.createContactEquation(a,c,t,e,l,h);U.vsub(i,st.rj),U.vsub(n,st.ni),st.ni.normalize(),st.ni.scale(m,st.ri),st.rj.vadd(i,st.rj),st.rj.vsub(c.position,st.rj),st.ri.vadd(n,st.ri),st.ri.vsub(a.position,st.ri),this.result.push(st),this.createFrictionEquationsFromContact(st,this.frictionResult);for(let Gt=0,K=O.length;Gt!==K;Gt++)u.release(O[Gt]);u.release(B),u.release(k),u.release(U),u.release(ut),u.release(j);return}u.release(B),u.release(k),u.release(U),u.release(ut),u.release(j)}for(let I=0,B=O.length;I!==B;I++)u.release(O[I])}}}planeConvex(t,e,n,i,s,r,a,c,l,h,d){const u=Sx,f=Mx;f.set(0,0,1),s.vmult(f,f);let g=0;const v=wx;for(let m=0;m!==e.vertices.length;m++)if(u.copy(e.vertices[m]),r.vmult(u,u),i.vadd(u,u),u.vsub(n,v),f.dot(v)<=0){if(d)return!0;const x=this.createContactEquation(a,c,t,e,l,h),y=bx;f.scale(f.dot(v),y),u.vsub(y,y),y.vsub(n,x.ri),x.ni.copy(f),u.vsub(i,x.rj),x.ri.vadd(n,x.ri),x.ri.vsub(a.position,x.ri),x.rj.vadd(i,x.rj),x.rj.vsub(c.position,x.rj),this.result.push(x),g++,this.enableFrictionReduction||this.createFrictionEquationsFromContact(x,this.frictionResult)}this.enableFrictionReduction&&g&&this.createFrictionFromAverage(g)}boxConvex(t,e,n,i,s,r,a,c,l,h,d){return t.convexPolyhedronRepresentation.material=t.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,this.convexConvex(t.convexPolyhedronRepresentation,e,n,i,s,r,a,c,t,e,d)}sphereHeightfield(t,e,n,i,s,r,a,c,l,h,d){const u=e.data,f=t.radius,g=e.elementSize,v=Ox,m=Fx;ee.pointToLocalFrame(i,r,n,m);let p=Math.floor((m.x-f)/g)-1,x=Math.ceil((m.x+f)/g)+1,y=Math.floor((m.y-f)/g)-1,_=Math.ceil((m.y+f)/g)+1;if(x<0||_<0||p>u.length||y>u[0].length)return;p<0&&(p=0),x<0&&(x=0),y<0&&(y=0),_<0&&(_=0),p>=u.length&&(p=u.length-1),x>=u.length&&(x=u.length-1),_>=u[0].length&&(_=u[0].length-1),y>=u[0].length&&(y=u[0].length-1);const C=[];e.getRectMinMax(p,y,x,_,C);const E=C[0],A=C[1];if(m.z-f>A||m.z+f<E)return;const R=this.result;for(let w=p;w<x;w++)for(let S=y;S<_;S++){const L=R.length;let O=!1;if(e.getConvexTrianglePillar(w,S,!1),ee.pointToWorldFrame(i,r,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(O=this.sphereConvex(t,e.pillarConvex,n,v,s,r,a,c,t,e,d)),d&&O||(e.getConvexTrianglePillar(w,S,!0),ee.pointToWorldFrame(i,r,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(O=this.sphereConvex(t,e.pillarConvex,n,v,s,r,a,c,t,e,d)),d&&O))return!0;if(R.length-L>2)return}}boxHeightfield(t,e,n,i,s,r,a,c,l,h,d){return t.convexPolyhedronRepresentation.material=t.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,this.convexHeightfield(t.convexPolyhedronRepresentation,e,n,i,s,r,a,c,t,e,d)}convexHeightfield(t,e,n,i,s,r,a,c,l,h,d){const u=e.data,f=e.elementSize,g=t.boundingSphereRadius,v=Ux,m=Bx,p=Nx;ee.pointToLocalFrame(i,r,n,p);let x=Math.floor((p.x-g)/f)-1,y=Math.ceil((p.x+g)/f)+1,_=Math.floor((p.y-g)/f)-1,C=Math.ceil((p.y+g)/f)+1;if(y<0||C<0||x>u.length||_>u[0].length)return;x<0&&(x=0),y<0&&(y=0),_<0&&(_=0),C<0&&(C=0),x>=u.length&&(x=u.length-1),y>=u.length&&(y=u.length-1),C>=u[0].length&&(C=u[0].length-1),_>=u[0].length&&(_=u[0].length-1);const E=[];e.getRectMinMax(x,_,y,C,E);const A=E[0],R=E[1];if(!(p.z-g>R||p.z+g<A))for(let w=x;w<y;w++)for(let S=_;S<C;S++){let L=!1;if(e.getConvexTrianglePillar(w,S,!1),ee.pointToWorldFrame(i,r,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(L=this.convexConvex(t,e.pillarConvex,n,v,s,r,a,c,null,null,d,m,null)),d&&L||(e.getConvexTrianglePillar(w,S,!0),ee.pointToWorldFrame(i,r,e.pillarOffset,v),n.distanceTo(v)<e.pillarConvex.boundingSphereRadius+t.boundingSphereRadius&&(L=this.convexConvex(t,e.pillarConvex,n,v,s,r,a,c,null,null,d,m,null)),d&&L))return!0}}sphereParticle(t,e,n,i,s,r,a,c,l,h,d){const u=Px;if(u.set(0,0,1),i.vsub(n,u),u.lengthSquared()<=t.radius*t.radius){if(d)return!0;const g=this.createContactEquation(c,a,e,t,l,h);u.normalize(),g.rj.copy(u),g.rj.scale(t.radius,g.rj),g.ni.copy(u),g.ni.negate(g.ni),g.ri.set(0,0,0),this.result.push(g),this.createFrictionEquationsFromContact(g,this.frictionResult)}}planeParticle(t,e,n,i,s,r,a,c,l,h,d){const u=Ax;u.set(0,0,1),a.quaternion.vmult(u,u);const f=Cx;if(i.vsub(a.position,f),u.dot(f)<=0){if(d)return!0;const v=this.createContactEquation(c,a,e,t,l,h);v.ni.copy(u),v.ni.negate(v.ni),v.ri.set(0,0,0);const m=Rx;u.scale(u.dot(i),m),i.vsub(m,m),v.rj.copy(m),this.result.push(v),this.createFrictionEquationsFromContact(v,this.frictionResult)}}boxParticle(t,e,n,i,s,r,a,c,l,h,d){return t.convexPolyhedronRepresentation.material=t.material,t.convexPolyhedronRepresentation.collisionResponse=t.collisionResponse,this.convexParticle(t.convexPolyhedronRepresentation,e,n,i,s,r,a,c,t,e,d)}convexParticle(t,e,n,i,s,r,a,c,l,h,d){let u=-1;const f=Ix,g=Dx;let v=null;const m=Lx;if(m.copy(i),m.vsub(n,m),s.conjugate(gl),gl.vmult(m,m),t.pointIsInside(m)){t.worldVerticesNeedsUpdate&&t.computeWorldVertices(n,s),t.worldFaceNormalsNeedsUpdate&&t.computeWorldFaceNormals(s);for(let p=0,x=t.faces.length;p!==x;p++){const y=[t.worldVertices[t.faces[p][0]]],_=t.worldFaceNormals[p];i.vsub(y[0],vl);const C=-_.dot(vl);if(v===null||Math.abs(C)<Math.abs(v)){if(d)return!0;v=C,u=p,f.copy(_)}}if(u!==-1){const p=this.createContactEquation(c,a,e,t,l,h);f.scale(v,g),g.vadd(i,g),g.vsub(n,g),p.rj.copy(g),f.negate(p.ni),p.ri.set(0,0,0);const x=p.ri,y=p.rj;x.vadd(i,x),x.vsub(c.position,x),y.vadd(n,y),y.vsub(a.position,y),this.result.push(p),this.createFrictionEquationsFromContact(p,this.frictionResult)}else console.warn("Point found inside convex, but did not find penetrating face!")}}heightfieldCylinder(t,e,n,i,s,r,a,c,l,h,d){return this.convexHeightfield(e,t,i,n,r,s,c,a,l,h,d)}particleCylinder(t,e,n,i,s,r,a,c,l,h,d){return this.convexParticle(e,t,i,n,r,s,c,a,l,h,d)}sphereTrimesh(t,e,n,i,s,r,a,c,l,h,d){const u=Hv,f=Vv,g=Wv,v=qv,m=Xv,p=Yv,x=Zv,y=Gv,_=zv,C=Jv;ee.pointToLocalFrame(i,r,n,m);const E=t.radius;x.lowerBound.set(m.x-E,m.y-E,m.z-E),x.upperBound.set(m.x+E,m.y+E,m.z+E),e.getTrianglesInAABB(x,C);const A=kv,R=t.radius*t.radius;for(let I=0;I<C.length;I++)for(let B=0;B<3;B++)if(e.getVertex(e.indices[C[I]*3+B],A),A.vsub(m,_),_.lengthSquared()<=R){if(y.copy(A),ee.pointToWorldFrame(i,r,y,A),A.vsub(n,_),d)return!0;let k=this.createContactEquation(a,c,t,e,l,h);k.ni.copy(_),k.ni.normalize(),k.ri.copy(k.ni),k.ri.scale(t.radius,k.ri),k.ri.vadd(n,k.ri),k.ri.vsub(a.position,k.ri),k.rj.copy(A),k.rj.vsub(c.position,k.rj),this.result.push(k),this.createFrictionEquationsFromContact(k,this.frictionResult)}for(let I=0;I<C.length;I++)for(let B=0;B<3;B++){e.getVertex(e.indices[C[I]*3+B],u),e.getVertex(e.indices[C[I]*3+(B+1)%3],f),f.vsub(u,g),m.vsub(f,p);const k=p.dot(g);m.vsub(u,p);let N=p.dot(g);if(N>0&&k<0&&(m.vsub(u,p),v.copy(g),v.normalize(),N=p.dot(v),v.scale(N,p),p.vadd(u,p),p.distanceTo(m)<t.radius)){if(d)return!0;const U=this.createContactEquation(a,c,t,e,l,h);p.vsub(m,U.ni),U.ni.normalize(),U.ni.scale(t.radius,U.ri),U.ri.vadd(n,U.ri),U.ri.vsub(a.position,U.ri),ee.pointToWorldFrame(i,r,p,p),p.vsub(c.position,U.rj),ee.vectorToWorldFrame(r,U.ni,U.ni),ee.vectorToWorldFrame(r,U.ri,U.ri),this.result.push(U),this.createFrictionEquationsFromContact(U,this.frictionResult)}}const w=$v,S=jv,L=Kv,O=Ov;for(let I=0,B=C.length;I!==B;I++){e.getTriangleVertices(C[I],w,S,L),e.getNormal(C[I],O),m.vsub(w,p);let k=p.dot(O);if(O.scale(k,p),m.vsub(p,p),k=p.distanceTo(m),we.pointInTriangle(p,w,S,L)&&k<t.radius){if(d)return!0;let N=this.createContactEquation(a,c,t,e,l,h);p.vsub(m,N.ni),N.ni.normalize(),N.ni.scale(t.radius,N.ri),N.ri.vadd(n,N.ri),N.ri.vsub(a.position,N.ri),ee.pointToWorldFrame(i,r,p,p),p.vsub(c.position,N.rj),ee.vectorToWorldFrame(r,N.ni,N.ni),ee.vectorToWorldFrame(r,N.ri,N.ri),this.result.push(N),this.createFrictionEquationsFromContact(N,this.frictionResult)}}C.length=0}planeTrimesh(t,e,n,i,s,r,a,c,l,h,d){const u=new M,f=Uv;f.set(0,0,1),s.vmult(f,f);for(let g=0;g<e.vertices.length/3;g++){e.getVertex(g,u);const v=new M;v.copy(u),ee.pointToWorldFrame(i,r,v,u);const m=Bv;if(u.vsub(n,m),f.dot(m)<=0){if(d)return!0;const x=this.createContactEquation(a,c,t,e,l,h);x.ni.copy(f);const y=Fv;f.scale(m.dot(f),y),u.vsub(y,y),x.ri.copy(y),x.ri.vsub(a.position,x.ri),x.rj.copy(u),x.rj.vsub(c.position,x.rj),this.result.push(x),this.createFrictionEquationsFromContact(x,this.frictionResult)}}}}const ai=new M,Fi=new M,Oi=new M,Lv=new M,Iv=new M,Dv=new be,Nv=new be,Uv=new M,Bv=new M,Fv=new M,Ov=new M,zv=new M;new M;const kv=new M,Gv=new M,Hv=new M,Vv=new M,Wv=new M,qv=new M,Xv=new M,Yv=new M,$v=new M,jv=new M,Kv=new M,Zv=new $e,Jv=[],vo=new M,ml=new M,Qv=new M,tx=new M,ex=new M;function nx(o,t,e){let n=null;const i=o.length;for(let s=0;s!==i;s++){const r=o[s],a=Qv;o[(s+1)%i].vsub(r,a);const c=tx;a.cross(t,c);const l=ex;e.vsub(r,l);const h=c.dot(l);if(n===null||h>0&&n===!0||h<=0&&n===!1){n===null&&(n=h>0);continue}else return!1}return!0}const xo=new M,ix=new M,sx=new M,ox=new M,rx=[new M,new M,new M,new M,new M,new M],ax=new M,cx=new M,lx=new M,hx=new M,ux=new M,dx=new M,fx=new M,px=new M,mx=new M,gx=new M,vx=new M,xx=new M,_x=new M,yx=new M;new M;new M;const Sx=new M,Mx=new M,wx=new M,bx=new M,Ex=new M,Tx=new M,Ax=new M,Cx=new M,Rx=new M,Px=new M,gl=new be,Lx=new M;new M;const Ix=new M,vl=new M,Dx=new M,Nx=new M,Ux=new M,Bx=[0],Fx=new M,Ox=new M;class xl{constructor(){this.current=[],this.previous=[]}getKey(t,e){if(e<t){const n=e;e=t,t=n}return t<<16|e}set(t,e){const n=this.getKey(t,e),i=this.current;let s=0;for(;n>i[s];)s++;if(n!==i[s]){for(let r=i.length-1;r>=s;r--)i[r+1]=i[r];i[s]=n}}tick(){const t=this.current;this.current=this.previous,this.previous=t,this.current.length=0}getDiff(t,e){const n=this.current,i=this.previous,s=n.length,r=i.length;let a=0;for(let c=0;c<s;c++){let l=!1;const h=n[c];for(;h>i[a];)a++;l=h===i[a],l||_l(t,h)}a=0;for(let c=0;c<r;c++){let l=!1;const h=i[c];for(;h>n[a];)a++;l=n[a]===h,l||_l(e,h)}}}function _l(o,t){o.push((t&4294901760)>>16,t&65535)}const Ar=(o,t)=>o<t?`${o}-${t}`:`${t}-${o}`;class zx{constructor(){this.data={keys:[]}}get(t,e){const n=Ar(t,e);return this.data[n]}set(t,e,n){const i=Ar(t,e);this.get(t,e)||this.data.keys.push(i),this.data[i]=n}delete(t,e){const n=Ar(t,e),i=this.data.keys.indexOf(n);i!==-1&&this.data.keys.splice(i,1),delete this.data[n]}reset(){const t=this.data,e=t.keys;for(;e.length>0;){const n=e.pop();delete t[n]}}}class kx extends Sh{constructor(t){t===void 0&&(t={}),super(),this.dt=-1,this.allowSleep=!!t.allowSleep,this.contacts=[],this.frictionEquations=[],this.quatNormalizeSkip=t.quatNormalizeSkip!==void 0?t.quatNormalizeSkip:0,this.quatNormalizeFast=t.quatNormalizeFast!==void 0?t.quatNormalizeFast:!1,this.time=0,this.stepnumber=0,this.default_dt=1/60,this.nextId=0,this.gravity=new M,t.gravity&&this.gravity.copy(t.gravity),t.frictionGravity&&(this.frictionGravity=new M,this.frictionGravity.copy(t.frictionGravity)),this.broadphase=t.broadphase!==void 0?t.broadphase:new $0,this.bodies=[],this.hasActiveBodies=!1,this.solver=t.solver!==void 0?t.solver:new bv,this.constraints=[],this.narrowphase=new Pv(this),this.collisionMatrix=new sl,this.collisionMatrixPrevious=new sl,this.bodyOverlapKeeper=new xl,this.shapeOverlapKeeper=new xl,this.contactmaterials=[],this.contactMaterialTable=new zx,this.defaultMaterial=new Qi("default"),this.defaultContactMaterial=new Bs(this.defaultMaterial,this.defaultMaterial,{friction:.3,restitution:0}),this.doProfiling=!1,this.profile={solve:0,makeContactConstraints:0,broadphase:0,integrate:0,narrowphase:0},this.accumulator=0,this.subsystems=[],this.addBodyEvent={type:"addBody",body:null},this.removeBodyEvent={type:"removeBody",body:null},this.idToBodyMap={},this.broadphase.setWorld(this)}getContactMaterial(t,e){return this.contactMaterialTable.get(t.id,e.id)}collisionMatrixTick(){const t=this.collisionMatrixPrevious;this.collisionMatrixPrevious=this.collisionMatrix,this.collisionMatrix=t,this.collisionMatrix.reset(),this.bodyOverlapKeeper.tick(),this.shapeOverlapKeeper.tick()}addConstraint(t){this.constraints.push(t)}removeConstraint(t){const e=this.constraints.indexOf(t);e!==-1&&this.constraints.splice(e,1)}rayTest(t,e,n){n instanceof Uo?this.raycastClosest(t,e,{skipBackfaces:!0},n):this.raycastAll(t,e,{skipBackfaces:!0},n)}raycastAll(t,e,n,i){return n===void 0&&(n={}),n.mode=we.ALL,n.from=t,n.to=e,n.callback=i,Cr.intersectWorld(this,n)}raycastAny(t,e,n,i){return n===void 0&&(n={}),n.mode=we.ANY,n.from=t,n.to=e,n.result=i,Cr.intersectWorld(this,n)}raycastClosest(t,e,n,i){return n===void 0&&(n={}),n.mode=we.CLOSEST,n.from=t,n.to=e,n.result=i,Cr.intersectWorld(this,n)}addBody(t){this.bodies.includes(t)||(t.index=this.bodies.length,this.bodies.push(t),t.world=this,t.initPosition.copy(t.position),t.initVelocity.copy(t.velocity),t.timeLastSleepy=this.time,t instanceof vt&&(t.initAngularVelocity.copy(t.angularVelocity),t.initQuaternion.copy(t.quaternion)),this.collisionMatrix.setNumObjects(this.bodies.length),this.addBodyEvent.body=t,this.idToBodyMap[t.id]=t,this.dispatchEvent(this.addBodyEvent))}removeBody(t){t.world=null;const e=this.bodies.length-1,n=this.bodies,i=n.indexOf(t);if(i!==-1){n.splice(i,1);for(let s=0;s!==n.length;s++)n[s].index=s;this.collisionMatrix.setNumObjects(e),this.removeBodyEvent.body=t,delete this.idToBodyMap[t.id],this.dispatchEvent(this.removeBodyEvent)}}getBodyById(t){return this.idToBodyMap[t]}getShapeById(t){const e=this.bodies;for(let n=0;n<e.length;n++){const i=e[n].shapes;for(let s=0;s<i.length;s++){const r=i[s];if(r.id===t)return r}}return null}addContactMaterial(t){this.contactmaterials.push(t),this.contactMaterialTable.set(t.materials[0].id,t.materials[1].id,t)}removeContactMaterial(t){const e=this.contactmaterials.indexOf(t);e!==-1&&(this.contactmaterials.splice(e,1),this.contactMaterialTable.delete(t.materials[0].id,t.materials[1].id))}fixedStep(t,e){t===void 0&&(t=1/60),e===void 0&&(e=10);const n=Ee.now()/1e3;if(!this.lastCallTime)this.step(t,void 0,e);else{const i=n-this.lastCallTime;this.step(t,i,e)}this.lastCallTime=n}step(t,e,n){if(n===void 0&&(n=10),e===void 0)this.internalStep(t),this.time+=t;else{this.accumulator+=e;const i=Ee.now();let s=0;for(;this.accumulator>=t&&s<n&&(this.internalStep(t),this.accumulator-=t,s++,!(Ee.now()-i>t*1e3)););this.accumulator=this.accumulator%t;const r=this.accumulator/t;for(let a=0;a!==this.bodies.length;a++){const c=this.bodies[a];c.previousPosition.lerp(c.position,r,c.interpolatedPosition),c.previousQuaternion.slerp(c.quaternion,r,c.interpolatedQuaternion),c.previousQuaternion.normalize()}this.time+=e}}internalStep(t){this.dt=t;const e=this.contacts,n=qx,i=Xx,s=this.bodies.length,r=this.bodies,a=this.solver,c=this.gravity,l=this.doProfiling,h=this.profile,d=vt.DYNAMIC;let u=-1/0;const f=this.constraints,g=Wx;c.length();const v=c.x,m=c.y,p=c.z;let x=0;for(l&&(u=Ee.now()),x=0;x!==s;x++){const I=r[x];if(I.type===d){const B=I.force,k=I.mass;B.x+=k*v,B.y+=k*m,B.z+=k*p}}for(let I=0,B=this.subsystems.length;I!==B;I++)this.subsystems[I].update();l&&(u=Ee.now()),n.length=0,i.length=0,this.broadphase.collisionPairs(this,n,i),l&&(h.broadphase=Ee.now()-u);let y=f.length;for(x=0;x!==y;x++){const I=f[x];if(!I.collideConnected)for(let B=n.length-1;B>=0;B-=1)(I.bodyA===n[B]&&I.bodyB===i[B]||I.bodyB===n[B]&&I.bodyA===i[B])&&(n.splice(B,1),i.splice(B,1))}this.collisionMatrixTick(),l&&(u=Ee.now());const _=Vx,C=e.length;for(x=0;x!==C;x++)_.push(e[x]);e.length=0;const E=this.frictionEquations.length;for(x=0;x!==E;x++)g.push(this.frictionEquations[x]);for(this.frictionEquations.length=0,this.narrowphase.getContacts(n,i,this,e,_,this.frictionEquations,g),l&&(h.narrowphase=Ee.now()-u),l&&(u=Ee.now()),x=0;x<this.frictionEquations.length;x++)a.addEquation(this.frictionEquations[x]);const A=e.length;for(let I=0;I!==A;I++){const B=e[I],k=B.bi,N=B.bj,W=B.si,U=B.sj;let j;if(k.material&&N.material?j=this.getContactMaterial(k.material,N.material)||this.defaultContactMaterial:j=this.defaultContactMaterial,j.friction,k.material&&N.material&&(k.material.friction>=0&&N.material.friction>=0&&k.material.friction*N.material.friction,k.material.restitution>=0&&N.material.restitution>=0&&(B.restitution=k.material.restitution*N.material.restitution)),a.addEquation(B),k.allowSleep&&k.type===vt.DYNAMIC&&k.sleepState===vt.SLEEPING&&N.sleepState===vt.AWAKE&&N.type!==vt.STATIC){const rt=N.velocity.lengthSquared()+N.angularVelocity.lengthSquared(),ut=N.sleepSpeedLimit**2;rt>=ut*2&&(k.wakeUpAfterNarrowphase=!0)}if(N.allowSleep&&N.type===vt.DYNAMIC&&N.sleepState===vt.SLEEPING&&k.sleepState===vt.AWAKE&&k.type!==vt.STATIC){const rt=k.velocity.lengthSquared()+k.angularVelocity.lengthSquared(),ut=k.sleepSpeedLimit**2;rt>=ut*2&&(N.wakeUpAfterNarrowphase=!0)}this.collisionMatrix.set(k,N,!0),this.collisionMatrixPrevious.get(k,N)||(vs.body=N,vs.contact=B,k.dispatchEvent(vs),vs.body=k,N.dispatchEvent(vs)),this.bodyOverlapKeeper.set(k.id,N.id),this.shapeOverlapKeeper.set(W.id,U.id)}for(this.emitContactEvents(),l&&(h.makeContactConstraints=Ee.now()-u,u=Ee.now()),x=0;x!==s;x++){const I=r[x];I.wakeUpAfterNarrowphase&&(I.wakeUp(),I.wakeUpAfterNarrowphase=!1)}for(y=f.length,x=0;x!==y;x++){const I=f[x];I.update();for(let B=0,k=I.equations.length;B!==k;B++){const N=I.equations[B];a.addEquation(N)}}a.solve(t,this),l&&(h.solve=Ee.now()-u),a.removeAllEquations();const R=Math.pow;for(x=0;x!==s;x++){const I=r[x];if(I.type&d){const B=R(1-I.linearDamping,t),k=I.velocity;k.scale(B,k);const N=I.angularVelocity;if(N){const W=R(1-I.angularDamping,t);N.scale(W,N)}}}this.dispatchEvent(Hx),l&&(u=Ee.now());const S=this.stepnumber%(this.quatNormalizeSkip+1)===0,L=this.quatNormalizeFast;for(x=0;x!==s;x++)r[x].integrate(t,S,L);this.clearForces(),this.broadphase.dirty=!0,l&&(h.integrate=Ee.now()-u),this.stepnumber+=1,this.dispatchEvent(Gx);let O=!0;if(this.allowSleep)for(O=!1,x=0;x!==s;x++){const I=r[x];I.sleepTick(this.time),I.sleepState!==vt.SLEEPING&&(O=!0)}this.hasActiveBodies=O}emitContactEvents(){const t=this.hasAnyEventListener("beginContact"),e=this.hasAnyEventListener("endContact");if((t||e)&&this.bodyOverlapKeeper.getDiff(Cn,Rn),t){for(let s=0,r=Cn.length;s<r;s+=2)xs.bodyA=this.getBodyById(Cn[s]),xs.bodyB=this.getBodyById(Cn[s+1]),this.dispatchEvent(xs);xs.bodyA=xs.bodyB=null}if(e){for(let s=0,r=Rn.length;s<r;s+=2)_s.bodyA=this.getBodyById(Rn[s]),_s.bodyB=this.getBodyById(Rn[s+1]),this.dispatchEvent(_s);_s.bodyA=_s.bodyB=null}Cn.length=Rn.length=0;const n=this.hasAnyEventListener("beginShapeContact"),i=this.hasAnyEventListener("endShapeContact");if((n||i)&&this.shapeOverlapKeeper.getDiff(Cn,Rn),n){for(let s=0,r=Cn.length;s<r;s+=2){const a=this.getShapeById(Cn[s]),c=this.getShapeById(Cn[s+1]);Pn.shapeA=a,Pn.shapeB=c,a&&(Pn.bodyA=a.body),c&&(Pn.bodyB=c.body),this.dispatchEvent(Pn)}Pn.bodyA=Pn.bodyB=Pn.shapeA=Pn.shapeB=null}if(i){for(let s=0,r=Rn.length;s<r;s+=2){const a=this.getShapeById(Rn[s]),c=this.getShapeById(Rn[s+1]);Ln.shapeA=a,Ln.shapeB=c,a&&(Ln.bodyA=a.body),c&&(Ln.bodyB=c.body),this.dispatchEvent(Ln)}Ln.bodyA=Ln.bodyB=Ln.shapeA=Ln.shapeB=null}}clearForces(){const t=this.bodies,e=t.length;for(let n=0;n!==e;n++){const i=t[n];i.force,i.torque,i.force.set(0,0,0),i.torque.set(0,0,0)}}}new $e;const Cr=new we,Ee=globalThis.performance||{};if(!Ee.now){let o=Date.now();Ee.timing&&Ee.timing.navigationStart&&(o=Ee.timing.navigationStart),Ee.now=()=>Date.now()-o}new M;const Gx={type:"postStep"},Hx={type:"preStep"},vs={type:vt.COLLIDE_EVENT_NAME,body:null,contact:null},Vx=[],Wx=[],qx=[],Xx=[],Cn=[],Rn=[],xs={type:"beginContact",bodyA:null,bodyB:null},_s={type:"endContact",bodyA:null,bodyB:null},Pn={type:"beginShapeContact",bodyA:null,bodyB:null,shapeA:null,shapeB:null},Ln={type:"endShapeContact",bodyA:null,bodyB:null,shapeA:null,shapeB:null};class Yx{constructor(t,e=3.9){F(this,"targetX",0);F(this,"maxTrackHalfWidth");F(this,"pointerDown",!1);F(this,"lastPointerX",0);F(this,"keys",new Set);F(this,"enabled",!0);F(this,"onFirstGesture");this.domElement=t,this.maxTrackHalfWidth=e,this.bindEvents()}setFirstGestureCallback(t){this.onFirstGesture=t}setEnabled(t){this.enabled=t,t||(this.pointerDown=!1,this.keys.clear())}resetCenter(){this.targetX=0}getTargetX(){return this.targetX}update(t){if(!this.enabled)return;const e=9.5;let n=0;(this.keys.has("ArrowLeft")||this.keys.has("KeyA"))&&(n-=1),(this.keys.has("ArrowRight")||this.keys.has("KeyD"))&&(n+=1),n!==0&&(this.targetX=Math.max(-this.maxTrackHalfWidth,Math.min(this.maxTrackHalfWidth,this.targetX+n*e*t)))}triggerGesture(){if(this.onFirstGesture){const t=this.onFirstGesture;this.onFirstGesture=void 0,t()}}bindEvents(){this.domElement.addEventListener("touchstart",()=>this.triggerGesture(),{passive:!0}),this.domElement.addEventListener("pointerdown",e=>{if(this.triggerGesture(),!!this.enabled){this.pointerDown=!0,this.lastPointerX=e.clientX;try{this.domElement.setPointerCapture(e.pointerId)}catch{}}}),window.addEventListener("pointermove",e=>{if(!this.enabled||!this.pointerDown)return;const n=e.clientX-this.lastPointerX;this.lastPointerX=e.clientX;const i=this.domElement.clientWidth||window.innerWidth,s=this.domElement.clientHeight||window.innerHeight,r=Math.max(280,Math.min(i,s*.95)),a=this.maxTrackHalfWidth*2.4/r;this.targetX=Math.max(-this.maxTrackHalfWidth,Math.min(this.maxTrackHalfWidth,this.targetX+n*a))});const t=()=>{this.pointerDown=!1};window.addEventListener("pointerup",t),window.addEventListener("pointercancel",t),window.addEventListener("keydown",e=>{["ArrowLeft","ArrowRight","KeyA","KeyD"].includes(e.code)&&this.triggerGesture(),this.keys.add(e.code)}),window.addEventListener("keyup",e=>{this.keys.delete(e.code)})}}class $x{constructor(){F(this,"ctx",null);F(this,"userMuted",!1);F(this,"platformMuted",!1);F(this,"lastSmashAt",0);F(this,"lastShieldAt",0);F(this,"pitchScale",1);F(this,"bgmTimer",null);F(this,"bgmStep",0);F(this,"bgmNotes",[523.25,392,440,659.25,587.33,392,659.25,440,523.25,392,659.25,783.99]);document.addEventListener("visibilitychange",()=>{this.syncOutputState()})}setPitchScale(t){this.pitchScale=Math.max(.55,Math.min(1.75,t))}ensureContext(){if(this.userMuted||this.platformMuted)return null;if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return null;this.ctx=new t}return this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}unlock(){this.ensureContext()&&this.ensureMusicLoop()}ensureMusicLoop(){this.bgmTimer===null&&(this.bgmTimer=window.setInterval(()=>{if(this.isEffectiveMuted()||document.hidden)return;const t=this.ctx;if(!t||t.state!=="running")return;const e=this.bgmNotes[this.bgmStep%this.bgmNotes.length];this.bgmStep++;const n=t.currentTime,i=t.createOscillator(),s=t.createGain();i.type="sine",i.frequency.setValueAtTime(e,n),s.gain.setValueAtTime(.001,n),s.gain.linearRampToValueAtTime(.024,n+.03),s.gain.exponentialRampToValueAtTime(8e-4,n+.55),i.connect(s).connect(t.destination),i.start(n),i.stop(n+.58)},460))}setUserMuted(t){this.userMuted=t,this.syncOutputState()}setPlatformMuted(t){this.platformMuted=t,this.syncOutputState()}isEffectiveMuted(){return this.userMuted||this.platformMuted}syncOutputState(){this.ctx&&(this.isEffectiveMuted()||document.hidden?this.ctx.suspend():this.ctx.state==="suspended"&&(this.ctx.resume(),this.ensureMusicLoop()))}playCoin(){const t=this.ensureContext();if(!t)return;const e=t.currentTime,n=t.createOscillator(),i=t.createGain();n.type="sine",n.frequency.setValueAtTime(920*this.pitchScale,e),n.frequency.exponentialRampToValueAtTime(1420*this.pitchScale,e+.08),i.gain.setValueAtTime(.11,e),i.gain.exponentialRampToValueAtTime(.001,e+.14),n.connect(i).connect(t.destination),n.start(e),n.stop(e+.15)}playClonePop(){const t=this.ensureContext();if(!t)return;const e=t.currentTime,n=t.createOscillator(),i=t.createGain();n.type="triangle",n.frequency.setValueAtTime(320*this.pitchScale,e),n.frequency.exponentialRampToValueAtTime(760*this.pitchScale,e+.09),i.gain.setValueAtTime(.14,e),i.gain.exponentialRampToValueAtTime(.001,e+.12),n.connect(i).connect(t.destination),n.start(e),n.stop(e+.13)}playMutate(t){const e=this.ensureContext();if(!e)return;const n=e.currentTime,i=e.createOscillator(),s=e.createGain();i.type=t?"triangle":"sawtooth",t?(i.frequency.setValueAtTime(280*this.pitchScale,n),i.frequency.exponentialRampToValueAtTime(880*this.pitchScale,n+.18),i.frequency.exponentialRampToValueAtTime(1180*this.pitchScale,n+.28)):(i.frequency.setValueAtTime(440*this.pitchScale,n),i.frequency.exponentialRampToValueAtTime(140*this.pitchScale,n+.3)),s.gain.setValueAtTime(.15,n),s.gain.exponentialRampToValueAtTime(.001,n+.32),i.connect(s).connect(e.destination),i.start(n),i.stop(n+.34)}playBonk(){const t=this.ensureContext();if(!t)return;const e=t.currentTime,n=t.createOscillator(),i=t.createGain();n.type="square",n.frequency.setValueAtTime(220*this.pitchScale,e),n.frequency.exponentialRampToValueAtTime(520*this.pitchScale,e+.07),n.frequency.exponentialRampToValueAtTime(180*this.pitchScale,e+.18),i.gain.setValueAtTime(.13,e),i.gain.exponentialRampToValueAtTime(.001,e+.2),n.connect(i).connect(t.destination),n.start(e),n.stop(e+.21)}playLaunch(){const t=this.ensureContext();if(!t)return;const e=t.currentTime,n=t.createOscillator(),i=t.createGain();n.type="triangle",n.frequency.setValueAtTime(180,e),n.frequency.exponentialRampToValueAtTime(790,e+.42),i.gain.setValueAtTime(.14,e),i.gain.exponentialRampToValueAtTime(.001,e+.48),n.connect(i).connect(t.destination),n.start(e),n.stop(e+.5)}playSmash(t=1){const e=this.ensureContext();if(!e)return;const n=performance.now();if(n-this.lastSmashAt<55)return;this.lastSmashAt=n;const i=e.currentTime,s=e.createOscillator(),r=e.createGain();s.type="triangle";const a=(180+Math.random()*140)*this.pitchScale;s.frequency.setValueAtTime(a,i),s.frequency.exponentialRampToValueAtTime(75*this.pitchScale,i+.11),r.gain.setValueAtTime(Math.min(.18,.09*t),i),r.gain.exponentialRampToValueAtTime(.001,i+.12),s.connect(r).connect(e.destination),s.start(i),s.stop(i+.13)}playShieldDeflect(){const t=this.ensureContext();if(!t)return;const e=performance.now();if(e-this.lastShieldAt<180)return;this.lastShieldAt=e;const n=t.currentTime,i=t.createOscillator(),s=t.createGain();i.type="sine",i.frequency.setValueAtTime(740,n),i.frequency.exponentialRampToValueAtTime(1280,n+.1),s.gain.setValueAtTime(.12,n),s.gain.exponentialRampToValueAtTime(.001,n+.16),i.connect(s).connect(t.destination),i.start(n),i.stop(n+.17)}playBoom(){const t=this.ensureContext();if(!t)return;const e=t.currentTime,n=t.createOscillator(),i=t.createGain();n.type="sawtooth",n.frequency.setValueAtTime(125,e),n.frequency.exponentialRampToValueAtTime(32,e+.38),i.gain.setValueAtTime(.24,e),i.gain.exponentialRampToValueAtTime(.001,e+.4),n.connect(i).connect(t.destination),n.start(e),n.stop(e+.42)}playWin(){const t=this.ensureContext();if(!t)return;const e=[523.25,659.25,783.99,1046.5],n=t.currentTime;e.forEach((i,s)=>{const r=t.createOscillator(),a=t.createGain();r.type="triangle";const c=n+s*.085;r.frequency.setValueAtTime(i,c),a.gain.setValueAtTime(.14,c),a.gain.exponentialRampToValueAtTime(.001,c+.24),r.connect(a).connect(t.destination),r.start(c),r.stop(c+.25)})}}function As(o,t,e){return o<t?t:o>e?e:o}function jx(o){const t=o.overallScale,e=.34+.38*o.legScale,n=(e+.38)*t,i=(e+.38+.24*o.headScale)*t,s=Math.max(.2,.32*o.headScale*t),r=Math.max(.22,.34*o.torsoScale*t),a=i+s;return{bodyRadius:r,bodyTopLocalY:n,headRadius:s,headCenterLocalY:i,topLocalY:a}}function Kx(o,t,e,n,i,s){const r=i-e,a=s-n,c=r*r+a*a;if(c<=1e-6){const g=o-e,v=t-n;return g*g+v*v}const l=As(((o-e)*r+(t-n)*a)/c,0,1),h=e+r*l,d=n+a*l,u=o-h,f=t-d;return u*u+f*f}function ys(o,t,e,n,i,s,r,a,c){const l=o-i,h=e-a,d=l*l+h*h;if(t+n.bodyTopLocalY>=s&&t<=r){const v=c+n.bodyRadius;if(d<=v*v)return!0}const u=t+n.headCenterLocalY,f=As(u,s,r),g=u-f;if(Math.abs(g)<=n.headRadius){const v=Math.sqrt(Math.max(0,n.headRadius*n.headRadius-g*g)),m=c+v;if(d<=m*m)return!0}return!1}function Rr(o,t,e,n,i,s,r,a,c,l){const h=As(o,i-c,i+c),d=As(e,a-l,a+l),u=o-h,f=e-d,g=u*u+f*f;if(t+n.bodyTopLocalY>=s&&t<=r&&g<=n.bodyRadius*n.bodyRadius)return!0;const v=t+n.headCenterLocalY,m=As(v,s,r),p=v-m;return g+p*p<=n.headRadius*n.headRadius}function yl(o,t,e,n,i,s,r,a,c,l){const h=Kx(o,e,i,s,r,a),d=Math.sqrt(h),u=Math.max(0,d-n.bodyRadius),f=t+n.bodyTopLocalY,g=c<t?t-c:c>f?c-f:0;if(u*u+g*g<=l*l)return!0;const v=t+n.headCenterLocalY-c,m=l+n.headRadius;return h+v*v<=m*m}function Zx(o,t,e,n,i,s,r,a){const c=o-i,l=e-r,h=Math.hypot(c,l),d=Math.max(0,h-n.bodyRadius),u=t+n.bodyTopLocalY,f=s<t?t-s:s>u?s-u:0;if(d*d+f*f<=a*a)return!0;const g=t+n.headCenterLocalY-s,v=a+n.headRadius;return c*c+g*g+l*l<=v*v}function Jx(o,t,e,n=.5,i=.5){const s=1+.65*(1-Math.exp(-(Math.max(1,o)-1)*.22)),r=Math.min(2.6,Math.max(0,t-1)*1.4),a=3.7+e%3*.75+n*1.1+r,c=(18.5+e%4*1.2+i*2.2)*s;return{upY:a,fwdZ:-c}}const Sl=new Map,Ml=new Map;let Pr=null;function Qx(o=3){const t=Sl.get(o);if(t)return t;const e=o===4?[82,146,212,255]:[96,178,255],n=new Uint8Array(e.length*4);for(let s=0;s<e.length;s++){const r=e[s];n[s*4+0]=r,n[s*4+1]=r,n[s*4+2]=r,n[s*4+3]=255}const i=new ph(n,e.length,1,en);return i.minFilter=ze,i.magFilter=ze,i.generateMipmaps=!1,i.needsUpdate=!0,Sl.set(o,i),i}function Bt(o){const t=new v0({color:o.color,gradientMap:Qx(o.steps??3),map:o.map??null,emissive:o.emissive??0,emissiveIntensity:o.emissiveIntensity??1,transparent:o.transparent??!1,opacity:o.opacity??1,side:o.side??Fn}),e=new Wt(o.shadowTint??12104408),n=new Wt(o.rimColor??16774604),i=o.rimStrength??.34,s=o.hatchStrength??.17,r=o.hatchScale??5.5,a=o.worldLock?1:0;return t.customProgramCacheKey=()=>"ghibli-toon-pencil-v2",t.onBeforeCompile=c=>{c.uniforms.uShadowTint={value:e},c.uniforms.uRimColor={value:n},c.uniforms.uRimStrength={value:i},c.uniforms.uHatchStrength={value:s},c.uniforms.uHatchScale={value:r},c.uniforms.uWorldLock={value:a},t.userData.ghibliUniforms=c.uniforms,c.vertexShader=c.vertexShader.replace("void main() {",`varying vec3 vSketchLocalPos;
varying vec3 vSketchWorldPos;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
vSketchLocalPos = transformed;
vec4 ghibliWp = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  ghibliWp = instanceMatrix * ghibliWp;
#endif
ghibliWp = modelMatrix * ghibliWp;
vSketchWorldPos = ghibliWp.xyz;`),c.fragmentShader=c.fragmentShader.replace("#include <fog_pars_fragment>",`#include <fog_pars_fragment>
varying vec3 vSketchLocalPos;
varying vec3 vSketchWorldPos;
uniform vec3 uShadowTint;
uniform vec3 uRimColor;
uniform float uRimStrength;
uniform float uHatchStrength;
uniform float uHatchScale;
uniform float uWorldLock;`).replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;",`float albedoLum = max( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), 0.06 );
float sunFactor = dot( reflectedLight.directDiffuse, vec3( 0.299, 0.587, 0.114 ) ) / albedoLum;
float ghibliShadowZone = smoothstep( 0.28, 0.04, sunFactor );

vec3 ghibliLit = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
vec3 ghibliShadow = (reflectedLight.indirectDiffuse * 0.92 + diffuseColor.rgb * 0.18) * uShadowTint;
vec3 shadowedBase = mix( ghibliLit, ghibliShadow, ghibliShadowZone * 0.58 );

vec3 sketchP = (uWorldLock > 0.5 ? vSketchWorldPos : vSketchLocalPos) * uHatchScale;
float hatchA = smoothstep( 0.56, 0.90, sin( (sketchP.x + sketchP.y + sketchP.z * 0.55) * 6.2831 ) );
float hatchB = smoothstep( 0.64, 0.94, sin( (sketchP.x - sketchP.y + sketchP.z * 0.55) * 6.2831 ) );
float coreDark = smoothstep( 0.12, 0.01, sunFactor );
float pencilMask = max( hatchA * ghibliShadowZone, hatchB * coreDark * 0.8 );
shadowedBase *= (1.0 - pencilMask * uHatchStrength);

vec3 ghibliViewDir = normalize( vViewPosition );
float ghibliRim = pow( clamp( 1.0 - abs( dot( normal, ghibliViewDir ) ), 0.0, 1.0 ), 3.2 );
float rimMask = ghibliRim * smoothstep( 0.03, 0.32, sunFactor + 0.1 );
vec3 rimGlow = uRimColor * rimMask * uRimStrength;

vec3 outgoingLight = shadowedBase + rimGlow + totalEmissiveRadiance;`)},t}function t_(o=.026,t=2760987){const e=`${o.toFixed(4)}:${t}`,n=Ml.get(e);if(n)return n;const i=new kn({uniforms:sh.merge([dt.fog,{uInkColor:{value:new Wt(t)},uThickness:{value:o}}]),vertexShader:`
      uniform float uThickness;
      #include <fog_pars_vertex>
      void main() {
        float nib = 1.0 + 0.18 * sin(position.x * 17.0 + position.y * 23.0 + position.z * 19.0);
        vec3 extruded = position + normalize(normal) * (uThickness * nib);
        vec4 mvPosition = vec4(extruded, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,fragmentShader:`
      uniform vec3 uInkColor;
      #include <fog_pars_fragment>
      void main() {
        gl_FragColor = vec4(uInkColor, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,side:Oe,fog:!0,depthWrite:!0});return Ml.set(e,i),i}function Ft(o,t=.024,e=2760987){const n=new Z(o.geometry,t_(t,e));return n.castShadow=!1,n.receiveShadow=!1,n.renderOrder=-1,o.add(n),n}function e_(){return Pr||(Pr=new mh({color:2826523,transparent:!0,opacity:.65})),Pr}function te(o,t=24){const e=new g0(o.geometry,t),n=new t0(e,e_());return n.scale.setScalar(1.003),o.add(n),n}const Pe=new Map;let _o=null;function un(o,t){const e=document.createElement("canvas");return e.width=o,e.height=t,[e,e.getContext("2d")]}function yn(o,t=1,e=1,n=!0){const i=new e0(o);return(t!==1||e!==1)&&(i.wrapS=Cs,i.wrapT=Cs,i.repeat.set(t,e)),n&&(i.colorSpace=Ye),i.needsUpdate=!0,i}function yi(o){let t=o%2147483647;return t<=0&&(t+=2147483646),()=>(t=t*16807%2147483647,(t-1)/2147483646)}function n_(){if(_o)return _o;const[o,t]=un(160,160),e=yi(409);t.fillStyle="#fffdf8",t.fillRect(0,0,160,160);for(let n=0;n<420;n++){const i=e()*160,s=e()*160,r=3+e()*10,a=e()*Math.PI*2;t.strokeStyle=n%3===0?"rgba(92,72,58,0.08)":"rgba(138,116,96,0.06)",t.lineWidth=.75+e()*.7,t.beginPath(),t.moveTo(i,s),t.lineTo(i+Math.cos(a)*r,s+Math.sin(a)*r),t.stroke()}for(let n=0;n<240;n++)t.fillStyle=n%2===0?"rgba(72,56,44,0.05)":"rgba(218,195,165,0.08)",t.beginPath(),t.arc(e()*160,e()*160,.6+e()*1.6,0,Math.PI*2),t.fill();return _o=o.toDataURL("image/png"),_o}function i_(o,t,e=2,n=2){const i=`wash:${o}:${t}:${e}:${n}`,s=Pe.get(i);if(s)return s;const[r,a]=un(256,256),c=yi(913);a.fillStyle=o,a.fillRect(0,0,256,256);for(let h=0;h<36;h++){const d=c()*256,u=c()*256,f=24+c()*48,g=a.createRadialGradient(d,u,f*.1,d,u,f);g.addColorStop(0,`${t}33`),g.addColorStop(.7,`${t}14`),g.addColorStop(1,`${t}00`),a.fillStyle=g,a.beginPath(),a.arc(d,u,f,0,Math.PI*2),a.fill()}a.strokeStyle="rgba(46, 36, 30, 0.08)",a.lineWidth=1;for(let h=0;h<120;h++){const d=c()*256,u=c()*256;a.beginPath(),a.moveTo(d,u),a.lineTo(d+8+c()*10,u+3+c()*5),a.stroke()}const l=yn(r,e,n,!0);return Pe.set(i,l),l}function s_(o,t,e,n){const i=Math.max(4,Math.round(n/10)),s=`track:${o}:${t}:${e}:${i}`,r=Pe.get(s);if(r)return r;const[a,c]=un(256,512),l=yi(2026);c.fillStyle=o,c.fillRect(0,0,256,512);const h=c.createLinearGradient(0,0,26,0);h.addColorStop(0,e),h.addColorStop(1,"rgba(0,0,0,0)"),c.fillStyle=h,c.fillRect(0,0,26,512);const d=c.createLinearGradient(256,0,230,0);d.addColorStop(0,e),d.addColorStop(1,"rgba(0,0,0,0)"),c.fillStyle=d,c.fillRect(230,0,26,512);const u=10,f=512/u;for(let v=0;v<u;v++){const p=v%2*32;for(let x=-1;x<=4;x++){const y=x*64+p+4,_=v*f+4,C=56,E=f-8,A=Math.floor((l()-.5)*28);c.fillStyle=A>0?"rgba(255,248,225,0.14)":"rgba(42,33,27,0.12)",c.beginPath(),c.roundRect(y,_,C,E,8),c.fill(),c.strokeStyle="rgba(255,250,235,0.28)",c.lineWidth=1.5,c.beginPath(),c.moveTo(y+6,_+2),c.lineTo(y+C-6,_+2),c.stroke(),c.strokeStyle="rgba(42,33,27,0.34)",c.lineWidth=1.6,c.beginPath(),c.roundRect(y,_,C,E,8),c.stroke()}}c.fillStyle=t,c.globalAlpha=.72;for(let v=18;v<512;v+=64)c.beginPath(),c.roundRect(122,v,12,34,6),c.fill();c.globalAlpha=1;for(let v=0;v<40;v++){const m=v%2===0?4+l()*14:238+l()*14,p=l()*512;c.fillStyle=v%3===0?"#fef3c7":"#ffffff",c.beginPath(),c.arc(m,p,1.8+l()*1.4,0,Math.PI*2),c.fill()}const g=yn(a,1,i,!0);return Pe.set(s,g),g}function Is(o="#b87d4b",t="#7c4a24"){const e=`wood:${o}:${t}`,n=Pe.get(e);if(n)return n;const[i,s]=un(256,256),r=yi(517);s.fillStyle=o,s.fillRect(0,0,256,256);for(let c=0;c<4;c++){const l=c*64;s.fillStyle=c%2===0?"rgba(255,245,220,0.08)":"rgba(60,34,15,0.08)",s.fillRect(l,0,64,256),s.strokeStyle=t,s.lineWidth=2,s.beginPath(),s.moveTo(l,0),s.lineTo(l,256),s.stroke()}for(let c=0;c<42;c++){const l=r()*256;s.strokeStyle=c%3===0?t:"rgba(65,38,18,0.28)",s.lineWidth=1.1,s.beginPath(),s.moveTo(l,0),s.bezierCurveTo(l+(r()-.5)*14,85,l+(r()-.5)*14,170,l,256),s.stroke()}const a=yn(i,1,1,!0);return Pe.set(e,a),a}function ws(o="#e6decb",t="#749f66",e=1,n=1){const i=`stone:${o}:${t}:${e}:${n}`,s=Pe.get(i);if(s)return s;const[r,a]=un(256,256),c=yi(771);a.fillStyle=o,a.fillRect(0,0,256,256);const l=4,h=256/l;for(let u=0;u<l;u++){const f=u%2*42;for(let g=-1;g<=3;g++){const v=g*85+f+3,m=u*h+3,p=79,x=h-6;a.fillStyle=c()>.5?"rgba(255,252,240,0.22)":"rgba(66,54,44,0.09)",a.beginPath(),a.roundRect(v,m,p,x,5),a.fill(),a.strokeStyle="rgba(45,35,30,0.42)",a.lineWidth=2,a.beginPath(),a.roundRect(v,m,p,x,5),a.stroke()}}for(let u=0;u<16;u++){const f=c()*256,g=c()*256;a.fillStyle=`${t}44`,a.beginPath(),a.arc(f,g,8+c()*14,0,Math.PI*2),a.fill()}const d=yn(r,e,n,!0);return Pe.set(i,d),d}function o_(o,t,e){const n=`sky:${o}:${t}:${e}`,i=Pe.get(n);if(i)return i;const[s,r]=un(512,512),a=yi(888),c=r.createLinearGradient(0,0,0,512);c.addColorStop(0,o),c.addColorStop(.54,t),c.addColorStop(.84,e),c.addColorStop(1,"#fff9eb"),r.fillStyle=c,r.fillRect(0,0,512,512);const l=r.createRadialGradient(360,145,16,360,145,220);l.addColorStop(0,"rgba(255, 252, 232, 0.55)"),l.addColorStop(.5,"rgba(255, 240, 200, 0.18)"),l.addColorStop(1,"rgba(255, 240, 200, 0)"),r.fillStyle=l,r.fillRect(0,0,512,512);for(let d=0;d<24;d++){const u=a()*512,f=65+a()*230,g=60+a()*120,v=10+a()*16,m=r.createRadialGradient(u,f,4,u,f,g*.5);m.addColorStop(0,"rgba(255,253,246,0.34)"),m.addColorStop(1,"rgba(255,253,246,0)"),r.fillStyle=m,r.save(),r.translate(u,f),r.scale(1,v/g),r.beginPath(),r.arc(0,0,g*.5,0,Math.PI*2),r.restore(),r.fill()}const h=yn(s,1,1,!0);return Pe.set(n,h),h}function r_(){const o="soft-shadow-blob",t=Pe.get(o);if(t)return t;const[e,n]=un(64,64),i=n.createRadialGradient(32,32,4,32,32,30);i.addColorStop(0,"rgba(42, 33, 27, 0.52)"),i.addColorStop(.55,"rgba(42, 33, 27, 0.24)"),i.addColorStop(1,"rgba(42, 33, 27, 0)"),n.fillStyle=i,n.fillRect(0,0,64,64);const s=yn(e,1,1,!0);return Pe.set(o,s),s}function a_(o,t,e,n){const[i,s]=un(512,256),r=yi(o.length*37+t.length*13);s.fillStyle="#fcf6e6",s.fillRect(0,0,512,256);const a=s.createLinearGradient(0,0,0,256);a.addColorStop(0,e),a.addColorStop(1,"#31251f"),s.globalAlpha=.88,s.beginPath(),s.roundRect(14,14,484,228,28),s.fillStyle=a,s.fill(),s.globalAlpha=1;for(let l=0;l<14;l++)s.fillStyle=l%2===0?"rgba(255,252,235,0.18)":"rgba(255,255,255,0.09)",s.beginPath(),s.arc(36+r()*440,32+r()*190,18+r()*34,0,Math.PI*2),s.fill();s.strokeStyle="#2b211b",s.lineWidth=7,s.beginPath(),s.roundRect(16,16,480,224,26),s.stroke(),s.strokeStyle="rgba(255, 250, 232, 0.72)",s.lineWidth=3,s.beginPath(),s.roundRect(24,24,464,208,20),s.stroke(),s.fillStyle="#fff9e6",s.font="bold 26px system-ui, sans-serif",s.textAlign="center",s.textBaseline="middle";const c=n==="mutate"?"✦ POTION ✦":n==="mystery"?"✦ LUCKY SPIN ✦":n==="trap"?"⚠ WATCH OUT":"✦ SQUAD GATE ✦";return s.fillStyle="rgba(43, 33, 27, 0.45)",s.fillText(c,258,52),s.fillStyle="#fffbeb",s.fillText(c,256,50),s.font="900 58px system-ui, -apple-system, sans-serif",s.lineWidth=10,s.strokeStyle="#2b211b",s.strokeText(o,256,124),s.fillStyle="#fffef6",s.fillText(o,256,124),s.fillStyle="rgba(43, 33, 27, 0.72)",s.beginPath(),s.roundRect(96,174,320,42,21),s.fill(),s.fillStyle="#fef3c7",s.font="800 24px system-ui, sans-serif",s.fillText(t,256,195),yn(i,1,1,!0)}function c_(){const o="wind-ramp-viaduct",t=Pe.get(o);if(t)return t;const[e,n]=un(256,512),i=n.createLinearGradient(0,512,0,0);i.addColorStop(0,"#4f6d7a"),i.addColorStop(.45,"#5da399"),i.addColorStop(1,"#f59e0b"),n.fillStyle=i,n.fillRect(0,0,256,512),n.fillStyle="#d97706",n.fillRect(0,0,18,512),n.fillRect(238,0,18,512),n.strokeStyle="#2b211b",n.lineWidth=4,n.strokeRect(2,0,252,512);for(let r=448;r>=32;r-=72)n.strokeStyle="#2b211b",n.lineWidth=18,n.lineCap="round",n.lineJoin="round",n.beginPath(),n.moveTo(46,r+26),n.lineTo(128,r-16),n.lineTo(210,r+26),n.stroke(),n.strokeStyle="#fffbeb",n.lineWidth=11,n.beginPath(),n.moveTo(46,r+26),n.lineTo(128,r-16),n.lineTo(210,r+26),n.stroke();const s=yn(e,1,1,!0);return Pe.set(o,s),s}function l_(){const o="arena-courtyard",t=Pe.get(o);if(t)return t;const[e,n]=un(256,256);n.fillStyle="#d9ccb2",n.fillRect(0,0,256,256);const i=64;for(let r=0;r<4;r++)for(let a=0;a<4;a++){const c=(r+a)%2===0;n.fillStyle=c?"#e8dcc3":"#cfc0a2",n.fillRect(a*i,r*i,i,i),n.strokeStyle="rgba(43,33,27,0.28)",n.lineWidth=2,n.strokeRect(a*i+1,r*i+1,i-2,i-2)}const s=yn(e,4,8,!0);return Pe.set(o,s),s}function h_(o,t){const e=`mult-banner:${o}:${t}`,n=Pe.get(e);if(n)return n;const[i,s]=un(512,160);s.fillStyle=t,s.fillRect(0,0,512,160),s.fillStyle="rgba(255,250,232,0.18)",s.fillRect(0,0,512,54),s.strokeStyle="#2b211b",s.lineWidth=10,s.strokeRect(5,5,502,150),s.font="900 84px system-ui, -apple-system, sans-serif",s.textAlign="center",s.textBaseline="middle",s.lineWidth=12,s.strokeStyle="#2b211b",s.strokeText(`x${o} BONUS`,256,84),s.fillStyle="#fffbeb",s.fillText(`x${o} BONUS`,256,84);const r=yn(i,1,1,!0);return Pe.set(e,r),r}function wl(o,t,e,n){const i=new Jt;i.position.set(t,0,0);const s=new ae(.14,.17,3.25,8),r=new Z(s,e);r.position.set(-2,1.6,0),te(r,26);const a=new Z(s,e);a.position.set(2,1.6,0),te(a,26);const c=new Z(new Xt(4.6,.28,.34),e);c.position.set(0,3.22,0),te(c);const l=new Z(new Xt(4.95,.16,.44),e);l.position.set(0,3.44,0),te(l);const h=new se(.24,8,6);[-2.05,2.05].forEach(g=>{const v=new Z(h,n);v.position.set(g,3.55,.12),Ft(v,.018),i.add(v)});const d=a_(o.label,o.sublabel,o.colorHex,o.kind),u=new Ve({map:d,transparent:!0,side:Qe,depthWrite:!1}),f=new Z(new Qn(3.75,2.7),u);return f.position.set(0,1.68,0),i.add(r,a,c,l,f),i}function u_(o,t){const e=new Jt,n=9.2,i=t.length,s=Is("#9f6b41","#5a3619"),r=Bt({color:12750428,map:s,hatchStrength:.16,rimStrength:.28}),a=ws("#dfd3ba","#6fa166",2,1),c=Bt({color:15129282,map:a,hatchStrength:.17,rimStrength:.22}),l=new Wt(t.biome.trimColor).getHex(),h=Bt({color:l,hatchStrength:.12,rimStrength:.35}),d=s_(t.biome.trackColor,t.biome.stripeColor,t.biome.trimColor,i),u=Bt({color:16777215,map:d,hatchStrength:.11,hatchScale:.45,rimStrength:.12,worldLock:!0}),f=new Z(new Xt(n,1,i+10),u);f.position.set(0,-.5,-i/2+4),f.receiveShadow=!0,te(f,26),e.add(f);const g=new Xt(.56,.52,i+10);[-n/2-.25,n/2+.25].forEach(W=>{const U=new Z(g,c);U.position.set(W,.14,-i/2+4),U.receiveShadow=!0,te(U),e.add(U)});const v=new Xt(2,9,2.6);for(let W=-10;W>-i;W-=26)[-3.4,3.4].forEach(U=>{const j=new Z(v,c);j.position.set(U,-5,W),te(j),e.add(j)});const m=-i,p=12,x=m-p,y=4.6,_=new Jt,C=Math.hypot(p,y),E=Math.atan2(y,p),A=Bt({color:16777215,map:c_(),emissive:2770253,emissiveIntensity:.16,hatchStrength:.08,rimStrength:.35}),R=new Z(new Xt(n,.44,C),A);R.position.set(0,y/2-.1,m-p/2),R.rotation.x=E,te(R),_.add(R);const w=Bt({color:16041038,map:s,emissive:14251782,emissiveIntensity:.2,rimStrength:.4});[-n/2-.24,n/2+.24].forEach(W=>{const U=new Z(new Xt(.46,.7,C),w);U.position.set(W,y/2+.16,m-p/2),U.rotation.x=E,te(U),_.add(U)}),e.add(_);const S=[];for(const W of t.gates){const U=new Jt;U.position.set(0,0,W.z),U.add(wl(W.left,-2.25,r,h)),U.add(wl(W.right,2.25,r,h)),e.add(U),S.push({z:W.z,triggered:!1,leftSpec:W.left,rightSpec:W.right,group:U})}const L=[],O=Bt({color:14043443,hatchStrength:.14,rimStrength:.35}),I=Bt({color:16041038,hatchStrength:.1,rimStrength:.45});for(const W of t.hazards){const U=new Jt;U.position.set(W.x,0,W.z);let j,rt,ut,st,Gt,K;if(W.type==="sweeper"){const J=W.width??3.5,ot=new Z(new ae(.42,.56,1.35,10),r);ot.position.y=.68,Ft(ot,.022);const it=new Z(new se(.38,10,8),I);it.position.y=1.35,Ft(it,.02),U.add(ot,it),j=new Jt,j.position.y=.92,j.name="spinner";const xt=new Z(new ae(.28,.28,J,10),O);xt.rotation.z=Math.PI/2,Ft(xt,.022),j.add(xt),[-J/2,J/2].forEach(bt=>{const It=new Z(new se(.34,10,8),I);It.position.set(bt,0,0),Ft(It,.02),j.add(It)}),rt=new Se,rt.position.set(-J/2,0,0),ut=new Se,ut.position.set(J/2,0,0),j.add(rt,ut),U.add(j)}else if(W.type==="pendulum"){const J=new Z(new Xt(.36,4.85,.36),r);J.position.set(-4.7-W.x,2.42,0),te(J);const ot=new Z(new Xt(.36,4.85,.36),r);ot.position.set(4.7-W.x,2.42,0),te(ot);const it=new Z(new Xt(9.8,.36,.42),r);it.position.set(-W.x,4.72,0),te(it),U.add(J,ot,it);const xt=new Jt;xt.position.y=4.6,xt.name="pendulumArm";const bt=new Z(new ae(.08,.08,3.4,8),I);bt.position.y=-1.7,st=new Z(new se(.75,14,12),O),st.position.y=-3.68,Ft(st,.032),xt.add(bt,st),U.add(xt)}else if(W.type==="boost_pad"){const J=Bt({color:5154984,emissive:2849400,emissiveIntensity:.45,rimStrength:.55}),ot=new Z(new Xt(2.4,.14,3),J);ot.position.y=.07,te(ot),U.add(ot)}else if(W.type==="spring_jump"){const J=new Z(new ae(1.35,1.5,.25,14),r);J.position.y=.12,Ft(J,.022);const ot=new Z(new ae(1.22,1.22,.2,14),I);ot.position.y=.32,Ft(ot,.022),U.add(J,ot);const it=Bt({color:6995829,emissive:3902535,emissiveIntensity:.35,rimStrength:.5});K=new Z(new Un(1.45,.18,10,22),it),K.position.set(0,2.9,-4.6),Ft(K,.022),U.add(K)}else if(W.type==="sliding_crusher"){Gt=new Jt;const J=Bt({color:15114565,map:s,hatchStrength:.18,rimStrength:.3}),ot=new Z(new Xt(W.width??2.5,1.85,1.1),J);ot.position.y=.95,te(ot,20);const it=new Z(new Xt((W.width??2.5)+.06,.38,1.16),O);it.position.y=.95,te(it);const xt=new Ve({color:16776950}),bt=new Ve({color:2826523});[-.45,.45].forEach(It=>{const he=new Z(new se(.24,10,8),xt);he.position.set(It,1.45,.52);const qt=new Z(new se(.11,8,8),bt);qt.position.set(It,1.45,.72),Gt.add(he,qt)}),Gt.add(ot,it),U.add(Gt)}else if(W.type==="smash_wall"){const J=W.variant!=="brick",ot=W.width??3.8,it=Bt({color:J?8376808:13204306,map:J?void 0:a,transparent:J,opacity:J?.65:1,hatchStrength:J?.05:.18,rimStrength:J?.55:.25}),xt=new Z(new Xt(ot,2.3,.35),it);xt.position.y=1.15,te(xt),U.add(xt);const bt=new Z(new Xt(ot+.16,.26,.44),J?r:I);bt.position.y=2.36,te(bt),U.add(bt)}else if(W.type==="low_laser"){const J=W.width??3.8;[-J/2,J/2].forEach(xt=>{const bt=new Z(new ae(.18,.24,2,10),r);bt.position.set(xt,1,0),Ft(bt,.02);const It=new Z(new se(.26,8,6),O);It.position.set(xt,2.04,0),Ft(It,.018),U.add(bt,It)});const ot=Bt({color:15091763,emissive:14242639,emissiveIntensity:.75,rimStrength:.4}),it=new Z(new ae(.14,.14,J,10),ot);it.rotation.z=Math.PI/2,it.position.y=1.38,U.add(it)}else if(W.type==="barrel_cluster"){const J=Bt({color:14242639,map:Is("#b84a39","#4a1d13"),hatchStrength:.16,rimStrength:.32});[[-.75,0],[.75,0],[0,-.9]].forEach(([ot,it])=>{const xt=new Z(new ae(.45,.45,1.35,12),J);xt.position.set(ot,.68,it),Ft(xt,.022);const bt=new Z(new ae(.47,.47,.16,12),I);bt.position.set(ot,.95,it),U.add(xt,bt)})}e.add(U),L.push({z:W.z,type:W.type,x:W.x,speed:W.speed,width:W.width??3.5,variant:W.variant,mesh:U,spinnerPivot:j,barTipA:rt,barTipB:ut,pendulumBall:st,crusherBox:Gt,bonusRing:K})}const B=[],k=new ae(.42,.42,.14,14),N=Bt({color:16238920,emissive:11817737,emissiveIntensity:.22,rimStrength:.55,hatchStrength:.06});for(const W of t.coinArcs)for(let U=0;U<W.count;U++){const j=W.count<=1?.5:U/(W.count-1),rt=ye.lerp(W.xStart,W.xEnd,j),ut=ye.lerp(W.zStart,W.zEnd,j),st=new Z(k,N);st.rotation.x=Math.PI/2,st.position.set(rt,.72,ut),Ft(st,.022),e.add(st),B.push({mesh:st,collected:!1,baseY:.72,phase:U*.6})}return o.add(e),{trackGroup:e,gates:S,hazards:L,coins:B,rampStartZ:m,rampEndZ:x,rampTopY:y}}const d_={jelly:{body:6465660,head:16248800,limb:3894866,accent:15454330,cloth:4165475},banana:{body:15316044,head:16509124,limb:7294519,accent:14245177,cloth:13191736},astro:{body:4029066,head:16051425,limb:2772316,accent:16172115,cloth:5674148},bot:{body:12156246,head:13210475,limb:6247497,accent:8237931,cloth:15119957},ninja:{body:3885163,head:16116700,limb:2501954,accent:14043443,cloth:14043443}};function f_(){const o=[new ht(.01,-.42),new ht(.34,-.4),new ht(.32,-.18),new ht(.28,.08),new ht(.25,.28),new ht(.14,.36),new ht(.01,.37)];return new Ns(o,14)}const p_=f_(),m_=new se(.32,16,12),g_=new Ls(.085,.24,5,8),Lr=new ae(.1,.115,.38,10),v_=new se(.125,10,8),x_=new Xt(.16,.44,.045),__=new zo(.42,14),y_=new se(.85,14,12);class S_{constructor(t,e,n){F(this,"root",new Jt);F(this,"visualGroup",new Jt);F(this,"headGroup",new Jt);F(this,"torsoGroup",new Jt);F(this,"leftArm",new Jt);F(this,"rightArm",new Jt);F(this,"leftLeg",new Jt);F(this,"rightLeg",new Jt);F(this,"shadowBlob");F(this,"shieldBubble");F(this,"rearSwayNodes",[]);F(this,"windKeyNode",null);F(this,"leftEyeMesh");F(this,"rightEyeMesh");F(this,"mouthMesh");F(this,"bodyMat");F(this,"headMat");F(this,"limbMat");F(this,"accentMat");F(this,"clothMat");F(this,"eyeMat");F(this,"blushMat");F(this,"shadowMat");F(this,"shieldMat");F(this,"mode","running");F(this,"body",null);F(this,"headBody",null);F(this,"localOffset",new ht);F(this,"neckConstraint",null);F(this,"currentTraits");F(this,"phaseOffset");F(this,"squashAmt",0);F(this,"squashVel",0);F(this,"lastTargetY",0);F(this,"blinkTimer");this.skin=t,this.currentTraits={...n},this.phaseOffset=e*.72,this.blinkTimer=1.4+e%5*.65;const i=d_[t];this.bodyMat=Bt({color:i.body,hatchStrength:.16,rimStrength:.38}),this.headMat=Bt({color:i.head,hatchStrength:.11,rimStrength:.42}),this.limbMat=Bt({color:i.limb,hatchStrength:.12,rimStrength:.25}),this.accentMat=Bt({color:i.accent,hatchStrength:.08,rimStrength:.45}),this.clothMat=Bt({color:i.cloth,hatchStrength:.13,rimStrength:.4}),this.eyeMat=new Ve({color:2366231}),this.blushMat=new Ve({color:16026756,transparent:!0,opacity:.72}),this.shadowMat=new Ve({map:r_(),transparent:!0,depthWrite:!1,opacity:.72}),this.shieldMat=new Ve({color:16638023,transparent:!0,opacity:.24,depthWrite:!1}),this.shadowBlob=new Z(__,this.shadowMat),this.shadowBlob.rotation.x=-Math.PI/2,this.shadowBlob.position.y=.03,this.root.add(this.shadowBlob),this.shieldBubble=new Z(y_,this.shieldMat),this.shieldBubble.position.y=.92,this.shieldBubble.visible=!1,this.visualGroup.add(this.shieldBubble),this.root.add(this.visualGroup);const s=new Z(p_,this.bodyMat);s.castShadow=!0,Ft(s,.022),this.torsoGroup.add(s);const r=new Z(new Un(.22,.065,8,14),this.clothMat);r.rotation.x=Math.PI/2,r.position.y=.3,this.torsoGroup.add(r);const a=(v,m)=>{const p=new Z(g_,this.bodyMat);p.position.y=-.14,Ft(p,.018);const x=new Z(new se(.095,8,8),this.headMat);x.position.y=-.3,Ft(x,.015),v.add(p,x),v.position.set(m?-.32:.32,.22,0)};a(this.leftArm,!0),a(this.rightArm,!1);const c=(v,m)=>{const p=new Z(Lr,this.limbMat);p.position.y=-.16;const x=new Z(v_,this.limbMat);x.scale.set(1,.78,1.32),x.position.set(0,-.34,-.04),Ft(x,.016),v.add(p,x),v.position.set(m?-.13:.13,-.34,0)};c(this.leftLeg,!0),c(this.rightLeg,!1),this.torsoGroup.add(this.leftArm,this.rightArm,this.leftLeg,this.rightLeg),this.visualGroup.add(this.torsoGroup);const l=new Z(m_,this.headMat);l.castShadow=!0,Ft(l,.025),this.headGroup.add(l);const h=new se(.055,8,8);this.leftEyeMesh=new Z(h,this.eyeMat),this.leftEyeMesh.position.set(-.13,.04,-.27),this.rightEyeMesh=new Z(h,this.eyeMat),this.rightEyeMesh.position.set(.13,.04,-.27);const d=new se(.062,8,6),u=new Z(d,this.blushMat);u.scale.set(1.25,.65,.5),u.position.set(-.24,-.04,-.16);const f=new Z(d,this.blushMat);f.scale.set(1.25,.65,.5),f.position.set(.24,-.04,-.16);const g=new se(.06,8,8);this.mouthMesh=new Z(g,this.eyeMat),this.mouthMesh.position.set(0,-.11,-.29),this.mouthMesh.scale.set(1.1,.48,.45),this.headGroup.add(this.leftEyeMesh,this.rightEyeMesh,u,f,this.mouthMesh),this.applySkinSilhouette(t),this.visualGroup.add(this.headGroup),this.applyTraits(n)}applySkinSilhouette(t){if(t==="jelly"){const e=new se(.11,8,6),n=new Z(e,this.bodyMat);n.scale.set(.7,1.35,.38),n.position.set(-.08,.37,0),n.rotation.z=.45,Ft(n,.015);const i=new Z(e,this.bodyMat);i.scale.set(.65,1.25,.35),i.position.set(.08,.36,0),i.rotation.z=-.45,Ft(i,.015),this.headGroup.add(n,i);const s=new Z(new se(.17,10,8),this.accentMat);s.scale.set(1.1,1.15,.72),s.position.set(0,.02,.29),Ft(s,.016),this.torsoGroup.add(s),this.addTrailingScarf(.18,this.clothMat)}else if(t==="banana"){const e=new Z(new se(.335,14,10,0,Math.PI*2,0,Math.PI*.56),this.limbMat);e.position.y=.03,Ft(e,.02);const n=new Z(new Un(.325,.04,6,16),this.accentMat);n.rotation.x=Math.PI/2,n.position.y=.08,this.headGroup.add(e,n);const i=new Z(new Xt(.32,.34,.16),this.limbMat);i.position.set(0,.05,.29),Ft(i,.014),this.torsoGroup.add(i),this.addTrailingScarf(.24,this.clothMat)}else if(t==="astro"){const e=new Z(new gi(.35,.48,12),this.bodyMat);e.position.set(0,.34,.08),e.rotation.x=.42,Ft(e,.018),this.headGroup.add(e);const n=new Jt;n.position.set(.12,.16,.32);const i=new Z(new ae(.08,.1,.18,8),this.accentMat);i.position.y=-.14,Ft(i,.014),n.add(i),this.torsoGroup.add(n),this.rearSwayNodes.push(n),this.addTrailingScarf(.2,this.clothMat)}else if(t==="bot"){const e=new Z(new ae(.335,.335,.11,14),this.clothMat);e.position.y=.04;const n=new Z(new ae(.025,.025,.24,6),this.limbMat);n.position.set(-.08,.38,.05);const i=new Z(new se(.13,8,6),this.accentMat);i.position.set(-.22,.3,.04),Ft(i,.015),this.headGroup.add(e,n),this.torsoGroup.add(i);const s=new Jt;s.position.set(0,.06,.34);const r=new Z(new ae(.03,.03,.18,6),this.clothMat);r.rotation.x=Math.PI/2;const a=new Z(new Un(.085,.025,6,12),this.clothMat);a.position.set(-.08,0,.08);const c=new Z(new Un(.085,.025,6,12),this.clothMat);c.position.set(.08,0,.08),s.add(r,a,c),this.torsoGroup.add(s),this.windKeyNode=s}else if(t==="ninja"){const e=new Z(new gi(.52,.22,14),this.headMat);e.position.set(0,.3,.02),Ft(e,.018),this.headGroup.add(e);const n=new Z(new ae(.065,.065,.56,8),this.headMat);n.position.set(0,.08,.29),n.rotation.z=.68,Ft(n,.014),this.torsoGroup.add(n),this.addTrailingScarf(.24,this.clothMat)}}addTrailingScarf(t,e){const n=new Jt;n.position.set(0,t,.25);const i=new Z(x_,e);i.position.set(0,-.2,.04),i.rotation.x=.45,Ft(i,.013),n.add(i),this.torsoGroup.add(n),this.rearSwayNodes.push(n)}triggerSquash(t=-.32){this.squashVel+=t*12}applyTraits(t){const e=t.appliedMutations.length!==this.currentTraits.appliedMutations.length;this.currentTraits={...t},this.visualGroup.scale.setScalar(t.overallScale),e&&this.triggerSquash(-.36),this.headGroup.scale.setScalar(t.headScale),this.torsoGroup.scale.set(t.torsoScale,1,t.torsoScale);const n=Math.min(1.6,t.torsoScale*.85+.15),i=t.legScale;this.leftLeg.scale.set(n,i,n),this.rightLeg.scale.set(n,i,n),this.leftLeg.position.set(-.13*t.torsoScale,-.34,0),this.rightLeg.position.set(.13*t.torsoScale,-.34,0);const s=.34+.38*i;this.torsoGroup.position.y=s,this.headGroup.position.y=s+.38+.24*t.headScale,t.rocketBoots&&(this.leftLeg.traverse(r=>{r instanceof Z&&r.geometry!==Lr&&r.material!==this.accentMat&&r.material===this.limbMat&&(r.material=this.accentMat)}),this.rightLeg.traverse(r=>{r instanceof Z&&r.geometry!==Lr&&r.material!==this.accentMat&&r.material===this.limbMat&&(r.material=this.accentMat)})),this.setFeverGlow(t.humanMeteor)}setFeverGlow(t){const e=t?16498468:0,n=t?.55:0;this.bodyMat.emissive.setHex(e),this.bodyMat.emissiveIntensity=n,this.headMat.emissive.setHex(e),this.headMat.emissiveIntensity=n*.78;const i=t?.85:.38;this.bodyMat.userData.ghibliUniforms&&(this.bodyMat.userData.ghibliUniforms.uRimStrength.value=i),this.shieldBubble.visible=t}updateSquashAndBlink(t){const e=-165*this.squashAmt-14*this.squashVel;this.squashVel+=e*t,this.squashAmt=ye.clamp(this.squashAmt+this.squashVel*t,-.36,.38);const n=this.currentTraits.overallScale,i=Math.max(.68,1+this.squashAmt),s=1/Math.sqrt(i);this.visualGroup.scale.set(n*s,n*i,n*s),this.blinkTimer-=t,this.blinkTimer<=0&&(this.blinkTimer>-.11?(this.leftEyeMesh.scale.y=.14,this.rightEyeMesh.scale.y=.14):(this.leftEyeMesh.scale.y=1,this.rightEyeMesh.scale.y=1,this.blinkTimer=2.4+Math.random()*2.8))}updateGroundShadow(){this.shadowBlob.visible=!0;const t=Math.max(0,this.root.position.y);this.shadowBlob.position.y=.03-this.root.position.y;const e=Math.max(.32,(1-t*.12)*this.currentTraits.overallScale*this.currentTraits.torsoScale);this.shadowBlob.scale.setScalar(e),this.shadowMat.opacity=ye.clamp(.72-t*.09,.14,.72)}updateIdleWave(t,e,n){if(this.mode!=="running")return;const i=t*4.2+this.phaseOffset;this.root.position.x=ye.lerp(this.root.position.x,n.x,Math.min(1,8*e)),this.root.position.z=ye.lerp(this.root.position.z,n.z,Math.min(1,8*e)),this.root.position.y=ye.lerp(this.root.position.y,n.y+Math.abs(Math.sin(i))*.09,Math.min(1,10*e)),this.root.rotation.x=ye.lerp(this.root.rotation.x,0,Math.min(1,8*e)),this.root.rotation.z=ye.lerp(this.root.rotation.z,0,Math.min(1,8*e)),this.leftLeg.rotation.x=0,this.rightLeg.rotation.x=0,this.leftArm.rotation.z=1.7+Math.sin(i*1.4)*.42,this.rightArm.rotation.z=-1.7-Math.sin(i*1.4)*.42,this.headGroup.rotation.z=Math.sin(i*.7)*.1;for(const s of this.rearSwayNodes)s.rotation.z=Math.sin(i*.9)*.18,s.rotation.x=.15+Math.cos(i)*.08;this.windKeyNode&&(this.windKeyNode.rotation.z+=2.2*e),this.updateSquashAndBlink(e),this.updateGroundShadow()}updateRunning(t,e,n,i,s=0,r=1){if(this.mode!=="running")return;this.lastTargetY>.35&&n.y<=.08&&this.triggerSquash(-.34),this.lastTargetY=n.y;const a=13.5*this.currentTraits.speedMult,c=t*a+this.phaseOffset,l=this.currentTraits.slippery?3.2:11.5;this.root.position.x=ye.lerp(this.root.position.x,n.x,Math.min(1,l*e)),this.root.position.z=ye.lerp(this.root.position.z,n.z,Math.min(1,16*e));const h=Math.abs(Math.sin(c))*.14*this.currentTraits.legScale*r;this.root.position.y=ye.lerp(this.root.position.y,n.y+h,Math.min(1,18*e));const d=Math.sin(c)*.76;this.leftLeg.rotation.x=d,this.rightLeg.rotation.x=-d,this.leftArm.rotation.z=0,this.rightArm.rotation.z=0,this.leftArm.rotation.x=-d*.9,this.rightArm.rotation.x=d*.9;for(const f of this.rearSwayNodes)f.rotation.x=.42+Math.sin(c*1.4)*.24*r,f.rotation.z=-i*.35+Math.cos(c*1.1)*.22;this.windKeyNode&&(this.windKeyNode.rotation.z+=5.2*this.currentTraits.speedMult*e);const u=Math.sin(c*.5)*.12*this.currentTraits.headScale;this.headGroup.rotation.z=u-i*.26,this.headGroup.rotation.x=Math.cos(c)*.08*this.currentTraits.headScale,this.root.rotation.z=ye.lerp(this.root.rotation.z,-i*.22,Math.min(1,10*e)),this.root.rotation.x=ye.lerp(this.root.rotation.x,s,Math.min(1,10*e)),this.updateSquashAndBlink(e),this.updateGroundShadow()}convertToRagdoll(t,e,n,i){if(this.mode!=="running")return;this.mode="ragdoll",this.shadowBlob.visible=!1,this.shieldBubble.visible=!1,this.visualGroup.scale.setScalar(this.currentTraits.overallScale),this.mouthMesh.scale.set(1.65,1.55,.9);const s=this.currentTraits.overallScale,r=2.4*this.currentTraits.massMult*s,a=this.root.position,c=a.y+this.torsoGroup.position.y*s,l=new vt({mass:r,material:e,position:new M(a.x,Math.max(.75,c),a.z),linearDamping:.05,angularDamping:.08}),h=new M(.24*this.currentTraits.torsoScale*s,.42*s,.2*this.currentTraits.torsoScale*s);if(l.addShape(new Dn(h)),!i){const d=.32*this.currentTraits.headScale*s;l.addShape(new xa(d),new M(0,.55*s+d*.5,0))}if(l.velocity.copy(n),l.angularVelocity.set((Math.random()-.5)*10,(Math.random()-.5)*8,(Math.random()-.5)*10),t.addBody(l),this.body=l,i){const d=.32*this.currentTraits.headScale*s,u=a.y+this.headGroup.position.y*s,f=new vt({mass:1*this.currentTraits.headScale*s,material:e,position:new M(a.x,Math.max(1.2,u),a.z),linearDamping:.05,angularDamping:.1});f.addShape(new xa(d)),f.velocity.set(n.x+(Math.random()-.5)*2,n.y+1.5,n.z),t.addBody(f),this.headBody=f;const g=new Ph(l,new M(0,.48*s,0),f,new M(0,-d*.85,0),1e5);t.addConstraint(g),this.neckConstraint=g}}syncFromRagdoll(t){if(this.mode!=="ragdoll"||!this.body)return;if(this.root.position.set(this.body.position.x,this.body.position.y,this.body.position.z),this.root.quaternion.set(this.body.quaternion.x,this.body.quaternion.y,this.body.quaternion.z,this.body.quaternion.w),this.torsoGroup.position.set(0,0,0),this.headBody){const n=new D(this.headBody.position.x,this.headBody.position.y,this.headBody.position.z);this.root.worldToLocal(n),this.headGroup.position.copy(n);const i=this.root.quaternion.clone().invert(),s=new is(this.headBody.quaternion.x,this.headBody.quaternion.y,this.headBody.quaternion.z,this.headBody.quaternion.w);this.headGroup.quaternion.copy(i.multiply(s))}else this.headGroup.position.set(0,.65,0);const e=Math.sin(t*24+this.phaseOffset)*1.15;this.leftArm.rotation.z=1.2+e,this.rightArm.rotation.z=-1.2-e,this.leftLeg.rotation.x=e*.9,this.rightLeg.rotation.x=-e*.9,this.windKeyNode&&(this.windKeyNode.rotation.z+=.25)}disposeFromWorld(t,e){this.mode="dead",e.remove(this.root),this.neckConstraint&&(t.removeConstraint(this.neckConstraint),this.neckConstraint=null),this.headBody&&(t.removeBody(this.headBody),this.headBody=null),this.body&&(t.removeBody(this.body),this.body=null),this.bodyMat.dispose(),this.headMat.dispose(),this.limbMat.dispose(),this.accentMat.dispose(),this.clothMat.dispose(),this.eyeMat.dispose(),this.blushMat.dispose(),this.shadowMat.dispose(),this.shieldMat.dispose()}}const Lh=[{id:"wrecking_pinball",title:"WRECKING PINBALL!",pair:["giant_head","rubber_bones"],apply:o=>{o.restitution=.99,o.massMult*=1.4}},{id:"human_meteor",title:"HUMAN METEOR!",pair:["mega_sumo","rocket_boots"],apply:o=>{o.humanMeteor=!0,o.speedMult=Math.max(o.speedMult,1.6)}},{id:"frog_ninjas",title:"FROG NINJAS!",pair:["noodle_legs","tiny_mini"],apply:o=>{o.legScale=Math.min(2.8,o.legScale*1.25),o.speedMult=Math.max(o.speedMult,1.45)}},{id:"mega_titan",title:"MEGA TITAN!",pair:["giant_head","mega_sumo"],apply:o=>{o.overallScale=Math.min(1.45,o.overallScale*1.25),o.massMult*=1.65}},{id:"chaos_magnet",title:"CHAOS MAGNET!",pair:["magnetic","rubber_bones"],apply:o=>{o.magnetic=!0,o.restitution=.96}}];function bl(){return{headScale:1,legScale:1,torsoScale:1,overallScale:1,massMult:1,restitution:.35,speedMult:1,magnetic:!1,rocketBoots:!1,slippery:!1,humanMeteor:!1,appliedMutations:[],activeLabels:[],synergyLabels:[]}}function M_(o,t){let e="";switch(t){case"giant_head":o.headScale=Math.min(3.1,o.headScale*2.2),o.massMult*=1.35,o.activeLabels.push("GIANT HEAD"),e="GIANT HEAD!";break;case"noodle_legs":o.legScale=Math.min(2.4,o.legScale*1.9),o.restitution=Math.max(o.restitution,.65),o.speedMult=Math.min(1.45,o.speedMult*1.15),o.activeLabels.push("NOODLE LEGS"),e="NOODLE LEGS!";break;case"mega_sumo":o.torsoScale=Math.min(2.3,o.torsoScale*1.75),o.massMult*=2.6,o.activeLabels.push("MEGA SUMO"),e="MEGA SUMO!";break;case"rubber_bones":o.restitution=.94,o.activeLabels.push("RUBBER BONES"),e="RUBBER BONES!";break;case"tiny_mini":o.overallScale=Math.max(.55,o.overallScale*.62),o.speedMult=Math.min(1.5,o.speedMult*1.2),o.activeLabels.push("TINY MINI"),e="TINY SQUAD!";break;case"magnetic":o.magnetic=!0,o.activeLabels.push("MAGNET"),e="COIN MAGNET!";break;case"rocket_boots":o.rocketBoots=!0,o.speedMult=Math.min(1.6,o.speedMult*1.35),o.activeLabels.push("ROCKET BOOTS"),e="TURBO BOOTS!";break}o.appliedMutations.includes(t)||o.appliedMutations.push(t);let n=null;for(const i of Lh){const[s,r]=i.pair;if(!o.synergyLabels.includes(i.title)&&o.appliedMutations.includes(s)&&o.appliedMutations.includes(r)){o.synergyLabels.push(i.title),o.activeLabels.push(i.title),i.apply(o),n=i;break}}return{message:e,unlockedSynergy:n}}function El(o,t){const e=t.value??1;switch(t.op){case"add":return o+e;case"mul":return o*e;case"sub":return Math.max(1,o-e);case"div":return Math.max(1,Math.floor(o/Math.max(2,e)));default:return o}}const Tl=[{name:"Sunlit Clover Valley",skyTop:"#569cd6",skyBottom:"#e9f2db",trackColor:"#dfd2b8",stripeColor:"#f4c44e",trimColor:"#7eb77f"},{name:"Sakura Blossom Terrace",skyTop:"#719ad4",skyBottom:"#f7dce5",trackColor:"#e8dbd0",stripeColor:"#ee7b9d",trimColor:"#f3b0c4"},{name:"Amber Autumn Ridge",skyTop:"#d47446",skyBottom:"#fbe3b5",trackColor:"#d4b795",stripeColor:"#f6ad3b",trimColor:"#e89d4e"},{name:"Starlight Lantern Festival",skyTop:"#2c3869",skyBottom:"#aba0d1",trackColor:"#948ea9",stripeColor:"#fbbf24",trimColor:"#7968a6"}],yo=[{kind:"mutate",label:"GIANT HEAD",sublabel:"3x BONK MASS",colorHex:"#3d7a8a",mutation:"giant_head"},{kind:"mutate",label:"NOODLE LEGS",sublabel:"MEGA BOUNCE",colorHex:"#5ca96c",mutation:"noodle_legs"},{kind:"mutate",label:"MEGA SUMO",sublabel:"CRUSH WALLS",colorHex:"#d97724",mutation:"mega_sumo"},{kind:"mutate",label:"RUBBER BONES",sublabel:"PINBALL CHAOS",colorHex:"#d96b70",mutation:"rubber_bones"},{kind:"mutate",label:"TINY SQUAD",sublabel:"DODGE EASY",colorHex:"#7b6ba8",mutation:"tiny_mini"},{kind:"mutate",label:"COIN MAGNET",sublabel:"CHARM PULL",colorHex:"#457b9d",mutation:"magnetic"},{kind:"mutate",label:"ROCKET BOOTS",sublabel:"TURBO SPRINT",colorHex:"#c94a38",mutation:"rocket_boots"}],Al=[{kind:"count",label:"+3 CLONES",sublabel:"SQUAD UP!",colorHex:"#52946b",op:"add",value:3},{kind:"count",label:"+5 CLONES",sublabel:"PACK IT IN!",colorHex:"#3f8f63",op:"add",value:5},{kind:"count",label:"x2 CLONES",sublabel:"DOUBLE TROUBLE",colorHex:"#4e9178",op:"mul",value:2},{kind:"count",label:"x3 CLONES",sublabel:"CROWD SURGE!",colorHex:"#2f7f67",op:"mul",value:3},{kind:"count",label:"x4 CLONES",sublabel:"ARMY MODE!",colorHex:"#2c6e63",op:"mul",value:4}],Cl=[{kind:"trap",label:"-3 CLONES",sublabel:"OOF!",colorHex:"#c94a38",op:"sub",value:3},{kind:"trap",label:"÷ 2 SQUAD",sublabel:"HALF GONE!",colorHex:"#b3392e",op:"div",value:2},{kind:"trap",label:"ICE FEET",sublabel:"SLIPPERY!",colorHex:"#c94a38",trapType:"slippery"}],Ir={kind:"mystery",label:"? MYSTERY ?",sublabel:"LUCKY SPIN!",colorHex:"#8d6aa8"};function w_(o){let t=o*9301+49297;return()=>(t=(t*9301+49297)%233280,t/233280)}function b_(o){const t=w_(o+17),e=Tl[(o-1)%Tl.length],n=Math.min(310,175+o*10),i=[],s=[],r=[],a=Math.min(10,5+Math.floor(o*.7)),c=(n-28)/a;for(let d=0;d<a;d++){const u=-(18+d*c),f=Math.floor(t()*yo.length),g=yo[f],v=Math.min(Al.length-1,Math.floor(t()*(2+Math.min(3,Math.floor(o/2))))),m=Al[v];let p,x;if(d===0)p=g,x=m;else if(d===a-1&&t()>.35)p=t()>.5?Ir:m,x=p===Ir?m:Ir;else if(d%2===1&&t()>.35){const _=Cl[Math.floor(t()*Cl.length)];t()>.5?(p=g,x=_):(p=_,x=m)}else{const _=yo[(f+2)%yo.length];p=t()>.5?g:m,x=p===g?m:_}i.push({z:u,left:p,right:x});const y=u-c*.48;if(y>-(n-14)){const _=(t()-.5)*3.8,C=(o+d)%6;if(C===0)s.push({z:y+2,type:"spring_jump",x:_*.65,speed:1}),o>=2&&s.push({z:y-3.5,type:"low_laser",x:_*.65,speed:1,width:3.6});else if(C===1){const R=t()>.5;s.push({z:y,type:"smash_wall",x:R?-2.2:2.2,speed:0,width:3.8,variant:"glass"}),s.push({z:y,type:"smash_wall",x:R?2.2:-2.2,speed:0,width:3.8,variant:"brick"})}else C===2?s.push({z:y,type:"sliding_crusher",x:0,speed:1.9+Math.min(2.1,o*.16),width:2.5}):C===3?o>=3?(s.push({z:y,type:"sweeper",x:-2.1,speed:2.2+Math.min(1.6,o*.12),width:3}),s.push({z:y,type:"sweeper",x:2.1,speed:-(2.2+Math.min(1.6,o*.12)),width:3})):s.push({z:y,type:"sweeper",x:_*.45,speed:(2.1+Math.min(2,o*.14))*(t()>.5?1:-1),width:3.5}):C===4?t()>.4?s.push({z:y,type:"pendulum",x:_*.5,speed:2.3+Math.min(1.6,o*.1)}):(s.push({z:y,type:"low_laser",x:_*.6,speed:1,width:3.8}),s.push({z:y+3.2,type:"boost_pad",x:-_*.6,speed:1})):(s.push({z:y,type:"barrel_cluster",x:_>=0?1.9:-1.9,speed:0}),s.push({z:y,type:"boost_pad",x:_>=0?-2:2,speed:1}));const E=(t()-.5)*5,A=(t()-.5)*5;r.push({zStart:u-4,zEnd:y+3,xStart:E,xEnd:A,count:5})}}const l=["jenga_pins","barrel_fort","glass_pyramid","mega_alley"],h=l[(o-1)%l.length];return{stageNumber:o,length:n,biome:e,gates:i,hazards:s,coinArcs:r,towerStyle:h}}const So=[6072684,15316044,14248816,4553629,14251812,9267880],Rl=[16041038,6465660,14248816,5154984,16775399,14251812];function E_(o){const t=o.name.toLowerCase();return t.includes("sakura")||t.includes("blossom")?{hillBase:"#87b079",hillWash:"#b6d49f",treeCanopy:16031929,treeAlt:16437983,driftHex:16502760,isStarlight:!1}:t.includes("autumn")||t.includes("amber")?{hillBase:"#c28749",hillWash:"#e5b265",treeCanopy:14646067,treeAlt:15840328,driftHex:16498468,isStarlight:!1}:t.includes("starlight")||t.includes("lantern")?{hillBase:"#4c5f6e",hillWash:"#6b8091",treeCanopy:3894892,treeAlt:5408893,driftHex:16638023,isStarlight:!0}:{hillBase:"#75aa66",hillWash:"#a2ce82",treeCanopy:5674589,treeAlt:8173678,driftHex:16775132,isStarlight:!1}}class T_{constructor(t,e,n,i){F(this,"group",new Jt);F(this,"spectators",[]);F(this,"balloons",[]);F(this,"pinwheels",[]);F(this,"windmillSails",[]);F(this,"clouds",[]);F(this,"buntingFlags",[]);F(this,"ambientDrifts",[]);F(this,"confetti",[]);F(this,"disposables",[]);F(this,"cheerBoostTimer",0);F(this,"specGeo",new Ls(.22,.34,4,8));F(this,"armGeo",new Ls(.055,.24,4,6));F(this,"hatGeo",new gi(.32,.14,10));F(this,"confettiGeo",new Qn(.28,.16));F(this,"woodMat");F(this,"creamMat");this.scene=t;const s=E_(i);this.woodMat=this.track(Bt({color:10908745,map:Is("#9c683d","#5c381a"),hatchStrength:.16,rimStrength:.24})),this.creamMat=this.track(Bt({color:16249313,hatchStrength:.1,rimStrength:.35})),this.buildValleyHills(e,n,s),this.buildInstancedTrees(e,n,s),this.buildWindmills(e,s),this.buildCumulusClouds(e),this.buildTrackStands(e),this.buildArenaStands(n),this.buildSkyBalloons(e),this.buildRampPinwheels(n),this.buildAmbientDrifts(e,s),this.scene.add(this.group)}track(t){return this.disposables.push(t),t}buildValleyHills(t,e,n){const i=t+120,s=(e-55)*.5+10,r=this.track(new Qn(240,i+90,28,36));r.rotateX(-Math.PI/2);const a=r.attributes.position;for(let h=0;h<a.count;h++){const d=a.getX(h),u=a.getZ(h)+s,f=Math.abs(d);if(f<20)a.setY(h,-6.5);else{const g=Math.min(1,(f-20)/30),v=Math.sin(u*.055+(d>0?.8:2.1))*3.8+Math.cos(f*.12)*2.4+g*8.5;a.setY(h,-6.5+g*(4.8+v))}}r.computeVertexNormals();const c=this.track(Bt({color:16777215,map:i_(n.hillBase,n.hillWash,8,12),hatchStrength:.16,hatchScale:.25,rimStrength:.18,worldLock:!0})),l=new Z(r,c);l.position.set(0,0,s),l.receiveShadow=!0,this.group.add(l)}buildInstancedTrees(t,e,n){const i=[];for(let p=6;p>e-55;p-=11.5)[-1,1].forEach((x,y)=>{const _=Math.abs(Math.round(p))+y*7,C=22.5+_%5*3.8,E=x*C,A=Math.min(1,(C-20)/30),R=-6.5+A*(4.8+Math.sin(p*.055+(E>0?.8:2.1))*3.8+Math.cos(C*.12)*2.4+A*8.5)-.5;i.push({x:E,y:R,z:p+(_%3-1)*2.2,s:.9+_%4*.28,alt:_%2===0})});const s=this.track(new ae(.32,.48,2.8,7)),r=this.track(new No(1.75,1)),a=this.track(new No(1.3,1)),c=this.track(Bt({color:8146994,hatchStrength:.18,rimStrength:.2})),l=this.track(Bt({color:n.treeCanopy,hatchStrength:.15,rimStrength:.35})),h=this.track(Bt({color:n.treeAlt,hatchStrength:.15,rimStrength:.35})),d=new gr(s,c,i.length),u=i.filter(p=>!p.alt),f=i.filter(p=>p.alt),g=new gr(r,l,Math.max(1,u.length)),v=new gr(a,h,Math.max(1,f.length)),m=new Se;i.forEach((p,x)=>{m.position.set(p.x,p.y+1.3*p.s,p.z),m.scale.setScalar(p.s),m.rotation.y=x*1.1%(Math.PI*2),m.updateMatrix(),d.setMatrixAt(x,m.matrix)}),u.forEach((p,x)=>{m.position.set(p.x,p.y+3.4*p.s,p.z),m.scale.set(p.s*1.15,p.s*.95,p.s*1.15),m.rotation.y=x*.8,m.updateMatrix(),g.setMatrixAt(x,m.matrix)}),f.forEach((p,x)=>{m.position.set(p.x,p.y+3.2*p.s,p.z),m.scale.set(p.s*1.25,p.s*1,p.s*1.25),m.rotation.y=x*1.2,m.updateMatrix(),v.setMatrixAt(x,m.matrix)}),this.group.add(d,g,v)}buildWindmills(t,e){const n=this.track(Bt({color:e.isStarlight?4544652:13193787,hatchStrength:.16,rimStrength:.35})),i=this.track(new ae(1.15,1.55,6.2,10)),s=this.track(new gi(1.65,2.2,10)),r=this.track(new Xt(.62,3.2,.08));for(let a=0;a<3;a++){const c=a%2===0?-1:1,l=c*(25+a%2*5),h=-24-a*Math.max(24,t/3.4),d=-2.2,u=new Jt;u.position.set(l,d,h),u.rotation.y=c*-.35;const f=new Z(i,this.creamMat);f.position.y=3.1,Ft(f,.045);const g=new Z(s,n);g.position.y=7.2,Ft(g,.04);const v=new Jt;v.position.set(0,5.4,1.32);for(let m=0;m<4;m++){const p=m*Math.PI/2,x=new Z(r,this.creamMat);x.position.set(Math.cos(p)*1.75,Math.sin(p)*1.75,0),x.rotation.z=p+Math.PI/2,te(x),v.add(x)}u.add(f,g,v),this.group.add(u),this.windmillSails.push(v)}}buildCumulusClouds(t){const e=this.track(Bt({color:16776952,shadowTint:13157608,hatchStrength:.08,rimStrength:.45})),n=this.track(new se(1,12,10));for(let i=0;i<12;i++){const s=new Jt,a=(i%2===0?-1:1)*(18+i%4*7.5),c=11+i%3*4.2,l=-6-i*((t+45)/11);[[0,.35,0,2.7],[-2,-.1,.2,2.05],[2.05,-.05,-.15,2.15],[-.9,-.45,.9,1.55]].forEach(([d,u,f,g])=>{const v=new Z(n,e);v.position.set(d,u,f),v.scale.set(g*1.15,g*.85,g),Ft(v,.025,7564156),s.add(v)}),s.position.set(a,c,l),this.group.add(s),this.clouds.push({group:s,baseX:a,phase:i*.9})}}createSpectator(t,e,n,i,s){const r=new Jt;r.position.set(t,e,n),r.rotation.y=i>0?Math.PI/2:-Math.PI/2;const a=So[s%So.length],c=this.track(Bt({color:a,hatchStrength:.14,rimStrength:.35})),l=this.track(Bt({color:16379348,hatchStrength:.08,rimStrength:.35})),h=this.track(Bt({color:15123315,hatchStrength:.12})),d=new Z(this.specGeo,c);d.position.y=.4,Ft(d,.018),r.add(d);const u=new Z(this.track(new se(.21,10,8)),l);if(u.position.y=.84,Ft(u,.016),r.add(u),s%2===0){const v=new Z(this.hatGeo,h);v.position.y=1.02,Ft(v,.014),r.add(v)}const f=new Z(this.armGeo,c);f.position.set(-.28,.65,0);const g=new Z(this.armGeo,c);g.position.set(.28,.65,0),r.add(f,g),this.group.add(r),this.spectators.push({group:r,leftArm:f,rightArm:g,baseY:e,phase:s*.75})}addBuntingLine(t,e,n,i){const s=this.track(new gi(.28,.46,3)),r=Math.max(4,Math.floor(Math.abs(i-n)/2.2));for(let a=0;a<=r;a++){const c=a/r,l=ye.lerp(n,i,c),h=So[a%So.length],d=this.track(Bt({color:h,rimStrength:.4})),u=new Z(s,d);u.rotation.z=Math.PI,u.position.set(t,e-Math.sin(c*Math.PI)*.35,l),this.group.add(u),this.buntingFlags.push(u)}}buildTrackStands(t){const e=this.track(new Xt(2.8,1.4,14)),n=this.track(new Xt(2.95,.22,14.3));for(let i=-22;i>-t+16;i-=34)[-7.4,7.4].forEach((s,r)=>{const a=new Z(e,this.woodMat);a.position.set(s,.2,i),te(a),this.group.add(a);const c=new Z(n,this.creamMat);c.position.set(s,.96,i),te(c),this.group.add(c),this.addBuntingLine(s+(s<0?1.2:-1.2),2.35,i-6.5,i+6.5);for(let l=0;l<6;l++){const h=i-5+l*2;this.createSpectator(s+(s<0?.3:-.3),1.06,h,-s,l+r*3)}})}buildArenaStands(t){const e=this.track(new Xt(3.2,1.8,38)),n=this.track(new Xt(3.35,.28,38.3));[-11.8,11.8].forEach((i,s)=>{const r=new Z(e,this.woodMat);r.position.set(i,.4,t-22),te(r),this.group.add(r);const a=new Z(n,this.creamMat);a.position.set(i,1.36,t-22),te(a),this.group.add(a),this.addBuntingLine(i+(i<0?1.3:-1.3),2.85,t-40,t-4);for(let c=0;c<12;c++){const l=t-6-c*2.9;this.createSpectator(i+(i<0?.4:-.4),1.5,l,-i,c+s*5)}})}buildSkyBalloons(t){const e=[14248816,5154984,16041038,6465660],n=this.track(new se(2.2,14,12)),i=this.track(new Un(2.22,.14,6,18)),s=this.track(new Xt(.95,.72,.95));for(let r=0;r<5;r++){const a=new Jt,c=(r%2===0?-1:1)*(15+r%3*4.5),l=11+r%3*3.5,h=-15-r*(t/4.5),d=this.track(Bt({color:e[r%e.length],hatchStrength:.14,rimStrength:.42})),u=new Z(n,d);u.scale.set(1,1.22,1),Ft(u,.045),a.add(u);const f=new Z(i,this.creamMat);f.rotation.x=Math.PI/2,a.add(f);const g=new Z(s,this.woodMat);g.position.y=-3.15,te(g),a.add(g),a.position.set(c,l,h),this.group.add(a),this.balloons.push({group:a,baseX:c,baseY:l,phase:r*1.4})}}buildRampPinwheels(t){const e=this.track(new ae(.22,.28,5.5,10)),n=this.track(new Xt(.45,1.65,.12)),i=[16041038,5154984,14248816,6465660];[-5.4,5.4].forEach(s=>{const r=new Z(e,this.woodMat);r.position.set(s,2.75,t),te(r),this.group.add(r);const a=new Jt;a.position.set(s,5.5,t);for(let c=0;c<4;c++){const l=this.track(Bt({color:i[c],rimStrength:.45})),h=new Z(n,l),d=c*Math.PI/2;h.position.set(Math.cos(d)*.85,Math.sin(d)*.85,0),h.rotation.z=d+Math.PI/2,te(h),a.add(h)}this.group.add(a),this.pinwheels.push(a)})}buildAmbientDrifts(t,e){const n=this.track(new zo(e.isStarlight?.14:.12,6)),i=this.track(new Ve({color:e.driftHex,transparent:!0,opacity:e.isStarlight?.85:.72,side:Qe}));for(let s=0;s<42;s++){const r=new Z(n,i),a=(Math.random()-.5)*26,c=.8+Math.random()*8.5,l=-Math.random()*(t+30);r.position.set(a,c,l),r.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3),this.group.add(r),this.ambientDrifts.push({mesh:r,baseX:a,baseY:c,baseZ:l,speedY:e.isStarlight?.4:.75,swayPhase:s*.65})}}triggerCheer(t=2){this.cheerBoostTimer=Math.max(this.cheerBoostTimer,t)}spawnConfettiBurst(t,e=36){for(let n=0;n<e;n++){const i=Rl[n%Rl.length],s=new Ve({color:i,side:Qe}),r=new Z(this.confettiGeo,s);r.position.copy(t).add(new D((Math.random()-.5)*3,Math.random()*1.5,(Math.random()-.5)*2)),this.group.add(r),this.confetti.push({mesh:r,vel:new D((Math.random()-.5)*14,7+Math.random()*11,(Math.random()-.5)*12),rotSpeed:new D(Math.random()*12,Math.random()*12,Math.random()*12),life:1.8+Math.random()*.6})}}update(t,e){this.cheerBoostTimer>0&&(this.cheerBoostTimer-=e);const n=this.cheerBoostTimer>0,i=n?11.5:4.2,s=n?.52:.14;for(const r of this.spectators){const a=Math.abs(Math.sin(t*i+r.phase));r.group.position.y=r.baseY+a*s;const c=Math.sin(t*i*1.2+r.phase)*(n?.65:.22);r.leftArm.rotation.z=(n?2.4:1.7)+c,r.rightArm.rotation.z=-(n?2.4:1.7)-c}for(const r of this.balloons)r.group.position.y=r.baseY+Math.sin(t*.9+r.phase)*.9,r.group.position.x=r.baseX+Math.cos(t*.45+r.phase)*.8,r.group.rotation.y=Math.sin(t*.4+r.phase)*.25;for(const r of this.pinwheels)r.rotation.z+=(n?6.5:2.2)*e;for(const r of this.windmillSails)r.rotation.z+=.85*e;for(const r of this.clouds)r.group.position.x=r.baseX+Math.sin(t*.16+r.phase)*1.8;for(let r=0;r<this.buntingFlags.length;r++)this.buntingFlags[r].rotation.x=Math.sin(t*(n?9:3.2)+r*.5)*.28;for(const r of this.ambientDrifts){const a=t*r.speedY+r.swayPhase;r.mesh.position.x=r.baseX+Math.sin(a*1.2)*1.6,r.mesh.position.y=r.baseY+Math.cos(a*.9)*.9,r.mesh.rotation.z+=1.4*e,r.mesh.rotation.x+=.9*e}for(let r=this.confetti.length-1;r>=0;r--){const a=this.confetti[r];a.life-=e,a.vel.y-=13*e,a.vel.x*=Math.pow(.55,e),a.mesh.position.addScaledVector(a.vel,e),a.mesh.rotation.x+=a.rotSpeed.x*e,a.mesh.rotation.y+=a.rotSpeed.y*e,a.mesh.rotation.z+=a.rotSpeed.z*e,a.life<=0&&(this.group.remove(a.mesh),a.mesh.material.dispose(),this.confetti.splice(r,1))}}dispose(){this.scene.remove(this.group),this.confetti.forEach(t=>t.mesh.material.dispose()),this.disposables.forEach(t=>t.dispose()),this.specGeo.dispose(),this.armGeo.dispose(),this.hatGeo.dispose(),this.confettiGeo.dispose()}}function A_(o,t){const e=o*.48,n=t,i=[new ht(.01,-n*.5),new ht(e*.85,-n*.5),new ht(e*1,-n*.12),new ht(e*.62,n*.15),new ht(e*.78,n*.36),new ht(e*.42,n*.48),new ht(.01,n*.5)];return new Ns(i,12)}class C_{constructor(t,e,n,i,s){F(this,"group",new Jt);F(this,"props",[]);F(this,"buckets",[]);F(this,"groundBodies",[]);F(this,"particles",[]);F(this,"arenaGeos",[]);F(this,"arenaMats",[]);F(this,"particleGeo",new se(.35,10,8));F(this,"totalPossibleScore",1);F(this,"currentTowerPoints",0);F(this,"isBossStage");F(this,"bossDefeated",!1);F(this,"bossTorsoBody",null);F(this,"bossHeadBody",null);F(this,"bossNeckConstraint",null);F(this,"bossTorsoGroup",null);F(this,"bossHeadGroup",null);F(this,"bossStartPos",new D);this.scene=t,this.world=e,this.propMaterial=n,this.isBossStage=s.stageNumber%3===0,this.buildArenaFloor(i),this.buildTower(i,s),this.isBossStage&&this.buildBoss(i),this.scene.add(this.group)}trackGeo(t){return this.arenaGeos.push(t),t}trackMat(t){return this.arenaMats.push(t),t}buildArenaFloor(t){const e=t-26,n=new Dn(new M(18,.5,36)),i=new vt({mass:0,material:this.propMaterial});i.addShape(n),i.position.set(0,-.5,e),this.world.addBody(i),this.groundBodies.push(i);const s=this.trackGeo(new Xt(36,1,72)),r=this.trackMat(Bt({color:16051416,map:l_(),hatchStrength:.12,hatchScale:.45,rimStrength:.14,worldLock:!0})),a=new Z(s,r);a.position.set(0,-.5,e),a.receiveShadow=!0,te(a,25),this.group.add(a);const c=this.trackGeo(new Xt(1.1,.8,72)),l=this.trackMat(Bt({color:14076852,map:ws("#dfd5be","#6fa166",1,12),hatchStrength:.16,rimStrength:.25}));[-17.6,17.6].forEach(x=>{const y=new Z(c,l);y.position.set(x,.35,e),y.receiveShadow=!0,te(y),this.group.add(y);const _=new vt({mass:0,material:this.propMaterial});_.addShape(new Dn(new M(.55,4,36))),_.position.set(x,4,e),this.world.addBody(_),this.groundBodies.push(_)});const h=t-57.5,d=new vt({mass:0,material:this.propMaterial});d.addShape(new Dn(new M(18,4.5,.8))),d.position.set(0,4.5,h),this.world.addBody(d),this.groundBodies.push(d);const u=this.trackGeo(new Xt(36.3,4.2,1.5)),f=new Z(u,l);f.position.set(0,2.1,h),f.receiveShadow=!0,te(f),this.group.add(f);const g=[{mult:1,color:"#457b9d"},{mult:2,color:"#52946b"},{mult:3,color:"#d97724"},{mult:5,color:"#c94a38"}],v=this.trackGeo(new ae(.18,.22,1,8)),m=this.trackMat(Bt({color:10908745,map:Is("#9c683d","#5c381a"),hatchStrength:.18})),p=this.trackGeo(new se(.46,10,8));g.forEach((x,y)=>{const _=t-9-y*11,C=_-5.2,E=_+5.2;this.buckets.push({zMin:C,zMax:E,multiplier:x.mult});const A=this.trackMat(new Ve({map:h_(x.mult,x.color)})),R=this.trackGeo(new Qn(16,10)),w=new Z(R,A);w.rotation.x=-Math.PI/2,w.position.set(0,.03,_),this.group.add(w);const S=this.trackMat(Bt({color:new Wt(x.color).getHex(),emissive:new Wt(x.color).getHex(),emissiveIntensity:.42,rimStrength:.55}));[-8.6,8.6].forEach(L=>{const O=2+y*.48,I=new Z(v,m);I.scale.set(1,O,1),I.position.set(L,O/2,_),this.group.add(I);const B=new Z(p,S);B.scale.set(1,1.25,1),B.position.set(L,O+.45,_),Ft(B,.022),this.group.add(B)})})}addBlock(t,e,n,i,s,r,a,c,l){const h=c==="glass"?.6:c==="barrel"?1.8:1.1,d=new vt({mass:h,material:this.propMaterial,position:new M(t,e,n),allowSleep:!0,sleepSpeedLimit:.2,sleepTimeLimit:.5});c==="pin"||c==="barrel"?d.addShape(new Mv(i*.5,i*.5,s,10)):d.addShape(new Dn(new M(i/2,s/2,r/2))),d.sleep(),this.world.addBody(d);const u=c==="pin"?A_(i,s):c==="barrel"?new ae(i*.46,i*.5,s,12):new Xt(i,s,r),f=c==="barrel"?Is("#b84a39","#4a1d13"):c==="block"?ws("#e4d5b7","#6c9c5c",1,1):void 0,g=Bt({color:a,map:f,transparent:c==="glass",opacity:c==="glass"?.72:1,emissive:c==="barrel"?8138002:0,emissiveIntensity:c==="barrel"?.22:0,hatchStrength:c==="glass"?.06:.17,rimStrength:c==="glass"?.62:.32}),v=new Z(u,g);v.position.set(t,e,n),v.castShadow=!0,c==="pin"||c==="barrel"?Ft(v,.024):te(v,22),this.group.add(v),this.props.push({kind:c,body:d,mesh:v,scored:!1,exploded:!1,startPos:new D(t,e,n),value:l}),this.totalPossibleScore+=l}buildTower(t,e){const n=t-16,i=e.towerStyle;for(let r=0;r<3;r++)for(let a=-r;a<=r;a++)this.addBlock(a*1.15,1.1,n+5.5-r*1.25,.72,2.1,.72,16248800,"pin",25);const s=this.isBossStage?2:Math.min(7,4+Math.floor(e.stageNumber/3));for(let r=0;r<s;r++){const a=.75+r*1.5;if(i==="barrel_fort"&&r%2===1)this.addBlock(-1.6,a,n-2.5,1,1.4,1,14242639,"barrel",60),this.addBlock(1.6,a,n-2.5,1,1.4,1,14242639,"barrel",60),this.addBlock(0,a,n-2.5,1.6,1.4,1,14857067,"block",30);else if(i==="glass_pyramid"){const c=Math.max(1,3-Math.floor(r/2));for(let l=-c;l<=c;l+=2)this.addBlock(l*1.05,a,n-2.5,1.4,1.4,1.1,8376808,"glass",35)}else this.addBlock(-1.6,a,n-2.5,1.35,1.4,1.2,13935466,"block",25),this.addBlock(0,a,n-2.5,1.1,1.4,1.1,r===1?14242639:15320196,r===1?"barrel":"block",r===1?65:25),this.addBlock(1.6,a,n-2.5,1.35,1.4,1.2,13935466,"block",25)}}buildBoss(t){const i=t-18.5;this.bossStartPos.set(0,4.6,i);const s=new vt({mass:6.5,material:this.propMaterial,position:new M(0,4.6,i),linearDamping:.08,angularDamping:.1});s.addShape(new Dn(new M(1.15,1.4,.85))),this.world.addBody(s),this.bossTorsoBody=s;const r=new Jt,a=this.trackMat(Bt({color:8096626,map:ws("#8d9c82","#4c8048",1,1),hatchStrength:.2,rimStrength:.35})),c=this.trackMat(Bt({color:16041038,emissive:11817737,emissiveIntensity:.18,rimStrength:.5})),l=this.trackMat(Bt({color:13191736,hatchStrength:.16,rimStrength:.35})),h=new Z(this.trackGeo(new ae(1.15,1,2.65,10)),a);h.castShadow=!0,Ft(h,.045);const d=new Z(this.trackGeo(new Un(.46,.11,8,16)),c);d.position.set(0,.25,.96);const u=new Z(this.trackGeo(new se(.28,10,8)),c);u.position.set(0,.25,.96);const f=this.trackGeo(new se(.65,10,8));[-1.18,1.18].forEach(L=>{const O=new Z(f,a);O.scale.set(1,.78,1.05),O.position.set(L,.95,0),Ft(O,.04),r.add(O)});const g=new Z(this.trackGeo(new ae(1.06,1.12,.45,10)),l);g.position.y=-.82;const v=new Z(this.trackGeo(new Xt(2.1,2.5,.18)),l);v.position.set(0,-.1,-.96),te(v),r.add(h,d,u,g,v),this.group.add(r),this.bossTorsoGroup=r;const m=new vt({mass:2.5,material:this.propMaterial,position:new M(0,4.6+2.35,i),linearDamping:.08,angularDamping:.1});m.addShape(new xa(1.05)),this.world.addBody(m),this.bossHeadBody=m;const p=new Ph(s,new M(0,1.45,0),m,new M(0,-.95,0),1e5);this.world.addConstraint(p),this.bossNeckConstraint=p;const x=new Jt,y=this.trackMat(Bt({color:13812906,map:ws("#d8cbb2","#648f5a",1,1),hatchStrength:.18})),_=new Z(this.trackGeo(new se(1.05,14,12)),y);_.castShadow=!0,Ft(_,.045);const C=new Z(this.trackGeo(new ae(.92,.72,.65,8)),c);C.position.y=1.05,te(C);const E=new Z(this.trackGeo(new Xt(1.45,.24,.35)),a);E.position.set(0,.44,.92),te(E);const A=this.trackMat(new Ve({color:16638023})),R=this.trackMat(new Ve({color:2826523})),w=this.trackGeo(new se(.24,10,8)),S=this.trackGeo(new se(.14,8,8));[-.36,.36].forEach(L=>{const O=new Z(w,R);O.position.set(L,.15,.9);const I=new Z(S,A);I.position.set(L,.15,1.06),x.add(O,I)}),x.add(_,C,E),this.group.add(x),this.bossHeadGroup=x,this.totalPossibleScore+=180}spawnExplosion(t,e){e();const n=8.5,i=new M(t.x,t.y,t.z);for(const r of this.props){const a=r.body.position.distanceTo(i);if(a<n&&a>.05){r.body.wakeUp();const c=r.body.position.vsub(i);c.normalize();const l=(1-a/n)*28;r.body.applyImpulse(new M(c.x*l,(c.y+.85)*l,c.z*l))}}const s=[16774614,16096779,14242639];for(let r=0;r<16;r++){const a=Bt({color:s[r%s.length],emissive:r===0?0:s[r%s.length],emissiveIntensity:r%3===0?.1:.4}),c=new Z(this.particleGeo,a);c.position.copy(t),Ft(c,.02),this.group.add(c),this.particles.push({mesh:c,vel:new D((Math.random()-.5)*14,4+Math.random()*10,(Math.random()-.5)*14),life:.65})}}update(t,e,n,i){let s=0;this.bossTorsoBody&&this.bossTorsoGroup&&(this.bossTorsoGroup.position.set(this.bossTorsoBody.position.x,this.bossTorsoBody.position.y,this.bossTorsoBody.position.z),this.bossTorsoGroup.quaternion.set(this.bossTorsoBody.quaternion.x,this.bossTorsoBody.quaternion.y,this.bossTorsoBody.quaternion.z,this.bossTorsoBody.quaternion.w),this.bossHeadBody&&this.bossHeadGroup&&(this.bossHeadGroup.position.set(this.bossHeadBody.position.x,this.bossHeadBody.position.y,this.bossHeadBody.position.z),this.bossHeadGroup.quaternion.set(this.bossHeadBody.quaternion.x,this.bossHeadBody.quaternion.y,this.bossHeadBody.quaternion.z,this.bossHeadBody.quaternion.w)),this.bossDefeated||(this.bossTorsoGroup.position.distanceTo(this.bossStartPos)>1.35||this.bossTorsoBody.velocity.length()>3)&&(this.bossDefeated=!0,s+=180,this.currentTowerPoints+=180,i?.(),this.spawnExplosion(this.bossTorsoGroup.position.clone(),n)));for(const r of this.props){r.mesh.position.set(r.body.position.x,r.body.position.y,r.body.position.z),r.mesh.quaternion.set(r.body.quaternion.x,r.body.quaternion.y,r.body.quaternion.z,r.body.quaternion.w);const a=r.mesh.position.distanceTo(r.startPos);!r.scored&&(a>.65||r.body.velocity.length()>2.2)&&(r.scored=!0,s+=r.value,this.currentTowerPoints+=r.value,e(r.kind==="glass"?1.4:1),r.kind==="barrel"&&!r.exploded&&(r.exploded=!0,this.spawnExplosion(r.mesh.position.clone(),n)))}for(let r=this.particles.length-1;r>=0;r--){const a=this.particles[r];a.life-=t,a.vel.y-=18*t,a.mesh.position.addScaledVector(a.vel,t),a.mesh.scale.setScalar(Math.max(.01,a.life*1.8)),a.life<=0&&(this.group.remove(a.mesh),a.mesh.material.dispose(),this.particles.splice(r,1))}return s}getDestructionPercent(){const t=this.props.filter(i=>i.scored).length,e=this.props.length+(this.isBossStage?3:0),n=t+(this.bossDefeated?3:0);return Math.min(100,Math.round(n/Math.max(1,e)*100))}dispose(){this.scene.remove(this.group),this.bossNeckConstraint&&this.world.removeConstraint(this.bossNeckConstraint),this.bossTorsoBody&&this.world.removeBody(this.bossTorsoBody),this.bossHeadBody&&this.world.removeBody(this.bossHeadBody),this.props.forEach(t=>{this.world.removeBody(t.body),t.mesh.geometry.dispose(),t.mesh.material.dispose()}),this.groundBodies.forEach(t=>this.world.removeBody(t)),this.particles.forEach(t=>t.mesh.material.dispose()),this.arenaGeos.forEach(t=>t.dispose()),this.arenaMats.forEach(t=>t.dispose()),this.particleGeo.dispose()}}const ci="mutant_gate_runner_save_v1",Pl={stage:1,coins:100,startSquadLevel:1,launchPowerLevel:1,coinMultLevel:1,unlockedSkins:["jelly"],selectedSkin:"jelly",muted:!1,runsCompleted:0,discoveredSynergies:[],stageStars:{},crateProgress:0};async function R_(o,t,e=9e4){const n=o.advertisement;if(!n?.showRewarded)return!1;const i=o.EVENT_NAME?.REWARDED_STATE_CHANGED??"rewarded_state_changed";if(typeof n.on!="function"){const s=await Promise.resolve(n.showRewarded(t));return typeof s=="boolean"?s:!1}return await new Promise(s=>{let r=!1,a=!1,c=null;const l=()=>{c!==null&&(clearTimeout(c),c=null),clearTimeout(u),n.off?.(i,d)},h=f=>{r||(r=!0,l(),s(f))},d=f=>{f==="rewarded"?a=!0:f==="failed"?h(!1):f==="closed"&&(c=setTimeout(()=>{h(a||n.rewardedState==="rewarded")},120))},u=setTimeout(()=>h(a),e);n.on(i,d);try{const f=n.showRewarded(t);f instanceof Promise?f.then(g=>{typeof g=="boolean"&&h(g)}).catch(()=>h(!1)):typeof f=="boolean"&&h(f)}catch{h(!1)}})}async function P_(o,t,e=45e3){const n=o.advertisement;if(!n?.showInterstitial)return;const i=o.EVENT_NAME?.INTERSTITIAL_STATE_CHANGED??"interstitial_state_changed";if(typeof n.on!="function"){await Promise.resolve(n.showInterstitial(t));return}await new Promise(s=>{let r=!1;const a=()=>{r||(r=!0,clearTimeout(l),n.off?.(i,c),s())},c=h=>{(h==="closed"||h==="failed")&&a()},l=setTimeout(a,e);n.on(i,c);try{const h=n.showInterstitial(t);h instanceof Promise&&h.catch(()=>a())}catch{a()}})}class L_{constructor(){F(this,"target","crazygames");F(this,"firstFrameSent",!1);F(this,"gameReadySent",!1)}async init(t){if(this.target==="youtube"&&window.ytgame?.system){const e=window.ytgame.system;e.onAudioEnabledChange?.(n=>t.onPlatformAudio(n)),e.onPause?.(()=>t.onPauseChange(!0)),e.onResume?.(()=>t.onPauseChange(!1)),e.isAudioEnabled&&t.onPlatformAudio(e.isAudioEnabled())}else if(this.target==="playgama"&&window.bridge?.initialize)try{await window.bridge.initialize();const e=window.bridge.EVENT_NAME?.VISIBILITY_STATE_CHANGED??"visibility_state_changed";window.bridge.game?.on?.(e,n=>{const i=n==="hidden";t.onPauseChange(i),t.onPlatformAudio(!i)})}catch{}else this.target==="crazygames"&&window.CrazyGames?.SDK?.game?.sdkGameLoadingStart()}notifyFirstFrame(){this.firstFrameSent||(this.firstFrameSent=!0,this.target==="youtube"?window.ytgame?.game?.firstFrameReady?.():this.target)}notifyGameReady(){this.gameReadySent||(this.gameReadySent=!0,this.target==="youtube"?window.ytgame?.game?.gameReady?.():this.target==="playgama"?window.bridge?.platform?.sendMessage?.("game_ready"):this.target==="crazygames"&&(window.CrazyGames?.SDK?.game?.sdkGameLoadingStop(),window.CrazyGames?.SDK?.game?.gameplayStart()))}async showRewardedAd(t,e){t(!0);try{if(this.target==="youtube"&&window.ytgame?.ads?.requestRewardedAd){const n=await window.ytgame.ads.requestRewardedAd();return typeof n=="boolean"?n:!!(n?.completed??!0)}if(this.target==="playgama"){if(window.bridge?.advertisement?.showRewarded)return await R_(window.bridge,e);if(window.pgAds?.showRewarded)return!!await window.pgAds.showRewarded()}return this.target==="crazygames"&&window.CrazyGames?.SDK?.ad?await new Promise(n=>{window.CrazyGames.SDK.game.gameplayStop(),window.CrazyGames.SDK.ad.requestAd("rewarded",{adStarted:()=>{},adFinished:()=>{window.CrazyGames.SDK.game.gameplayStart(),n(!0)},adError:()=>{window.CrazyGames.SDK.game.gameplayStart(),n(!1)}})}):(await new Promise(n=>setTimeout(n,350)),!0)}catch{return!1}finally{t(!1)}}async showInterstitial(t,e){t(!0);try{this.target==="playgama"?window.bridge?.advertisement?.showInterstitial?await P_(window.bridge,e):window.pgAds?.showInterstitial&&await window.pgAds.showInterstitial():this.target==="crazygames"&&window.CrazyGames?.SDK?.ad&&await new Promise(n=>{window.CrazyGames.SDK.game.gameplayStop(),window.CrazyGames.SDK.ad.requestAd("midgame",{adStarted:()=>{},adFinished:()=>{window.CrazyGames.SDK.game.gameplayStart(),n()},adError:()=>{window.CrazyGames.SDK.game.gameplayStart(),n()}})})}catch{}finally{t(!1)}}notifyGameplayStart(){this.target==="crazygames"&&window.CrazyGames?.SDK?.game?.gameplayStart()}notifyGameplayStop(){this.target==="crazygames"&&window.CrazyGames?.SDK?.game?.gameplayStop()}notifyHappyTime(){this.target==="crazygames"&&window.CrazyGames?.SDK?.game?.happytime()}sendScore(t,e="high_score"){const n=Math.max(0,Math.round(t));this.target==="youtube"?window.ytgame?.engagement?.sendScore?.({value:n}):this.target==="playgama"&&window.bridge?.leaderboards?.isSupported&&window.bridge.leaderboards.setScore&&window.bridge.leaderboards.setScore({leaderboardName:e,score:n}).catch(()=>{})}async purchaseProduct(t){if(this.target!=="playgama"||!window.bridge?.payments?.isSupported||!window.bridge.payments.purchase)return!1;try{return await window.bridge.payments.purchase(t)}catch{return!1}}async shareProgress(){if(this.target!=="playgama"||!window.bridge?.social?.isShareSupported||!window.bridge.social.share)return!1;try{return await window.bridge.social.share(),!0}catch{return!1}}async loadSave(){try{let t=null;if(this.target==="youtube"&&window.ytgame?.game?.loadData?t=await window.ytgame.game.loadData():this.target==="playgama"&&window.bridge?.storage?.get?t=(await window.bridge.storage.get([ci]))?.[ci]??null:this.target==="crazygames"&&window.CrazyGames?.SDK?.data&&(t=await window.CrazyGames.SDK.data.getItem(ci)),t||(t=localStorage.getItem(ci)),t)return{...Pl,...JSON.parse(t)}}catch{}return{...Pl}}async writeSave(t){const e=JSON.stringify(t);try{localStorage.setItem(ci,e)}catch{}try{this.target==="youtube"&&window.ytgame?.game?.saveData?await window.ytgame.game.saveData(e):this.target==="playgama"&&window.bridge?.storage?.set?await window.bridge.storage.set([ci],[e]):this.target==="crazygames"&&window.CrazyGames?.SDK?.data&&await window.CrazyGames.SDK.data.setItem(ci,e)}catch{}}}const Ro=[{id:"jelly",label:"Spirit",cost:0},{id:"banana",label:"Aviator",cost:150},{id:"astro",label:"Stargazer",cost:300},{id:"bot",label:"Automaton",cost:450},{id:"ninja",label:"Courier",cost:650}];function Xi(o,t){return Math.round(o*Math.pow(1.45,t-1))}const lt="#2b211b",Ne="#fcf5e3",Ll={giant_head:"Giant Head",noodle_legs:"Noodle Legs",mega_sumo:"Mega Sumo",rubber_bones:"Rubber Bones",tiny_mini:"Tiny Squad",magnetic:"Coin Magnet",rocket_boots:"Rocket Boots"};class I_{constructor(t,e){F(this,"root");F(this,"stageBadge");F(this,"squadBadge");F(this,"coinsBadge");F(this,"muteBtn");F(this,"homeScreen");F(this,"homeStageSubtitle");F(this,"bossChip");F(this,"playBtn");F(this,"startBoostBtn");F(this,"stagesBtn");F(this,"crateBtn");F(this,"synergyPill");F(this,"tabUpgradesBtn");F(this,"tabSkinsBtn");F(this,"shopRow");F(this,"upgSquadBtn");F(this,"upgLaunchBtn");F(this,"upgCoinBtn");F(this,"skinRow");F(this,"activeHomeTab","upgrades");F(this,"homeHideTimer",null);F(this,"modalBackdrop");F(this,"modalTitle");F(this,"modalBody");F(this,"lastSave",null);F(this,"inGameArea");F(this,"steerHint");F(this,"toastEl");F(this,"traitsBar");F(this,"feverBarWrap");F(this,"feverFill");F(this,"feverText");F(this,"destructionBarWrap");F(this,"destructionFill");F(this,"destructionText");F(this,"resultsPanel");F(this,"resultTitle");F(this,"resultStars");F(this,"resultStats");F(this,"doubleCoinsBtn");F(this,"reviveBtn");F(this,"nextStageBtn");F(this,"replayBtn");F(this,"popupLayer");F(this,"toastTimer",0);F(this,"hintTimer",0);this.cb=e,this.root=document.createElement("div"),this.root.style.cssText=`position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));z-index:10;color:${lt};`;const n=document.createElement("div");n.className="mgr-topbar",n.style.cssText="position:relative;z-index:30;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;";const i=`background:${Ne};color:${lt};border:2px solid ${lt};border-radius:999px;padding:5px 13px;font-weight:900;font-size:clamp(12px,2.2vw,15px);letter-spacing:0.3px;box-shadow:0 3px 0 ${lt};`,s=document.createElement("div");s.style.cssText="display:flex;align-items:center;gap:8px;",this.stageBadge=document.createElement("div"),this.stageBadge.className="mgr-pill",this.stageBadge.style.cssText=i,this.squadBadge=document.createElement("div"),this.squadBadge.className="mgr-pill",this.squadBadge.style.cssText=i+"background:#5ca96c;color:#fffef8;display:none;",s.append(this.stageBadge,this.squadBadge);const r=document.createElement("div");r.style.cssText="display:flex;align-items:center;gap:8px;",this.coinsBadge=document.createElement("div"),this.coinsBadge.className="mgr-pill",this.coinsBadge.style.cssText=i+"background:#fef3c7;color:#92400e;",this.muteBtn=document.createElement("button"),this.muteBtn.className="mgr-pill",this.muteBtn.style.cssText=i+"pointer-events:auto;cursor:pointer;padding:5px 12px;background:#f5ebd4;",this.muteBtn.addEventListener("pointerdown",E=>E.stopPropagation()),this.muteBtn.addEventListener("click",()=>this.cb.onToggleMute()),r.append(this.coinsBadge,this.muteBtn),n.append(s,r),this.homeScreen=document.createElement("div"),this.homeScreen.className="mgr-home",this.homeScreen.style.cssText="position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:space-between;overflow-y:auto;padding:max(54px,calc(env(safe-area-inset-top) + 46px)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:linear-gradient(180deg,rgba(252,245,227,0.32) 0%,rgba(252,245,227,0.04) 48%,rgba(252,245,227,0.44) 100%);transition:opacity 0.26s ease;pointer-events:auto;",this.homeScreen.addEventListener("pointerdown",E=>E.stopPropagation());const a=document.createElement("div");a.className="mgr-hero",a.style.cssText="display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;animation:peaceFloat 3.8s ease-in-out infinite;";const c=document.createElement("div");c.className="mgr-studio",c.textContent="✦ BUILDINTAMIL STUDIO ✦",c.style.cssText=`font-size:11px;font-weight:900;letter-spacing:2px;color:${lt};background:${Ne};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};padding:3px 12px;border-radius:999px;`;const l=document.createElement("h1");l.className="mgr-title",l.innerHTML=`<span style="color:${Ne};-webkit-text-stroke:2px ${lt};paint-order:stroke fill;filter:drop-shadow(0 4px 0 ${lt});">MUTANT</span><br/><span style="color:#f4c44e;-webkit-text-stroke:2px ${lt};paint-order:stroke fill;filter:drop-shadow(0 4px 0 ${lt});">GATE RUNNER</span>`,l.style.cssText="margin:2px 0 0;font-size:clamp(28px,6.5vw,52px);line-height:0.98;font-weight:900;letter-spacing:0.8px;",this.homeStageSubtitle=document.createElement("div"),this.homeStageSubtitle.className="mgr-sub",this.homeStageSubtitle.style.cssText=`font-size:13px;font-weight:800;color:${lt};background:rgba(252,245,227,0.88);border:1.5px solid ${lt};padding:3px 12px;border-radius:999px;`,this.bossChip=document.createElement("div"),this.bossChip.textContent="👑 GUARDIAN BOSS AHEAD!",this.bossChip.style.cssText=`display:none;background:#c94a38;border:2px solid ${lt};box-shadow:0 2px 0 ${lt};color:#fffbeb;border-radius:999px;padding:3px 12px;font-weight:900;font-size:12px;`,a.append(c,l,this.homeStageSubtitle,this.bossChip);const h=document.createElement("div");h.style.cssText="display:flex;flex-direction:column;align-items:center;gap:9px;",this.playBtn=document.createElement("button"),this.playBtn.className="mgr-play",this.playBtn.textContent="SET OFF  ▶",this.playBtn.style.cssText=`cursor:pointer;background:linear-gradient(180deg,#67b678,#478e59);color:#fffef6;border:3px solid ${lt};box-shadow:0 5px 0 ${lt};border-radius:999px;padding:13px 46px;font-weight:900;font-size:clamp(18px,3.6vw,22px);letter-spacing:1.1px;animation:playBounce 2.5s ease-in-out infinite;transition:transform 0.12s ease;`,this.playBtn.addEventListener("pointerdown",()=>{this.playBtn.style.transform="translateY(3px)"}),this.playBtn.addEventListener("click",()=>{this.playBtn.style.transform="",this.cb.onPlayGame()}),this.startBoostBtn=document.createElement("button"),this.startBoostBtn.className="mgr-boost",this.startBoostBtn.textContent="★ WATCH AD: START WITH x3 CLONES",this.startBoostBtn.style.cssText=`cursor:pointer;background:#fef3c7;color:#92400e;border:2px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:999px;padding:6px 15px;font-weight:900;font-size:12px;`,this.startBoostBtn.addEventListener("click",()=>this.cb.onStartBoostAd());const d=document.createElement("div");d.style.cssText="display:flex;align-items:center;justify-content:center;gap:7px;flex-wrap:wrap;";const u=`cursor:pointer;background:${Ne};color:${lt};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};border-radius:999px;padding:5px 11px;font-weight:900;font-size:11px;`;this.stagesBtn=document.createElement("button"),this.stagesBtn.className="mgr-meta",this.stagesBtn.textContent="🗺 STAGES",this.stagesBtn.style.cssText=u+"background:#e0f2fe;",this.stagesBtn.addEventListener("click",()=>this.openStageSelectModal()),this.synergyPill=document.createElement("button"),this.synergyPill.className="mgr-meta",this.synergyPill.style.cssText=u,this.synergyPill.addEventListener("click",()=>this.openSynergyModal()),this.crateBtn=document.createElement("button"),this.crateBtn.className="mgr-meta",this.crateBtn.style.cssText=u,this.crateBtn.addEventListener("click",()=>this.cb.onOpenCrate()),d.append(this.stagesBtn,this.synergyPill,this.crateBtn),h.append(this.playBtn,this.startBoostBtn,d);const f=document.createElement("div");f.className="mgr-dock",f.style.cssText=`width:min(460px,95vw);background:${Ne};border:2.5px solid ${lt};border-radius:20px;padding:10px 12px 12px;box-shadow:0 5px 0 ${lt};display:flex;flex-direction:column;gap:9px;`;const g=document.createElement("div");g.style.cssText=`display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#ebdcb9;padding:4px;border-radius:12px;border:1.5px solid ${lt};`;const v=E=>{const A=document.createElement("button");return A.className="mgr-tab",A.textContent=E,A.style.cssText="cursor:pointer;border:none;border-radius:9px;padding:6px;font-weight:900;font-size:12px;transition:all 0.18s ease;",A};this.tabUpgradesBtn=v("WORKSHOP"),this.tabSkinsBtn=v("TRAVELERS"),this.tabUpgradesBtn.addEventListener("click",()=>this.switchHomeTab("upgrades")),this.tabSkinsBtn.addEventListener("click",()=>this.switchHomeTab("skins")),g.append(this.tabUpgradesBtn,this.tabSkinsBtn),this.shopRow=document.createElement("div"),this.shopRow.style.cssText="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;";const m=E=>{const A=document.createElement("button");return A.className="mgr-shop-btn",A.style.cssText=`cursor:pointer;background:${E};color:#fffef6;border:2px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:12px;padding:8px 6px;font-weight:900;font-size:clamp(11px,2.1vw,13px);line-height:1.3;transition:transform 0.12s ease;`,A};this.upgSquadBtn=m("#52946b"),this.upgSquadBtn.addEventListener("click",()=>this.cb.onUpgradeSquad()),this.upgLaunchBtn=m("#d97724"),this.upgLaunchBtn.addEventListener("click",()=>this.cb.onUpgradeLaunch()),this.upgCoinBtn=m("#3d7a8a"),this.upgCoinBtn.addEventListener("click",()=>this.cb.onUpgradeCoins()),this.shopRow.append(this.upgSquadBtn,this.upgLaunchBtn,this.upgCoinBtn),this.skinRow=document.createElement("div"),this.skinRow.style.cssText="display:none;flex-wrap:wrap;justify-content:center;gap:6px;padding:3px 0;",f.append(g,this.shopRow,this.skinRow),this.homeScreen.append(a,h,f),this.inGameArea=document.createElement("div"),this.inGameArea.style.cssText="display:none;flex-direction:column;align-items:center;gap:7px;margin-top:6px;",this.traitsBar=document.createElement("div"),this.traitsBar.style.cssText="display:flex;flex-wrap:wrap;justify-content:center;gap:5px;",this.feverBarWrap=document.createElement("div"),this.feverBarWrap.className="mgr-fever",this.feverBarWrap.style.cssText=`width:min(248px,68vw);background:${Ne};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};border-radius:999px;overflow:hidden;position:relative;height:19px;`,this.feverFill=document.createElement("div"),this.feverFill.style.cssText="height:100%;width:0%;background:linear-gradient(90deg,#f4c44e,#d96b70);transition:width 0.12s;",this.feverText=document.createElement("div"),this.feverText.className="mgr-fever-txt",this.feverText.style.cssText=`position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:10px;letter-spacing:0.4px;color:${lt};`,this.feverText.textContent="SPIRIT FEVER: 0%",this.feverBarWrap.append(this.feverFill,this.feverText),this.destructionBarWrap=document.createElement("div"),this.destructionBarWrap.style.cssText=`display:none;width:min(320px,82vw);background:${Ne};border:2.5px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:999px;overflow:hidden;position:relative;height:26px;`,this.destructionFill=document.createElement("div"),this.destructionFill.style.cssText="height:100%;width:0%;background:linear-gradient(90deg,#e9b44c,#c94a38);transition:width 0.1s;",this.destructionText=document.createElement("div"),this.destructionText.style.cssText=`position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;color:${lt};`,this.destructionBarWrap.append(this.destructionFill,this.destructionText),this.toastEl=document.createElement("div"),this.toastEl.style.cssText=`opacity:0;transform:scale(0.8);transition:all 0.2s cubic-bezier(0.22,1,0.36,1);background:${Ne};color:${lt};border:2.5px solid ${lt};box-shadow:0 4px 0 ${lt};border-radius:14px;padding:6px 16px;font-weight:900;font-size:clamp(15px,3.8vw,22px);`,this.steerHint=document.createElement("div"),this.steerHint.textContent="DRAG LEFT / RIGHT (OR A / D) TO STEER",this.steerHint.style.cssText=`opacity:0;transition:opacity 0.3s ease;background:${Ne};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};color:${lt};padding:4px 13px;border-radius:999px;font-weight:900;font-size:11px;`,this.inGameArea.append(this.feverBarWrap,this.traitsBar,this.destructionBarWrap,this.toastEl,this.steerHint);const p=document.createElement("div");p.append(n,this.inGameArea),this.modalBackdrop=document.createElement("div"),this.modalBackdrop.style.cssText="display:none;pointer-events:auto;position:absolute;inset:0;z-index:35;background:rgba(43,33,27,0.52);align-items:center;justify-content:center;padding:16px;",this.modalBackdrop.addEventListener("pointerdown",E=>E.stopPropagation()),this.modalBackdrop.addEventListener("click",E=>{E.target===this.modalBackdrop&&this.closeModal()});const x=document.createElement("div");x.className="mgr-modal",x.style.cssText=`width:min(390px,92vw);max-height:80vh;background:${Ne};border:3px solid ${lt};border-radius:20px;box-shadow:0 6px 0 ${lt};padding:16px;display:flex;flex-direction:column;gap:12px;overflow:hidden;`;const y=document.createElement("div");y.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:8px;",this.modalTitle=document.createElement("div"),this.modalTitle.style.cssText=`font-size:18px;font-weight:900;color:${lt};`;const _=document.createElement("button");_.textContent="✕",_.style.cssText=`cursor:pointer;background:#e7d7b8;color:${lt};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};border-radius:999px;width:30px;height:30px;font-weight:900;font-size:14px;`,_.addEventListener("click",()=>this.closeModal()),y.append(this.modalTitle,_),this.modalBody=document.createElement("div"),this.modalBody.style.cssText="overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px;",x.append(y,this.modalBody),this.modalBackdrop.appendChild(x),this.resultsPanel=document.createElement("div"),this.resultsPanel.className="mgr-results",this.resultsPanel.style.cssText=`display:none;pointer-events:auto;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:25;width:min(360px,90vw);max-height:88dvh;overflow-y:auto;background:${Ne};border:3px solid ${lt};border-radius:22px;padding:18px;text-align:center;box-shadow:0 7px 0 ${lt};flex-direction:column;gap:10px;`,this.resultsPanel.addEventListener("pointerdown",E=>E.stopPropagation()),this.resultTitle=document.createElement("div"),this.resultTitle.style.cssText=`font-size:24px;font-weight:900;color:${lt};`,this.resultStars=document.createElement("div"),this.resultStars.style.cssText="font-size:28px;letter-spacing:4px;line-height:1;",this.resultStats=document.createElement("div"),this.resultStats.style.cssText="font-size:14px;font-weight:800;line-height:1.55;color:#4a3930;",this.doubleCoinsBtn=document.createElement("button"),this.doubleCoinsBtn.style.cssText=`cursor:pointer;background:#f4c44e;color:${lt};border:2px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:13px;padding:10px;font-weight:900;font-size:14px;`,this.doubleCoinsBtn.textContent="WATCH AD: CLAIM 2X COINS!",this.doubleCoinsBtn.addEventListener("click",()=>this.cb.onClaimDoubleCoins()),this.reviveBtn=document.createElement("button"),this.reviveBtn.style.cssText=`display:none;cursor:pointer;background:#d96b70;color:#fffef6;border:2px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:13px;padding:11px;font-weight:900;font-size:15px;`,this.reviveBtn.textContent="WATCH AD: REVIVE +3 CLONES!",this.reviveBtn.addEventListener("click",()=>this.cb.onReviveAd()),this.nextStageBtn=document.createElement("button"),this.nextStageBtn.style.cssText=`cursor:pointer;background:#52946b;color:#fffef6;border:2px solid ${lt};box-shadow:0 4px 0 ${lt};border-radius:13px;padding:11px;font-weight:900;font-size:16px;`,this.nextStageBtn.addEventListener("click",()=>this.cb.onNextStage()),this.replayBtn=document.createElement("button"),this.replayBtn.style.cssText="cursor:pointer;background:transparent;color:#5c483d;border:none;font-weight:800;font-size:13px;padding:4px;",this.replayBtn.textContent="Replay This Stage",this.replayBtn.addEventListener("click",()=>this.cb.onRetryStage()),this.resultsPanel.append(this.resultTitle,this.resultStars,this.resultStats,this.doubleCoinsBtn,this.reviveBtn,this.nextStageBtn,this.replayBtn),this.popupLayer=document.createElement("div"),this.popupLayer.style.cssText="position:absolute;inset:0;z-index:22;pointer-events:none;overflow:hidden;";const C=document.createElement("style");C.textContent=`
      @keyframes peaceFloat { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
      @keyframes playBounce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.03); } }
      @keyframes floatPop { 0% { opacity:1; transform:translate(-50%,0) scale(0.84); } 100% { opacity:0; transform:translate(-50%,-52px) scale(1.12); } }
      .mgr-portrait .mgr-pill { font-size: clamp(13px, 3.2vw, 32px) !important; padding: clamp(5px, 1.3vw, 14px) clamp(11px, 2.8vw, 26px) !important; }
      .mgr-portrait .mgr-home { padding-top: clamp(58px, 9vh, 118px) !important; padding-bottom: clamp(16px, 3vh, 36px) !important; }
      .mgr-portrait .mgr-studio { font-size: clamp(11px, 2.5vw, 24px) !important; padding: clamp(3px, 0.8vw, 8px) clamp(10px, 2.6vw, 24px) !important; }
      .mgr-portrait .mgr-title { font-size: clamp(32px, 8.8vw, 84px) !important; }
      .mgr-portrait .mgr-sub { font-size: clamp(12px, 2.9vw, 28px) !important; padding: clamp(4px, 0.9vw, 9px) clamp(12px, 3vw, 28px) !important; }
      .mgr-portrait .mgr-play { font-size: clamp(20px, 5vw, 44px) !important; padding: clamp(12px, 2.8vw, 26px) clamp(36px, 9.5vw, 86px) !important; }
      .mgr-portrait .mgr-boost,
      .mgr-portrait .mgr-meta { font-size: clamp(12px, 2.9vw, 26px) !important; padding: clamp(6px, 1.4vw, 13px) clamp(12px, 3vw, 26px) !important; }
      .mgr-portrait .mgr-dock { width: 90vw !important; max-width: none !important; padding: clamp(10px, 2.2vw, 22px) !important; gap: clamp(8px, 1.8vw, 18px) !important; border-radius: clamp(18px, 3.6vw, 34px) !important; }
      .mgr-portrait .mgr-tab { font-size: clamp(12px, 2.9vw, 26px) !important; padding: clamp(6px, 1.4vw, 13px) !important; }
      .mgr-portrait .mgr-shop-btn,
      .mgr-portrait .mgr-skin-btn { font-size: clamp(12px, 2.8vw, 24px) !important; padding: clamp(8px, 2vw, 18px) clamp(6px, 1.4vw, 14px) !important; }
      .mgr-portrait .mgr-fever { width: 70vw !important; height: clamp(20px, 4.2vw, 38px) !important; }
      .mgr-portrait .mgr-fever-txt { font-size: clamp(10px, 2.4vw, 22px) !important; }
      .mgr-portrait .mgr-results { width: 86vw !important; max-width: none !important; padding: clamp(18px, 4vw, 36px) !important; gap: clamp(10px, 2.2vw, 22px) !important; font-size: clamp(14px, 3.2vw, 28px) !important; }
      .mgr-portrait .mgr-results button { font-size: clamp(14px, 3.3vw, 28px) !important; padding: clamp(10px, 2.3vw, 22px) !important; }
      .mgr-portrait .mgr-modal { width: 88vw !important; max-width: none !important; padding: clamp(16px, 3.4vw, 32px) !important; }
      @media (max-height: 540px) {
        .mgr-home { gap: 6px !important; padding-top: 44px !important; padding-bottom: 8px !important; }
        .mgr-title { font-size: clamp(22px, 5.4vh, 34px) !important; }
        .mgr-hero { gap: 3px !important; }
      }
      @media (max-width: 390px) {
        .mgr-topbar { gap: 5px !important; }
        .mgr-topbar > div { gap: 5px !important; }
      }
    `,this.root.append(C,this.popupLayer,p,this.homeScreen,this.resultsPanel,this.modalBackdrop),t.appendChild(this.root),this.setViewportMode(t.clientWidth||window.innerWidth,t.clientHeight||window.innerHeight),this.switchHomeTab("upgrades")}setViewportMode(t,e){this.root.classList.toggle("mgr-portrait",t<e)}closeModal(){this.modalBackdrop.style.display="none"}openStageSelectModal(){if(!this.lastSave)return;const t=this.lastSave,e=Object.keys(t.stageStars||{}).map(s=>Number(s)),n=Math.max(t.stage,...e,1);this.modalTitle.textContent="🗺 TRAVEL LOG & STAGES",this.modalBody.innerHTML="";const i=document.createElement("div");i.style.cssText="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;";for(let s=1;s<=n;s++){const r=t.stageStars?.[s]??0,a=s===t.stage,c=s%3===0,l=document.createElement("button");l.className="mgr-skin-btn",l.style.cssText=`cursor:pointer;background:${a?"#fef3c7":"#fffef8"};color:${lt};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};border-radius:12px;padding:8px 4px;font-weight:900;font-size:13px;display:flex;flex-direction:column;align-items:center;gap:2px;`;const h=[1,2,3].map(d=>`<span style="color:${d<=r?"#eab308":"#cbd5e1"}">★</span>`).join("");l.innerHTML=`<span>${c?"👑 ":""}Stage ${s}</span><span style="font-size:12px;">${h}</span>`,l.addEventListener("click",()=>{this.closeModal(),this.cb.onJumpToStage(s)}),i.appendChild(l)}this.modalBody.appendChild(i),this.modalBackdrop.style.display="flex"}openSynergyModal(){const t=this.lastSave?.discoveredSynergies??[];this.modalTitle.textContent=`✦ SYNERGY ALMANAC (${t.length}/5)`,this.modalBody.innerHTML="",Lh.forEach(e=>{const n=t.includes(e.id),i=document.createElement("div");i.style.cssText=`background:${n?"#fef3c7":"#f1e7d0"};border:2px solid ${lt};border-radius:12px;padding:9px 12px;display:flex;flex-direction:column;gap:3px;`;const s=`${Ll[e.pair[0]]??e.pair[0]} + ${Ll[e.pair[1]]??e.pair[1]}`;i.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:13px;"><span>${n?"✦ ":"🔒 "}${e.title}</span><span style="font-size:11px;color:${n?"#15803d":"#786254"};">${n?"DISCOVERED":"UNDISCOVERED"}</span></div><div style="font-size:12px;font-weight:700;color:#5c483d;">Recipe: ${s}</div>`,this.modalBody.appendChild(i)}),this.modalBackdrop.style.display="flex"}switchHomeTab(t){this.activeHomeTab=t;const e=t==="upgrades";this.shopRow.style.display=e?"grid":"none",this.skinRow.style.display=e?"none":"flex",this.tabUpgradesBtn.style.background=e?Ne:"transparent",this.tabUpgradesBtn.style.color=e?lt:"#6b5649",this.tabUpgradesBtn.style.boxShadow=e?`0 2px 0 ${lt}`:"none",this.tabSkinsBtn.style.background=e?"transparent":Ne,this.tabSkinsBtn.style.color=e?"#6b5649":lt,this.tabSkinsBtn.style.boxShadow=e?"none":`0 2px 0 ${lt}`}syncSave(t,e,n,i){this.lastSave=t,this.stageBadge.textContent=`STAGE ${t.stage}`,this.squadBadge.textContent=`SQUAD: x${e}`,this.coinsBadge.textContent=`COINS: ${t.coins}`,this.muteBtn.textContent=t.muted?"SOUND: OFF":"SOUND: ON",i&&(this.homeStageSubtitle.textContent=`Stage ${t.stage} • ${i} • Squad x${e}`),this.bossChip.style.display=t.stage%3===0?"inline-block":"none",this.synergyPill.textContent=`✦ Synergies: ${t.discoveredSynergies?.length??0}/5`;const s=t.crateProgress??0;s>=3?(this.crateBtn.textContent="🎁 OPEN CRATE!",this.crateBtn.style.background="#f4c44e",this.crateBtn.style.color=lt):(this.crateBtn.textContent=`🎁 Crate: ${s}/3`,this.crateBtn.style.background=Ne,this.crateBtn.style.color=lt);const r=Xi(50,t.startSquadLevel),a=Xi(60,t.launchPowerLevel),c=Xi(75,t.coinMultLevel);this.upgSquadBtn.innerHTML=`+1 SQUAD (Lv.${t.startSquadLevel})<br/><span style="color:#fef3c7">${r} C</span>`,this.upgSquadBtn.style.opacity=t.coins>=r?"1":"0.62",this.upgLaunchBtn.innerHTML=`LAUNCH +12% (Lv.${t.launchPowerLevel})<br/><span style="color:#fef3c7">${a} C</span>`,this.upgLaunchBtn.style.opacity=t.coins>=a?"1":"0.62",this.upgCoinBtn.innerHTML=`COINS x${(1+(t.coinMultLevel-1)*.2).toFixed(1)}<br/><span style="color:#fef3c7">${c} C</span>`,this.upgCoinBtn.style.opacity=t.coins>=c?"1":"0.62",this.skinRow.innerHTML="",Ro.forEach(h=>{const d=t.unlockedSkins.includes(h.id),u=t.selectedSkin===h.id,f=document.createElement("button");f.className="mgr-skin-btn",f.style.cssText=`cursor:pointer;border-radius:999px;padding:5px 12px;font-weight:900;font-size:12px;border:2px solid ${lt};box-shadow:0 2px 0 ${lt};background:${u?"#52946b":"#fffef8"};color:${u?"#fffef8":lt};`,f.textContent=u?`${h.label} ✓`:d?h.label:`${h.label} (${h.cost}C)`,f.addEventListener("click",()=>this.cb.onSelectSkin(h.id)),this.skinRow.appendChild(f)}),this.traitsBar.innerHTML="",Array.from(new Set(n)).slice(-4).forEach(h=>{const d=document.createElement("div");d.textContent=h,d.style.cssText=`background:#f4c44e;color:${lt};border:2px solid ${lt};box-shadow:0 2px 0 ${lt};border-radius:999px;padding:2px 9px;font-weight:900;font-size:11px;`,this.traitsBar.appendChild(d)})}setPhaseView(t,e=!1){const n=t==="ready";this.homeHideTimer!==null&&(window.clearTimeout(this.homeHideTimer),this.homeHideTimer=null),n?(this.homeScreen.style.display="flex",this.homeScreen.style.pointerEvents="auto",requestAnimationFrame(()=>{this.homeScreen.style.opacity="1"})):(this.homeScreen.style.pointerEvents="none",this.homeScreen.style.opacity="0",this.homeHideTimer=window.setTimeout(()=>{this.homeScreen.style.display="none",this.homeHideTimer=null},260)),this.startBoostBtn.style.display=n&&!e?"inline-block":"none";const i=t==="running"||t==="ramp"||t==="tower"||t==="wipeout";this.squadBadge.style.display=i?"block":"none",this.inGameArea.style.display=i?"flex":"none",this.destructionBarWrap.style.display=t==="tower"?"block":"none",this.resultsPanel.style.display=t==="results"?"flex":"none",t==="running"&&(this.steerHint.style.opacity="1",this.hintTimer=2.4),this.switchHomeTab(this.activeHomeTab)}updateFever(t,e){const n=Math.max(0,Math.min(100,Math.round(t)));this.feverFill.style.width=`${n}%`,e?(this.feverFill.style.background="linear-gradient(90deg,#f59e0b,#ef4444,#ec4899)",this.feverBarWrap.style.borderColor="#d97706",this.feverText.textContent="🔥 GOLDEN SPIRIT! SHIELD + 2X COINS!"):(this.feverFill.style.background="linear-gradient(90deg,#62a87c,#f4c44e)",this.feverBarWrap.style.borderColor=lt,this.feverText.textContent=`SPIRIT FEVER: ${n}%`)}updateDestruction(t){this.destructionFill.style.width=`${t}%`,this.destructionText.textContent=`COURTYARD SMASHED: ${t}%`}spawnSpeechBubble(t,e,n){if(t<.05||t>.95||e<.08||e>.9)return;const i=document.createElement("div");i.textContent=n,i.style.cssText=`position:absolute;left:${t*100}%;top:${e*100}%;background:${Ne};color:${lt};border:2px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:12px;padding:2px 8px;font-weight:900;font-size:12px;animation:floatPop 0.8s ease-out forwards;`,this.popupLayer.appendChild(i),setTimeout(()=>i.remove(),820)}showToast(t,e=!0){this.toastEl.textContent=t,this.toastEl.style.background=e?"#f4c44e":"#d9534f",this.toastEl.style.color=e?lt:"#fffef8",this.toastEl.style.opacity="1",this.toastEl.style.transform="scale(1)",this.toastTimer=1.15}spawnPopup(t,e,n,i="#92400e"){const s=document.createElement("div");s.textContent=n,s.style.cssText=`position:absolute;left:${t*100}%;top:${e*100}%;font-weight:900;font-size:20px;color:${i};-webkit-text-stroke:1px ${Ne};paint-order:stroke fill;text-shadow:0 2px 0 ${lt};animation:floatPop 0.85s ease-out forwards;`,this.popupLayer.appendChild(s),setTimeout(()=>s.remove(),860)}showResults(t){this.resultTitle.style.color=lt,this.resultTitle.textContent=t.bossDefeated?`GUARDIAN KO! STAGE ${t.stage}`:t.destructionPct>=35?`STAGE ${t.stage} SMASHED!`:`STAGE ${t.stage} COMPLETE!`,this.resultStars.style.display="block",this.resultStars.innerHTML=[1,2,3].map(e=>`<span style="color:${e<=t.stars?"#eab308":"#d6cbb4"};-webkit-text-stroke:1.5px ${lt};paint-order:stroke fill;">★</span>`).join(""),this.resultStats.innerHTML=`Fortress Destroyed: <span style="color:#c2410c">${t.destructionPct}%</span> • Airtime: <span style="color:#0369a1">${t.maxAirtimeSec.toFixed(1)}s</span><br/>Courtyard Bonus: <span style="color:#15803d">x${t.bucketMult}</span><br/>Coins Earned: <span style="color:#b45309">+${t.earnedCoins}</span>`,this.doubleCoinsBtn.style.display=t.doubleUsed?"none":"block",this.reviveBtn.style.display="none",this.nextStageBtn.style.display="block",this.nextStageBtn.textContent=`NEXT: STAGE ${t.stage+1} →`,this.replayBtn.style.display="block",this.replayBtn.style.cssText="cursor:pointer;background:transparent;color:#5c483d;border:none;font-weight:800;font-size:13px;padding:4px;",this.replayBtn.textContent="Replay This Stage",this.setPhaseView("results")}showWipeout(t,e){this.resultTitle.style.color="#b91c1c",this.resultTitle.textContent="SQUAD WIPED OUT!",this.resultStars.style.display="none",this.resultStats.innerHTML=`Your travelers tumbled on <span style="color:#b45309">Stage ${t}</span>!<br/>Revive past the obstacle or retry from start.`,this.doubleCoinsBtn.style.display="none",this.nextStageBtn.style.display="none",this.reviveBtn.style.display=e?"none":"block",this.replayBtn.style.display="block",this.replayBtn.style.cssText=`cursor:pointer;background:#3d7a8a;color:#fffef6;border:2px solid ${lt};box-shadow:0 3px 0 ${lt};border-radius:13px;padding:11px;font-weight:900;font-size:15px;`,this.replayBtn.textContent="RETRY STAGE ↻",this.setPhaseView("results")}tick(t){this.toastTimer>0&&(this.toastTimer-=t,this.toastTimer<=0&&(this.toastEl.style.opacity="0",this.toastEl.style.transform="scale(0.8)")),this.hintTimer>0&&(this.hintTimer-=t,this.hintTimer<=0&&(this.steerHint.style.opacity="0"))}}const D_=34;class N_{constructor(t){F(this,"scene",new Zg);F(this,"camera",new Je(56,1,.1,480));F(this,"renderer");F(this,"world",new kx);F(this,"runnerPhysMat",new Qi("runner"));F(this,"propPhysMat",new Qi("prop"));F(this,"contactMat");F(this,"input");F(this,"sound",new $x);F(this,"bridge",new L_);F(this,"hud");F(this,"save");F(this,"phase","ready");F(this,"pausedByPlatform",!1);F(this,"adInProgress",!1);F(this,"boostAdUsed",!1);F(this,"doubleCoinsUsed",!1);F(this,"reviveAdUsed",!1);F(this,"wipeoutShown",!1);F(this,"stageSpec");F(this,"trackGroup",null);F(this,"gates",[]);F(this,"hazards",[]);F(this,"coins",[]);F(this,"towerArena",null);F(this,"cheerEnv",null);F(this,"currentSpeed",13.5);F(this,"tmpVecA",new D);F(this,"tmpVecB",new D);F(this,"rampStartZ",-100);F(this,"rampEndZ",-112);F(this,"rampTopY",4.6);F(this,"runners",[]);F(this,"logicalSquadCount",1);F(this,"traits",bl());F(this,"squadLeadPos",new D(0,0,0));F(this,"runCoinsEarned",0);F(this,"squadJumpY",0);F(this,"squadJumpVelY",0);F(this,"feverCharge",0);F(this,"feverTimer",0);F(this,"maxAirtimeSec",0);F(this,"lastSpeechAt",0);F(this,"lastShieldDeflectAt",0);F(this,"towerTimer",0);F(this,"wipeoutTimer",0);F(this,"hazardInvulnTimer",0);F(this,"slowMoTimer",0);F(this,"cameraShake",0);F(this,"bestBucketMult",1);F(this,"totalTime",0);F(this,"lastFrameMs",performance.now());F(this,"skyMesh",null);this.container=t,this.renderer=new Kg({antialias:!0,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Nl,this.renderer.toneMapping=Bl,this.renderer.toneMappingExposure=1.04,this.container.appendChild(this.renderer.domElement);const e=document.createElement("div");e.style.cssText=`position:absolute;inset:0;pointer-events:none;z-index:1;opacity:0.065;mix-blend-mode:multiply;background-image:url("${n_()}");background-repeat:repeat;background-size:160px 160px;`,this.container.appendChild(e),this.world.gravity.set(0,-24,0),this.world.allowSleep=!0,this.contactMat=new Bs(this.runnerPhysMat,this.propPhysMat,{friction:.35,restitution:.45}),this.world.addContactMaterial(this.contactMat),this.input=new Yx(this.renderer.domElement,3.8),this.hud=new I_(this.container,{onPlayGame:()=>this.beginRun(),onStartBoostAd:()=>void this.handleStartBoostAd(),onOpenCrate:()=>this.handleOpenCrate(),onUpgradeSquad:()=>this.handleUpgrade("squad"),onUpgradeLaunch:()=>this.handleUpgrade("launch"),onUpgradeCoins:()=>this.handleUpgrade("coins"),onSelectSkin:n=>this.handleSkinSelect(n),onJumpToStage:n=>this.handleJumpToStage(n),onToggleMute:()=>this.toggleMute(),onClaimDoubleCoins:()=>void this.handleDoubleCoinsAd(),onReviveAd:()=>void this.handleReviveAd(),onNextStage:()=>void this.advanceStage(),onRetryStage:()=>this.loadStage(this.save.stage)}),this.setupLights(),window.addEventListener("resize",()=>this.handleResize()),window.addEventListener("orientationchange",()=>setTimeout(()=>this.handleResize(),60)),typeof ResizeObserver<"u"&&new ResizeObserver(()=>this.handleResize()).observe(this.container),this.renderer.domElement.addEventListener("webglcontextlost",n=>{n.preventDefault()}),window.addEventListener("keydown",n=>{this.phase==="ready"&&(n.code==="Space"||n.code==="Enter")&&(n.preventDefault(),this.beginRun())}),this.handleResize()}async start(){await this.bridge.init({onPauseChange:t=>{this.pausedByPlatform=t,this.sound.setPlatformMuted(t)},onPlatformAudio:t=>{this.sound.setPlatformMuted(!t)}}),this.save=await this.bridge.loadSave(),this.sound.setUserMuted(this.save.muted),this.loadStage(this.save.stage),this.renderer.render(this.scene,this.camera),this.bridge.notifyFirstFrame(),this.bridge.notifyGameReady(),this.lastFrameMs=performance.now(),requestAnimationFrame(t=>this.loop(t))}setupLights(){const t=new x0(16775654,10137734,1.24);this.scene.add(t);const e=new S0(16773320,1.85);e.position.set(16,26,18),e.castShadow=!0,e.shadow.mapSize.set(1024,1024),e.shadow.camera.near=2,e.shadow.camera.far=96;const n=28;e.shadow.camera.left=-n,e.shadow.camera.right=n,e.shadow.camera.top=n,e.shadow.camera.bottom=-n,e.shadow.bias=-8e-4,this.scene.add(e)}updateSkyBackdrop(t,e,n){this.skyMesh&&(this.scene.remove(this.skyMesh),this.skyMesh.geometry.dispose(),this.skyMesh.material.dispose()),this.scene.background=o_(t,e,n),this.scene.fog=new Pa(n,.0036)}handleResize(){const t=this.container.clientWidth||window.innerWidth,e=this.container.clientHeight||window.innerHeight;this.renderer.setSize(t,e,!1),this.camera.aspect=t/Math.max(1,e),this.camera.fov=this.camera.aspect<.72?68:this.camera.aspect<1?60:54,this.camera.updateProjectionMatrix(),this.hud.setViewportMode(t,e)}clearStageObjects(){this.runners.forEach(t=>t.disposeFromWorld(this.world,this.scene)),this.runners=[],this.trackGroup&&(this.scene.remove(this.trackGroup),this.trackGroup=null),this.towerArena&&(this.towerArena.dispose(),this.towerArena=null),this.cheerEnv&&(this.cheerEnv.dispose(),this.cheerEnv=null)}loadStage(t){this.clearStageObjects(),this.stageSpec=b_(t),this.updateSkyBackdrop(this.stageSpec.biome.skyTop,this.stageSpec.biome.trimColor,this.stageSpec.biome.skyBottom);const e=u_(this.scene,this.stageSpec);this.trackGroup=e.trackGroup,this.gates=e.gates,this.hazards=e.hazards,this.coins=e.coins,this.rampStartZ=e.rampStartZ,this.rampEndZ=e.rampEndZ,this.rampTopY=e.rampTopY,this.towerArena=new C_(this.scene,this.world,this.propPhysMat,this.rampEndZ,this.stageSpec),this.cheerEnv=new T_(this.scene,this.stageSpec.length,this.rampEndZ,this.stageSpec.biome),this.traits=bl(),this.contactMat.restitution=this.traits.restitution,this.squadLeadPos.set(0,0,0),this.currentSpeed=13.5,this.input.resetCenter(),this.input.setEnabled(!1),this.runCoinsEarned=0,this.squadJumpY=0,this.squadJumpVelY=0,this.feverCharge=0,this.feverTimer=0,this.maxAirtimeSec=0,this.sound.setPitchScale(1),this.boostAdUsed=!1,this.doubleCoinsUsed=!1,this.reviveAdUsed=!1,this.wipeoutShown=!1,this.bestBucketMult=1,this.towerTimer=0,this.wipeoutTimer=0,this.hazardInvulnTimer=0,this.slowMoTimer=0,this.cameraShake=0,this.logicalSquadCount=this.save.startSquadLevel,this.syncVisibleRunners(),this.phase="ready",this.hud.setPhaseView("ready",!1),this.hud.updateFever(0,!1),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name),this.updateCamera(1)}updateAudioPitch(){let t=1;this.traits.overallScale<.72?t=1.45:this.traits.torsoScale>1.35&&(t=.68),this.feverTimer>0&&(t*=1.15),this.sound.setPitchScale(t)}addFeverCharge(t){this.feverTimer>0||(this.feverCharge=Math.min(100,this.feverCharge+t),this.feverCharge>=100&&(this.feverTimer=4.5,this.sound.playMutate(!0),this.hud.showToast("🔥 FEVER! GOLDEN SHIELD + 2X COINS!",!0),this.cheerEnv?.triggerCheer(4.5),this.runners.forEach(e=>e.setFeverGlow(!0)),this.updateAudioPitch()),this.hud.updateFever(this.feverCharge,this.feverTimer>0))}hasShieldActive(){return this.feverTimer>0||this.traits.humanMeteor}spawnWorldBubble(t,e){const n=performance.now();if(n-this.lastSpeechAt<340)return;this.lastSpeechAt=n;const i=t.clone().project(this.camera);if(i.z>1)return;const s=(i.x+1)*.5,r=(1-i.y)*.5,a=e[Math.floor(Math.random()*e.length)];this.hud.spawnSpeechBubble(s,r,a)}handleOpenCrate(){if((this.save.crateProgress??0)<3){this.hud.spawnPopup(.5,.45,`COMPLETE ${3-(this.save.crateProgress??0)} MORE STAGES!`,"#bae6fd");return}this.sound.unlock(),this.save.crateProgress=0;const t=Ro.map(n=>n.id).filter(n=>!this.save.unlockedSkins.includes(n));if(t.length>0&&Math.random()>.45){const n=t[0],i=Ro.find(s=>s.id===n)?.label??n;this.save.unlockedSkins.push(n),this.save.selectedSkin=n,this.sound.playWin(),this.cheerEnv?.spawnConfettiBurst(new D(0,2,0),32),this.hud.spawnPopup(.5,.38,`🎁 UNLOCKED ${i.toUpperCase()}!`,"#92400e"),this.bridge.writeSave(this.save),this.loadStage(this.save.stage);return}const e=150+this.save.stage*25;this.save.coins+=e,this.sound.playWin(),this.cheerEnv?.spawnConfettiBurst(new D(0,2,0),32),this.hud.spawnPopup(.5,.38,`🎁 CRATE BONUS: +${e} COINS!`,"#fde047"),this.bridge.writeSave(this.save),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name)}beginRun(){this.phase==="ready"&&(this.sound.unlock(),this.sound.playClonePop(),this.phase="running",this.input.resetCenter(),this.input.setEnabled(!0),this.hud.setPhaseView("running"),this.cheerEnv?.triggerCheer(1.6),this.hud.spawnPopup(.5,.25,"LET'S GO!!","#4ade80"),this.bridge.notifyGameplayStart())}syncVisibleRunners(){const t=Math.min(D_,Math.max(1,this.logicalSquadCount)),e=this.runners.filter(n=>n.mode==="running");for(;e.length<t;){const n=e.length,i=new S_(this.save.selectedSkin,n,this.traits),s=n*2.39996,r=n===0?0:Math.min(2.2,.42*Math.sqrt(n));i.localOffset.set(Math.cos(s)*r,Math.sin(s)*r*.85),i.root.position.set(this.squadLeadPos.x+i.localOffset.x,this.squadLeadPos.y,this.squadLeadPos.z+i.localOffset.y),this.scene.add(i.root),this.runners.push(i),e.push(i)}for(;e.length>t;){const n=e.pop(),i=this.runners.indexOf(n);i>=0&&this.runners.splice(i,1),n.disposeFromWorld(this.world,this.scene)}e.forEach((n,i)=>{const s=i*2.39996,r=i===0?0:Math.min(2.3,.44*Math.sqrt(i));n.localOffset.set(Math.cos(s)*r,Math.sin(s)*r*.8),n.applyTraits(this.traits)})}async handleStartBoostAd(){if(!(this.phase!=="ready"||this.boostAdUsed||this.adInProgress)){this.adInProgress=!0,this.sound.unlock();try{await this.bridge.showRewardedAd(e=>{this.pausedByPlatform=e,this.sound.setPlatformMuted(e)},"start_x3")?(this.boostAdUsed=!0,this.logicalSquadCount*=3,this.syncVisibleRunners(),this.sound.playClonePop(),this.cheerEnv?.triggerCheer(1.4),this.hud.spawnPopup(.5,.36,"x3 START SQUAD!","#15803d"),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name),this.hud.setPhaseView("ready",!0)):this.hud.spawnPopup(.5,.42,"FINISH AD TO UNLOCK x3!","#b45309")}finally{this.adInProgress=!1}}}handleUpgrade(t){if(this.sound.unlock(),t==="squad"){const e=Xi(50,this.save.startSquadLevel);if(this.save.coins<e)return;this.save.coins-=e,this.save.startSquadLevel++,this.logicalSquadCount=this.save.startSquadLevel,this.syncVisibleRunners()}else if(t==="launch"){const e=Xi(60,this.save.launchPowerLevel);if(this.save.coins<e)return;this.save.coins-=e,this.save.launchPowerLevel++}else{const e=Xi(75,this.save.coinMultLevel);if(this.save.coins<e)return;this.save.coins-=e,this.save.coinMultLevel++}this.sound.playCoin(),this.bridge.writeSave(this.save),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name)}handleSkinSelect(t){this.sound.unlock();const n=Ro.find(i=>i.id===t)?.cost??0;if(!this.save.unlockedSkins.includes(t)){if(this.save.coins<n){this.hud.spawnPopup(.5,.65,`NEED ${n} COINS!`,"#b91c1c");return}this.save.coins-=n,this.save.unlockedSkins.push(t)}this.save.selectedSkin=t,this.sound.playClonePop(),this.bridge.writeSave(this.save),this.loadStage(this.save.stage)}handleJumpToStage(t){this.sound.unlock(),this.sound.playClonePop(),this.save.stage=Math.max(1,t),this.bridge.writeSave(this.save),this.loadStage(this.save.stage)}toggleMute(){this.save.muted=!this.save.muted,this.sound.setUserMuted(this.save.muted),this.bridge.writeSave(this.save),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name)}async handleDoubleCoinsAd(){if(!(this.doubleCoinsUsed||this.adInProgress)){this.adInProgress=!0;try{await this.bridge.showRewardedAd(e=>{this.pausedByPlatform=e,this.sound.setPlatformMuted(e)},"double_coins")?(this.doubleCoinsUsed=!0,this.save.coins+=this.runCoinsEarned,this.runCoinsEarned*=2,this.sound.playWin(),this.bridge.writeSave(this.save),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name),this.hud.spawnPopup(.5,.25,`+${Math.round(this.runCoinsEarned/2)} BONUS COINS!`,"#b45309"),this.hud.showResults({stage:this.save.stage,destructionPct:this.towerArena?.getDestructionPercent()??0,bucketMult:this.bestBucketMult,earnedCoins:this.runCoinsEarned,doubleUsed:!0,stars:this.save.stageStars?.[this.save.stage]??1,maxAirtimeSec:this.maxAirtimeSec,bossDefeated:!!this.towerArena?.bossDefeated})):this.hud.spawnPopup(.5,.32,"WATCH FULL AD FOR 2X COINS!","#b45309")}finally{this.adInProgress=!1}}}async handleReviveAd(){if(!(this.phase!=="wipeout"||this.reviveAdUsed||this.adInProgress)){this.adInProgress=!0,this.sound.unlock();try{await this.bridge.showRewardedAd(e=>{this.pausedByPlatform=e,this.sound.setPlatformMuted(e)},"revive_squad")?(this.reviveAdUsed=!0,this.logicalSquadCount=3,this.squadJumpY=0,this.squadJumpVelY=0,this.hazardInvulnTimer=1.4,this.wipeoutTimer=0,this.wipeoutShown=!1,this.syncVisibleRunners(),this.phase="running",this.input.setEnabled(!0),this.sound.playClonePop(),this.hud.setPhaseView("running"),this.hud.showToast("REVIVED +3 CLONES!",!0),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name)):this.hud.spawnPopup(.5,.32,"WATCH FULL AD TO REVIVE!","#b45309")}finally{this.adInProgress=!1}}}triggerWipeout(){this.phase!=="wipeout"&&(this.phase="wipeout",this.wipeoutTimer=0,this.wipeoutShown=!1,this.slowMoTimer=.65,this.input.setEnabled(!1),this.hud.showToast("WIPED OUT!!",!1),this.bridge.notifyGameplayStop())}async advanceStage(){if(!this.adInProgress){this.adInProgress=!0;try{this.save.stage++,this.save.runsCompleted++,this.save.crateProgress=Math.min(3,(this.save.crateProgress??0)+1),this.bridge.writeSave(this.save),await this.bridge.showInterstitial(t=>{this.pausedByPlatform=t,this.sound.setPlatformMuted(t)},"stage_clear"),this.loadStage(this.save.stage)}finally{this.adInProgress=!1}}}loop(t){const e=Math.min(.05,Math.max(.001,(t-this.lastFrameMs)/1e3));if(this.lastFrameMs=t,!this.pausedByPlatform){let n=e;this.slowMoTimer>0&&(this.slowMoTimer-=e,n*=.48),this.totalTime+=n,this.stepSimulation(n),this.hud.tick(e)}this.renderer.render(this.scene,this.camera),requestAnimationFrame(n=>this.loop(n))}stepHazardsAndCoinsVisuals(t,e){for(const n of this.hazards)if(n.type==="sweeper"&&n.spinnerPivot)n.spinnerPivot.rotation.y+=n.speed*t,n.mesh.updateWorldMatrix(!0,!0);else if(n.type==="pendulum"){const i=n.mesh.getObjectByName("pendulumArm");i&&(i.rotation.z=Math.sin(e*n.speed)*.85),n.mesh.updateWorldMatrix(!0,!0)}else n.type==="sliding_crusher"&&n.crusherBox?(n.crusherBox.position.x=Math.sin(e*n.speed)*2.75,n.mesh.updateWorldMatrix(!0,!0)):n.type==="spring_jump"&&n.bonusRing&&(n.bonusRing.rotation.y+=2.6*t);for(const n of this.coins)n.collected||(n.mesh.rotation.z+=3.2*t,n.mesh.position.y=n.baseY+Math.sin(e*3.8+n.phase)*.14)}stepSimulation(t){if(this.input.update(t),this.feverTimer>0&&(this.feverTimer-=t,this.feverCharge=Math.max(0,this.feverTimer/4.5*100),this.hud.updateFever(this.feverCharge,this.feverTimer>0),this.feverTimer<=0&&(this.feverTimer=0,this.feverCharge=0,this.runners.forEach(e=>e.setFeverGlow(this.traits.humanMeteor)),this.updateAudioPitch(),this.hud.updateFever(0,!1))),this.cheerEnv?.update(this.totalTime,t),this.phase==="ready"){this.hazardInvulnTimer>0&&(this.hazardInvulnTimer=Math.max(0,this.hazardInvulnTimer-t)),this.stepHazardsAndCoinsVisuals(t,this.totalTime);for(const e of this.runners)e.updateIdleWave(this.totalTime,t,new D(e.localOffset.x,0,e.localOffset.y));this.updateCamera(t);return}if(this.phase==="running"||this.phase==="ramp"){const e=Math.max(13.5,this.currentSpeed)*t,n=Math.min(5,Math.max(1,Math.ceil(e/.24))),i=t/n;let s=this.totalTime-t;const r=Math.max(1,this.rampStartZ-this.rampEndZ),a=Math.atan2(this.rampTopY,r),c=l=>l>=this.rampStartZ?0:ye.clamp((this.rampStartZ-l)/r,0,1)*this.rampTopY;for(let l=0;l<n&&!(this.phase!=="running"&&this.phase!=="ramp");l++){s+=i,this.hazardInvulnTimer>0&&(this.hazardInvulnTimer=Math.max(0,this.hazardInvulnTimer-i)),this.stepHazardsAndCoinsVisuals(i,s);const h=this.phase==="ramp"?Math.max(15.5,13.5*this.traits.speedMult):13.5*this.traits.speedMult;this.currentSpeed=ye.lerp(this.currentSpeed,h,Math.min(1,6.5*i));const d=this.squadLeadPos.x;this.squadLeadPos.z-=this.currentSpeed*i;const u=this.traits.slippery?3.5:12;this.squadLeadPos.x=ye.lerp(this.squadLeadPos.x,this.input.getTargetX(),Math.min(1,u*i)),this.squadLeadPos.x=Math.max(-3.9,Math.min(3.9,this.squadLeadPos.x));const f=ye.clamp((this.squadLeadPos.x-d)/Math.max(.001,i*8),-1,1);if((this.squadJumpY>0||this.squadJumpVelY>0)&&(this.squadJumpY+=this.squadJumpVelY*i,this.squadJumpVelY-=28*i,this.squadJumpY<=0&&(this.squadJumpY=0,this.squadJumpVelY=0)),this.squadLeadPos.z<=this.rampStartZ&&this.phase==="running"&&(this.phase="ramp",this.squadJumpY=0,this.squadJumpVelY=0,this.sound.playLaunch(),this.cheerEnv?.triggerCheer(2.6)),this.phase==="ramp"){const v=ye.clamp((this.rampStartZ-this.squadLeadPos.z)/r,0,1);if(this.squadLeadPos.y=v*this.rampTopY,v>=1){this.launchSquadIntoTower();return}}const g=this.squadJumpY>.15;for(const v of this.runners)if(v.mode==="running"){const m=this.squadLeadPos.z+v.localOffset.y,p=m<this.rampStartZ,x=new D(ye.clamp(this.squadLeadPos.x+v.localOffset.x,-4.3,4.3),c(m)+this.squadJumpY,m),y=p?a*.45:g?-.22:0,_=p||g?.12:1;v.updateRunning(s,i,x,f,y,_)}this.phase==="running"&&(this.checkGateCrossings(),this.checkHazardsAndCoins())}}else this.hazardInvulnTimer>0&&(this.hazardInvulnTimer=Math.max(0,this.hazardInvulnTimer-t)),this.stepHazardsAndCoinsVisuals(t,this.totalTime);this.world.step(1/60,t,5);for(const e of this.runners)e.mode==="ragdoll"&&e.syncFromRagdoll(this.totalTime);if(this.phase==="tower"&&this.towerArena){const e=this.towerArena.update(t,i=>{this.sound.playSmash(i),this.cameraShake=Math.max(this.cameraShake,.14*i)},()=>{this.sound.playBoom(),this.cameraShake=.42,this.hud.spawnPopup(.5,.35,"KABOOM!!","#fb923c")},()=>{this.runCoinsEarned+=150,this.sound.playWin(),this.cheerEnv?.triggerCheer(4),this.hud.spawnPopup(.5,.2,"👑 BOSS KO!! +150 COINS!","#fde047"),this.bridge.notifyHappyTime()});if(e>0){const i=1+(this.save.coinMultLevel-1)*.2;this.runCoinsEarned+=Math.round(e/6*i)}let n=!1;for(const i of this.runners)if(i.mode==="ragdoll"&&i.body){i.body.position.y>1.35&&(n=!0);for(const s of this.towerArena.buckets)i.body.position.z>=s.zMin&&i.body.position.z<=s.zMax&&i.body.position.y<3.4&&s.multiplier>this.bestBucketMult&&(this.bestBucketMult=s.multiplier,this.hud.spawnPopup(.5,.24,s.multiplier>=5?"x5 JACKPOT!!":`DISTANCE x${s.multiplier}!`,"#4ade80"),s.multiplier>=5&&this.bridge.notifyHappyTime())}n&&(this.maxAirtimeSec+=t),this.hud.updateDestruction(this.towerArena.getDestructionPercent()),this.towerTimer+=t,this.towerTimer>4.2&&this.finishStage()}this.phase==="wipeout"&&(this.wipeoutTimer+=t,this.wipeoutTimer>=1.05&&!this.wipeoutShown&&(this.wipeoutShown=!0,this.hud.showWipeout(this.save.stage,this.reviveAdUsed))),this.updateCamera(t)}applyMutateAndCheckSynergy(t){const e=M_(this.traits,t);if(this.contactMat.restitution=this.traits.restitution,this.sound.playMutate(!0),this.updateAudioPitch(),this.addFeverCharge(14),this.cheerEnv?.triggerCheer(1.8),this.cheerEnv?.spawnConfettiBurst(this.squadLeadPos.clone().add(new D(0,1.5,0)),18),e.unlockedSynergy){const n=e.unlockedSynergy;this.save.discoveredSynergies.includes(n.id)||(this.save.discoveredSynergies.push(n.id),this.bridge.writeSave(this.save)),this.hud.showToast(`SYNERGY: ${n.title}`,!0),this.hud.spawnPopup(.5,.22,`★ NEW COMBO: ${n.title}`,"#fde047")}else this.hud.showToast(e.message,!0)}checkGateCrossings(){for(const t of this.gates)if(!t.triggered&&this.squadLeadPos.z<=t.z){t.triggered=!0;const e=this.squadLeadPos.x<0?t.leftSpec:t.rightSpec;if(e.kind==="count")this.logicalSquadCount=El(this.logicalSquadCount,e),this.sound.playClonePop(),this.hud.showToast(e.label,!0),this.addFeverCharge(10),this.cheerEnv?.triggerCheer(1.6);else if(e.kind==="mutate"&&e.mutation)this.applyMutateAndCheckSynergy(e.mutation);else if(e.kind==="mystery"){const n=Math.random();if(n<.3)this.logicalSquadCount*=4,this.sound.playWin(),this.hud.showToast("MYSTERY: x4 CLONES!!",!0),this.cheerEnv?.triggerCheer(2.2);else if(n<.6){const i=["giant_head","noodle_legs","mega_sumo","rubber_bones","rocket_boots"],s=i[Math.floor(Math.random()*i.length)],r=i[(i.indexOf(s)+2)%i.length];this.applyMutateAndCheckSynergy(s),this.applyMutateAndCheckSynergy(r)}else n<.85?this.addFeverCharge(100):(this.logicalSquadCount=Math.max(1,this.logicalSquadCount-2),this.sound.playMutate(!1),this.hud.showToast("MYSTERY PRANK: -2!",!1))}else e.kind==="trap"&&(e.trapType==="slippery"?(this.traits.slippery=!0,this.traits.activeLabels.push("SLIPPERY")):this.logicalSquadCount=El(this.logicalSquadCount,e),this.sound.playMutate(!1),this.hud.showToast(e.label,!1));this.syncVisibleRunners(),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels),t.group.visible=!1}}triggerShieldDeflect(t){const e=performance.now();e-this.lastShieldDeflectAt<220||(this.lastShieldDeflectAt=e,this.sound.playShieldDeflect(),this.cameraShake=Math.max(this.cameraShake,.14),this.cheerEnv?.spawnConfettiBurst(t,10),this.spawnWorldBubble(t,["SHIELD!!","CLANG!","NOPE!"]))}knockRunnerOut(t,e){return this.spawnWorldBubble(t.root.position,["BONK!","MY SPINE!","WHEEE!","OOF!"]),t.convertToRagdoll(this.world,this.runnerPhysMat,e,!1),this.logicalSquadCount=Math.max(0,this.logicalSquadCount-1),this.sound.playBonk(),this.cameraShake=Math.max(this.cameraShake,.22),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels),this.logicalSquadCount<=0?(this.triggerWipeout(),!0):!1}checkHazardsAndCoins(){const t=jx(this.traits),e=this.runners.filter(r=>r.mode==="running"),n=this.traits.magnetic?5.2:1.75;for(const r of this.coins){if(r.collected)continue;const a=r.mesh.position.distanceTo(this.squadLeadPos),c=a<(this.traits.magnetic?1.35:1.75)||e.some(l=>Math.hypot(l.root.position.x-r.mesh.position.x,l.root.position.z-r.mesh.position.z)<.85+t.bodyRadius);if(this.traits.magnetic&&a<n&&!c)r.mesh.position.lerp(this.squadLeadPos,.16);else if(c){r.collected=!0,r.mesh.visible=!1;const l=(1+(this.save.coinMultLevel-1)*.2)*(this.feverTimer>0?2:1);this.runCoinsEarned+=Math.round(5*l),this.sound.playCoin(),this.addFeverCharge(5),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name)}}const i=this.hasShieldActive(),s=[[-.75,0],[.75,0],[0,-.9]];for(const r of this.hazards){const a=this.runners.filter(c=>c.mode==="running");if(a.length===0)break;if(r.type==="boost_pad")!r.triggered&&a.some(c=>Rr(c.root.position.x,c.root.position.y,c.root.position.z,t,r.x,0,.45,r.z,1.35,1.65))&&(r.triggered=!0,this.traits.speedMult=Math.min(1.65,this.traits.speedMult+.22),this.sound.playMutate(!0),this.hud.showToast("SPEED BOOST!",!0),this.cheerEnv?.triggerCheer(1.6));else if(r.type==="spring_jump")!r.triggered&&a.some(c=>ys(c.root.position.x,c.root.position.y,c.root.position.z,t,r.x,0,.52,r.z,1.45))?(r.triggered=!0,this.squadJumpY=.05,this.squadJumpVelY=12.6*(1+(this.traits.legScale-1)*.2),this.sound.playMutate(!0),this.hud.showToast("MEGA JUMP!!",!0),this.cheerEnv?.triggerCheer(1.8)):r.triggered&&r.bonusRing&&r.bonusRing.visible&&a.some(c=>Math.abs(c.root.position.z-(r.z-4.6))<1.15&&Math.abs(c.root.position.x-r.x)<=1.85+t.bodyRadius&&c.root.position.y+t.topLocalY>=1.55)&&(r.bonusRing.visible=!1,this.runCoinsEarned+=25,this.sound.playCoin(),this.addFeverCharge(16),this.hud.spawnPopup(.5,.26,"AIR RING +25!","#15803d"),this.cheerEnv?.spawnConfettiBurst(new D(r.x,3,r.z-4.6),20),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name));else if(r.type==="smash_wall"&&!r.triggered){const c=(r.width??3.8)/2,l=a.filter(h=>Rr(h.root.position.x,h.root.position.y,h.root.position.z,t,r.x,0,2.48,r.z,c,.22));if(l.length>0){r.triggered=!0,r.mesh.visible=!1;const h=i||this.traits.torsoScale>1.35||this.traits.headScale>1.8||this.logicalSquadCount>=6;if(r.variant==="glass"||h){const d=r.variant==="glass"?15:40;this.runCoinsEarned+=d,this.addFeverCharge(15),this.sound.playSmash(1.5),this.cameraShake=.24,this.cheerEnv?.triggerCheer(1.8),this.cheerEnv?.spawnConfettiBurst(new D(r.x,1.4,r.z),22),this.hud.showToast(r.variant==="glass"?`GLASS SHATTER +${d}!`:`BRICK CRUSH +${d}!!`,!0),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name)}else{this.sound.playSmash(1.2),this.hud.showToast("BRICK BONK!",!1);for(const d of l.slice(0,2))if(this.knockRunnerOut(d,new M((Math.random()-.5)*10,10,8)))return}}}else if(r.type==="low_laser"){const c=(r.width??3.8)/2;if(this.hazardInvulnTimer<=0)for(const l of a){const h=l.root.position.x,d=l.root.position.y,u=l.root.position.z,f=ys(h,d,u,t,r.x-c,0,2.05,r.z,.24),g=ys(h,d,u,t,r.x+c,0,2.05,r.z,.24),v=yl(h,d,u,t,r.x-c,r.z,r.x+c,r.z,1.38,.14);if(f||g||v){if(i){this.triggerShieldDeflect(l.root.position.clone().setY(d+1.1));break}if(this.knockRunnerOut(l,new M((Math.random()-.5)*10,11,6)))return}}!r.triggered&&t.topLocalY<1.22&&a.some(l=>l.root.position.y+t.topLocalY<1.22&&Math.abs(l.root.position.x-r.x)<=c-.25&&Math.abs(l.root.position.z-r.z)<=.45)&&(r.triggered=!0,this.runCoinsEarned+=20,this.addFeverCharge(15),this.sound.playCoin(),this.hud.showToast("TINY LIMBO +20!",!0),this.cheerEnv?.triggerCheer(1.5),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels,this.stageSpec.biome.name))}else if(r.type==="barrel_cluster"&&!r.triggered&&this.hazardInvulnTimer<=0){const c=a.find(l=>s.some(([h,d])=>ys(l.root.position.x,l.root.position.y,l.root.position.z,t,r.x+h,0,1.38,r.z+d,.45)));if(c)if(i)this.triggerShieldDeflect(c.root.position.clone().setY(c.root.position.y+1));else{r.triggered=!0,r.mesh.visible=!1,this.sound.playBoom(),this.cameraShake=.36,this.cheerEnv?.spawnConfettiBurst(new D(r.x,1.2,r.z),24),this.hud.showToast("BARREL BOOM!!",!1);let l=0;for(const h of a){if(l>=2)break;if(Math.hypot(h.root.position.x-r.x,h.root.position.z-r.z)<2.6+t.bodyRadius&&(l++,this.knockRunnerOut(h,new M((h.root.position.x-r.x)*8,14,7))))return}}}else if(r.type==="sliding_crusher"&&r.crusherBox&&this.hazardInvulnTimer<=0){r.crusherBox.getWorldPosition(this.tmpVecA);const c=(r.width??2.5)/2;for(const l of a)if(Rr(l.root.position.x,l.root.position.y,l.root.position.z,t,this.tmpVecA.x,0,1.88,r.z,c,.55)){if(i){this.triggerShieldDeflect(l.root.position.clone().setY(l.root.position.y+1.1));break}const h=l.root.position.x>=this.tmpVecA.x?10:-10;if(this.knockRunnerOut(l,new M(h,12,6)))return}}else if(r.type==="pendulum"&&r.pendulumBall&&this.hazardInvulnTimer<=0){r.pendulumBall.getWorldPosition(this.tmpVecA);for(const c of a)if(Zx(c.root.position.x,c.root.position.y,c.root.position.z,t,this.tmpVecA.x,this.tmpVecA.y,this.tmpVecA.z,.75)){if(i){this.triggerShieldDeflect(c.root.position.clone().setY(c.root.position.y+1.1));break}const l=new M((c.root.position.x-this.tmpVecA.x)*8+(Math.random()-.5)*6,12+Math.random()*5,5);if(this.knockRunnerOut(c,l))return}}else if(r.type==="sweeper"&&r.barTipA&&r.barTipB&&this.hazardInvulnTimer<=0){r.barTipA.getWorldPosition(this.tmpVecA),r.barTipB.getWorldPosition(this.tmpVecB);for(const c of a){const l=c.root.position.x,h=c.root.position.y,d=c.root.position.z,u=yl(l,h,d,t,this.tmpVecA.x,this.tmpVecA.z,this.tmpVecB.x,this.tmpVecB.z,.92,.3),f=ys(l,h,d,t,r.x,0,1.65,r.z,.52);if(u||f){if(i){this.triggerShieldDeflect(c.root.position.clone().setY(h+1.1));break}if(this.knockRunnerOut(c,new M((Math.random()-.5)*14,12+Math.random()*5,6)))return}}}}this.phase==="running"&&this.logicalSquadCount>0&&!this.runners.some(r=>r.mode==="running")&&(this.syncVisibleRunners(),this.hazardInvulnTimer=.55)}launchSquadIntoTower(){this.phase="tower",this.towerTimer=0,this.slowMoTimer=.72,this.input.setEnabled(!1),this.hud.setPhaseView("tower"),this.hud.showToast("WALLAAA!! SMASH TIME!",!0),this.cheerEnv?.triggerCheer(4.2),this.cheerEnv?.spawnConfettiBurst(new D(-4.5,this.rampTopY+.5,this.rampEndZ),26),this.cheerEnv?.spawnConfettiBurst(new D(4.5,this.rampTopY+.5,this.rampEndZ),26),this.bridge.notifyGameplayStop();const t=this.runners.filter(n=>n.mode==="running"),e=t.length<=18;t.forEach((n,i)=>{const s=n.localOffset.x*1.1+(Math.random()-.5)*1.4,{upY:r,fwdZ:a}=Jx(this.save.launchPowerLevel,this.traits.legScale,i,Math.random(),Math.random());n.convertToRagdoll(this.world,this.runnerPhysMat,new M(s,r,a),e),i===0&&this.spawnWorldBubble(n.root.position,["WALLAAA!!","FLYINGGG!","WOOO!!"])})}finishStage(){this.phase="results";const t=this.towerArena?.getDestructionPercent()??0,e=!!this.towerArena?.bossDefeated,n=t>=85||e?3:t>=55?2:1;this.save.stageStars[this.save.stage]=Math.max(this.save.stageStars[this.save.stage]??0,n);const i=25+this.save.stage*10;this.runCoinsEarned=Math.max(15,(this.runCoinsEarned+i)*this.bestBucketMult),this.save.coins+=this.runCoinsEarned,this.sound.playWin(),this.bridge.sendScore(this.towerArena?this.towerArena.currentTowerPoints*this.bestBucketMult:100),this.bridge.writeSave(this.save),this.bridge.notifyGameplayStop(),n>=3&&this.bridge.notifyHappyTime(),this.hud.syncSave(this.save,this.logicalSquadCount,this.traits.activeLabels),this.hud.showResults({stage:this.save.stage,destructionPct:t,bucketMult:this.bestBucketMult,earnedCoins:this.runCoinsEarned,doubleUsed:this.doubleCoinsUsed,stars:n,maxAirtimeSec:this.maxAirtimeSec,bossDefeated:e})}updateCamera(t){const e=this.camera.aspect<.72?1.32:this.camera.aspect<1?1.14:1;let n,i;if(this.phase==="ready"){const s=Math.sin(this.totalTime*.45)*4.2;n=new D(s,4.4*e,7.6*e),i=new D(0,1.4,-2.5)}else if(this.phase==="tower"||this.phase==="results"){const s=this.rampEndZ-21;n=new D(13.5*e,13*e,s+24*e),i=new D(0,2.2,s-4)}else if(this.phase==="wipeout")n=new D(this.squadLeadPos.x*.4+4.5,6.2*e,this.squadLeadPos.z+10.5*e),i=new D(this.squadLeadPos.x,1.2,this.squadLeadPos.z+1.5);else{const s=(this.phase==="ramp"?this.squadLeadPos.y*.85:0)+this.squadJumpY*.55;n=new D(this.squadLeadPos.x*.42,(7.2+s)*e,this.squadLeadPos.z+11.5*e),i=new D(this.squadLeadPos.x*.25,1.5+s*.7,this.squadLeadPos.z-12)}this.camera.position.lerp(n,Math.min(1,6.5*t)),this.cameraShake>.01&&(this.camera.position.x+=(Math.random()-.5)*this.cameraShake,this.camera.position.y+=(Math.random()-.5)*this.cameraShake,this.cameraShake*=Math.pow(.05,t)),this.camera.lookAt(i)}}const Il=document.getElementById("app");Il&&new N_(Il).start();
