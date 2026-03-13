"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useTexture, Html } from "@react-three/drei";
import * as THREE from "three";
import { Fullscreen, Loader2, X } from "lucide-react";

interface Viewer360Props {
    imageFile: File;
    onClear: () => void;
}

// O componente interno que carrega e renderiza a textura 360
function SphereEnvironment({ imageUrl }: { imageUrl: string }) {
    // Carrega a textura usando react-three-drei
    const texture = useTexture(imageUrl);

    // Configura a textura para ter a qualidade máxima possível
    useEffect(() => {
        if (texture) {
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.minFilter = THREE.LinearFilter;
            texture.generateMipmaps = false;
            texture.needsUpdate = true;
        }
    }, [texture]);

    return (
        <mesh scale={[-1, 1, 1]}>
            {/* Esfera gigante onde a câmera ficará dentro */}
            <sphereGeometry args={[500, 128, 128]} />
            {/* Mapeamento no interior da esfera (side: THREE.BackSide) */}
            <meshBasicMaterial map={texture} side={THREE.BackSide} />
        </mesh>
    );
}

// Loader 3D integrado ao Canvas usando Html do Drei
function CanvasLoader() {
    return (
        <Html center>
            <div className="flex flex-col items-center justify-center p-6 bg-zinc-900/80 backdrop-blur-md rounded-2xl shadow-xl text-white">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-3" />
                <p className="text-sm font-medium whitespace-nowrap">Renderizando 360º...</p>
            </div>
        </Html>
    );
}

// Controle customizado para dar Zoom ajustando o Field of View (FOV) da câmera.
// Isso evita que a câmera se mova fisicamente para frente/trás (o que causaria problemas na esfera 360).
function CameraFovZoom() {
    const { camera, gl } = useThree();

    useEffect(() => {
        const perspectiveCamera = camera as THREE.PerspectiveCamera;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            const zoomSpeed = 0.05;
            perspectiveCamera.fov += e.deltaY * zoomSpeed;
            perspectiveCamera.fov = THREE.MathUtils.clamp(perspectiveCamera.fov, 30, 100);
            perspectiveCamera.updateProjectionMatrix();
        };

        let initialPinchDistance: number | null = null;
        let initialFov: number | null = null;

        const handleTouchStart = (e: TouchEvent) => {
            if (e.touches.length === 2) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                initialPinchDistance = Math.sqrt(dx * dx + dy * dy);
                initialFov = perspectiveCamera.fov;
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (e.touches.length === 2 && initialPinchDistance !== null && initialFov !== null) {
                e.preventDefault();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                const scale = initialPinchDistance / distance;
                perspectiveCamera.fov = THREE.MathUtils.clamp(initialFov * scale, 30, 100);
                perspectiveCamera.updateProjectionMatrix();
            }
        };

        const handleTouchEnd = () => {
            initialPinchDistance = null;
            initialFov = null;
        };

        const domElement = gl.domElement;
        domElement.addEventListener('wheel', handleWheel, { passive: false });
        domElement.addEventListener('touchstart', handleTouchStart, { passive: false });
        domElement.addEventListener('touchmove', handleTouchMove, { passive: false });
        domElement.addEventListener('touchend', handleTouchEnd);

        return () => {
            domElement.removeEventListener('wheel', handleWheel);
            domElement.removeEventListener('touchstart', handleTouchStart);
            domElement.removeEventListener('touchmove', handleTouchMove);
            domElement.removeEventListener('touchend', handleTouchEnd);
        };
    }, [camera, gl]);

    return null;
}

export default function Viewer360({ imageFile, onClear }: Viewer360Props) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Cria um object URL temporal para a imagem upada
        const url = URL.createObjectURL(imageFile);
        setImageUrl(url);

        // Limpa a URL de forma segura com delay para evitar problemas no Strict Mode
        return () => {
            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);
        };
    }, [imageFile]);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current?.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
    }, []);

    if (!imageUrl) return null;

    return (
        <div
            ref={containerRef}
            className={`relative bg-zinc-950 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 w-full ${isFullscreen ? "h-screen rounded-none" : "h-[600px] border border-zinc-800"
                }`}
        >
            {/* Overlay UI elements */}
            <div className="absolute top-4 right-4 z-10 flex gap-2">
                <button
                    onClick={toggleFullscreen}
                    className="p-3 bg-black/40 hover:bg-black/70 backdrop-blur-md rounded-full text-white transition-colors cursor-pointer group"
                    title="Tela Cheia"
                >
                    <Fullscreen className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </button>
                <button
                    onClick={onClear}
                    className="p-3 bg-red-500/80 hover:bg-red-600 backdrop-blur-md rounded-full text-white transition-colors cursor-pointer group"
                    title="Fechar imagem"
                >
                    <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </button>
            </div>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                <div className="bg-black/50 backdrop-blur-md text-white/90 px-6 py-2 rounded-full text-sm flex items-center gap-2 shadow-lg">
                    <svg className="w-4 h-4 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                    Clique e arraste para explorar
                </div>
            </div>

            {/* 3D Canvas */}
            <Canvas camera={{ position: [0, 0, 0.1], fov: 75 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
                <ambientLight intensity={1} />
                <Suspense fallback={<CanvasLoader />}>
                    <CameraFovZoom />
                    {/* Orbit controls with reversed rotation to feel natural inside a sphere */}
                    <OrbitControls
                        enableZoom={false} // Zoom manual assumido pelo CameraFovZoom
                        enablePan={false}
                        enableDamping={true}
                        dampingFactor={0.05}
                        rotateSpeed={-0.3} // Reduzido pela metade para navegação mais suave
                    />
                    <SphereEnvironment imageUrl={imageUrl} />
                </Suspense>
            </Canvas>
        </div>
    );
}
