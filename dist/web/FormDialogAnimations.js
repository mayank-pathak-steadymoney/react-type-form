"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FormDialogAnimations;
const jsx_runtime_1 = require("react/jsx-runtime");
function FormDialogAnimations() {
    return ((0, jsx_runtime_1.jsx)("style", { children: `
      dialog::backdrop {
        background-color: rgba(5, 5, 5, 0.15);
      }
      @keyframes slideUpFade {
        from { opacity: 0; transform: translateY(24px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .animate-slide-up-fade {
        animation: slideUpFade 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      .animate-fade-in {
        animation: fadeIn 0.2s ease-out forwards;
      }
      @keyframes scaleUp {
        from { opacity: 0; transform: scale(0.95); }
        to   { opacity: 1; transform: scale(1); }
      }
      .animate-scale-up {
        animation: scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes pulsePrimary {
        0%, 100% {
          box-shadow: 0 0 15px rgba(var(--primary-rgb),0.2);
          border-color: rgba(var(--primary-rgb),0.3);
        }
        50% {
          box-shadow: 0 0 25px rgba(var(--primary-rgb),0.4);
          border-color: rgba(var(--primary-rgb),0.7);
        }
      }
      .animate-pulse-primary {
        animation: pulsePrimary 2.5s infinite;
      }
      @keyframes zoomWiggle {
        0% {
          transform: scale(1);
        }
        20% {
          transform: scale(1.2) rotate(-3deg);
        }
        40% {
          transform: scale(1.2) rotate(3deg);
        }
        60% {
          transform: scale(1.2) rotate(-3deg);
        }
        80% {
          transform: scale(1.1) rotate(1deg);
        }
        100% {
          transform: scale(1) rotate(0deg);
        }
      }
      .animate-zoom-wiggle {
        display: inline-block;
        animation: zoomWiggle 500ms cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
      }
      .custom-scrollbar::-webkit-scrollbar {
        width: 6px;
      }
      .custom-scrollbar::-webkit-scrollbar-track {
        background: rgba(255, 255, 255, 0.01);
        border-radius: 3px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb {
        background: rgba(var(--primary-rgb), 0.2);
        border-radius: 3px;
      }
      .custom-scrollbar::-webkit-scrollbar-thumb:hover {
        background: rgba(var(--primary-rgb), 0.4);
      }
    ` }));
}
//# sourceMappingURL=FormDialogAnimations.js.map