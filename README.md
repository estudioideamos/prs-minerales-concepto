# PRS Minerales · Expedición mineral

Concepto navegable de rediseño para [PRS Minerales](https://prsminerales.com.ar/). La portada y las tres paradas recorren una caverna en primera persona. El sitio usa el logotipo original de PRS y toma sus azules y cian como acentos.

## Abrir el proyecto

Sitio estático en HTML, CSS y JavaScript. Servir la raíz del repositorio o abrir en [GitHub Pages](https://estudioideamos.github.io/prs-minerales-concepto/).

Usá los íconos de [arrows.svg](assets/arrows.svg) para todas las flechas de la interfaz.

- En escritorio, arrastrá para mirar y usá la rueda para acercar o alejar. Mayús + rueda desplaza la cámara a la parada siguiente o anterior. Podés hacer clic en una parada en la escena, usar W y S para caminar o A y D para desplazarte lateralmente. En móvil, arrastrá para mirar, pellizcá para acercar y tocá Cámara para mostrar los controles táctiles. Tocá el título de una parada para desplegar su ficha.
- Fuera del recorrido, [Lenis 1.3.32](https://github.com/darkroomengineering/lenis) suaviza la rueda. La barra se compacta al pie al desplazarse y vuelve arriba al llegar al inicio. Con movimiento reducido, el desplazamiento es nativo.
- Los botones de parada desplazan la cámara por el trayecto. El recorrido proyecta imágenes fotorrealistas en WebGL y aplica paralaje a las paredes, el piso y el techo. El polvo acompaña el giro y el avance. Con movimiento reducido, la cámara cambia de etapa en cuanto la escena está disponible. Hay una vista por escenas para navegadores sin WebGL.
- En la parada de Materiales podés examinar muestras de cuarzo, ultramar y antiespumantes, y abrir sus fichas en el catálogo.
- El catálogo incluye 35 fichas del [sitio original](https://prsminerales.com.ar/lista-de-materiales/), con búsqueda, filtros y consulta por WhatsApp.
- El formulario prepara un correo en la aplicación del visitante. El selector telefónico usa [International Telephone Input 29.5.0](https://github.com/jackocnr/intl-tel-input/tree/v29.5.0), alojado con el sitio, con Argentina (+54) como país inicial. El selector se carga al acercarse al formulario o al enfocarlo. El catálogo tiene una imagen pequeña con las banderas de sus nueve países, tomada del mismo paquete.

## Rendimiento

La portada prioriza la imagen visible y usa un recorte vertical en teléfonos. Las fotos se sirven en AVIF con respaldo en los formatos originales. Los fondos inferiores se activan al acercarse a la pantalla y las muestras usan la carga diferida del navegador.

El recorrido empieza por la escena de acceso y prepara la siguiente parada. El dibujo de WebGL se activa con el movimiento, la carga de una escena o el cambio de tamaño de la pantalla.

## Dirección visual

Las imágenes del recorrido se generaron con ImageGen integrado. Los paneles y las capas de fondo toman como referencia los patrones [Expandable Screen](https://www.cult-ui.com/docs/components/expandable-screen.md) y [Background Media](https://www.cult-ui.com/docs/components/bg-media.md) de Cult UI.

El botón principal del CTA del catálogo adapta en CSS el efecto de [Border Beam Button](https://www.cult-ui.com/docs/components/border-beam-button) de Cult UI. Un reflejo recorre el borde al pasar el cursor o enfocar el botón con el teclado.

En pantallas chicas, las paradas del recorrido se agrupan en una barra táctil que destaca la etapa activa. Los controles de cámara y las fichas se despliegan a pedido. La selección y la barra de avance toman como referencia [Halo Segmented](https://www.cult-ui.com/docs/components/halo-segmented) y [Halo Progress](https://www.cult-ui.com/docs/components/halo-progress) de Cult UI.

[Portada cian](assets/caverna-cian.jpg), a partir de la portada anterior. Prompt utilizado:

> Use case: lighting-weather. Edit this exact existing image. Keep its composition, frame proportions, point of view, walkable center-right trail, geological textures, every crystal shape and scale, dark wide open left area, shadow exposure and the high-detail photorealistic style. Change only the color grading of the scene: replace green mineral accents and green reflections on the crystals with natural icy blue and vivid restrained cyan, shift the opening and volumetric light to a neutral silver-blue. Use graphite, slate and midnight blue in shadows. Preserve silvery quartz, realistic refraction and naturally cool geological lighting. No text, no watermark, no brand or graphic elements.

Las tres escenas usan este prompt con la descripción específica de cada parada:

> Use case: stylized-concept. Produce one ultra-wide landscape 2.5:1 photoreal natural cave environment plate for first-person immersive website. From standing eye height, [scene]. The trail vanishing point is centered horizontally and close to the vertical center. Let the ground occupy the lower third. Extra horizontal field of view for looking around, with rich spatial detail toward both edges. Geological cinematic photography, hyperreal scanned textures, real-looking stone fissures, layered slate, granular ground, naturally imperfect mineral microfacets, convincing geological scale, physically based materials, caustics, ambient occlusion, blue-silver volumetric air and deep blacks. Dark dominant graphite with blue and cyan highlights, believable optical imperfections and high contrast. No interface, no signs, no text, no humans, no props, no collage.

- [Empresa](assets/recorrido-empresa.jpg). Near the threshold of a huge slate cave with first glass-clear and cyan quartz clusters, rocky passage straight ahead with cool air and soft daylight from an overhead cleft.
- [Materiales](assets/recorrido-materiales.jpg). Inside the largest chamber of the same slate cave, gigantic naturally transparent quartz pillars, smoky gray and icy azure crystals on both sides, walkable dark slate trail through the center, blue shafts of daylight and complex refraction through crystal facets.
- [Contacto](assets/recorrido-contacto.jpg). Farther inside the same slate cave, where the rocky passage leads toward a luminous vertical seam of soft cool daylight, smoky quartz with subtle blue reflections and clear crystals, darkness receding behind.

[Fondo de contacto](assets/contacto-cuarzo.jpg), generado con ImageGen integrado. Prompt utilizado:

> Use case: photorealistic-natural. Asset: wide 16:9 ultra-realistic cinematic macro photograph for the contact section of PRS Minerales' immersive charcoal and cyan industrial minerals website. A close geological cross-section of fine-grained midnight-black slate with several distinct large shattered and translucent smoky blue quartz facets, hairline cracks, intricate microscopic layering and a thin icy cyan rim of grazing reflected light. Art direction: the interesting lit quartz occupies the lower right two-thirds, mostly the right edge and bottom edge, with broad calm black-blue shadows upper left for copy overlay. Medium-contrast indigo graphite gradients and sparse cyan silver highlights, very dark overall yet the crystals should be recognizable and detailed. Natural mineral imperfections, world-class luxury editorial material photography, cool low-key directional studio light, realistic shadows, clean, dramatic and tangible. A tightly cropped rock specimen, not a landscape or cave, no text, no logos, no props, no graphics, no people.

[Fondo del CTA del catálogo](assets/cta-cristal.jpg), generado con ImageGen integrado. Prompt utilizado:

> Use case: stylized-concept. Asset: ultra-realistic cinematic landscape 16:9 website CTA background for PRS Minerales' graphite and icy cyan mineral expedition. Dark charcoal slate and a large striking natural cluster of smoky-clear quartz prisms on a rough slate formation on the far right. The several glasslike long tips and chipped faceted crystal surfaces must look truly photographed, with minute internal inclusions, sharply defined near surfaces, rich fractures, reflective silver details and directional white-cyan grazing light. One strong cool cyan-white light source beyond the right corner produces an elegant angular shaft grazing along crystal ridges, intense but naturally plausible concentrated turquoise edge reflections on the right and softly dissipating deep navy left. The left 45 percent remains dark charcoal shadow, open unobstructed low-texture space for white text. Low-eye editorial macro perspective on the specimen with cinematic geological depth. Fine mineral grain, photoreal optical refraction and accurate shadows; dramatic beauty on right without looking like a fantasy illustration. No words, no text, no logos, no marks, no water, no fixtures, no hands, no people, no symbols.

[Imagen de formulación industrial](assets/formulacion-industrial.jpg), generada con ImageGen integrado. Prompt utilizado:

> Use case: photorealistic-natural. Wide horizontal 16:9 premium industrial editorial photograph for PRS Minerales, visually connecting raw minerals to powder formulation. One coherent camera shot looking slightly downward at a dark graphite laboratory bench. In the foreground center-left, a real jagged smoky translucent quartz specimen on dark slate; beside it toward the center, shallow transparent round glass dishes hold a small mound of finely ground natural off-white mineral powder and a rich ultramarine-blue powdered pigment, their tiny particle texture visible. On the upper right a cropped dark navy nitrile gloved hand uses a clean small stainless steel sampling spatula above one dish. One modest soft-focused clear lab measuring beaker at the far right back for context. Natural scale and proportions. Art direction: palette of charcoal, ice-blue, navy and restrained cyan reflections, hard-grazing cool edge light and large soft key light, moody deep shadows, convincing glass refraction, fine tangible textures, dark quiet negative space toward the corners, photoreal high-end editorial laboratory photography. No dramatic colored liquid, no smoke, no mixing reaction, no flames, no prescription label, no typography, no graphics, no logos, no product packaging, no split panels. Calm serious industrial materials and chemistry, premium and credible rather than a science stock photograph.
## Imágenes del catálogo

Las muestras de [assets/materiales](assets/materiales) se generaron individualmente con ImageGen integrado y se exportaron desde los originales a WebP con transparencia en cuatro tamaños, de 128 a 448 px. El navegador selecciona la resolución según el tamaño en pantalla y la densidad de píxeles. Los minerales naturales se ilustran con cristales o fragmentos de roca. Los productos procesados se ilustran con muestras de laboratorio. Cada ficha conserva sus especificaciones como fuente para comparar productos.

Prompt base para las imágenes de mineral y de muestras procesadas:

> Use case: photorealistic-natural. One individually composed square cutout for an editorial industrial mineral catalog. Subject: [mineral specimen or industrial reference sample for this material]. Exceptionally high fidelity at the level of a cinematic realistic cavern cover: 100mm macro photography, sharp legible microtextures, tiny geological imperfections, dimensional hard and soft shadows, physically plausible translucency and refractive facets, dark saturated accents and icy cyan reflected rim light but truthful underlying colors. Make the visually interesting rock or material sample the hero, large centered silhouette occupying about 77–88 percent of frame with no clipped edges, distinguishable at a small thumbnail size. Isolated on a genuinely transparent alpha background, no checkered fake background, no floor or backdrop, no unrelated props, no people, no text, no logo, no typography, no labels, no border. Keep the shadow detail inside the object; elegant professional museum mineral macro quality.

Para los antiespumantes, el sujeto es una pequeña muestra de líquido color marfil sobre vidrio de reloj, con reflejos azules suaves.

| Imagen | Sujeto usado en el prompt |
| --- | --- |
| [talco-micro-ta-325](assets/materiales/talco-micro-ta-325.webp) | one rough sage-green talc mineral specimen, pale waxy foliated plates and fragments, split face catching pale cyan light. |
| [talco-micro-ta-600](assets/materiales/talco-micro-ta-600.webp) | one soft silver seafoam-green talc specimen, compact curved lamellar layers, asymmetric polished natural ridge, raw chipped underside. |
| [talco-mix-400](assets/materiales/talco-mix-400.webp) | one compact pair of pale green talc and honey-cream pyrophyllite mineral fragments, visible contrast between pearly flaky crystal textures. |
| [talco-pirofilita-sp-500](assets/materiales/talco-pirofilita-sp-500.webp) | one pyrophyllite mineral specimen with a fan of fine radiating pale gold and cream pearlescent blades on a dark gray host rock. |
| [talco-haicheng](assets/materiales/talco-haicheng.webp) | one white talc specimen as a luminous frost-white pearlescent mass of folded mineral sheets, slate matrix in lower edge. |
| [talco-extra-blanco-indio](assets/materiales/talco-extra-blanco-indio.webp) | one highly luminous ivory talc specimen with creamy iridescent natural cleavage sheets and a visibly dark fractured matrix. |
| [barita-blanca](assets/materiales/barita-blanca.webp) | one barite specimen of ivory and translucent icy white sharp tabular crystals, arranged as a vivid bladed rosette on a graphite-colored rock matrix. |
| [barita-pqf-200](assets/materiales/barita-pqf-200.webp) | one raw natural barite mineral crystal specimen, honey tinted translucent tabular plates, amber-gray veins and dark fractured base. |
| [bentonita-blanca](assets/materiales/bentonita-blanca.webp) | one small raw naturally cracked off-white and beige clay stone fragment, distinctive dry pottery-like bentonite fracture and several ragged plates. |
| [bentonita-sodica](assets/materiales/bentonita-sodica.webp) | one gray-beige clay fragment with eroded striated fracture, peeling clay layers with rich fine blue-gray and clay-brown flecks, dry bentonite reference. |
| [blanco-fijo](assets/materiales/blanco-fijo.webp) | one perfectly clean round glass watch dish placed at 35 degrees with a small pressed white industrial coating sample inside, strong cyan rim refraction and visible sample microtexture; discrete photographic material sample. |
| [caolin-jy-ck95](assets/materiales/caolin-jy-ck95.webp) | one rough dark-streaked ivory kaolin clay mineral specimen, angular chalky blocks with a striking blue-gray split and genuine clay texture, visual reference for processed kaolin. |
| [carbonato-calcio](assets/materiales/carbonato-calcio.webp) | one luminous clear and honey-tinted rhombohedral calcite crystal on a small graphite rock, precise cleavage edges and internal natural fractures, mineral reference for calcium carbonate. |
| [carbonato-bario](assets/materiales/carbonato-bario.webp) | one clean small square laboratory glass dish with an ivory-white pressed industrial material pellet, pronounced blue-silver refraction and one shallow crack through the compact, quality industrial sample. |
| [cuarzo-molido](assets/materiales/cuarzo-molido.webp) | one striking natural smoky-clear quartz cluster with glossy sharp semi-transparent prismatic crystals, icy blue edges and small transparent quartz fragments touching its base. |
| [arena-molida](assets/materiales/arena-molida.webp) | one rough sandstone fragment with thin alternating tan and pale gray sand layers and a weathered edge, accompanied by a few visible angular translucent sand grains. |
| [grafito-natural](assets/materiales/grafito-natural.webp) | one high-contrast raw graphite mineral specimen of silvery black glittering layered graphite flakes, deep natural fractures, blue-gray reflections and distinct metallic sheen. |
| [mica-blanca](assets/materiales/mica-blanca.webp) | one dramatic silver-clear muscovite mica specimen fanned into multiple broad stacked transparent cleavage sheets, champagne and cool silvery reflections on thin chipped edges. |
| [ferrites](assets/materiales/ferrites.webp) | one compact black slate sampling tile with six miniature vivid compressed dry oxide pigment sample blocks of different colors, oxide red, ochre, charcoal, earth brown, muted green and blue, irregular texture on their edges. |
| [oxido-hierro-r02](assets/materiales/oxido-hierro-r02.webp) | one rugged hematite-rich deep red and dark silver iron oxide ore specimen, branching rust-colored earthy veins, microcrystals, striking burgundy flakes and a dark matrix. |
| [oxido-hierro-micaceo](assets/materiales/oxido-hierro-micaceo.webp) | one lustrous gunmetal glittering specular hematite ore specimen, layers of dark lamellar iron-oxide flakes and bright silver angular facets under precise rim light. |
| [oxido-magnesio](assets/materiales/oxido-magnesio.webp) | one magnesite mineral reference specimen with pale honey and ivory crystalline rhombohedra and a few dark natural seams, gritty matrix and dramatic luminous edges. |
| [oxido-aluminio](assets/materiales/oxido-aluminio.webp) | one industrial alumina sample, stacked irregular high-purity white tabular ceramic grains and one larger angular fragment with precise sapphire-cyan rim light, ceramic matte and coarse natural grains, no gemstone. |
| [oxido-zinc](assets/materiales/oxido-zinc.webp) | one small fine zinc oxide coating sample on dark fractured ceramic swatch with matte cool-white surface, sharp black-white separation, icy rim light and tactile sandy edges. |
| [zirconio](assets/materiales/zirconio.webp) | one small natural zircon crystal with rich rosy amber-brown prismatic faces and natural inclusions, beside a small compact group of zircon sand grains on graphite rock. |
| [fosfato-zinc](assets/materiales/fosfato-zinc.webp) | one angular dark metal coupon with a thin matte gray crystalline phosphate surface treatment sample on its front face, framed by icy blue laboratory highlights and visible zinc phosphate microtexture. |
| [cromato-zinc](assets/materiales/cromato-zinc.webp) | one angular dark ceramic industrial pigment swatch with a thin vivid yellow-green coating like compressed pigment; dry granular imperfections in the chartreuse color, dark exposed fractured edges. |
| [estearato-zinc](assets/materiales/estearato-zinc.webp) | one small high-refraction glass sampling cup with one compact loose white industrial zinc stearate pellet, silky dry flaked surface and bright turquoise rim light; premium laboratory sample. |
| [polvo-zinc](assets/materiales/polvo-zinc.webp) | one tiny clear cylindrical sample vial with cap adjacent to the vial and smoky metallic silver-zinc granules visibly filling part of the vial, cool brushed metal reflections, no labeling. |
| [litopon-29](assets/materiales/litopon-29.webp) | one luminous off-white industrial pigment coating swatch on a small dark slate tile, chalky textured matte white surface and glossy icy blue light bouncing from the dark edges. |
| [ultramar-u456](assets/materiales/ultramar-u456.webp) | one dramatic compact chipped fragment of vivid cobalt-ultramarine blue artist pigment cake representing a dry industrial powder compressed for display, ultra-saturated blue flaky edges and vivid navy recesses. |
| [verde-cromo](assets/materiales/verde-cromo.webp) | one rich earthy forest-green pigment sample pressed on a broken dark ceramic swatch, sharply defined green pigment grains, some scattered green flakes with cyan key light. |
| [malaquita](assets/materiales/malaquita.webp) | one extraordinarily detailed natural malachite specimen with curved emerald and black concentric banding and botryoidal raw outer edge, half polished cut showing vibrant intricate veins. |
| [trioxido-antimonio](assets/materiales/trioxido-antimonio.webp) | one small laboratory watch glass with a high-contrast matte ivory synthetic sample compact and cool blue reflected edges; busy texture in the small compact, dark transparent rim and realistic industrial editorial presentation. |
