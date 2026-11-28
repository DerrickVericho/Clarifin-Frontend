import { UploadGate } from "@/features/upload/upload-gate";

// The filing upload page; the gate decides who sees the form.
export default function UploadPage() {
  return <UploadGate />;
}
