import {
  Component,
  MutableRefObject,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Maximize2, Minimize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { ThemeMode } from '../hooks/useTheme';
import {
  useIsSmallScreen,
  usePrefersReducedMotion,
} from '../hooks/useMotionPreferences';

interface EceWorkbenchCanvasProps {
  theme: ThemeMode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Fall back gracefully if WebGL context cannot be created
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function WorkbenchFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-[var(--text-muted)]">
      Interactive 3D ECE workbench requires WebGL support in your browser.
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Procedural Canvas Textures (Mat, PCB Traces, IC Markings, DHT Grille)      */
/* -------------------------------------------------------------------------- */

function useWorkbenchTextures() {
  return useMemo(() => {
    // 1. ESD Soldering Mat Texture
    const matCanvas = document.createElement('canvas');
    matCanvas.width = 1024;
    matCanvas.height = 1024;
    const mCtx = matCanvas.getContext('2d')!;
    mCtx.fillStyle = '#0C251D';
    mCtx.fillRect(0, 0, 1024, 1024);

    // Subtle matte noise speckles
    for (let i = 0; i < 4500; i++) {
      const nx = (i * 197) % 1024;
      const ny = (i * 353) % 1024;
      mCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.04)';
      mCtx.fillRect(nx, ny, 2, 2);
    }

    // Millimeter & centimeter grid
    mCtx.strokeStyle = 'rgba(234, 230, 214, 0.06)';
    mCtx.lineWidth = 1;
    for (let p = 64; p < 960; p += 32) {
      mCtx.beginPath();
      mCtx.moveTo(p, 64);
      mCtx.lineTo(p, 960);
      mCtx.stroke();
      mCtx.beginPath();
      mCtx.moveTo(64, p);
      mCtx.lineTo(960, p);
      mCtx.stroke();
    }
    mCtx.strokeStyle = 'rgba(208, 138, 78, 0.16)';
    mCtx.lineWidth = 1.5;
    for (let p = 64; p <= 960; p += 128) {
      mCtx.beginPath();
      mCtx.moveTo(p, 64);
      mCtx.lineTo(p, 960);
      mCtx.stroke();
      mCtx.beginPath();
      mCtx.moveTo(64, p);
      mCtx.lineTo(960, p);
      mCtx.stroke();
    }

    // Mat border frame & ruler ticks
    mCtx.strokeStyle = 'rgba(208, 138, 78, 0.32)';
    mCtx.lineWidth = 3;
    mCtx.strokeRect(48, 48, 928, 928);

    mCtx.fillStyle = 'rgba(234, 230, 214, 0.35)';
    mCtx.font = '600 18px monospace';
    mCtx.fillText('ESD SAFE BENCH  |  RF & EMBEDDED LAB', 72, 995);
    mCtx.fillText('10mm GRID', 855, 995);

    const matTexture = new THREE.CanvasTexture(matCanvas);
    matTexture.colorSpace = THREE.SRGBColorSpace;
    matTexture.anisotropy = 4;

    // 2. Green PCB Traces + Silkscreen Texture
    const greenPcbCanvas = document.createElement('canvas');
    greenPcbCanvas.width = 512;
    greenPcbCanvas.height = 512;
    const gCtx = greenPcbCanvas.getContext('2d')!;
    gCtx.fillStyle = '#0F4D2C';
    gCtx.fillRect(0, 0, 512, 512);
    gCtx.strokeStyle = '#186B3E';
    gCtx.lineWidth = 4;
    for (let i = 32; i < 480; i += 28) {
      gCtx.beginPath();
      gCtx.moveTo(24, i);
      gCtx.lineTo(180, i);
      gCtx.lineTo(220, i + 20);
      gCtx.lineTo(480, i + 20);
      gCtx.stroke();
    }
    gCtx.strokeStyle = 'rgba(234, 230, 214, 0.55)';
    gCtx.lineWidth = 2;
    gCtx.strokeRect(12, 12, 488, 488);
    gCtx.fillStyle = 'rgba(234, 230, 214, 0.72)';
    gCtx.font = 'bold 16px monospace';
    gCtx.fillText('GPIO 40-PIN', 120, 44);
    gCtx.fillText('BCM2711 SoC', 170, 250);

    const greenPcbTexture = new THREE.CanvasTexture(greenPcbCanvas);
    greenPcbTexture.colorSpace = THREE.SRGBColorSpace;

    // 3. Arduino Teal-Blue PCB Texture
    const bluePcbCanvas = document.createElement('canvas');
    bluePcbCanvas.width = 512;
    bluePcbCanvas.height = 512;
    const bCtx = bluePcbCanvas.getContext('2d')!;
    bCtx.fillStyle = '#0D5E72';
    bCtx.fillRect(0, 0, 512, 512);
    bCtx.strokeStyle = '#147A92';
    bCtx.lineWidth = 4;
    for (let i = 40; i < 470; i += 30) {
      bCtx.beginPath();
      bCtx.moveTo(40, i);
      bCtx.lineTo(200, i);
      bCtx.lineTo(240, i - 18);
      bCtx.lineTo(470, i - 18);
      bCtx.stroke();
    }
    bCtx.strokeStyle = 'rgba(234, 230, 214, 0.72)';
    bCtx.lineWidth = 2;
    bCtx.strokeRect(14, 14, 484, 484);
    bCtx.fillStyle = 'rgba(234, 230, 214, 0.85)';
    bCtx.font = 'bold 20px sans-serif';
    bCtx.fillText('UNO R3', 280, 180);
    bCtx.font = 'bold 14px monospace';
    bCtx.fillText('DIGITAL (PWM~)', 190, 54);
    bCtx.fillText('POWER   ANALOG IN', 160, 466);

    const bluePcbTexture = new THREE.CanvasTexture(bluePcbCanvas);
    bluePcbTexture.colorSpace = THREE.SRGBColorSpace;

    // 4. Ultrasonic Mesh Texture
    const meshCanvas = document.createElement('canvas');
    meshCanvas.width = 128;
    meshCanvas.height = 128;
    const uCtx = meshCanvas.getContext('2d')!;
    uCtx.fillStyle = '#191E20';
    uCtx.fillRect(0, 0, 128, 128);
    uCtx.fillStyle = '#8F9AA2';
    for (let y = 8; y < 128; y += 12) {
      for (let x = 8; x < 128; x += 12) {
        uCtx.beginPath();
        uCtx.arc(x + ((y / 12) % 2) * 5, y, 3, 0, Math.PI * 2);
        uCtx.fill();
      }
    }
    const meshTexture = new THREE.CanvasTexture(meshCanvas);
    meshTexture.colorSpace = THREE.SRGBColorSpace;

    // 5. DIP IC Laser Marking Texture
    const icCanvas = document.createElement('canvas');
    icCanvas.width = 256;
    icCanvas.height = 128;
    const iCtx = icCanvas.getContext('2d')!;
    iCtx.fillStyle = '#191C1B';
    iCtx.fillRect(0, 0, 256, 128);
    iCtx.fillStyle = '#252A28';
    iCtx.beginPath();
    iCtx.arc(0, 64, 20, -Math.PI / 2, Math.PI / 2);
    iCtx.fill();
    iCtx.fillStyle = 'rgba(234, 230, 214, 0.65)';
    iCtx.font = 'bold 22px monospace';
    iCtx.fillText('ATMEGA328P', 44, 58);
    iCtx.font = '15px monospace';
    iCtx.fillText('U-PU  2615', 44, 86);
    const icTexture = new THREE.CanvasTexture(icCanvas);
    icTexture.colorSpace = THREE.SRGBColorSpace;

    // 6. DHT22 Perforated Grille Texture
    const dhtCanvas = document.createElement('canvas');
    dhtCanvas.width = 256;
    dhtCanvas.height = 256;
    const dCtx = dhtCanvas.getContext('2d')!;
    dCtx.fillStyle = '#ECE8DC';
    dCtx.fillRect(0, 0, 256, 256);
    dCtx.fillStyle = '#2A3330';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        dCtx.fillRect(28 + c * 52, 24 + r * 44, 38, 26);
      }
    }
    const dhtTexture = new THREE.CanvasTexture(dhtCanvas);
    dhtTexture.colorSpace = THREE.SRGBColorSpace;

    return {
      matTexture,
      greenPcbTexture,
      bluePcbTexture,
      meshTexture,
      icTexture,
      dhtTexture,
    };
  }, []);
}

