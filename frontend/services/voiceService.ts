import { apiRequest } from "@/lib/api";

export const voiceService = {
  transcribe: (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.webm");
    return apiRequest<{ text: string }>("/voice/transcribe", {
      method: "POST",
      isFormData: true,
      body: formData,
    });
  },

  speak: (text: string) =>
    apiRequest<Blob>("/voice/speak", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
};
