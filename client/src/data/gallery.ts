/** Fotos da galeria, uma por torneio (a mais antiga primeiro). */
export interface GalleryImage {
  id: number;
  month: string;
  year: number;
  url: string;
  description: string;
}

export const galleryImages: GalleryImage[] = [
  {
    id: 1,
    month: "Janeiro",
    year: 2026,
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310419663029555026/KkG9CmMFx3FsZmCnqMBDyE/janeiro_8951d5d4.jpeg",
    description: "Torneio de Janeiro - O início de uma lenda!",
  },
  {
    id: 2,
    month: "Fevereiro",
    year: 2026,
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310419663029555026/KkG9CmMFx3FsZmCnqMBDyE/fevereiro_39818cc8.jpg",
    description: "Torneio de Fevereiro - Momento épico do campeonato!",
  },
  {
    id: 3,
    month: "Março",
    year: 2026,
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310419663029555026/KkG9CmMFx3FsZmCnqMBDyE/marco_b5d05b45.jpg",
    description: "Torneio de Março - Farinha reina supremo!",
  },
  {
    id: 4,
    month: "Abril",
    year: 2026,
    url: "/manus-storage/3_386f3605.jpg",
    description: "Torneio de Abril - O grupo todo reunido!",
  },
  {
    id: 5,
    month: "Maio",
    year: 2026,
    url: "/maio-galeria.jpeg",
    description: "Torneio de Maio - Robertinho retorna ao topo!",
  },
  {
    id: 6,
    month: "Junho",
    year: 2026,
    url: "/manus-storage/foto-galeria_62f9a068.jpeg",
    description: "Torneio de Junho - Robertinho mantém a coroa!",
  },
  {
    id: 7,
    month: "Julho",
    year: 2026,
    url: "/manus-storage/Foto-galeria_6624c2ff.jpg",
    description: "Torneio de Julho - Xulze conquista o título!",
  },
  {
    id: 8,
    month: "Agosto",
    year: 2026,
    url: "/manus-storage/agosto-2026-galeria_6ae7a301.jpeg",
    description: "Torneio de Agosto - Robertinho vence mais uma!",
  },
  {
    id: 9,
    month: "Setembro",
    year: 2026,
    url: "/manus-storage/foto-galeria_be9c89fe.jpeg",
    description: "Torneio de Setembro - Will levanta o troféu!",
  },
  {
    id: 10,
    month: "Outubro",
    year: 2026,
    url: "/manus-storage/galeria-outubro_39a7287d.jpeg",
    description: "Torneio de Outubro - Stenio conquista o título!",
  },
  {
    id: 11,
    month: "Novembro",
    year: 2026,
    url: "/manus-storage/galeria-novembro.jpeg",
    description: "Torneio de Novembro - Moa invicto, 5 vitórias em 5 rodadas!",
  },
  {
    id: 12,
    month: "Dezembro",
    year: 2026,
    url: "/manus-storage/galeria-dezembro.jpeg",
    description: "Torneio de Dezembro - Hovelha invicto, 4 vitórias em 4 rodadas!",
  },
];
