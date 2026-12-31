import type { SyntheticEvent } from "react";

interface UnitImageProps {
  image?: string;
  short: string;
  fallbackClassName?: string;
}

export default function UnitImage({ image, short, fallbackClassName }: UnitImageProps) {
  const hideBrokenImage = (event: SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.display = "none";
  };

  return <>
    <span className={fallbackClassName}>{short}</span>
    {image && <img src={image} alt="" loading="lazy" onError={hideBrokenImage} />}
  </>;
}
