import Phaser from 'phaser';

export interface CompassTarget {
  x: number;
  y: number;
  name: string;
}

export class QuestCompass {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private dialGraphic: Phaser.GameObjects.Graphics;
  private arrowGraphic: Phaser.GameObjects.Graphics;
  private distText: Phaser.GameObjects.Text;
  private beaconGraphic: Phaser.GameObjects.Graphics;
  private currentAngle = -Math.PI / 2;
  private currentDist = 0;
  private lastBeaconX = Number.NaN;
  private lastBeaconY = Number.NaN;
  private lastBeaconRealm: 'living' | 'remembered' | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.dialGraphic = scene.add.graphics();
    this.arrowGraphic = scene.add.graphics();
    this.distText = scene.add.text(0, 29, '', {
      fontFamily: 'DM Sans',
      fontSize: '10px',
      fontStyle: 'bold',
      color: '#fff1c9',
      stroke: '#090b13',
      strokeThickness: 4,
      shadow: { offsetX: 0, offsetY: 1, color: '#000000', blur: 4, fill: true },
    }).setOrigin(0.5);

    this.beaconGraphic = scene.add.graphics().setDepth(38);
    this.container = scene.add.container(0, 0, [
      this.dialGraphic,
      this.arrowGraphic,
      this.distText,
    ]).setDepth(48);

    this.drawDial('living');
    scene.tweens.add({
      targets: this.dialGraphic,
      alpha: { from: 0.82, to: 1 },
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    scene.tweens.add({
      targets: this.beaconGraphic,
      alpha: { from: 0.55, to: 1 },
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public update(
    playerX: number,
    playerY: number,
    target: CompassTarget | null,
    realm: 'living' | 'remembered',
  ): void {
    if (!target) {
      this.container.setVisible(false);
      this.beaconGraphic.setVisible(false);
      return;
    }

    const dx = target.x - playerX;
    const dy = target.y - playerY;
    const dist = Math.hypot(dx, dy);
    this.currentDist = dist;
    const meters = Math.max(1, Math.round(dist / 16));

    if (dist < 105) {
      this.container.setVisible(false);
      if (this.lastBeaconX !== target.x || this.lastBeaconY !== target.y || this.lastBeaconRealm !== realm) {
        this.drawTargetBeacon(target.x, target.y, realm);
        this.lastBeaconX = target.x;
        this.lastBeaconY = target.y;
        this.lastBeaconRealm = realm;
      }
      this.beaconGraphic.setVisible(true);
      return;
    }

    this.beaconGraphic.setVisible(false);
    this.container.setVisible(true);

    const targetAngle = Math.atan2(dy, dx);
    this.currentAngle = Phaser.Math.Angle.RotateTo(this.currentAngle, targetAngle, 0.12);

    // Bússola orbital presa ao personagem, sempre fora da silhueta.
    const orbitRadius = 68;
    const markerX = playerX + Math.cos(this.currentAngle) * orbitRadius;
    const markerY = playerY + Math.sin(this.currentAngle) * orbitRadius;
    this.container.setPosition(markerX, markerY);

    this.drawDial(realm);
    this.drawArrow(this.currentAngle, realm);
    this.distText.setText(`${meters} m`);
  }

  private drawDial(realm: 'living' | 'remembered'): void {
    const g = this.dialGraphic;
    const remembered = realm === 'remembered';
    const metal = remembered ? 0xbba0ff : 0xe0c27d;
    const glow = remembered ? 0x9beeff : 0xffdf88;

    g.clear();
    g.fillStyle(0x070b13, 0.92);
    g.fillCircle(0, 0, 24);
    g.lineStyle(2.5, metal, 0.98);
    g.strokeCircle(0, 0, 23);
    g.lineStyle(1, glow, 0.55);
    g.strokeCircle(0, 0, 18);
    g.fillStyle(glow, 0.18);
    g.fillCircle(0, 0, 15);

    // Marcas cardeais curtas dão leitura de bússola, não de seta solta.
    g.lineStyle(1.5, metal, 0.9);
    g.lineBetween(0, -19, 0, -15);
    g.lineBetween(19, 0, 15, 0);
    g.lineBetween(0, 19, 0, 15);
    g.lineBetween(-19, 0, -15, 0);
    g.fillStyle(0xf4e8d1, 0.95);
    g.fillCircle(0, 0, 2.4);
  }

  private drawArrow(angle: number, realm: 'living' | 'remembered'): void {
    const g = this.arrowGraphic;
    const remembered = realm === 'remembered';
    const outer = remembered ? 0xd7c4ff : 0xffe1a0;
    const inner = remembered ? 0x8feaff : 0xffb84f;

    g.clear();
    g.setRotation(angle);

    // Ponteiro em forma de cristal com contorno escuro e núcleo luminoso.
    g.fillStyle(0x02040a, 0.8);
    g.beginPath();
    g.moveTo(16, 0);
    g.lineTo(-8, 8);
    g.lineTo(-3, 0);
    g.lineTo(-8, -8);
    g.closePath();
    g.fillPath();

    g.fillStyle(outer, 1);
    g.lineStyle(1.2, 0x392b4f, 1);
    g.beginPath();
    g.moveTo(17, 0);
    g.lineTo(-7, 7);
    g.lineTo(-3, 0);
    g.lineTo(-7, -7);
    g.closePath();
    g.fillPath();
    g.strokePath();

    g.fillStyle(inner, 1);
    g.beginPath();
    g.moveTo(11, 0);
    g.lineTo(-3, 3.2);
    g.lineTo(0, 0);
    g.lineTo(-3, -3.2);
    g.closePath();
    g.fillPath();
  }

  private drawTargetBeacon(tx: number, ty: number, realm: 'living' | 'remembered'): void {
    const g = this.beaconGraphic;
    const color = realm === 'remembered' ? 0xa8eaff : 0xffdf88;

    g.clear();
    // Halo no chão, coluna de luz e marcador em chevron acima do destino.
    g.fillStyle(color, 0.12);
    g.fillCircle(tx, ty + 18, 34);
    g.lineStyle(2.5, color, 0.95);
    g.strokeCircle(tx, ty + 18, 27);
    g.lineStyle(1, color, 0.45);
    g.strokeCircle(tx, ty + 18, 38);

    g.lineStyle(2, color, 0.65);
    g.lineBetween(tx, ty - 38, tx, ty - 8);

    g.fillStyle(color, 0.95);
    g.beginPath();
    g.moveTo(tx, ty - 8);
    g.lineTo(tx - 11, ty - 22);
    g.lineTo(tx - 4, ty - 22);
    g.lineTo(tx - 4, ty - 34);
    g.lineTo(tx + 4, ty - 34);
    g.lineTo(tx + 4, ty - 22);
    g.lineTo(tx + 11, ty - 22);
    g.closePath();
    g.fillPath();
    g.lineStyle(1.5, 0x171024, 0.9);
    g.strokePath();
  }

  public get distance(): number {
    return this.currentDist;
  }
}
