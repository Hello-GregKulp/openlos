"use client";

import { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SignatureInput() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);
  const [typedName, setTypedName] = useState("");

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const resizeCanvas = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      canvas.getContext("2d")?.scale(ratio, ratio);
      padRef.current?.clear();
    };

    padRef.current = new SignaturePad(canvas, {
      backgroundColor: "rgb(255, 255, 255)",
      penColor: "rgb(23, 23, 23)",
    });
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      padRef.current?.off();
    };
  }, []);

  return (
    <Tabs defaultValue="typed" className="w-full">
      <TabsList>
        <TabsTrigger value="typed">Typed</TabsTrigger>
        <TabsTrigger value="drawn">Drawn</TabsTrigger>
      </TabsList>
      <TabsContent value="typed" className="space-y-3">
        <Input
          value={typedName}
          onChange={(event) => setTypedName(event.target.value)}
          placeholder="Type your name"
          name="signatureValue"
        />
        <div className="rounded-lg border bg-white px-4 py-5 font-serif text-2xl text-neutral-900">
          {typedName || "Signature preview"}
        </div>
        <input type="hidden" name="signatureType" value="typed" />
      </TabsContent>
      <TabsContent value="drawn" className="space-y-3">
        <canvas
          ref={canvasRef}
          className="h-40 w-full rounded-lg border bg-white"
          aria-label="Drawn signature canvas"
        />
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => padRef.current?.clear()}
          >
            Clear
          </Button>
        </div>
      </TabsContent>
    </Tabs>
  );
}