/* -------------------------------------------------------------------------- */
/* Helper Geometry Builders                                                   */
/* -------------------------------------------------------------------------- */

function createRoundedBoardGeometry(
  width: number,
  depth: number,
  thickness: number,
  radius: number,
  holes: Array<[number, number, number]> = []
) {
  const hw = width / 2;
  const hd = depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + radius, -hd);
  shape.lineTo(hw - radius, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + radius);
  shape.lineTo(hw, hd - radius);
  shape.quadraticCurveTo(hw, hd, hw - radius, hd);
  shape.lineTo(-hw + radius, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - radius);
  shape.lineTo(-hw, -hd + radius);
  shape.quadraticCurveTo(-hw, -hd, -hw + radius, -hd);

  for (const [hx, hy, hr] of holes) {
    const holePath = new THREE.Path();
    holePath.absarc(hx, hy, hr, 0, Math.PI * 2, true);
    shape.holes.push(holePath);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geom.rotateX(-Math.PI / 2);
  geom.translate(0, -thickness / 2, 0);
  return geom;
}

/* -------------------------------------------------------------------------- */
/* Component 1: Professional Engineering Workbench + ESD Soldering Mat        */
/* -------------------------------------------------------------------------- */

function EngineeringWorkbenchBase({
  matTexture,
}: {
  matTexture: THREE.CanvasTexture;
}) {
  return (
    <group position={[0, -0.45, 0]}>
      {/* Dark anodized aluminum bench frame */}
      <mesh position={[0, -0.09, 0]}>
        <boxGeometry args={[5.9, 0.14, 4.7]} />
        <meshStandardMaterial color="#181D1B" roughness={0.55} metalness={0.45} />
      </mesh>
      {/* Brushed copper trim strip around the bench perimeter */}
      <mesh position={[0, -0.025, 0]}>
        <boxGeometry args={[5.94, 0.025, 4.74]} />
        <meshStandardMaterial color="#8F592C" roughness={0.35} metalness={0.78} />
      </mesh>
      {/* Green ESD anti-static soldering mat with grid & markings */}
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[5.5, 0.04, 4.3]} />
        <meshStandardMaterial
          map={matTexture}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>
      {/* Molded silicone parts tray divider strip along the front-right */}
      <mesh position={[1.95, 0.042, 1.72]}>
        <boxGeometry args={[1.3, 0.045, 0.56]} />
        <meshStandardMaterial color="#0A1E17" roughness={0.8} metalness={0.05} />
      </mesh>
      {/* ESD grounding snap stud (copper/brass) */}
      <mesh position={[-2.48, 0.04, -1.85]}>
        <cylinderGeometry args={[0.075, 0.085, 0.035, 18]} />
        <meshStandardMaterial color="#D08A4E" roughness={0.28} metalness={0.88} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 2: Raspberry Pi (Detailed 3D Board)                              */
/* -------------------------------------------------------------------------- */

function RaspberryPi3D({
  position,
  rotation,
  pcbTexture,
  isSmall,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  pcbTexture: THREE.CanvasTexture;
  isSmall: boolean;
}) {
  const boardGeom = useMemo(
    () =>
      createRoundedBoardGeometry(1.75, 1.15, 0.045, 0.06, [
        [-0.78, -0.49, 0.035],
        [0.36, -0.49, 0.035],
        [-0.78, 0.49, 0.035],
        [0.36, 0.49, 0.035],
      ]),
    []
  );

  const pinsRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = pinsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let col = 0; col < 20; col++) {
      for (let row = 0; row < 2; row++) {
        dummy.position.set(
          -0.66 + col * 0.052,
          0.085,
          -0.46 + (row === 0 ? -0.024 : 0.024)
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => () => boardGeom.dispose(), [boardGeom]);

  const brassRings = useMemo<Array<[number, number]>>(
    () => [
      [-0.78, -0.49],
      [0.36, -0.49],
      [-0.78, 0.49],
      [0.36, 0.49],
    ],
    []
  );

  return (
    <group position={position} rotation={rotation}>
      {/* Rounded green PCB */}
      <mesh geometry={boardGeom}>
        <meshStandardMaterial
          map={pcbTexture}
          color="#1E8248"
          roughness={0.46}
          metalness={0.14}
        />
      </mesh>

      {/* Gold mounting hole pads */}
      {brassRings.map(([hx, hz], i) => (
        <mesh key={i} position={[hx, 0.025, hz]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.036, 0.062, isSmall ? 12 : 18]} />
          <meshStandardMaterial color="#D08A4E" roughness={0.25} metalness={0.9} />
        </mesh>
      ))}

      {/* 40-pin GPIO plastic base + 40 gold pins (InstancedMesh) */}
      <mesh position={[-0.17, 0.038, -0.46]}>
        <boxGeometry args={[1.08, 0.035, 0.11]} />
        <meshStandardMaterial color="#171A19" roughness={0.6} metalness={0.1} />
      </mesh>
      <instancedMesh ref={pinsRef} args={[undefined, undefined, 40]}>
        <boxGeometry args={[0.016, 0.09, 0.016]} />
        <meshStandardMaterial color="#DDA25E" roughness={0.22} metalness={0.92} />
      </instancedMesh>

      {/* Broadcom SoC with silver IHS cap */}
      <mesh position={[-0.22, 0.034, 0.04]}>
        <boxGeometry args={[0.36, 0.024, 0.36]} />
        <meshStandardMaterial color="#1D4B33" roughness={0.5} metalness={0.15} />
      </mesh>
      <mesh position={[-0.22, 0.056, 0.04]}>
        <boxGeometry args={[0.3, 0.024, 0.3]} />
        <meshStandardMaterial color="#C8D0D6" roughness={0.22} metalness={0.9} />
      </mesh>

      {/* LPDDR4 RAM chip & USB Controller IC */}
      <mesh position={[-0.02, 0.04, -0.22]}>
        <boxGeometry args={[0.24, 0.032, 0.18]} />
        <meshStandardMaterial color="#171A19" roughness={0.44} metalness={0.2} />
      </mesh>
      <mesh position={[0.24, 0.038, -0.02]}>
        <boxGeometry args={[0.18, 0.028, 0.18]} />
        <meshStandardMaterial color="#171A19" roughness={0.44} metalness={0.2} />
      </mesh>

      {/* Shielded Wi-Fi / BT RF Can */}
      <mesh position={[-0.64, 0.048, -0.18]}>
        <boxGeometry args={[0.24, 0.05, 0.3]} />
        <meshStandardMaterial color="#CFD6DC" roughness={0.25} metalness={0.88} />
      </mesh>

      {/* PoE 4-pin header */}
      <mesh position={[0.36, 0.06, -0.3]}>
        <boxGeometry args={[0.08, 0.07, 0.08]} />
        <meshStandardMaterial color="#171A19" roughness={0.55} metalness={0.12} />
      </mesh>

      {/* RJ45 Ethernet + Dual USB-A stacks with recessed dark port cavities */}
      {[
        { z: 0.34, w: 0.4, d: 0.32 },
        { z: -0.02, w: 0.36, d: 0.28 },
        { z: -0.36, w: 0.36, d: 0.28 },
      ].map((port, idx) => (
        <group key={idx} position={[0.72, 0.14, port.z]}>
          <mesh>
            <boxGeometry args={[port.w, 0.24, port.d]} />
            <meshStandardMaterial color="#C9D1D7" roughness={0.24} metalness={0.9} />
          </mesh>
          <mesh position={[port.w / 2 - 0.015, 0, 0]}>
            <boxGeometry args={[0.04, 0.18, port.d - 0.05]} />
            <meshStandardMaterial color="#101314" roughness={0.8} metalness={0.1} />
          </mesh>
        </group>
      ))}

      {/* USB-C power, 2x micro-HDMI & 3.5mm audio jack along bottom edge */}
      <mesh position={[-0.62, 0.055, 0.51]}>
        <boxGeometry args={[0.18, 0.065, 0.14]} />
        <meshStandardMaterial color="#C9D1D7" roughness={0.24} metalness={0.88} />
      </mesh>
      {[-0.34, -0.12].map((hx, i) => (
        <mesh key={i} position={[hx, 0.05, 0.51]}>
          <boxGeometry args={[0.14, 0.055, 0.14]} />
          <meshStandardMaterial color="#C9D1D7" roughness={0.24} metalness={0.88} />
        </mesh>
      ))}
      <group position={[0.18, 0.068, 0.49]}>
        <mesh>
          <boxGeometry args={[0.15, 0.09, 0.2]} />
          <meshStandardMaterial color="#1A1D1C" roughness={0.5} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.03, 14]} />
          <meshStandardMaterial color="#D08A4E" roughness={0.25} metalness={0.9} />
        </mesh>
      </group>

      {/* DSI Display ribbon connector */}
      <mesh position={[-0.78, 0.048, 0.16]}>
        <boxGeometry args={[0.09, 0.055, 0.42]} />
        <meshStandardMaterial color="#EAE6D6" roughness={0.5} metalness={0.1} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 3: Arduino Uno R3 (Detailed 3D Board)                            */
/* -------------------------------------------------------------------------- */

function ArduinoUno3D({
  position,
  rotation,
  pcbTexture,
  icTexture,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  pcbTexture: THREE.CanvasTexture;
  icTexture: THREE.CanvasTexture;
}) {
  const unoBoardGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.78, -0.53);
    shape.lineTo(0.68, -0.53);
    shape.lineTo(0.78, -0.42);
    shape.lineTo(0.78, 0.36);
    shape.lineTo(0.7, 0.44);
    shape.lineTo(0.7, 0.53);
    shape.lineTo(-0.78, 0.53);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    geom.rotateX(-Math.PI / 2);
    geom.translate(0, -0.022, 0);
    return geom;
  }, []);

  const icspPinsRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = icspPinsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        dummy.position.set(0.63 + r * 0.055, 0.068, -0.055 + c * 0.055);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => () => unoBoardGeom.dispose(), [unoBoardGeom]);

  return (
    <group position={position} rotation={rotation}>
      {/* Iconic teal-blue Arduino Uno contour PCB */}
      <mesh geometry={unoBoardGeom}>
        <meshStandardMaterial
          map={pcbTexture}
          color="#106B82"
          roughness={0.44}
          metalness={0.16}
        />
      </mesh>

      {/* USB-B silver port with recessed black cavity */}
      <group position={[-0.68, 0.13, -0.25]}>
        <mesh>
          <boxGeometry args={[0.34, 0.22, 0.26]} />
          <meshStandardMaterial color="#CFD7DD" roughness={0.22} metalness={0.9} />
        </mesh>
        <mesh position={[-0.16, 0, 0]}>
          <boxGeometry args={[0.04, 0.15, 0.18]} />
          <meshStandardMaterial color="#111415" roughness={0.8} metalness={0.1} />
        </mesh>
      </group>

      {/* DC Barrel Jack with inner bore & center pin */}
      <group position={[-0.66, 0.115, 0.31]}>
        <mesh>
          <boxGeometry args={[0.32, 0.18, 0.2]} />
          <meshStandardMaterial color="#161A19" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[-0.155, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.065, 0.065, 0.03, 16]} />
          <meshStandardMaterial color="#0A0C0B" roughness={0.9} metalness={0.05} />
        </mesh>
        <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.04, 10]} />
          <meshStandardMaterial color="#CFD7DD" roughness={0.2} metalness={0.9} />
        </mesh>
      </group>

      {/* 2 electrolytic aluminum capacitors */}
      {[-0.25, -0.11].map((cx, i) => (
        <group key={i} position={[cx, 0.095, 0.26]}>
          <mesh>
            <cylinderGeometry args={[0.065, 0.065, 0.14, 16]} />
            <meshStandardMaterial color="#CFD7DD" roughness={0.22} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.072, 0]}>
            <cylinderGeometry args={[0.062, 0.062, 0.006, 16]} />
            <meshStandardMaterial color="#1D2224" roughness={0.5} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* ATmega328P DIP IC seated in a socket */}
      <mesh position={[0.16, 0.042, 0.14]}>
        <boxGeometry args={[0.72, 0.04, 0.21]} />
        <meshStandardMaterial color="#141716" roughness={0.55} metalness={0.12} />
      </mesh>
      <mesh position={[0.16, 0.082, 0.14]}>
        <boxGeometry args={[0.68, 0.055, 0.17]} />
        <meshStandardMaterial map={icTexture} roughness={0.44} metalness={0.18} />
      </mesh>

      {/* 16 MHz quartz crystal + ATmega16U2 QFP */}
      <mesh position={[-0.26, 0.05, -0.08]}>
        <boxGeometry args={[0.18, 0.045, 0.09]} />
        <meshStandardMaterial color="#D5DDE3" roughness={0.2} metalness={0.92} />
      </mesh>
      <mesh position={[-0.3, 0.036, -0.25]}>
        <boxGeometry args={[0.14, 0.025, 0.14]} />
        <meshStandardMaterial color="#181B1A" roughness={0.45} metalness={0.2} />
      </mesh>

      {/* Black female pin header strips (top & bottom) */}
      {[
        { x: -0.02, z: -0.45, w: 0.44 },
        { x: 0.42, z: -0.45, w: 0.34 },
        { x: 0.02, z: 0.45, w: 0.4 },
        { x: 0.43, z: 0.45, w: 0.32 },
      ].map((hdr, idx) => (
        <mesh key={idx} position={[hdr.x, 0.085, hdr.z]}>
          <boxGeometry args={[hdr.w, 0.13, 0.085]} />
          <meshStandardMaterial color="#161918" roughness={0.55} metalness={0.12} />
        </mesh>
      ))}

      {/* 6-pin ICSP gold header */}
      <instancedMesh ref={icspPinsRef} args={[undefined, undefined, 6]}>
        <boxGeometry args={[0.018, 0.09, 0.018]} />
        <meshStandardMaterial color="#DDA25E" roughness={0.22} metalness={0.92} />
      </instancedMesh>

      {/* Copper reset tactile button */}
      <group position={[-0.62, 0.048, -0.44]}>
        <mesh>
          <boxGeometry args={[0.11, 0.045, 0.11]} />
          <meshStandardMaterial color="#CFD7DD" roughness={0.25} metalness={0.86} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.03, 12]} />
          <meshStandardMaterial color="#EAE6D6" roughness={0.45} metalness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 4: 7.2 GHz Hexagonal Patch Antenna + 3x3 Wheel AMC Array (3D)    */
