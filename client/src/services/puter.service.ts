export async function composeDoorWithPuter(
  roomImageBase64: string,
  doorName: string
): Promise<string> {
  if (!window.puter) {
    throw new Error('Puter.js not loaded yet');
  }

  const blob = base64ToBlob(roomImageBase64.split(',')[1], 'image/jpeg');

  const resultImg = await window.puter.ai.txt2img(
    `Place the luxury door named "${doorName}" precisely into the doorway of this room. Match perspective, lighting, and scale. Photorealistic architectural visualization. Do not change anything else in the room.`,
    {
      model: 'black-forest-labs/flux.1-kontext-pro',
      image: blob,
    }
  );

  return resultImg.src;
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mimeType });
}
