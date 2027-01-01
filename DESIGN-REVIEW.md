# Dev Satya visual and functional review

## Findings and changes

| Area | Finding in the previous build | Redesign |
| --- | --- | --- |
| Navigation and opening | A timed logo overlay concealed the site while the separate mobile menu appeared abruptly. | The authentic brand mark now anchors the hero. The disclosure menu has staggered entrances, Escape support and reduced-motion handling. |
| Hero | The photo cards, coin and pedestal made a rotating product display. The same photos were used further down the page. | A complete three-dimensional hall frames the extruded brand shapes. Scroll drives a camera move through the hall. A PBR lighting rig, beveled architecture, reflective stone floor and metallic materials give each plane a distinct response to light. |
| Event band and audience | The band repeated categories and the pair of photos had identical weight. | Two editorial rows explain the planner and worker paths and lead directly to the corresponding forms. |
| Services | Eight identical photo cards repeated images and encouraged scanning decoration instead of comparing roles. | A text-led service index supports comparison on desktop and expandable service information on phones. Each service still prefills the enquiry. |
| About | The logo and four equal headings read as a generic company profile. The homepage reused a generated team image. | The original identifying asset has a dedicated editorial spread beside the company’s verified location and working practices. |
| Home and gallery | The gallery repeated the homepage’s 3D component, followed by ten similarly sized cards and then stand-alone published items. | One large viewing surface supports drag, arrows, filters, video and fullscreen review. Published media has priority when available. Illustrations carry their own label. |
| Service coverage | A tilted map panel and a tile grid competed for attention. | The map and city index work together. The map markers and city links both route to a city-prefilled enquiry. |
| Process and FAQ | Repetitive process cards and generic copy used space without adding guidance. | The process is a numbered list beside its audience controls. The FAQ keeps disclosure controls and a split editorial rhythm. |
| Enquiry and recruitment | The top banners were oversized, and validation changed state without consistently focusing the first field. | Compact page titles, a clearer step rail and input-level error associations preserve the form schema and storage flow. |
| Opportunities, contact and legal | These pages inherited identical banners and generic panels. | Shared page titles now use a typographic column layout. Contact and coverage use asymmetric columns. Opportunity filters and legal copy retain straightforward reading order. |
| Admin | A separate business tool inherited decorative site styling. | The restrained form and table treatment keeps admin operations readable. Authentication, publishing, status changes, assignments and CSV export remain server-side. |
| Footer and transitions | Repeated brand copy and abrupt route changes made the experience feel assembled from separate screens. | The footer prioritizes actual routes and contact information. A short GSAP transition connects public screens while honoring reduced motion and native link behaviors. |

## Reference study

The implemented components use original code and the existing React, GSAP and Three.js stack.

- Tenfo Materialize 3D informed the beveled metal treatment and reflected highlights on the mark. [Tenfo Studio](https://tenfo.design/studio/)
- ReactDrops Enamel Badge and Depth Field informed the separated navy enamel and brass layers and the camera depth. [ReactDrops](https://reactdrops.dev/components)
- Animmaster Lib’s scroll and page-transition categories informed the scroll-linked camera and timed route cover. [Animmaster Lib](https://animmasterlib.dev/)
- Aceternity’s carousel informed the gallery’s expandable media, and the navigation references informed the sticky disclosure structure. [Apple Cards Carousel](https://ui.aceternity.com/components/apple-cards-carousel) · [Aceternity navigation](https://ui.aceternity.com/navbar)
- Skiper’s drag-and-scroll and Dynamic Island patterns informed the gesture surface and compact contact disclosure. [Skiper UI](https://skiper-ui.com/)
- React Bits informed the staggered mobile menu and its compact movement rhythm. [React Bits](https://www.reactbits.dev/)

## Asset provenance

The original Dev Satya JPEG is byte-for-byte identical to the supplied file. The 3D monogram is traced from its navy and gold artwork. The complete logo, including its inscriptions, is displayed on the About page and in the footer. The earlier event illustrations remain labeled. Authentic event photos and videos can be published through the existing gallery administration flow.

