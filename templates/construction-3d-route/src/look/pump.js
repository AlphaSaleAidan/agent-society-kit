import * as T from 'three'
import { group, mesh, box, cylinder, batch, blob } from './parts.js'
import { skin } from './textures.js'

export function pumpHouse(root,phone) {
  const house=group(root,2.15,0,-4.19,-.16)
  if(phone) blob(house,0,0,2.2,1.65)
  const brick=skin('brick',[2,1.1])
  const roof=skin('slate',[2,1])
  box(house,'edge',0,.12,0,3.5,.24,2.54)
  box(house,brick,0,1.1,0,3.34,1.92,2.42)
  const gable = new T.Shape()
  gable.moveTo(-1.21,0)
  gable.lineTo(0,.81)
  gable.lineTo(1.21,0)
  gable.closePath()
  const end=mesh(house,new T.ExtrudeGeometry(gable,{depth:3.32,bevelEnabled:false}),skin('brick',[.5,.5]),-1.66,2.06,0)
  end.rotation.y=Math.PI/2
  for(const sign of [-1,1]) {
    box(house,roof,0,2.41,.69*sign,3.7,.13,1.69).rotation.x=sign*.59
    box(house,'asphalt',0,1.93,1.37*sign,3.7,.112,.115)
    cylinder(house,'soil',1.61,.96,1.28*sign,.057,1.92)
  }
  cylinder(house,'soil',0,2.9,0,.085,3.7,'x')
  box(house,skin('brick',[.4,.6]),1.02,2.87,-.41,.49,1.28,.48)
  box(house,'edge',1.02,3.53,-.41,.61,.12,.6)
  cylinder(house,'brick',1.02,3.71,-.41,.165,.3)
  cylinder(house,'dusk',1.02,3.865,-.41,.116,.01)
  box(house,'gravel',0,.84,1.23,.91,1.68,.14)
  box(house,'asphalt',0,.82,1.32,.74,1.6,.06)
  for(let i=-3;i<=3;i++) box(house,'glass',i*.1,.8,1.36,.086,1.52,.02)
  box(house,'metal',-.24,.79,1.4,.125,.046,.07)
  box(house,'edge',0,.055,1.49,1.18,.11,.47)
  for(const [x,z,rot] of [[-1.06,1.22,0],[1.06,1.22,0],[-1.68,-.54,-Math.PI/2],[-1.68,.54,-Math.PI/2]]) {
    const frame=group(house,x,1.13,z,rot)
    box(frame,'concrete',0,0,0,.68,.92,.07)
    box(frame,'glass',0,0,.05,.56,.79,.06)
    box(frame,'concrete',0,0,.09,.039,.8,.03)
    for(const y of [-.14,.14]) box(frame,'concrete',0,y,.09,.56,.04,.03)
    box(frame,'gravel',0,-.48,0,.8,.09,.23)
    box(frame,'gravel',0,.49,0,.78,.12,.14)
  }
  batch(house)
}
