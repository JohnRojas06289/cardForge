"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ELEMENTS, RARITIES } from "@/constants/rarities";
import { useCardForgeNFT, RarityString } from "@/hooks/useCardForgeNFT";
import { useIPFS } from "@/hooks/useIPFS";
import { useAccount } from "wagmi";
import { formatEther } from "viem";

const schema = z.object({
  name: z.string().min(3).max(60),
  description: z.string().min(12).max(240),
  rarity: z.enum([RARITIES[0], ...RARITIES.slice(1)]),
  element: z.enum([ELEMENTS[0], ...ELEMENTS.slice(1)]),
  attack: z.number().min(1).max(100),
  defense: z.number().min(1).max(100),
  speed: z.number().min(1).max(100),
  image: z.any(),
});

type FormValues = z.infer<typeof schema>;

export function MintForm() {
  const { address } = useAccount();
  const { mintUserCard, mintFee, isLoading: isMinting } = useCardForgeNFT();
  const { uploadImage, uploadMetadata, isUploading } = useIPFS();
  
  const [fee, setFee] = useState<bigint | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      rarity: "RARE",
      element: "Fire",
      attack: 70,
      defense: 65,
      speed: 60,
    },
  });

  const watched = useWatch({ control: form.control });
  const imageValue = useWatch({ control: form.control, name: "image" });
  const imageFile = imageValue?.[0] as File | undefined;
  const imageError = form.formState.errors.image?.message;

  const previewUrl = useMemo(() => {
    return imageFile ? URL.createObjectURL(imageFile) : "";
  }, [imageFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    mintFee().then(setFee).catch(console.error);
  }, [mintFee]);

  async function onSubmit(values: FormValues) {
    if (!address) {
      setErrorMessage("Por favor, conecta tu wallet primero.");
      return;
    }
    if (fee === null) {
      setErrorMessage("No se pudo obtener el fee de minteo.");
      return;
    }
    
    const file = values.image?.[0] as File | undefined;
    if (!file) {
      form.setError("image", { message: "Selecciona una foto de la carta." });
      return;
    }
    if (file.size > 2_000_000) {
      form.setError("image", { message: "Usa una imagen menor a 2MB para este MVP." });
      return;
    }

    setErrorMessage(null);
    setTxHash(null);

    try {
      // 1. Upload image to IPFS
      const imageUrl = await uploadImage(file);

      // 2. Upload metadata to IPFS
      const metadata = {
        name: values.name,
        description: values.description,
        image: imageUrl,
        attributes: [
          { trait_type: "Rarity", value: values.rarity },
          { trait_type: "Element", value: values.element },
          { trait_type: "Attack", value: values.attack },
          { trait_type: "Defense", value: values.defense },
          { trait_type: "Speed", value: values.speed },
        ],
      };
      const metadataUrl = await uploadMetadata(metadata);

      // 3. Mint NFT
      const attributes = {
        name: values.name,
        rarity: values.rarity as RarityString,
        attack: values.attack,
        defense: values.defense,
        speed: values.speed,
        element: values.element,
        isOfficialSet: false,
        creator: address,
        mintedAt: Math.floor(Date.now() / 1000),
      };

      const hash = await mintUserCard(metadataUrl, attributes, fee);
      setTxHash(hash);
      form.reset({ ...values, name: "", description: "", image: undefined });
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.message || "Ocurrió un error al crear la carta. ¿Rechazaste la transacción?");
    }
  }

  const isWorking = isUploading || isMinting;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <form onSubmit={form.handleSubmit(onSubmit)} className="surface-panel rounded-3xl p-6">
        <h2 className="text-2xl text-white">Forgar NFT</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Nombre"><input {...form.register("name")} className={inputClass} disabled={isWorking} /></Field>
          <Field label="Rarity"><select {...form.register("rarity")} className={inputClass} disabled={isWorking}>{RARITIES.map((value)=><option key={value}>{value}</option>)}</select></Field>
          <Field label="Elemento"><select {...form.register("element")} className={inputClass} disabled={isWorking}>{ELEMENTS.map((value)=><option key={value}>{value}</option>)}</select></Field>
          <Field label="Attack"><input type="number" {...form.register("attack", { valueAsNumber: true })} className={inputClass} disabled={isWorking} /></Field>
          <Field label="Defense"><input type="number" {...form.register("defense", { valueAsNumber: true })} className={inputClass} disabled={isWorking} /></Field>
          <Field label="Speed"><input type="number" {...form.register("speed", { valueAsNumber: true })} className={inputClass} disabled={isWorking} /></Field>
          <Field label="Foto" className="sm:col-span-2"><input type="file" accept="image/*" {...form.register("image")} className={inputClass} disabled={isWorking} /></Field>
          <Field label="Descripción" className="sm:col-span-2"><textarea {...form.register("description")} className={`${inputClass} min-h-28`} disabled={isWorking} /></Field>
        </div>

        <p className="mt-4 text-sm text-error">{typeof imageError === "string" ? imageError : ""}</p>
        
        {fee !== null && (
           <p className="mt-4 text-sm text-text-secondary">Fee de minteo: {formatEther(fee)} ETH</p>
        )}

        {errorMessage && (
          <p className="mt-4 text-sm text-error">{errorMessage}</p>
        )}
        {txHash && (
          <p className="mt-4 text-sm text-success break-all">
            ¡Carta forgada exitosamente! <br/>
            Tx Hash: {txHash}
          </p>
        )}

        {!address && (
          <p className="mt-4 text-sm text-error">Por favor conecta tu wallet arriba para forgar la carta.</p>
        )}

        <button 
          disabled={isWorking || fee === null || !address} 
          className="mt-6 rounded-full bg-accent-gold px-6 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? "Subiendo a IPFS..." : isMinting ? "Minteando en Blockchain..." : "Forgar Carta"}
        </button>
      </form>

      <div className="surface-panel rounded-3xl p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-gold-light/80">Preview</p>
        <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-border bg-black/30">
          {previewUrl ? <img src={previewUrl} alt="preview" className="h-80 w-full object-cover" /> : <div className="flex h-80 items-center justify-center text-text-secondary">Sube una foto para verla aquí.</div>}
        </div>
        <div className="mt-5 space-y-2">
          <h3 className="font-display text-2xl text-white">{watched.name || "Tu carta personalizada"}</h3>
          <p className="text-sm text-text-secondary">{watched.description || "Describe la carta, edición, estado y por qué es especial."}</p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`flex flex-col gap-2 text-sm text-text-secondary ${className ?? ""}`}><span>{label}</span>{children}</label>;
}

const inputClass = "rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-accent-gold/50";
