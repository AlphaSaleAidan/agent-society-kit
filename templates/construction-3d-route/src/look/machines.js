import * as T from 'three'
import { skin } from './textures.js'
import { group, mesh, box, cylinder, pipe, half, batch, blob } from './parts.js'

export function lorry(root,phone) {
  const truck=group(root,-3.96,0,-1.91,-.19)
  if(phone) blob(truck,0,0,2.22,.84)
  box(truck,'rubber',0,.37,0,4,.22,1)
  box(truck,'blue',-1.48,.77,0,1.2,.67,1.42,.085)
  box(truck,'glass',-1.48,1.29,0,1.16,.69,1.35,.09)
  box(truck,'blue',-1.46,1.65,0,1.25,.14,1.48,.065)
  box(truck,'blue',-.93,1.32,0,.2,.68,1.41)
  box(truck,'metal',-2.09,.44,0,.11,.19,1.44)
  for(let i=0;i<4;i++) box(truck,'dusk',-2.09,.64+i*.09,0,.04,.06,.81)
  for(const side of [-1,1]) {
    box(truck,'blue',-2,1.31,side*.65,.081,.64,.09)
    box(truck,'concrete',-2.09,.68,side*.55,.05,.15,.25)
    box(truck,'rubber',-1.17,.94,side*.72,.17,.042,.03)
    box(truck,'rubber',-1.96,1.32,side*.82,.06,.05,.34)
    box(truck,'dusk',-1.95,1.24,side*.97,.09,.23,.13,.03)
    box(truck,'blue',.68,.65,side*.72,2.98,.15,.08)
    for(const x of [-1.48,.94,1.64]) {
      cylinder(truck,'rubber',x,.326,side*.63,.326,.24,'z')
      cylinder(truck,'metal',x,.326,side*.757,.193,.025,'z')
      cylinder(truck,'asphalt',x,.326,side*.78,.103,.03,'z')
    }
    box(truck,'brick',2.17,.54,side*.59,.06,.14,.18)
  }
  box(truck,skin('wood'),.68,.65,0,2.98,.14,1.44)
  box(truck,'blue',-.77,1.13,0,.08,.86,1.45)
  for(let row=0;row<3;row++) for(let i=0;i<4-row;i++)
    pipe(truck,.8,.886+row*.285,(i-1.5+row*.5)*.34,2.8,.164)
  for(const x of [-.17,1.62]) {
    box(truck,'orange',x,1.635,0,.09,.025,.39)
    for(const side of [-1,1]) box(truck,'orange',x,1.18,side*.46,.09,1.06,.036).rotation.x=-side*.54
  }
  batch(truck)
}

export function excavator(root,phone) {
  const digger=group(root,2.25,0,.22,Math.PI)
  const yellow=skin('paintedMetal')
  if(phone) blob(digger,0,0,1.22,.83)
  for(const side of [-1,1]) {
    const z=.54*side
    box(digger,'rubber',0,.24,z,2.03,.46,.31,.145)
    box(digger,'asphalt',0,.24,z,.15+1.57,.29,.33,.12)
    for(let i=-2;i<=2;i++) cylinder(digger,'soil',i*.35,.235,z+side*.17,.12,.03,'z')
    for(let i=-8;i<=8;i++) for(const y of [.026,.45])
      box(digger,'dusk',i*.11,y,z,.071,.055,.34)
  }
  cylinder(digger,'asphalt',0,.51,0,.56,.2)
  box(digger,yellow,-.14,.73,0,1.79,.37,1.34,.13)
  box(digger,yellow,-.74,1,0,.61,.48,1.31,.105)
  for(let i=0;i<5;i++) box(digger,'asphalt',-.9+.075*i,1.03,-.66,.038,.22,.02)
  box(digger,'dusk',-.05,1.38,-.32,.98,1.15,.68,.06)
  box(digger,'glass',-.05,1.44,-.32,1,1.01,.71,.04)
  for(const x of [-.52,.15,.42]) box(digger,'rubber',x,1.45,-.68,.052,1,.04)
  box(digger,yellow,-.05,2,-.32,1.11,.125,.82,.06)
  cylinder(digger,'orange',-.39,2.13,-.31,.085,.15)
  box(digger,'dusk',.97,.23,0,.1,.35,1.58).rotation.z=.15
  batch(digger)

  const boom=group(digger,.62,.83,0)
  const stick=group(boom,1.35,0,0)
  const bucket=group(stick,1.48,0,0)
  for(const [node,length] of [[boom,1.35],[stick,1.48]]) {
    box(node,yellow,length/2,0,0,length+.14,.224,.24,.06)
    cylinder(node,'soil',0,0,0,.124,.29,'z')
    cylinder(node,'metal',0,0,0,.066,.315,'z')
    cylinder(node,'rubber',length*.32,.158,0,.061,length*.56,'x')
    cylinder(node,'metal',length*.76,.158,0,.036,length*.36,'x')
    for(const x of [.08,length-.06]) box(node,yellow,x,.11,0,.09,.19,.1)
  }
  cylinder(bucket,'soil',0,0,0,.084,.42,'z')
  box(bucket,'asphalt',.13,-.09,0,.17,.37,.46,.045).rotation.z=.48
  box(bucket,'asphalt',.01,-.274,0,.46,.075,.47)
  for(const z of [-.209,.209]) box(bucket,'soil',.024,-.16,z,.28,.23,.047).rotation.z=.34
  for(let i=-2;i<=2;i++) box(bucket,'metal',-.231,-.276,i*.098,.116,.067,.05)
  return time=>{
    const dig=.5-.5*Math.cos(time*.83)
    boom.rotation.z=1.23-.71*dig
    stick.rotation.z=-1.78+.43*dig-boom.rotation.z
    bucket.rotation.z=-1.1+1.28*dig-stick.rotation.z-boom.rotation.z
  }
}
