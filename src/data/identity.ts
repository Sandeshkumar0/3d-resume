const portraits = process.env.NEXT_PUBLIC_USE_PORTRAITS === "true";
export const identity = portraits
  ? {
      first: "/portraits/professional.webp",
      second: "/portraits/alternative.webp",
      description: "Professional portrait of Sandesh Kumar",
    }
  : {
      first: "/images/house.webp",
      second: "/images/1.webp",
      description: "Modern limestone villa at dusk",
    };