/* -------------------------------------------------------------------------- */

function HexPatchAmcAntenna3D({
  position,
  rotation,
  isSmall,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  isSmall: boolean;
}) {
  const amcRingGeom = useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.185, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.138, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.024,
      bevelEnabled: false,
      curveSegments: isSmall ? 16 : 24,
    });
    geom.rotateX(-Math.PI / 2);
    return geom;
  }, [isSmall]);

  const hexPatchGeom = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.22, 0.22, 0.025, 6);
    geom.rotateY(Math.PI / 6);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      amcRingGeom.dispose();
      hexPatchGeom.dispose();
    };
  }, [amcRingGeom, hexPatchGeom]);

  const centers = [-0.42, 0, 0.42];
  const spokeAngles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4];

  return (
    <group position={position} rotation={rotation}>
      {/* Lower Ws x Ws green dielectric substrate */}
      <mesh>
        <boxGeometry args={[1.38, 0.055, 1.38]} />
        <meshStandardMaterial color="#0A2A20" roughness={0.54} metalness={0.14} />
      </mesh>

      {/* 3x3 array of 8-spoke copper wheel AMC unit cells */}
      <group position={[0, 0.028, 0]}>
        {centers.map((cz) =>
          centers.map((cx) => (
            <group key={`${cx}-${cz}`} position={[cx, 0, cz]}>
              <mesh geometry={amcRingGeom}>
                <meshStandardMaterial color="#D08A4E" roughness={0.24} metalness={0.9} />
              </mesh>
              {spokeAngles.map((angle, idx) => (
                <mesh key={idx} position={[0, 0.012, 0]} rotation={[0, angle, 0]}>
                  <boxGeometry args={[0.3, 0.022, 0.024]} />
                  <meshStandardMaterial color="#D08A4E" roughness={0.24} metalness={0.9} />
                </mesh>
              ))}
              <mesh position={[0, 0.014, 0]}>
                <cylinderGeometry args={[0.044, 0.044, 0.024, 14]} />
                <meshStandardMaterial color="#D08A4E" roughness={0.24} metalness={0.9} />
              </mesh>
            </group>
          ))
        )}
      </group>

      {/* 4 cylindrical corner standoffs + brass top screws */}
      {[
        [-0.27, -0.27],
        [0.27, -0.27],
        [-0.27, 0.27],
        [0.27, 0.27],
      ].map(([sx, sz], idx) => (
        <group key={idx}>
          <mesh position={[sx, 0.1, sz]}>
            <cylinderGeometry args={[0.026, 0.026, 0.14, 12]} />
            <meshStandardMaterial color="#1B201E" roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[sx, 0.205, sz]}>
            <cylinderGeometry args={[0.024, 0.024, 0.015, 6]} />
            <meshStandardMaterial color="#D08A4E" roughness={0.25} metalness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Upper Ls x Hs antenna PCB + hexagonal patch + SMA connector */}
      <group position={[0, 0.18, 0]}>
        <mesh position={[0, -0.018, 0]}>
          <boxGeometry args={[0.68, 0.016, 0.68]} />
          <meshStandardMaterial color="#9C5E2B" roughness={0.32} metalness={0.84} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.68, 0.036, 0.68]} />
          <meshStandardMaterial color="#0F3C2E" roughness={0.5} metalness={0.14} />
        </mesh>
        <mesh geometry={hexPatchGeom} position={[0, 0.03, -0.02]}>
          <meshStandardMaterial color="#E3A46B" roughness={0.2} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.03, 0.22]}>
          <boxGeometry args={[0.05, 0.02, 0.22]} />
          <meshStandardMaterial color="#E3A46B" roughness={0.2} metalness={0.92} />
        </mesh>
        {/* Brass SMA edge-launch RF connector */}
        <group position={[0, 0.01, 0.37]}>
          <mesh>
            <boxGeometry args={[0.11, 0.09, 0.07]} />
            <meshStandardMaterial color="#D08A4E" roughness={0.24} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.08, 14]} />
            <meshStandardMaterial color="#DDA25E" roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 5: HC-SR04 Ultrasonic Sensor (Detailed 3D Module)                */
