/**
 * 图片衍生地址约定：
 * - 相册上传：/uploads/photo_<hex>.webp → 缩略图 /uploads/photo_<hex>_t.webp
 * - 其他图集直接使用原图；未匹配返回 null，调用方回退到原图。
 */
const UPLOAD_RE = /^\/uploads\/photo_([0-9a-f]+)\.webp$/i;

export function photoThumbUrl(url: string): string | null {
  if (!url) return null;
  const m = url.match(UPLOAD_RE);
  if (m) return `/uploads/photo_${m[1]}_t.webp`;
  return null;
}

export function formatAlbumDate(value?: string): string {
  if (!value) return "";
  const s = value.replace("T", " ");
  return s.slice(0, 16);
}
