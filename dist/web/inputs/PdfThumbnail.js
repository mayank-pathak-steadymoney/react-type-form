"use strict";
"use client";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = PdfThumbnail;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
function PdfThumbnail({ file }) {
    const canvasRef = (0, react_1.useRef)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        let active = true;
        const renderPdf = async () => {
            try {
                let pdfjs = null;
                try {
                    pdfjs = await Promise.resolve(`${"pdfjs-dist"}`).then(s => __importStar(require(s)));
                }
                catch {
                    if (typeof window !== "undefined" && window.pdfjsLib) {
                        pdfjs = window.pdfjsLib;
                    }
                }
                if (!pdfjs) {
                    throw new Error("pdfjs-dist not found");
                }
                if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
                    pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version || "3.11.174"}/pdf.worker.min.js`;
                }
                let pdfData;
                if (file.base64) {
                    const base64Str = file.base64.split(",")[1];
                    const binaryString = atob(base64Str);
                    const len = binaryString.length;
                    pdfData = new Uint8Array(len);
                    for (let i = 0; i < len; i++) {
                        pdfData[i] = binaryString.charCodeAt(i);
                    }
                }
                else if (file.url) {
                    const res = await fetch(file.url);
                    const arrayBuffer = await res.arrayBuffer();
                    pdfData = new Uint8Array(arrayBuffer);
                }
                else {
                    throw new Error("No PDF source available");
                }
                if (!active)
                    return;
                const loadingTask = pdfjs.getDocument({ data: pdfData });
                const pdf = await loadingTask.promise;
                const page = await pdf.getPage(1);
                if (!active)
                    return;
                const canvas = canvasRef.current;
                if (!canvas)
                    return;
                const context = canvas.getContext("2d");
                if (!context)
                    return;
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
            }
            catch {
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
        return ((0, jsx_runtime_1.jsx)("div", { className: "flex flex-col items-center justify-center h-full w-full bg-red-500/10 text-red-500 font-bold text-[10px] tracking-wider uppercase select-none", children: "PDF" }));
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative h-80 w-80 shrink-0 bg-primary/5 rounded-xl overflow-hidden flex items-center justify-center", children: [loading && ((0, jsx_runtime_1.jsx)("span", { className: "absolute inset-0 flex items-center justify-center text-xs animate-pulse text-primary-light", children: "\u231B" })), (0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, className: "h-full w-full object-cover" })] }));
}
//# sourceMappingURL=PdfThumbnail.js.map