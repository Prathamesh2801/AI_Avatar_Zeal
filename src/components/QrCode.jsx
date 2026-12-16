import { QRCodeSVG } from "qrcode.react";

/**
 * The guest's result page as a QR code. Size it with `className`.
 * Dark on light with a quiet zone (marginSize): phone cameras need both.
 */
export default function QrCode({ url, className = "" }) {
  return (
    <QRCodeSVG
      value={url}
      marginSize={3}
      fgColor="var(--color-brand-bg)"
      bgColor="var(--color-brand-ink)"
      title="QR code: open your portrait"
      className={`shrink-0 rounded-[2cqmin] ${className}`}
    />
  );
}
