"use client";

import React, { useEffect, useRef, useState } from "react";

export interface PdfThumbnailProps {
  file: {
    name: string;
    base64?: string;
    url?: string;
  };
}

export default function PdfThumbnail({ file }: PdfThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    const renderPdf = async () => {
      try {
        let pdfjs: any = null;
        try {
          pdfjs = await import("pdfjs-dist" as any);
        } catch {
          if (typeof window !== "undefined" && (window as any).pdfjsLib) {
            pdfjs = (window as any).pdfjsLib;
          }
        }

        if (!pdfjs) {
          throw new Error("pdfjs-dist not found");
        }

        if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
          pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version || "3.11.174"}/pdf.worker.min.js`;
        }

        let pdfData: Uint8Array;
        if (file.base64) {
          const base64Str = file.base64.split(",")[1];
          const binaryString = atob(base64Str);
          const len = binaryString.length;
          pdfData = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            pdfData[i] = binaryString.charCodeAt(i);
          }
        } else if (file.url) {
          const res = await fetch(file.url);
          const arrayBuffer = await res.arrayBuffer();
          pdfData = new Uint8Array(arrayBuffer);
        } else {
          throw new Error("No PDF source available");
        }

        if (!active) return;

        const loadingTask = pdfjs.getDocument({ data: pdfData });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);

        if (!active) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        const unscaledViewport = page.getViewport({ scale: 1.0 });
        const scale = Math.min(80 / unscaledViewport.width, 80 / unscaledViewport.height);
        const viewport = page.getViewport({ scale });

        canvas.width = viewport.width * 2;
        canvas.height = viewport.height * 2;
        context.scale(2, 2);

        context.clearRect(0, 0, canvas.width, canvas.height);

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          canvas: canvas,
        };
        await page.render(renderContext).promise;

        if (active) {
          setLoading(false);
        }
      } catch {
        if (active) {
          setError(true);
          setLoading(false);
        }
      }
    };

    renderPdf();

    return () => {
      active = false;
    };
  }, [file]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-red-500/10 text-red-500 font-bold text-[10px] tracking-wider uppercase select-none">
        PDF
      </div>
    );
  }

  return (
    <div className="relative h-80 w-80 shrink-0 bg-primary/5 rounded-xl overflow-hidden flex items-center justify-center">
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center text-xs animate-pulse text-primary-light">
          ⌛
        </span>
      )}
      <canvas ref={canvasRef} className="h-full w-full object-cover" />
    </div>
  );
}
