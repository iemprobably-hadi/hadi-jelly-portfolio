import {vertex,fragment} from './surface.js'
export function nativeRenderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false})
  if(!gl)throw Error('WebGL 2 unavailable')
  const program=gl.createProgram()
  const shaders=[vertex,fragment].map((src,i)=>{
    const s=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER)
    gl.shaderSource(s,src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
    return s
  })
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW)
  const id=gl.getAttribLocation(program,'position')
  gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.FLOAT,false,0,0)
  const uniforms={},plate=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,plate)
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
  gl.uniform1i(gl.getUniformLocation(program,'backdrop'),0)
  return {
    backdrop(source){
      gl.bindTexture(gl.TEXTURE_2D,plate)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
    },
    draw(values,size){
      if(canvas.width!==size||canvas.height!==size){
        canvas.width=canvas.height=size;gl.viewport(0,0,size,size)
      }
      for(const key in values){
        const loc=uniforms[key]??=gl.getUniformLocation(program,key)
        const v=values[key]
        if(key==='form'||key==='dropCount')gl.uniform1i(loc,v)
        else if(typeof v==='number')gl.uniform1f(loc,v)
        else if(v.length===2)gl.uniform2fv(loc,v)
        else gl.uniform3fv(loc,v)
      }
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose(){gl.deleteTexture(plate);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));gl.deleteBuffer(buffer)}
  }
}
