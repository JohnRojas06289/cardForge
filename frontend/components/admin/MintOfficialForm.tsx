"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ELEMENTS, RARITIES } from "@/constants/rarities";
import { useAdmin } from "@/hooks/useAdmin";
import { useIPFS } from "@/hooks/useIPFS";
import { useAccount } from "wagmi";
import { RarityString } from "@/hooks/useCardForgeNFT";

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

export function MintOfficialForm() {
  const { address } = useAccount();
  const { mintOfficialCard, isLoading: isMinting } = useAdmin();
  const { uploadImage, uploadMetadata, isUploading } = useIPFS();
  
  const [txHash, setTxHash] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      rarity: "LEGENDARY",
      element: "Light",
      attack: 100,
      defense: 100,
      speed: 100,
    },
  });

  const imageError = form.formState.errors.image?.message;

  async function onSubmit(values: FormValues) {
    if (!address) {
      setErrorMessage("Por favor, conecta tu wallet primero.");
      return;
    }
    
    const file = values.image?.[0] as File | undefined;
    if (!file) {
      form.setError("image", { message: "Selecciona una foto de la carta." });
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

      // 3. Mint Official NFT to the admin's address
      const attributes = {
        name: values.name,
        rarity: values.rarity as RarityString,
        attack: values.attack,
        defense: values.defense,
        speed: values.speed,
        element: values.element,
        isOfficialSet: true,
        creator: address,
        mintedAt: Math.floor(Date.now() / 1000),
      };

      const hash = await mintOfficialCard(address, metadataUrl, attributes);
      setTxHash(hash);
      form.reset({ ...values, name: "", description: "", image: undefined });
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error?.message || "Ocurrió un error al crear la carta oficial.");
    }
  }

  const isWorking = isUploading || isMinting;

  return (
    <div className="surface-panel rounded-3xl p-6">
      <h2 className="text-2xl text-white">Mint Oficial</h2>
      <p className="mt-3 text-sm leading-7 text-text-secondary">Crear cartas oficiales del sistema. No requiere pago de fee.</p>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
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
        
        {errorMessage && (
          <p className="mt-4 text-sm text-error">{errorMessage}</p>
        )}
        {txHash && (
          <p className="mt-4 text-sm text-success break-all">
            ¡Carta oficial creada exitosamente! <br/>
            Tx Hash: {txHash}
          </p>
        )}

        <button 
          disabled={isWorking || !address} 
          className="mt-6 rounded-full bg-accent-gold px-6 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? "Subiendo a IPFS..." : isMinting ? "Minteando en Blockchain..." : "Mintear Carta Oficial"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`flex flex-col gap-2 text-sm text-text-secondary ${className ?? ""}`}><span>{label}</span>{children}</label>;
}

const inputClass = "rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-accent-gold/50";
