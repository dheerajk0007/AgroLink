"use client";

import { Canvas, CanvasProps } from "@react-three/fiber";
import { Suspense, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface Canvas3DProps extends Omit<CanvasProps, "children"> {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

function DefaultFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
    </div>
  );
}

export function Canvas3D({
  children,
  fallback = <DefaultFallback />,
  className = "",
  style,
  camera,
  gl,
  shadows = true,
  dpr = [1, 1.5],
  ...props
}: Canvas3DProps) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={style}>
      <Canvas
        camera={camera ?? { position: [0, 0, 5], fov: 40 }}
        gl={gl ?? { preserveDrawingBuffer: true, alpha: true, antialias: true }}
        shadows={shadows}
        dpr={dpr}
        {...props}
      >
        <Suspense fallback={fallback}>{children}</Suspense>
      </Canvas>
    </div>
  );
}

export default Canvas3D;