// Software path for the orthographic quest map on devices without WebGL2.
// The same meshes, camera and lights feed both renderers. The sky stays in CSS.
function questRaster(T, canvas) {
  const context = canvas.getContext('2d', {alpha:true});
  const projection = new T.Matrix4();
  const transform = new T.Matrix4();
  const normalMatrix = new T.Matrix3();
  const normal = new T.Vector3();
  const light = new T.Color();
  const ambient = new T.Color();
  const lamps = [];
  const meshes = [];
  const stride = 6; // screen x, y, clip depth and linear RGB
  let vertices = new Float32Array(0);
  let frame, depths;

  // Convert to display color only after interpolation and depth testing.
  const srgb = new Uint8ClampedArray(4097);
  for (let i = 0; i < srgb.length; i++) {
    const value = i / 4096;
    srgb[i] = 255 * (value < .0031308 ? 12.92 * value : 1.055 * value ** (1/2.4) - .055);
  }
  function channel(value) {
    return srgb[Math.max(0, Math.min(4096, Math.round(4096 * value)))];
  }

  function collect(node) {
    if (!node.visible || node.userData.skipRaster) return;
    if (node.isMesh && node.material.visible && node.material.opacity > 0) meshes.push(node);
    if (node.isLight) {
      const gain = node.intensity / Math.PI;
      const color = node.color.clone().multiplyScalar(gain);
      const direction = new T.Vector3().setFromMatrixPosition(node.matrixWorld);
      if (node.isAmbientLight) ambient.add(color);
      if (node.isHemisphereLight) {
        const ground = node.groundColor.clone().multiplyScalar(gain);
        ambient.add(ground);
        // Color.sub clamps negative channels. Keep the signed sky-ground
        // difference so a cool sky can also dim a warm ground reflection.
        color.setRGB(color.r - ground.r, color.g - ground.g, color.b - ground.b);
        lamps.push({direction:direction.normalize(), color, hemisphere:true});
      }
      if (node.isDirectionalLight) {
        node.target.updateWorldMatrix(true, false);
        direction.sub(new T.Vector3().setFromMatrixPosition(node.target.matrixWorld));
        lamps.push({direction:direction.normalize(), color, hemisphere:false});
      }
    }
    for (const child of node.children) collect(child);
  }

  function project(mesh) {
    const {material, geometry} = mesh;
    const {position, color} = geometry.attributes;
    const normals = !material.isMeshBasicMaterial && geometry.attributes.normal;
    const hasPigment = color && material.vertexColors;
    if (vertices.length < position.count * stride) vertices = new Float32Array(position.count * stride);
    transform.multiplyMatrices(projection, mesh.matrixWorld);
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    const m = transform.elements;
    const halfW = frame.width / 2, halfH = frame.height / 2;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const offset = i * stride;
      // Shift the sample grid by half a pixel so integer coordinates hit pixel centers.
      vertices[offset] = halfW * (1 + m[0]*x + m[4]*y + m[8]*z + m[12]) - .5;
      vertices[offset+1] = halfH * (1 - m[1]*x - m[5]*y - m[9]*z - m[13]) - .5;
      vertices[offset+2] = m[2]*x + m[6]*y + m[10]*z + m[14];
      if (normals) {
        normal.fromBufferAttribute(normals, i).applyNormalMatrix(normalMatrix);
        light.copy(ambient);
        for (const lamp of lamps) {
          const dot = normal.dot(lamp.direction);
          const intensity = lamp.hemisphere ? (dot + 1) * .5 : Math.max(0, dot);
          light.r += lamp.color.r * intensity;
          light.g += lamp.color.g * intensity;
          light.b += lamp.color.b * intensity;
        }
      } else {
        light.setRGB(1, 1, 1);
      }
      vertices[offset+3] = light.r * material.color.r * (hasPigment ? color.getX(i) : 1);
      vertices[offset+4] = light.g * material.color.g * (hasPigment ? color.getY(i) : 1);
      vertices[offset+5] = light.b * material.color.b * (hasPigment ? color.getZ(i) : 1);
    }
  }

  function triangle(a, b, c, side, winding) {
    const x0 = vertices[a], y0 = vertices[a+1];
    const x1 = vertices[b], y1 = vertices[b+1];
    const x2 = vertices[c], y2 = vertices[c+1];
    const dx1 = x1 - x0, dy1 = y1 - y0, dx2 = x2 - x0, dy2 = y2 - y0;
    const area = dx1 * dy2 - dx2 * dy1;
    if (!area) return;
    // The y axis points down on the canvas, so front faces have negative area.
    if (side !== T.DoubleSide && (area * winding < 0) !== (side === T.FrontSide)) return;
    const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2)));
    const right = Math.min(frame.width - 1, Math.floor(Math.max(x0, x1, x2)));
    const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2)));
    const bottom = Math.min(frame.height - 1, Math.floor(Math.max(y0, y1, y2)));
    if (right < left || bottom < top) return;

    // Orthographic projection keeps the three barycentric weights affine.
    const pixels = frame.data;
    const stepB = dy2 / area, stepC = -dy1 / area;
    for (let y = top; y <= bottom; y++) {
      let wb = ((left - x0) * dy2 - (y - y0) * dx2) / area;
      let wc = ((y - y0) * dx1 - (left - x0) * dy1) / area;
      let pixel = y * frame.width + left;
      for (let x = left; x <= right; x++, pixel++, wb += stepB, wc += stepC) {
        const wa = 1 - wb - wc;
        if (wa < -1e-8 || wb < -1e-8 || wc < -1e-8) continue;
        const z = wa * vertices[a+2] + wb * vertices[b+2] + wc * vertices[c+2];
        if (z < -1 || z > 1 || z > depths[pixel]) continue;
        depths[pixel] = z;
        const start = pixel * 4;
        pixels[start] = channel(wa * vertices[a+3] + wb * vertices[b+3] + wc * vertices[c+3]);
        pixels[start+1] = channel(wa * vertices[a+4] + wb * vertices[b+4] + wc * vertices[c+4]);
        pixels[start+2] = channel(wa * vertices[a+5] + wb * vertices[b+5] + wc * vertices[c+5]);
        pixels[start+3] = 255;
      }
    }
  }

  function render(scene, camera) {
    const {width, height} = canvas;
    if (!width || !height) return;
    if (!frame || frame.width !== width || frame.height !== height) {
      frame = context.createImageData(width, height);
      depths = new Float32Array(width * height);
    }
    frame.data.fill(0);
    depths.fill(Infinity);
    scene.updateMatrixWorld();
    camera.updateWorldMatrix(true, false);
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    ambient.setRGB(0, 0, 0);
    lamps.length = meshes.length = 0;
    collect(scene);
    for (const mesh of meshes) {
      project(mesh);
      const {index, attributes} = mesh.geometry;
      const winding = Math.sign(mesh.matrixWorld.determinant());
      const count = index ? index.count : attributes.position.count;
      const order = index?.array;
      for (let i = 0; i < count; i += 3) {
        const a = order ? order[i] : i;
        const b = order ? order[i+1] : i+1;
        const c = order ? order[i+2] : i+2;
        triangle(a * stride, b * stride, c * stride, mesh.material.side, winding);
      }
    }
    context.putImageData(frame, 0, 0);
  }

  function dispose() {
    frame = depths = null;
    vertices = new Float32Array(0);
    lamps.length = meshes.length = 0;
  }
  return {render, dispose};
}
