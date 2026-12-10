import Image from "next/image";
import { projectUrl } from "@/data/projects";

type Props = { slug: string; name: string; screen: string };

/** Notebook em CSS 3D (fallback do modelo WebGL) com a tela do projeto. */
export function Laptop({ slug, name, screen }: Props) {
  return (
    <div className="lap-scene">
      <div className="lap-tilt">
        <div className="lap">
          <div className="lap__shadow" aria-hidden="true" />
          <div className="lap__base" aria-hidden="true">
            <div className="lap__deck">
              <span className="lap__grille lap__grille--l" />
              <span className="lap__keys" />
              <span className="lap__grille lap__grille--r" />
              <span className="lap__pad" />
            </div>
            <div className="lap__front"><span className="lap__notch" /></div>
            <div className="lap__side lap__side--l" />
            <div className="lap__side lap__side--r" />
            <div className="lap__bottom" />
          </div>
          <div className="lap__lid">
            <div className="lap__edge" aria-hidden="true" />
            <div className="lap__back" aria-hidden="true">
              <Image src="/assets/logo-symbol.png" alt="" width={894} height={780} sizes="80px" />
            </div>
            <div className="lap__bezel">
              <span className="lap__cam" aria-hidden="true" />
              <div className="lap__screen">
                <div className="scr">
                  <div className="scr__bar" aria-hidden="true">
                    <span className="scr__dots"><i /><i /><i /></span>
                    <span className="scr__url">{projectUrl(slug)}</span>
                  </div>
                  <div className="scr__view">
                    <Image src={screen} alt={`Tela demonstrativa do projeto ${name}`} width={1600} height={1000} />
                  </div>
                  <span className="scr__glare" aria-hidden="true" />
                </div>
              </div>
              <span className="lap__chin" aria-hidden="true">DRAL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
