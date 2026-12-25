import {
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * Builds the reflections: a small warm room with a paned window on the left and a
 * soft bounce card on the right. The window is what you see in the ganache and the
 * cherries. Generated once at start-up, so there is no HDR file to download.
 */
export function createStudioEnvironment(renderer: WebGLRenderer): Texture {
  const room = new Scene();
  const disposables: { dispose(): void }[] = [];

  const add = (w: number, h: number, color: string, strength: number, pos: [number, number, number], look: [number, number, number] = [0, 0.4, 0]) => {
    const geometry = new PlaneGeometry(w, h);
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(strength), side: DoubleSide });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...pos);
    mesh.lookAt(...look);
    room.add(mesh);
    disposables.push(geometry, material);
  };

  const boxGeometry = new BoxGeometry(16, 10, 16);
  const boxMaterial = new MeshBasicMaterial({ color: new Color("#a8703f").multiplyScalar(0.62), side: BackSide });
  const box = new Mesh(boxGeometry, boxMaterial);
  box.position.y = 2.5;
  room.add(box);
  disposables.push(boxGeometry, boxMaterial);

  // window: 2 x 3 panes, upper left, slightly in front of the cake
  for (let col = 0; col < 2; col++) {
    for (let row = 0; row < 3; row++) {
      add(1.25, 1.15, "#fff0d6", 17, [-5.2 + col * 1.25, 1.7 + row * 1.35, 4.1 + col * 0.95]);
    }
  }
  add(7, 2.4, "#ffe6c2", 1.9, [0, 7.1, 2.4]); // ceiling glow
  add(2.6, 4.2, "#ffc98d", 2.5, [6.6, 2.1, 1.6]); // bounce card, right
  add(8, 1.7, "#ffe0b4", 2.3, [0.4, 1.5, 7.4]); // low front fill, lights the gold lettering
  add(15, 15, "#b87b48", 0.55, [0, -2.2, 0], [0, 5, 0.001]); // tabletop

  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.018, 0.1, 60);
  pmrem.dispose();
  disposables.forEach((d) => d.dispose());
  return target.texture;
}
