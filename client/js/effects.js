// Temporary drawings own their canvas and material. Three.js shares the
// geometry of every Sprite, while flat chalk marks have their own plane.
export function removeDrawing(drawing) {
  drawing.removeFromParent();
  drawing.material.map.dispose();
  drawing.material.dispose();
  if (!drawing.isSprite) drawing.geometry.dispose();
}

export function removeThrow(mesh) {
  mesh.removeFromParent();
  mesh.material.dispose();
  mesh.geometry.dispose();
}

export function removeKite({ m, line }) {
  // makeKite shares its shapes across players, but colors each kite separately.
  m.removeFromParent();
  m.traverse(part => part.material?.dispose());
  line.removeFromParent();
  line.geometry.dispose();
  line.material.dispose();
}
