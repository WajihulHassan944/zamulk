/** Shrinks a photo in the browser, so it can be kept until there is a server to send it to. */
export async function shrink(file: File, width = 640) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, width / bmp.width);
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.75);
}
