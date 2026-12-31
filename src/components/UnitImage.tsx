import { useState, type SyntheticEvent } from "react";

interface UnitImageProps {
  image?: string;
  short: string;
  fallbackClassName?: string;
}

export default function UnitImage({ image, short, fallbackClassName }: UnitImageProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const handleImageError = (_event: SyntheticEvent<HTMLImageElement>) => {
    setImageFailed(true);
  };

  if (image && !imageFailed) {
    return <img src={image} alt="" loading="lazy" onError={handleImageError} />;
  }

  return <span className={fallbackClassName}>{short}</span>;
}
