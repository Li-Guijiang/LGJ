/**
 * 图片衍生地址约定：
 * - 相册上传：/dream/uploads/photo_<hex>.webp → 缩略图 /dream/uploads/photo_<hex>_t.webp
 * - 内置相册图（/dream/images/dream/**、/dream/images/academy/**）直接使用原图
 * 未匹配的地址返回 null，调用方回退到原图。
 */
const UPLOAD_RE = /^\/dream\/uploads\/photo_([0-9a-f]+)\.webp$/i;

export function photoThumbUrl(url: string): string | null {
  if (!url) return null;
  const m = url.match(UPLOAD_RE);
  if (m) return `/dream/uploads/photo_${m[1]}_t.webp`;
  return null;
}

export function formatAlbumDate(value?: string): string {
  if (!value) return "";
  const s = value.replace("T", " ");
  return s.slice(0, 16);
}
