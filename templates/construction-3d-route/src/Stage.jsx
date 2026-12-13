import { createRoot } from 'react-dom/client'
import { useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { prepare } from './engine/post'
import { light } from './engine/light'
import { landscape } from './look/river'
import { pumpHouse } from './look/pump'
import { excavator, lorry } from './look/machines'
import { previewReady } from './look/worker'
import { crew } from './look/crew'
import { pipe } from './look/parts'

const mobile = matchMedia('(max-width: 767px), (max-height: 500px) and (pointer: coarse)')
const views = [
  // Target, field height, azimuth and elevation.
  [0,.35,.55,13,.27,.65],
  [1.36,.62,.4,6.6,.32,.57],
  [-3.48,.74,-1.66,6.9,.62,.56],
  [2.1,1,-3.75,7.4,-.5,.42],
]

function frame(camera,size,time,still) {
  const portrait = size.width<=767 || size.width<=size.height
  const progress=still ? 0 : T.MathUtils.clamp(scrollY/document.querySelector('section').offsetHeight,0,3)
  const i=Math.min(2,Math.floor(progress))
  const mix=T.MathUtils.smoothstep(progress-i,0,1)
  const [x,y,z,height,angle,pitch]=views[i].map((a,k)=>T.MathUtils.lerp(a,views[i+1][k],mix))
  const yaw=angle+.075*Math.sin(time*.15)
  const aspect=size.width/size.height
  const span=portrait ? Math.max(height,(progress<1 ? 10.8-4.8*mix : 6)/aspect) : height*Math.max(1,1.53/aspect)
  const distance=span/(2*Math.tan(camera.fov*Math.PI/360))
  camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
    .multiplyScalar(distance).add(new T.Vector3(x,y,z))
  camera.lookAt(x,y,z)
  camera.setViewOffset(size.width,size.height,portrait ? 0 : -.17*size.width,
    portrait ? -.16*size.height : 0,size.width,size.height)
  return portrait ? .34 : .5
}

function Site({phone,still,paused,ready}) {
  const {gl,scene,camera}=useThree()
  const state=useRef()
  useLayoutEffect(()=>{
    let active=true
    const board=new T.Group()
    scene.add(board)
    const clock={value:0}
    light(scene,gl,phone)(0)
    scene.fog=new T.Fog(scene.background,30,50)
    landscape(board,clock,phone)
    pumpHouse(board,phone)
    lorry(board,phone)
    const dig=excavator(board,phone)
    const people=[
      {role:'carry',x:-1.74,z:-.65},{role:'carry',x:-.66,z:-.65},
      {role:'level',x:-.32,z:.87,facing:Math.PI},
      {role:'guide',x:1.87,z:1.52,facing:2.95},
      {role:'foreman',x:1.08,z:-2.08,facing:-.8},
      {role:'carry',x:4.1,z:1.42},{role:'carry',x:5.18,z:1.42},
    ]
    const team=crew(board,{phone,height:.83,people})
    for(const i of [0,5]) pipe(board,people[i].x+.54,.45,people[i].z+.2,1.67,.081)
    prepare(phone).then(start=>{
      if(!active) return
      const runtime={clock,dig,team,post:start(gl,scene,camera)}
      state.current=runtime
      const settle=()=>{ runtime.settledAt=performance.now()+550 }
      previewReady(team.workers).then(settle,settle)
    })
    return ()=>{
      active=false
      state.current?.post.dispose()
      scene.clear()
    }
  },[camera,gl,phone,scene])

  useFrame(({size},delta)=>{
    const s=state.current
    if(!s) return
    const position=still ? 0 : scrollY
    if((still || paused) && performance.now()>s.settledAt && s.position===position &&
      s.width===size.width && s.height===size.height && s.still===still) return
    Object.assign(s,{position,width:size.width,height:size.height,still})
    if(still) s.clock.value=0
    else if(!paused) s.clock.value+=Math.min(delta,.08)
    const t=s.clock.value
    const focus=frame(camera,size,t,still)
    scene.fog.near=camera.position.length()+6
    scene.fog.far=scene.fog.near+15
    s.dig(t)
    s.team.update(t)
    s.post.draw(focus)
    if(!s.visible) {
      s.visible=true
      ready(true)
    }
  },1)
  return null
}

function Stage({paused,still}) {
  const [phone,setPhone]=useState(mobile.matches)
  const [visible,ready]=useState(false)
  useLayoutEffect(()=>{
    const resize=()=>{ ready(false); setPhone(mobile.matches) }
    mobile.addEventListener('change',resize)
    return ()=>mobile.removeEventListener('change',resize)
  },[])
  return <Canvas key={String(phone)} dpr={phone ? 1 : [1,1.5]} gl={{antialias:false}}
    camera={{fov:30,near:.2,far:140}} style={{opacity:visible?1:0}}>
    <Site paused={paused} still={still} phone={phone} ready={ready}/>
  </Canvas>
}

export function mount(target,button) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const root = createRoot(target)
  let paused = false
  const render = () => root.render(<Stage paused={paused} still={reduced.matches}/>)
  reduced.addEventListener('change',render)
  button.addEventListener('click',()=>{
    paused = !paused
    button.setAttribute('aria-label',paused ? 'Play animation' : 'Pause animation')
    button.querySelector('path').setAttribute('d',paused ? 'M7 4l12 8-12 8Z' : 'M8 5v14M16 5v14')
    render()
  })
  button.hidden = false
  render()
}
