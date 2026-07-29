import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { updateUser } from "@/lib/store";
import { Camera, IdCard, Upload, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/verify")({
  head: () => ({ meta: [{ title: "Identity Verification — U.S. Bank" }] }),
  component: Verify,
});

function UploadTile({
  label, icon, image, onImage, capture,
}: {
  label: string; icon: React.ReactNode; image: string | null;
  onImage: (d: string) => void; capture?: "user" | "environment";
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="border-2 border-dashed rounded-lg p-4 bg-card">
      <div className="flex items-center gap-2 text-sm font-medium">{icon}{label}</div>
      {image ? (
        <div className="mt-3 relative">
          <img src={image} alt={label} className="w-full h-40 object-cover rounded-md" />
          <div className="absolute top-2 right-2 bg-success text-white text-xs px-2 py-0.5 rounded flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Uploaded
          </div>
        </div>
      ) : (
        <div className="mt-3 h-40 rounded-md bg-muted flex items-center justify-center text-muted-foreground text-sm">
          No image yet
        </div>
      )}
      <input
        ref={ref} type="file" accept="image/*" capture={capture} className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]; if (!f) return;
          const r = new FileReader();
          r.onload = () => onImage(r.result as string);
          r.readAsDataURL(f);
        }}
      />
      <button onClick={() => ref.current?.click()}
        className="mt-3 w-full border rounded-md py-2 text-sm font-medium flex items-center justify-center gap-2">
        <Upload className="w-4 h-4" /> {image ? "Replace" : "Upload / Take Photo"}
      </button>
    </div>
  );
}

function Verify() {
  const navigate = useNavigate();
  const [front, setFront] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);

  const ready = front && back && selfie;

  return (
    <BankShell title="Identity Verification" back="/signup" showLogout={false}>
      <p className="text-sm text-muted-foreground mb-4">
        Upload the front and back of your government-issued ID, then take a selfie for facial match.
      </p>
      <div className="space-y-4">
        <UploadTile label="ID — Front" icon={<IdCard className="w-4 h-4 text-brand" />} image={front} onImage={setFront} capture="environment" />
        <UploadTile label="ID — Back" icon={<IdCard className="w-4 h-4 text-brand" />} image={back} onImage={setBack} capture="environment" />
        <UploadTile label="Selfie Photo" icon={<Camera className="w-4 h-4 text-brand" />} image={selfie} onImage={setSelfie} capture="user" />
      </div>
      <button
        disabled={!ready}
        onClick={() => {
          updateUser({ kycComplete: true, selfiePhoto: selfie ?? undefined });
          navigate({ to: "/agreement" });
        }}
        className="mt-6 w-full bg-brand text-brand-foreground rounded-md font-semibold py-3 disabled:opacity-50"
      >
        Submit for Verification
      </button>
    </BankShell>
  );
}
