/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ELEMENTS, RARITIES } from "@/constants/rarities";
import { useDraftListings } from "@/hooks/useDraftListings";

const schema = z.object({
  title: z.string().min(3).max(60),
  description: z.string().min(12).max(240),
  priceEth: z.string().regex(/^(\d+)(\.\d{1,4})?$/),
  rarity: z.enum(RARITIES),
  element: z.enum(ELEMENTS),
  attack: z.number().min(1).max(100),
  defense: z.number().min(1).max(100),
  speed: z.number().min(1).max(100),
  condition: z.string().min(3).max(40),
  image: z.any(),
});

type FormValues = z.infer<typeof schema>;

export function DraftListingForm() {
  const { createDraft } = useDraftListings();
  const [successId, setSuccessId] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      priceEth: "0.025",
      rarity: "RARE",
      element: "Fire",
      attack: 70,
      defense: 65,
      speed: 60,
      condition: "Near Mint",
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

  async function onSubmit(values: FormValues) {
    const file = values.image?.[0] as File | undefined;
    if (!file) {
      form.setError("image", { message: "Selecciona una foto de la carta." });
      return;
    }
    if (file.size > 2_000_000) {
      form.setError("image", { message: "Usa una imagen menor a 2MB para este MVP." });
      return;
    }

    const image = await fileToDataUrl(file);
    const record = createDraft({
      title: values.title,
      description: values.description,
      image,
      priceEth: values.priceEth,
      rarity: values.rarity,
      element: values.element,
      attack: values.attack,
      defense: values.defense,
      speed: values.speed,
      condition: values.condition,
    });

    setSuccessId(record.id);
    form.reset({ ...values, title: "", description: "", image: undefined });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <form onSubmit={form.handleSubmit(onSubmit)} className="surface-panel rounded-3xl p-6">
        <h2 className="text-2xl text-white">Crear publicación</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Nombre"><input {...form.register("title")} className={inputClass} /></Field>
          <Field label="Precio ETH"><input {...form.register("priceEth")} className={inputClass} /></Field>
          <Field label="Rarity"><select {...form.register("rarity")} className={inputClass}>{RARITIES.map((value)=><option key={value}>{value}</option>)}</select></Field>
          <Field label="Elemento"><select {...form.register("element")} className={inputClass}>{ELEMENTS.map((value)=><option key={value}>{value}</option>)}</select></Field>
          <Field label="Attack"><input type="number" {...form.register("attack", { valueAsNumber: true })} className={inputClass} /></Field>
          <Field label="Defense"><input type="number" {...form.register("defense", { valueAsNumber: true })} className={inputClass} /></Field>
          <Field label="Speed"><input type="number" {...form.register("speed", { valueAsNumber: true })} className={inputClass} /></Field>
          <Field label="Condición"><input {...form.register("condition")} className={inputClass} /></Field>
          <Field label="Foto" className="sm:col-span-2"><input type="file" accept="image/*" {...form.register("image")} className={inputClass} /></Field>
          <Field label="Descripción" className="sm:col-span-2"><textarea {...form.register("description")} className={`${inputClass} min-h-28`} /></Field>
        </div>

        <p className="mt-4 text-sm text-error">{typeof imageError === "string" ? imageError : ""}</p>
        {successId ? (
          <p className="mt-4 text-sm text-success">
            Borrador creado. <Link href={`/card/${successId}`} className="font-semibold underline">Ver detalle</Link>
          </p>
        ) : null}
        <button className="mt-6 rounded-full bg-accent-gold px-6 py-3 text-sm font-semibold text-bg-primary transition hover:bg-accent-gold-light">
          Crear borrador de listing
        </button>
      </form>

      <div className="surface-panel rounded-3xl p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-gold-light/80">Preview</p>
        <div className="mt-5 overflow-hidden rounded-[1.5rem] border border-border bg-black/30">
          {previewUrl ? <img src={previewUrl} alt="preview" className="h-80 w-full object-cover" /> : <div className="flex h-80 items-center justify-center text-text-secondary">Sube una foto para verla aquí.</div>}
        </div>
        <div className="mt-5 space-y-2">
          <h3 className="font-display text-2xl text-white">{watched.title || "Tu carta personalizada"}</h3>
          <p className="text-sm text-text-secondary">{watched.description || "Describe la carta, edición, estado y por qué es especial."}</p>
          <p className="pt-2 font-mono text-accent-gold-light">{watched.priceEth || "0.00"} ETH</p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`flex flex-col gap-2 text-sm text-text-secondary ${className ?? ""}`}><span>{label}</span>{children}</label>;
}

const inputClass = "rounded-2xl border border-border bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-accent-gold/50";

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.readAsDataURL(file);
  });
}
