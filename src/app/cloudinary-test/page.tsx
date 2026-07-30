"use client";

import { FormEvent, useState } from "react";

type UploadResult = {
  success: boolean;
  message: string;
  publicId?: string;
};

export default function CloudinaryTestPage() {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!file) {
      setMessage("Select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("receipt", file);

    setIsUploading(true);

    try {
      const response = await fetch("/api/cloudinary-test", {
        method: "POST",
        body: formData,
      });

      const result = (await response.json()) as UploadResult;

      setMessage(result.message);

      if (result.publicId) {
        console.log("Uploaded public ID:", result.publicId);
      }
    } catch (error) {
      console.error(error);
      setMessage("Upload request failed.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <section className="w-full max-w-lg rounded-xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">
          Cloudinary upload test
        </h1>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            required
          />

          {message && <p className="text-sm text-gray-700">{message}</p>}

          <button
            type="submit"
            disabled={isUploading}
            className="w-full rounded-lg bg-gray-900 px-4 py-3 font-semibold text-white disabled:opacity-60"
          >
            {isUploading ? "Uploading..." : "Test Upload"}
          </button>
        </form>
      </section>
    </main>
  );
}
