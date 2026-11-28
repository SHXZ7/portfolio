// Draws a sideways row of images that bends towards the screen edges.
// Every pixel is worked out in a shader, so the curve stays smooth at any screen density.

const COLUMNS = 2
const CELL = { width: 960, height: 617 } // one image inside the combined texture

const VERTEX = `
  attribute vec2 corner;
  void main() {
    gl_Position = vec4(corner, 0.0, 1.0);
  }
`

const FRAGMENT = `
  precision highp float;

  uniform sampler2D atlas;
  uniform vec2 view;     // size of the drawing in CSS pixels
  uniform vec2 card;     // size of one image
  uniform vec2 grid;     // columns and rows in the combined texture
  uniform float ratio;   // device pixels per CSS pixel
  uniform float pitch;   // distance between image centres
  uniform float middle;  // height of the row's centre line
  uniform float radius;
  uniform float count;
  uniform float position;
  uniform float bend;    // how strongly the row curves
  uniform float split;   // colour separation while moving

  // Colour and coverage of the flat row at point p
  vec4 look(vec2 p) {
    float across = p.x - view.x * 0.5 + position * pitch;
    float index = floor(across / pitch + 0.5);
    if (index < 0.0 || index > count - 1.0) return vec4(0.0);

    vec2 local = vec2(across - index * pitch, p.y - middle);
    vec2 q = abs(local) - (card * 0.5 - radius);
    float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    float cover = 1.0 - smoothstep(-0.7, 0.7, outside);
    if (cover <= 0.0) return vec4(0.0);

    vec2 uv = clamp(local / card + 0.5, 0.0015, 0.9985);
    vec2 cell = vec2(mod(index, grid.x), floor((index + 0.5) / grid.x));
    return vec4(texture2D(atlas, (cell + uv) / grid).rgb, cover);
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x / ratio, view.y - gl_FragCoord.y / ratio);
    float u = (p.x - view.x * 0.5) / (view.x * 0.5); // -1 at the left edge, 1 at the right

    // Taller towards both edges, like a band wrapped around the inside of a drum
    float stretch = 1.0 + bend * (u * u * u * u + 0.22 * u * u);
    vec2 flatPoint = vec2(p.x, middle + (p.y - middle) / stretch);

    float apart = split * u * u * u;
    vec4 red = look(flatPoint + vec2(apart, 0.0));
    vec4 green = look(flatPoint);
    vec4 blue = look(flatPoint - vec2(apart, 0.0));

    // Dim into the page at the very edges while curved
    float fade = 1.0 - 0.55 * smoothstep(0.62, 1.0, abs(u)) * clamp(bend * 1.8, 0.0, 1.0);
    vec3 colour = vec3(red.r * red.a, green.g * green.a, blue.b * blue.a);
    float cover = max(green.a, max(red.a, blue.a));
    gl_FragColor = vec4(colour, cover) * fade;
  }
`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
  return shader
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new window.Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

// Throws if the phone cannot run the effect, so the caller can show flat cards instead
export function createCurvedRenderer(canvas, sources) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  if (!gl) throw new Error('WebGL is not available')
  const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)
  if (!precision || !precision.precision) throw new Error('High precision is not available')

  const rows = Math.ceil(sources.length / COLUMNS)
  if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(COLUMNS * CELL.width, rows * CELL.height)) {
    throw new Error('Textures are too small on this device')
  }

  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)

  // One triangle that covers the whole drawing
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const uniform = {}
  for (const name of ['view', 'card', 'grid', 'ratio', 'pitch', 'middle', 'radius', 'count', 'position', 'bend', 'split']) {
    uniform[name] = gl.getUniformLocation(program, name)
  }
  gl.uniform2f(uniform.grid, COLUMNS, rows)
  gl.uniform1f(uniform.count, sources.length)

  // All the images share one texture, filled as soon as they have downloaded
  const ready = Promise.all(sources.map(loadImage)).then((images) => {
    const sheet = document.createElement('canvas')
    sheet.width = COLUMNS * CELL.width
    sheet.height = rows * CELL.height
    const pen = sheet.getContext('2d')
    images.forEach((image, index) => {
      // Fill the cell without distorting the picture
      const scale = Math.max(CELL.width / image.naturalWidth, CELL.height / image.naturalHeight)
      const width = CELL.width / scale
      const height = CELL.height / scale
      pen.drawImage(
        image,
        (image.naturalWidth - width) / 2, 0, width, height,
        (index % COLUMNS) * CELL.width, Math.floor(index / COLUMNS) * CELL.height, CELL.width, CELL.height
      )
    })
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  })

  return {
    ready,
    // layout: { width, height, cardWidth, cardHeight, pitch, middle }
    resize(layout) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(layout.width * ratio)
      canvas.height = Math.round(layout.height * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniform.view, layout.width, layout.height)
      gl.uniform2f(uniform.card, layout.cardWidth, layout.cardHeight)
      gl.uniform1f(uniform.ratio, ratio)
      gl.uniform1f(uniform.pitch, layout.pitch)
      gl.uniform1f(uniform.middle, layout.middle)
      gl.uniform1f(uniform.radius, 10)
    },
    draw(position, bend, split) {
      gl.uniform1f(uniform.position, position)
      gl.uniform1f(uniform.bend, bend)
      gl.uniform1f(uniform.split, split)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