/* -------------------------------------------------------------------------- */

function HcSr04Sensor3D({
  position,
  rotation,
  meshTexture,
  isSmall,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  meshTexture: THREE.CanvasTexture;
  isSmall: boolean;
}) {
  const segs = isSmall ? 18 : 28;
  return (
    <group position={position} rotation={rotation}>
      {/* Blue PCB */}
      <mesh>
        <boxGeometry args={[1.05, 0.04, 0.48]} />
        <meshStandardMaterial color="#125582" roughness={0.46} metalness={0.16} />
      </mesh>
      {/* 2 Metallic ultrasonic transducer barrels with perforated acoustic grilles */}
      {[-0.29, 0.29].map((tx, i) => (
        <group key={i} position={[tx, 0.145, 0]}>
          <mesh>
            <cylinderGeometry args={[0.175, 0.175, 0.25, segs]} />
            <meshStandardMaterial color="#CBD3D9" roughness={0.22} metalness={0.9} />
          </mesh>
          {/* Perforated grille top */}
          <mesh position={[0, 0.128, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.012, segs]} />
            <meshStandardMaterial map={meshTexture} roughness={0.5} metalness={0.5} />
          </mesh>
          {/* Center piezoelectric cone */}
          <mesh position={[0, 0.132, 0]}>
            <cylinderGeometry args={[0.055, 0.03, 0.014, 14]} />
            <meshStandardMaterial color="#CFD7DD" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}
      {/* 4.000 MHz metal crystal */}
      <mesh position={[0, 0.048, -0.14]}>
        <boxGeometry args={[0.16, 0.05, 0.075]} />
        <meshStandardMaterial color="#D5DDE3" roughness={0.2} metalness={0.92} />
      </mesh>
      {/* 4 right-angle gold header pins */}
      {[-0.12, -0.04, 0.04, 0.12].map((px, i) => (
        <group key={i} position={[px, 0.02, 0.24]}>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.022, 0.06, 0.022]} />
            <meshStandardMaterial color="#DDA25E" roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0.05, 0.055]}>
            <boxGeometry args={[0.022, 0.022, 0.11]} />
            <meshStandardMaterial color="#DDA25E" roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 6: DHT22 Temperature & Humidity Sensor (Standalone 3D Module)    */
/* -------------------------------------------------------------------------- */

function Dht22Sensor3D({
  position,
  rotation,
  dhtTexture,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  dhtTexture: THREE.CanvasTexture;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Green breakout PCB */}
      <mesh>
        <boxGeometry args={[0.52, 0.036, 0.72]} />
        <meshStandardMaterial color="#134F37" roughness={0.5} metalness={0.14} />
      </mesh>
      {/* White DHT22 ventilated housing */}
      <mesh position={[0, 0.12, -0.08]}>
        <boxGeometry args={[0.42, 0.2, 0.46]} />
        <meshStandardMaterial map={dhtTexture} roughness={0.52} metalness={0.08} />
      </mesh>
      {/* Top mounting flange with screw hole */}
      <mesh position={[0, 0.07, -0.34]}>
        <boxGeometry args={[0.26, 0.08, 0.1]} />
        <meshStandardMaterial color="#EAE6D6" roughness={0.5} metalness={0.08} />
      </mesh>
      {/* 4 tinned lead pins extending from DHT22 + right-angle header */}
      {[-0.105, -0.035, 0.035, 0.105].map((px, i) => (
        <mesh key={i} position={[px, 0.045, 0.22]}>
          <boxGeometry args={[0.018, 0.022, 0.18]} />
          <meshStandardMaterial color="#D5DDE3" roughness={0.22} metalness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 7: IR Sensor Module (MLX90614 / IR Proximity 3D Module)          */
/* -------------------------------------------------------------------------- */

function IrSensorModule3D({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Dark PCB green breakout */}
      <mesh>
        <boxGeometry args={[0.56, 0.036, 0.62]} />
        <meshStandardMaterial color="#0E3B2C" roughness={0.48} metalness={0.16} />
      </mesh>
      {/* Metallic TO-39 IR sensor can with dark optical filter window */}
      <group position={[0, 0.11, -0.08]}>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.135, 0.135, 0.02, 20]} />
          <meshStandardMaterial color="#CFD7DD" roughness={0.22} metalness={0.9} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.115, 0.115, 0.12, 20]} />
          <meshStandardMaterial color="#CFD7DD" roughness={0.2} metalness={0.92} />
        </mesh>
        <mesh position={[0, 0.062, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.01, 18]} />
          <meshStandardMaterial color="#191624" roughness={0.15} metalness={0.55} />
        </mesh>
      </group>
      {/* Blue trimmer potentiometer */}
      <group position={[-0.14, 0.065, 0.14]}>
        <mesh>
          <boxGeometry args={[0.14, 0.09, 0.14]} />
          <meshStandardMaterial color="#1A659E" roughness={0.45} metalness={0.12} />
        </mesh>
        <mesh position={[0, 0.048, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.012, 14]} />
          <meshStandardMaterial color="#D08A4E" roughness={0.25} metalness={0.88} />
        </mesh>
      </group>
      {/* LM393 SMD comparator IC */}
      <mesh position={[0.13, 0.032, 0.14]}>
        <boxGeometry args={[0.11, 0.025, 0.09]} />
        <meshStandardMaterial color="#171A19" roughness={0.45} metalness={0.2} />
      </mesh>
      {/* 3 gold header pins */}
      {[-0.06, 0, 0.06].map((px, i) => (
        <mesh key={i} position={[px, 0.025, 0.34]}>
          <boxGeometry args={[0.02, 0.02, 0.14]} />
          <meshStandardMaterial color="#DDA25E" roughness={0.22} metalness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 8: Standalone 14-Pin DIP IC                                      */
/* -------------------------------------------------------------------------- */

function StandaloneDipIc3D({
  position,
  rotation,
  icTexture,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  icTexture: THREE.CanvasTexture;
}) {
  const pinXs = [-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24];

  return (
    <group position={position} rotation={rotation}>
      {/* Matte black epoxy body */}
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.64, 0.1, 0.24]} />
        <meshStandardMaterial map={icTexture} roughness={0.44} metalness={0.18} />
      </mesh>
      {/* 14 bent gull-wing silver pins */}
      {pinXs.map((px, i) => (
        <group key={i}>
          {[1, -1].map((side) => (
            <group key={side}>
              {/* Horizontal shoulder */}
              <mesh position={[px, 0.08, side * 0.135]}>
                <boxGeometry args={[0.032, 0.018, 0.04]} />
                <meshStandardMaterial color="#D5DDE3" roughness={0.2} metalness={0.92} />
              </mesh>
              {/* Vertical leg */}
              <mesh position={[px, 0.04, side * 0.15]}>
                <boxGeometry args={[0.026, 0.085, 0.016]} />
                <meshStandardMaterial color="#D5DDE3" roughness={0.2} metalness={0.92} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Component 9: Realistic Lathe-Contoured Axial Resistors                     */
/* -------------------------------------------------------------------------- */

function AxialResistor3D({
  position,
  rotation,
  bandColors,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  bandColors: [string, string, string, string];
}) {
  const bodyGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.19),
      new THREE.Vector2(0.068, -0.19),
      new THREE.Vector2(0.082, -0.14),
      new THREE.Vector2(0.082, -0.09),
      new THREE.Vector2(0.068, -0.06),
      new THREE.Vector2(0.068, 0.06),
      new THREE.Vector2(0.082, 0.09),
      new THREE.Vector2(0.082, 0.14),
      new THREE.Vector2(0.068, 0.19),
      new THREE.Vector2(0.0, 0.19),
    ];
    const geom = new THREE.LatheGeometry(pts, 18);
    geom.rotateZ(Math.PI / 2);
    return geom;
  }, []);

  useEffect(() => () => bodyGeom.dispose(), [bodyGeom]);

  return (
    <group position={position} rotation={rotation}>
      {/* Contoured ceramic resistor body */}
      <mesh geometry={bodyGeom}>
        <meshStandardMaterial color="#D9BC8C" roughness={0.46} metalness={0.08} />
      </mesh>
      {/* Color code bands */}
      {[-0.105, -0.04, 0.025, 0.11].map((bx, i) => (
        <mesh key={i} position={[bx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[i === 0 || i === 3 ? 0.083 : 0.07, i === 0 || i === 3 ? 0.083 : 0.07, 0.025, 16]}
          />
          <meshStandardMaterial color={bandColors[i]} roughness={0.4} metalness={0.14} />
        </mesh>
      ))}
      {/* Tinned copper axial wire leads (with 90-degree bent legs) */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.255, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 0.14, 10]} />
            <meshStandardMaterial color="#D5DDE3" roughness={0.2} metalness={0.92} />
          </mesh>
          <mesh position={[side * 0.32, -0.035, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.075, 10]} />
            <meshStandardMaterial color="#D5DDE3" roughness={0.2} metalness={0.92} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Scene Controller (OrbitControls + Scroll Rotation + Smooth 360 Spin)       */
/* -------------------------------------------------------------------------- */

interface SceneProps {
  isSmall: boolean;
  reducedMotion: boolean;
  isPageVisible: boolean;
  exploreMode: boolean;
  controlsRef: MutableRefObject<OrbitControls | null>;
}

function WorkbenchScene({
  isSmall,
  reducedMotion,
  isPageVisible,
  exploreMode,
  controlsRef,
}: SceneProps) {
  const { camera, gl, invalidate } = useThree();
  const workbenchRef = useRef<THREE.Group>(null);
  const textures = useWorkbenchTextures();

  const scrollTargetRef = useRef(0);
  const smoothedScrollRef = useRef(0);
  const spinAngleRef = useRef(0);
  const userInteractingRef = useRef(false);

  // Clean up procedural CanvasTextures on unmount
  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  // Configure OrbitControls for zoom + 360-degree hardware inspection
  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.2;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.enableZoom = exploreMode;
    controlsRef.current = controls;

    const onStart = () => {
      userInteractingRef.current = true;
    };
    const onEnd = () => {
      userInteractingRef.current = false;
    };
    const onChange = () => {
      invalidate();
    };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);
    controls.addEventListener('change', onChange);

    return () => {
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
      controls.removeEventListener('change', onChange);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl.domElement, controlsRef, invalidate]);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enableZoom = exploreMode;
    }
  }, [exploreMode, controlsRef]);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollTargetRef.current = window.scrollY / maxScroll;
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useFrame((_, delta) => {
    controlsRef.current?.update();

    const group = workbenchRef.current;
    if (!group) return;

    if (!reducedMotion && isPageVisible && !userInteractingRef.current && !exploreMode) {
      spinAngleRef.current += Math.min(delta, 0.05) * 0.22;
    }

    smoothedScrollRef.current = THREE.MathUtils.lerp(
      smoothedScrollRef.current,
      scrollTargetRef.current,
      0.08
    );

    const scrollAngle = smoothedScrollRef.current * Math.PI * 1.6;
    group.rotation.y = spinAngleRef.current + scrollAngle;
  });

  return (
    <group ref={workbenchRef} position={[0, 0.1, 0]}>
      <EngineeringWorkbenchBase matTexture={textures.matTexture} />

      {/* Back-Left: Raspberry Pi */}
      <RaspberryPi3D
        position={[-1.45, -0.37, -0.95]}
        rotation={[0, 0.14, 0]}
        pcbTexture={textures.greenPcbTexture}
        isSmall={isSmall}
      />

      {/* Back-Right: Arduino Uno R3 */}
      <ArduinoUno3D
        position={[1.38, -0.37, -0.88]}
        rotation={[0, -0.18, 0]}
        pcbTexture={textures.bluePcbTexture}
        icTexture={textures.icTexture}
      />

      {/* Front-Left: 7.2 GHz Hexagonal Patch Antenna + 3x3 Copper Wheel AMC Array */}
      <HexPatchAmcAntenna3D
        position={[-1.4, -0.37, 0.92]}
        rotation={[0, 0.12, 0]}
        isSmall={isSmall}
      />

      {/* Center: HC-SR04 Ultrasonic Sensor */}
      <HcSr04Sensor3D
        position={[0.12, -0.37, -0.15]}
        rotation={[0, 0.08, 0]}
        meshTexture={textures.meshTexture}
        isSmall={isSmall}
      />

      {/* Front-Center: DHT22 Temperature & Humidity Sensor */}
      <Dht22Sensor3D
        position={[0.2, -0.37, 0.95]}
        rotation={[0, -0.14, 0]}
        dhtTexture={textures.dhtTexture}
      />

      {/* Center-Right: IR Sensor Module */}
      <IrSensorModule3D
        position={[1.42, -0.37, 0.42]}
        rotation={[0, -0.24, 0]}
      />

      {/* Parts Tray Area (Front-Right): DIP IC & Axial Resistors */}
      <StandaloneDipIc3D
        position={[1.65, -0.35, 1.32]}
        rotation={[0, 0.25, 0]}
        icTexture={textures.icTexture}
      />
      <AxialResistor3D
        position={[2.16, -0.31, 1.06]}
        rotation={[0, 0.45, 0]}
        bandColors={['#7A3E1D', '#1A1C1B', '#C23B2B', '#D4A03E']}
      />
      <AxialResistor3D
        position={[2.22, -0.31, 1.44]}
        rotation={[0, -0.32, 0]}
        bandColors={['#C23B2B', '#7B3FA0', '#7A3E1D', '#D4A03E']}
      />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Exported Canvas + Camera Exploration HUD                                   */
/* -------------------------------------------------------------------------- */

export function EceWorkbenchCanvas({ theme }: EceWorkbenchCanvasProps) {
  const isSmall = useIsSmallScreen();
  const reducedMotion = usePrefersReducedMotion();
  const controlsRef = useRef<OrbitControls | null>(null);
  const [exploreMode, setExploreMode] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const zoomCamera = useCallback((factor: number) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = controls.object;
    const offset = cam.position.clone().sub(controls.target);
    const nextLength = THREE.MathUtils.clamp(
      offset.length() * factor,
      controls.minDistance,
      controls.maxDistance
    );
    offset.setLength(nextLength);
    cam.position.copy(controls.target).add(offset);
    controls.update();
  }, []);

  const resetCamera = useCallback(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(0, 3.65, 5.25);
    controls.target.set(0, -0.15, 0);
    controls.update();
  }, []);

  const frameloop = !reducedMotion && isPageVisible ? 'always' : 'demand';

  return (
    <div className="relative h-[340px] w-full sm:h-[400px] lg:h-[450px]">
      <div
        className="pointer-events-none absolute inset-4 rounded-full blur-3xl"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(circle, rgba(208,138,78,0.2) 0%, rgba(10,42,32,0) 70%)'
              : 'radial-gradient(circle, rgba(184,110,48,0.16) 0%, rgba(243,239,227,0) 70%)',
        }}
        aria-hidden="true"
      />

      <WebGLErrorBoundary fallback={<WorkbenchFallback />}>
        <Canvas
          frameloop={frameloop}
          dpr={isSmall ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 3.65, 5.25], fov: 38 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          aria-label="Interactive 3D ECE engineering workbench featuring Raspberry Pi, Arduino Uno, 7.2 GHz hexagonal patch antenna with 3 by 3 wheel AMC array, HC-SR04 ultrasonic sensor, DHT22 sensor, IR sensor, DIP IC, and axial resistors"
        >
          <ambientLight intensity={theme === 'dark' ? 0.85 : 1.0} />
          <directionalLight
            position={[5, 8, 6]}
            intensity={2.1}
            color="#FFF4E4"
          />
          <directionalLight
            position={[-5, 4, -4]}
            intensity={1.15}
            color="#A0DFC7"
          />
          <pointLight position={[0, 3.2, 2.2]} intensity={1.1} color="#E3A46B" />

          <WorkbenchScene
            isSmall={isSmall}
            reducedMotion={reducedMotion}
            isPageVisible={isPageVisible}
            exploreMode={exploreMode}
            controlsRef={controlsRef}
          />
        </Canvas>
      </WebGLErrorBoundary>

      {/* Camera zoom & explore toolbar */}
      <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 p-1 backdrop-blur-md">
        <button
          type="button"
          onClick={() => zoomCamera(0.8)}
          aria-label="Zoom in on workbench"
          title="Zoom in"
          className="focus-ring inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--accent-copper-soft)] hover:text-[var(--text-primary)]"
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => zoomCamera(1.25)}
          aria-label="Zoom out from workbench"
          title="Zoom out"
          className="focus-ring inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--accent-copper-soft)] hover:text-[var(--text-primary)]"
        >
          <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setExploreMode((prev) => !prev)}
          aria-pressed={exploreMode}
          title={exploreMode ? 'Lock page scroll' : 'Enable wheel zoom and pause spin'}
          className={`focus-ring inline-flex h-7 items-center gap-1 rounded-lg px-2 text-xs font-medium transition-colors ${
            exploreMode
              ? 'bg-copper text-pcb-deep'
              : 'text-[var(--text-secondary)] hover:bg-[var(--accent-copper-soft)] hover:text-[var(--text-primary)]'
          }`}
        >
          {exploreMode ? (
            <Minimize2 className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
          )}
          <span>{exploreMode ? 'Inspecting' : 'Inspect'}</span>
        </button>

        <button
          type="button"
          onClick={resetCamera}
          aria-label="Reset 3D camera view"
          title="Reset view"
          className="focus-ring inline-flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--accent-copper-soft)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
