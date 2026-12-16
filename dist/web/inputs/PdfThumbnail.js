"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = PdfThumbnail;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const context_1 = require("../context");
function PdfThumbnail({ file }) {
    const { pdfjs } = (0, context_1.useTypeformWeb)();
    const canvasRef = (0, react_1.useRef)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        let active = true;
        const renderPdf = async () => {
            try {
                if (!pdfjs) {
                    throw new Error("PdfThumbnail requires a pdfjs instance provided via Form's pdfjs prop.");
                }
                if (!pdfjs.GlobalWorkerOptions?.workerSrc) {
                    throw new Error("PdfThumbnail requires pdfjs.GlobalWorkerOptions.workerSrc to be configured.");
                }
                let pdfData;
                if (file.base64) {
                    const base64Str = file.base64.includes(",") ? file.base64.split(",")[1] : file.base64;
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
    }, [file, pdfjs]);
    if (error) {
        return ((0, jsx_runtime_1.jsx)("div", { className: "flex flex-col items-center justify-center h-full w-full bg-red-500/10 text-red-500 font-bold text-[10px] tracking-wider uppercase select-none", children: "PDF" }));
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative h-20 w-20 shrink-0 bg-primary/5 rounded-xl overflow-hidden flex items-center justify-center", children: [loading && ((0, jsx_runtime_1.jsx)("span", { className: "absolute inset-0 flex items-center justify-center text-xs animate-pulse text-primary-light", children: "\u231B" })), (0, jsx_runtime_1.jsx)("canvas", { ref: canvasRef, className: "h-full w-full object-cover" })] }));
}
//# sourceMappingURL=PdfThumbnail.js.map