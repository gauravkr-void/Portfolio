# ASSETS.md

Origin and licence inventory for every asset in this repository.

| Asset | Location | Origin | Licence |
| --- | --- | --- | --- |
| Lattice Core, rings, nucleus | `src/components/canvas/Core.tsx` | Original procedural geometry (`IcosahedronGeometry`, `EdgesGeometry`, `InstancedMesh`, `TorusGeometry`) | Project code (MIT / author-owned) |
| Observation Chamber & Layer Stack | `src/components/canvas/LayerStack.tsx` | Original procedural geometry (`RoundedBox`, `MeshReflectorMaterial`, Drei `Text`) | Project code |
| Skills Universe shells & nodes | `src/components/canvas/SkillsUniverse.tsx` | Original procedural geometry (`TorusGeometry`, `OctahedronGeometry`, Drei `Text`) | Project code |
| Hangar & Project sculptures | `src/components/canvas/Hangar.tsx`, `ProjectModule.tsx` | Original procedural geometry (`RoundedBox`, `OctahedronGeometry`, `TorusGeometry`, `gridHelper`) | Project code |
| Journey waypoint corridor | `src/components/canvas/Journey.tsx` | Original procedural geometry (`TorusGeometry`, `CylinderGeometry`) | Project code |
| Signal Antenna Array | `src/components/canvas/Antenna.tsx` | Original procedural geometry (`LatheGeometry`, `CylinderGeometry`, `RingGeometry`) | Project code |
| Lighting environment | `src/components/canvas/Environment.tsx` | Procedural `Lightformer` rig inside Drei `<Environment>` (no external HDRI download) | Project code |
| Particle field | `src/components/canvas/Particles.tsx` | Procedural `BufferGeometry` points | Project code |
| Profile portrait | `public/profile.jpg` | Uploaded and owned by Gaurav Kumar (cropped to 720×720) | Author-owned |
| Resume PDF placeholder | `public/resume.pdf` | Minimal generated PDF placeholder (replace before sharing) | Author-owned |
| Favicon | `public/favicon.svg` | Original minimal SVG mark | Project code |
| Fonts (`Inter Tight`, `Inter`, `JetBrains Mono`) | `src/app/layout.tsx` | Self-hosted via `next/font/google` at build time | SIL Open Font License 1.1 |
| UI Icons | `lucide-react` | Open-source icon primitives | ISC |
| Chapter menu thumbnails | `src/components/ui/Menu.tsx` | Original inline SVG schematics | Project code |

No copyrighted vendor logos, external GLB models, or unlicensed textures are used.
