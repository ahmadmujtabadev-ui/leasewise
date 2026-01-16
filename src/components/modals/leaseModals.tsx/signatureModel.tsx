/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState } from "react";

export interface Signer {
  name: string;
}

/**
 * ✅ Export this so pages can type the onSubmit payload
 * Note:
 * - sign_type is "text" or "image"
 * - draw is converted into "image" (with generated PNG file)
 */
export type SignatureModalSubmitPayload = {
  sign_type: "text" | "image";
  sign_text?: string;
  signature_img?: File;
};

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  signer: Signer;
  onSubmit: (signatureData: SignatureModalSubmitPayload) => Promise<void>;
}

const SignatureModal: React.FC<SignatureModalProps> = ({ isOpen, onClose, signer, onSubmit }) => {
  const [signType, setSignType] = useState<"text" | "draw" | "image">("text");
  const [signText, setSignText] = useState("");
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // drawing
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Reset on open
  useEffect(() => {
    if (!isOpen) return;

    setSignType("text");
    setSignText("");
    setSignatureFile(null);
    setIsSubmitting(false);
    setIsDrawing(false);
    setHasDrawn(false);
  }, [isOpen]);

  // Init canvas when draw selected
  useEffect(() => {
    if (signType !== "draw") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  }, [signType]);

  if (!isOpen) return null;

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isSubmitting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.setPointerCapture(e.pointerId);
    setIsDrawing(true);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPoint(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || isSubmitting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    setHasDrawn(true);
  };

  const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const canvasToFile = async (): Promise<File> => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error("Canvas not found");

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error("Failed to export signature"));
      }, "image/png");
    });

    return new File([blob], "signature.png", { type: "image/png" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setSignatureFile(f);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload: SignatureModalSubmitPayload = {
        // draw becomes image
        sign_type: signType === "text" ? "text" : "image",
      };

      if (signType === "text") {
        payload.sign_text = signText.trim();
      }

      if (signType === "image") {
        if (!signatureFile) throw new Error("Please upload a signature image.");
        payload.signature_img = signatureFile;
      }

      if (signType === "draw") {
        if (!hasDrawn) throw new Error("Please draw your signature first.");
        payload.signature_img = await canvasToFile();
      }

      await onSubmit(payload);
      onClose(); // ✅ close after successful submit
    } catch (err) {
      console.error("Error submitting signature:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitDisabled =
    isSubmitting ||
    (signType === "text" && !signText.trim()) ||
    (signType === "image" && !signatureFile) ||
    (signType === "draw" && !hasDrawn);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Add Signature</h3>
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Close"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">Signing for: {signer?.name ?? "—"}</p>
        </div>

        {/* Body */}
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Signature Type</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSignType("text")}
                disabled={isSubmitting}
                className={`flex-1 px-3 py-2 rounded-lg border text-sm disabled:opacity-50 ${
                  signType === "text"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => setSignType("draw")}
                disabled={isSubmitting}
                className={`flex-1 px-3 py-2 rounded-lg border text-sm disabled:opacity-50 ${
                  signType === "draw"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                Draw
              </button>
              <button
                type="button"
                onClick={() => setSignType("image")}
                disabled={isSubmitting}
                className={`flex-1 px-3 py-2 rounded-lg border text-sm disabled:opacity-50 ${
                  signType === "image"
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-300 bg-white text-gray-700"
                }`}
              >
                Upload
              </button>
            </div>
          </div>

          {signType === "text" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Enter Signature Text</label>
              <input
                type="text"
                value={signText}
                onChange={(e) => setSignText(e.target.value)}
                disabled={isSubmitting}
                placeholder="e.g., John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                style={{ fontFamily: "Brush Script MT, cursive", fontSize: "24px" }}
              />
            </div>
          )}

          {signType === "draw" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Draw Your Signature</label>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={400}
                  height={200}
                  onPointerDown={startDrawing}
                  onPointerMove={draw}
                  onPointerUp={stopDrawing}
                  onPointerCancel={stopDrawing}
                  className="w-full cursor-crosshair bg-white"
                  style={{ touchAction: "none", pointerEvents: isSubmitting ? "none" : "auto" }}
                />
              </div>
              <button
                type="button"
                onClick={clearCanvas}
                disabled={isSubmitting}
                className="mt-2 px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
              >
                Clear
              </button>
            </div>
          )}

          {signType === "image" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Upload Signature Image</label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isSubmitting}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSubmitting}
                className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors disabled:opacity-50"
              >
                {signatureFile ? (
                  <div className="text-blue-600 font-medium">{signatureFile.name}</div>
                ) : (
                  <div className="text-gray-600">Click to upload signature image</div>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className={`px-4 py-2 rounded-lg min-w-[180px] ${
              !isSubmitDisabled ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-gray-300 text-white"
            }`}
          >
            {isSubmitting ? "Submitting..." : "Send for Signature"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignatureModal;
