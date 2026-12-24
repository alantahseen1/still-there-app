import { siFacebook, siGoogle, siReddit, siViber, siWhatsapp, siX } from 'simple-icons';

const logos: Record<string, { path: string; hex: string }> = {
  reddit: siReddit,
  x: siX,
  facebook: siFacebook,
  whatsapp: siWhatsapp,
  viber: siViber,
  google: siGoogle,
};
const other = { path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-5 11.500a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm5 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3zm5 0a1.500 1.500 0 1 1 0-3 1.500 1.500 0 0 1 0 3z', hex: '5f7479' };

/** A site's logo in its own color. The name is always written beside it, so screen readers skip this. */
export function Logo({ service }: { service: string }) {
  // Instagram's real logo has many colors, so it is a picture.
  if (service === 'instagram') return <img src="./instagram.svg" alt="" className="size-9 shrink-0" />;
  const { path, hex } = logos[service] ?? other;
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-line" style={{ backgroundColor: `#${hex}` }} aria-hidden="true">
      <svg viewBox="0 0 24 24" className="size-5" fill="#fff"><path d={path} /></svg>
    </span>
  );
}
