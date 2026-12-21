import {CanvasTexture,LinearFilter,WebGLRenderer, Mesh, PlaneGeometry, Scene, RawShaderMaterial, GLSL3, OrthographicCamera, type IUniform} from 'three'
import {vertex,fragment} from './surface.js'

type Values=Record<string,number|number[]>
export function threeRenderer(canvas:HTMLCanvasElement){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:false,premultipliedAlpha:false})
  renderer.debug.onShaderError=()=>{throw new Error('Unable to compile the jelly shader')}
  const camera=new OrthographicCamera(-1,1,1,-1,0,2)
  camera.position.z=1
  const scene=new Scene()
  let mask:CanvasTexture|undefined
  let plateSize=0
  const uniforms:Record<string,IUniform>={backdrop:{value:null}}
  const body=(s:string)=>s.slice(s.indexOf('\n')+1)
  const material=new RawShaderMaterial({uniforms,vertexShader:body(vertex),fragmentShader:body(fragment),glslVersion:GLSL3,depthTest:false,depthWrite:false})
  // The plane spans the camera. The shader casts an orthographic ray per pixel
  // into the actual volumetric distance field and computes surface normals.
  const geometry=new PlaneGeometry(2,2)
  scene.add(new Mesh(geometry,material))
  return {
    backdrop(source:HTMLCanvasElement){
      if(!mask || source.width!==plateSize){
        mask?.dispose()
        mask=new CanvasTexture(source)
        mask.generateMipmaps=false
        mask.minFilter=LinearFilter
        uniforms.backdrop.value=mask
        plateSize=source.width
      }
      mask.needsUpdate=true
    },
    draw(values:Values,size:number){
      if(canvas.width!==size||canvas.height!==size)renderer.setSize(size,size,false)
      for(const key in values){
        if(!uniforms[key])uniforms[key]={value:values[key]}
        else uniforms[key].value=values[key]
      }
      renderer.render(scene,camera)
    },
    dispose(){mask?.dispose();material.dispose();geometry.dispose();renderer.dispose()}
  }
}
