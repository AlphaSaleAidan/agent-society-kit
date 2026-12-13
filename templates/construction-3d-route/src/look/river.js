import * as T from 'three'
import { bend } from '../engine/wind.js'
import { skin } from './textures.js'
import { mesh, box, group, batch, blob, half, p, pipe } from './parts.js'

const river = x => 3.35 + .31*x + .32*Math.sin(.8*x)
const bank = x => river(x)-1.35
const path = x => bank(x)-3.85-.44*Math.cos(.9*x+1.4)
const flat = z => () => z
const left = -2.75, right = .91

function strip(parent,mat,a,b,y=0,h=y,start=-8,end=8) {
  const pos=[], uv=[], faces=[]
  const steps=Math.ceil((end-start)*16)
  for(let i=0;i<=steps;i++) {
    const x=start+(end-start)*i/steps
    pos.push(x,y,a(x), x,h,b(x))
    uv.push(x/2,a(x)/2+y, x/2,b(x)/2+h)
    const k=i*2
    if(i) faces.push(k-2,k-1,k,k,k-1,k+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return mesh(parent,geo,mat,0,0,0)
}

function water(clock) {
  const mat=new T.MeshStandardMaterial({color:p.water,roughness:.28})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.flow=clock
    shader.uniforms.foam={value:new T.Color(p.ripple)}
    shader.vertexShader='varying vec2 stream;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nstream = position.xz;')
    shader.fragmentShader='varying vec2 stream; uniform float flow; uniform vec3 foam;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      float u = stream.x - flow * .26;
      float v = stream.y - 3.35 - .31 * stream.x - .32 * sin(.8 * stream.x);
      float wave = sin(v*38. + 2.*sin(u*3.+v*8.) + flow) + sin(u*7.-v*21.+flow*.4);
      float gleam = smoothstep(1.58,2.,wave);
      diffuseColor.rgb = mix(diffuseColor.rgb,foam,.09+.055*wave+.55*gleam+.38*smoothstep(.8,1.28,abs(v)));
    `)
  }
  return mat
}

export function landscape(root,clock,phone) {
  const grass=skin('grass'), gravel=skin('gravel'), edge=skin('edge'), earth=skin('soil',[6,1])
  const table=mesh(root,new T.PlaneGeometry(180,180),'table',0,-1.01,0)
  table.rotation.x=-half
  table.castShadow=false
  box(root,skin('wood',[4,1]),0,-.82,0,16.08,.36,16.08,.06)
  box(root,earth,0,-.59,0,16,.1,16)
  strip(root,grass,flat(-8),path)
  strip(root,grass,x=>river(x)+1.35,flat(8))
  strip(root,gravel,path,bank,0,0,-8,left)
  strip(root,gravel,path,bank,0,0,right,8)
  strip(root,gravel,path,flat(-.13),0,0,left,right)
  strip(root,gravel,flat(.57),bank,0,0,left,right)
  const center=(left+right)/2
  box(root,'shadow',center,-.42,.22,right-left,.24,.7)
  for(const z of [-.13,.57]) box(root,earth,center,-.16,z,right-left,.32,.04)
  for(const x of [left,right]) box(root,earth,x,-.16,.22,.04,.32,.7)
  for(const x of [-2.09,-.88]) pipe(root,x,-.16,.22,1.16,.14)
  for(const sign of [-1,1]) {
    strip(root,edge,x=>river(x)+sign*1.35,x=>river(x)+sign*1.09,0,-.36).material.side=T.DoubleSide
    box(root,earth,0,-.27,sign*7.99,16,.54,.02)
    const mid=river(8*sign)
    for(const [a,b] of [[-8,mid-1.35],[mid+1.35,8]]) box(root,earth,8*sign,-.27,(a+b)/2,.01,.54,b-a)
    box(root,'water',8*sign,-.39,mid,.01,.3,2.35)
  }
  strip(root,water(clock),x=>river(x)-1.23,x=>river(x)+1.23,-.24)
  const bridge=group(root,4.75,0,river(4.75),-.51)
  const stone=skin("edge",[1,1],{color:p.fiber})
  for(let i=-10;i<=10;i++) {
    const z=i*.21
    const y=.54-.122*z*z
    const angle=Math.atan(.244*z)
    box(bridge,stone,0,y-.14,z,1.18,.28,.22).rotation.x=angle
    for(const side of [-1,1]) {
      box(bridge,i%3 ? "metal" : "edge",side*.55,y+.105,z,.15,.22,.21).rotation.x=angle
      box(bridge,i%2 ? "gravel" : "mortar",side*.55,y+.24,z,.19,.065,.21).rotation.x=angle
    }
  }
  for(const z of [-1.77,1.77]) box(bridge,stone,0,-.24,z,1.2,.49,.64)
  batch(bridge)

  const fence=group(root,-7.65,0,-4.1,.085)
  const timber=skin('wood')
  for(let i=0;i<=8;i++) box(fence,timber,i*.93,.34,0,.09,.68,.1)
  for(const y of [.22,.49]) box(fence,timber,3.72,y,.05,7.44,.086,.045)
  batch(fence)
  const paving=group(root,1.92,0,-2.35,-.16)
  for(let i=0;i<5;i++) box(paving,stone,0,.01,.39*i,1.14,.038,.37)
  batch(paving)

  let seed=531
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  function scatter(geo,items,wind) {
    const objects=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),items.length)
    const obj=new T.Object3D()
    items.forEach(([x,y,z,w,h,d,color],i)=>{
      obj.position.set(x,y,z)
      obj.scale.set(w,h,d)
      obj.rotation.set(0,rand()*6,(rand()-.5)*.42)
      obj.updateMatrix()
      objects.setColorAt(i,new T.Color(p[color]).multiplyScalar(.7+rand()*.6))
      objects.setMatrixAt(i,obj.matrix)
    })
    objects.castShadow=!phone
    objects.receiveShadow=true
    if(wind) bend(objects,clock,wind==='grass')
    root.add(objects)
  }
  const leaves=[],tufts=[],rocks=[],trunks=[]
  for(const [x,z] of [[-7,-6],[-5,-6.6],[-2,-5.5],[-.9,-6.6],[4.7,-6],[6,-4],[7,-2],[6.5,-.6],[-7,4],[-5.8,4.75],[-4,6],[-1.7,7.25],[7,7]]) {
    const s=.72+rand()*.48
    trunks.push([x,.72*s,z,.14*s,1.44*s,.14*s,'wood'])
    if(phone) blob(root,x,z,.79,.6)
    const color=rand()<.5?'moss':'pine'
    for(let i=0;i<28;i++) {
      const a=rand()*6.28, r=rand()*.78, h=rand()*(1-r)
      const size=(.32+rand()*.35)*s
      leaves.push([x+s*r*Math.sin(a),(1.36+h*1.8)*s,z+s*r*Math.cos(a),size,size*1.25,size,h>.56?'leaf':color])
    }
  }
  for(let i=0;i<520;i++) {
    const x=rand()*15.6-7.8, sign=rand()<.5?-1:1
    if(Math.abs(x-4.75+.72*sign)<.83) continue
    const z=river(x)+sign*(1.28+rand()*.17)
    const size=.035+rand()*.11
    rocks.push([x,-.055,z,size,size,size*1.2,rand()<.55?'edge':'soil'])
    if(rand()<.36) for(let j=0;j<7;j++) {
      const h=.1+rand()*.33
      tufts.push([x+rand()*.15,h/2-.055,z,.026,h,.025,j%3?'moss':'leaf'])
    }
  }
  for(let i=0;i<680;i++) {
    const x=rand()*15.8-7.9, z=path(x)+rand()*3.65
    const spoil=x>left && x<right && Math.abs(z+.28)<.16
    if(x>left && x<right && z>-.13 && z<.57) continue
    const r=spoil?.14+rand()*.09:.012+rand()*.042
    rocks.push([x,0,z,r,r*.62,r,spoil?'earth':rand()<.5?'edge':'gravel'])
  }
  for(let i=0;i<160;i++) {
    const x=rand()*15-7.5, z=rand()*15-7.5
    if(z>path(x)-.28 && z<river(x)+1.63) continue
    if(x>-.1 && x<4.4 && z<-.45 && z>-6) continue
    if(x>2.7 && x<4.5 && z>4) continue
    for(let j=0;j<8;j++) {
      const h=.06+rand()*.21
      tufts.push([x+rand()*.36,h/2,z+rand()*.24,.038,h,.036,j%2?'moss':'leaf'])
    }
    if(i%4===0) for(let j=0;j<6;j++) {
      const s=.14+rand()*.21
      leaves.push([x+rand()*.55,.12,z+rand()*.3,s,s,s,j%2?'moss':'pine'])
    }
  }
  scatter(new T.DodecahedronGeometry(1),leaves,'trees')
  scatter(new T.CylinderGeometry(.6,1,1,7),trunks)
  scatter(new T.IcosahedronGeometry(1),rocks)
  scatter(new T.ConeGeometry(1,1,5),tufts,'grass')
}
