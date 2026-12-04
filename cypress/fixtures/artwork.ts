import Artwork from "@/types/ArtworkInterface";

type CypressArtwork = Omit<Artwork, "img">;

const artwork: CypressArtwork[] = [
  { id: "huhtikuu", category: "painting" },
  { id: "lida", category: "painting" },
  { id: "milo", category: "painting" },
  { id: "jouni", category: "painting" },
  { id: "soittaja", category: "painting" },
  { id: "visionbakers_bay", category: "digital" },
  { id: "oracle", category: "digital" },
  { id: "bringo", category: "digital" },
  { id: "explorer", category: "digital" },
  { id: "laezel", category: "drawing" },
  { id: "shadowheart", category: "drawing" },
  { id: "tyrion", category: "drawing" },
  { id: "geralt", category: "drawing" },
  { id: "erik_head", category: "drawing" },
  { id: "bhutan_lady", category: "drawing" },
];

export default artwork;
