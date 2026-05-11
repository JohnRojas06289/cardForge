import { useState } from "react";
import { CardMetadata } from "../types/card";

export function useIPFS() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const uploadImage = async (file: File): Promise<string> => {
    setIsUploading(true);
    setError(null);
    try {
      const jwt = process.env.NEXT_PUBLIC_PINATA_JWT;
      if (!jwt) {
        console.warn("No Pinata JWT found. Using mock image URL.");
        await new Promise(r => setTimeout(r, 1000));
        return "https://placehold.co/600x800/1a1a24/d4af37.png?text=Local+Mock+Image";
      }

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to upload image to IPFS");

      const data = await res.json();
      return `ipfs://${data.IpfsHash}`;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  const uploadMetadata = async (metadata: CardMetadata): Promise<string> => {
    setIsUploading(true);
    setError(null);
    try {
      const jwt = process.env.NEXT_PUBLIC_PINATA_JWT;
      if (!jwt) {
        console.warn("No Pinata JWT found. Returning JSON as Data URI.");
        // We minify the JSON aggressively to avoid "calldata too large" errors on local nodes
        const minimalMetadata = {
          name: metadata.name.substring(0, 20),
          description: "Local Mock",
          image: metadata.image,
          attributes: metadata.attributes,
        };
        const jsonString = JSON.stringify(minimalMetadata);
        return `data:application/json;charset=utf-8,${encodeURIComponent(jsonString)}`;
      }

      const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({
          pinataContent: metadata,
          pinataMetadata: {
            name: `CardForgeMetadata-${metadata.name}.json`,
          },
        }),
      });

      if (!res.ok) throw new Error("Failed to upload metadata to IPFS");

      const data = await res.json();
      return `ipfs://${data.IpfsHash}`;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    uploadImage,
    uploadMetadata,
    isUploading,
    error,
  };
}
