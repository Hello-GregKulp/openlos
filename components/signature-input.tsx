/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SignatureMode = "typed" | "drawn" | "uploaded";

const acceptedSignatureTypes = new Set(["image/png", "image/jpeg", "image/webp"]);

export function SignatureInput() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);
  const drawnValueRef = useRef("");
  const resizeCanvasRef = useRef<() => void>(() => undefined);
  const [signatureType, setSignatureType] = useState<SignatureMode>("typed");
  const [typedName, setTypedName] = useState("");
  const [drawnValue, setDrawnValue] = useState("");
  const [uploadedValue, setUploadedValue] = useState("");
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    drawnValueRef.current = drawnValue;
  }, [drawnValue]);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const pad = new SignaturePad(canvas, {
      backgroundColor: "rgb(255, 255, 255)",
      penColor: "rgb(23, 23, 23)",
      minWidth: 0.8,
      maxWidth: 2.4,
    });
    padRef.current = pad;

    const syncDrawnValue = () => {
      if (pad.isEmpty()) {
        setDrawnValue("");
        return;
      }

      setDrawnValue(pad.toDataURL("image/png"));
    };

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();

      if (!rect.width || !rect.height) {
        return;
      }

      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const currentValue = drawnValueRef.current;
      canvas.width = Math.floor(rect.width * ratio);
      canvas.height = Math.floor(rect.height * ratio);
      canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
      pad.clear();

      if (currentValue) {
        void pad.fromDataURL(currentValue, {
          ratio,
          width: rect.width,
          height: rect.height,
        });
      }
    };

    resizeCanvasRef.current = resizeCanvas;
    resizeCanvas();
    pad.addEventListener("endStroke", syncDrawnValue);

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);

    return () => {
      resizeObserver.disconnect();
      pad.removeEventListener("endStroke", syncDrawnValue);
      pad.off();
      padRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (signatureType === "drawn") {
      requestAnimationFrame(() => resizeCanvasRef.current());
    }
  }, [signatureType]);

  const signatureValue =
    signatureType === "typed"
      ? typedName
      : signatureType === "drawn"
        ? drawnValue
        : uploadedValue;

  return (
    <div className="grid gap-3">
      <input type="hidden" name="signatureType" value={signatureType} />
      <input type="hidden" name="signatureValue" value={signatureValue} />
      <Tabs
        value={signatureType}
        onValueChange={(value) => setSignatureType(value as SignatureMode)}
        className="w-full"
      >
        <TabsList>
          <TabsTrigger value="typed">Typed</TabsTrigger>
          <TabsTrigger value="drawn">Drawn</TabsTrigger>
          <TabsTrigger value="uploaded">Upload</TabsTrigger>
        </TabsList>
        <TabsContent value="typed" className="space-y-3">
          <Input
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
            placeholder="Type your name"
          />
          <div className="min-h-20 rounded-lg border bg-white px-4 py-5 font-serif text-2xl text-neutral-900">
            {typedName || "Signature preview"}
          </div>
        </TabsContent>
        <TabsContent value="drawn" className="space-y-3">
          <canvas
            ref={canvasRef}
            className="h-40 w-full rounded-lg border bg-white"
            aria-label="Drawn signature canvas"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {drawnValue ? "Drawn signature captured." : "Draw your signature in the box."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                padRef.current?.clear();
                setDrawnValue("");
              }}
            >
              Clear
            </Button>
          </div>
        </TabsContent>
        <TabsContent value="uploaded" className="space-y-3">
          <Input
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => handleSignatureUpload(event.currentTarget.files?.[0] ?? null)}
            type="file"
          />
          <div className="flex min-h-24 items-center justify-center rounded-lg border bg-white p-4">
            {uploadedValue ? (
              <img
                alt="Uploaded signature preview"
                className="max-h-24 max-w-full object-contain"
                src={uploadedValue}
              />
            ) : (
              <span className="text-sm text-muted-foreground">Signature image preview</span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className={uploadError ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
              {uploadError || "PNG, JPG, JPEG, and WEBP files are converted to a local PNG signature."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setUploadedValue("");
                setUploadError("");
              }}
            >
              Clear
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  function handleSignatureUpload(file: File | null) {
    setUploadError("");

    if (!file) {
      setUploadedValue("");
      return;
    }

    if (!acceptedSignatureTypes.has(file.type)) {
      setUploadedValue("");
      setUploadError("Use a PNG, JPG, JPEG, or WEBP signature image.");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setUploadError("Signature image could not be read.");
    reader.onload = () => {
      const source = typeof reader.result === "string" ? reader.result : "";
      const image = new Image();

      image.onerror = () => setUploadError("Signature image could not be loaded.");
      image.onload = () => {
        const maxWidth = 900;
        const maxHeight = 260;
        const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");

        if (!context) {
          setUploadError("Signature image could not be prepared.");
          return;
        }

        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setUploadedValue(canvas.toDataURL("image/png"));
      };
      image.src = source;
    };
    reader.readAsDataURL(file);
  }
}
