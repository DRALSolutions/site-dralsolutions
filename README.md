# DRALSolutions — landing page

Landing page da DRALSolutions em Next.js (App Router), migrada do export estático
`dral-landing` (HTML + CSS + JS puro).

```bash
npm run dev     # http://localhost:3000
npm run build   # build de produção
```

## Estrutura

```
app/
  layout.tsx          fontes (next/font), metadata e flag .no-js → .js
  page.tsx            composição das seções (a ordem importa: pins do GSAP)
  globals.css         tokens de marca, reset, botões e links
  fonts.ts            Archivo, Bricolage Grotesque, Geist, Geist Mono
data/                 conteúdo (serviços, projetos, diferenciais, sobre, contatos, rodapé)
lib/                  gsap (registro único), motion, random, svg, sections (âncoras)
components/
  ui/                 ArrowIcon, ButtonLink, RevealTitle
  motion/             ScrollTriggerRefresh (recalcula após fontes/mídia)
  layout/navbar/      Navbar + navbar.css
  layout/footer/      Footer, SocialLinks, useWordmarkReveal + footer.css
  sections/hero/      Hero, useHandMask (WebGL), useHeroTransition + circuit.ts, …
  sections/services/  Services, ServiceItem, ServiceIcon
  sections/projects/  Projects, CaseStudy, Laptop, model.ts (poses),
                      useProjectsScroll (GSAP), useLaptopRenderer (Three.js)
  sections/why/       Why
  sections/about/     About, Founders, sketchnet.ts
  sections/cta/       Cta, ctaNetwork.ts
public/assets/        vídeo, logos, mockups, modelo 3D, fotos dos fundadores
```

Cada seção é um componente client com o seu CSS ao lado. As animações rodam em
`useGSAP` (limpeza automática); a ponte `window.DRALProjects` virou o modelo de
poses compartilhado em `sections/projects/model.ts`.

## Pendências

- Contatos reais (orçamento, e-mail, WhatsApp, LinkedIn) em `data/site.ts`.
- Links reais dos cases em `data/projects.ts`.
- Fotos, nomes e cargos dos fundadores em `data/about.ts` / `public/assets/founders/`.
- Páginas de Política de Privacidade e Termos de Uso.
- Comprimir `public/assets/models/dral-notebook.glb` (13 MB), ex.: gltf-transform + meshopt.
