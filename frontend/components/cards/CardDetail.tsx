import { CardArt } from "@/components/cards/CardArt";
import { ELEMENT_STYLES, RARITY_STYLES } from "@/constants/rarities";
import { cn, formatAddress, percentage } from "@/lib/utils";
import type { CardWithListing } from "@/types/card";
import { MarketControls } from "@/components/marketplace/MarketControls";

interface CardDetailProps {
  card: CardWithListing;
}

const statLabels = [
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "speed", label: "Speed" },
] as const;

export function CardDetail({ card }: CardDetailProps) {
  const rarityStyle = RARITY_STYLES[card.attributes.rarity];
  const elementStyle = ELEMENT_STYLES[card.attributes.element];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <CardArt card={card} className="min-h-[34rem]" />

      <div className="space-y-6">
        <div className="surface-panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em]",
                rarityStyle.badge,
              )}
            >
              {card.attributes.rarity}
            </span>
            <span className="rounded-full border border-border px-3 py-1 text-sm text-text-secondary">
              {card.source === "external" ? "Reference Feed" : card.source === "onchain" || card.source === "nft" ? "NFT On-Chain" : "Community Draft"}
            </span>
            {card.attributes.isOfficialSet && (
               <span className="rounded-full bg-accent-gold/20 text-accent-gold border border-accent-gold/30 px-3 py-1 text-sm">
                 Official Set
               </span>
            )}
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className={cn("text-2xl", elementStyle.tint)}>{elementStyle.icon}</span>
              <div>
                <h1 className="text-4xl text-white">{card.metadata.name}</h1>
                <p className="text-sm uppercase tracking-[0.25em] text-text-secondary">
                  {card.attributes.element} affinity
                </p>
              </div>
            </div>
            <p className="max-w-2xl text-base leading-7 text-text-secondary">
              {card.metadata.description}
            </p>
          </div>
        </div>

        <div className="surface-panel rounded-3xl p-6">
          <h2 className="text-2xl text-white">Atributos</h2>
          <div className="mt-6 space-y-5">
            {statLabels.map(({ key, label }) => {
              const value = card.attributes[key];
              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-sm">
                    <span className="text-text-secondary">{label}</span>
                    <span className="text-white">{value}/100</span>
                  </div>
                  <div className="stat-track h-3">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-gold to-accent-purple"
                      style={{ width: percentage(value) }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <InfoPanel title="Market">
            <InfoRow
              label={card.listing?.mode === "reference" ? "Referencia" : "Asking price"}
              value={card.listing?.priceLabel ?? "Sin precio"}
            />
            <InfoRow label="Fuente" value={card.collection?.game ?? "CardForge"} />
            <InfoRow label="Set" value={card.collection?.setName ?? "Community Upload"} />
            {card.listing?.sourceUrl ? (
              <a
                href={card.listing.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex text-sm font-semibold text-accent-gold-light transition hover:text-white"
              >
                Ver market source ↗
              </a>
            ) : null}
          </InfoPanel>

          <InfoPanel title="Card Data">
            <InfoRow label="Serie" value={card.collection?.setSeries ?? "—"} />
            <InfoRow label="HP" value={card.collection?.hp ?? "—"} />
            <InfoRow label="Artist" value={card.collection?.artist ?? "Community artist"} />
            <InfoRow label="Owner" value={formatAddress(card.owner)} />
          </InfoPanel>
        </div>

        {(card.source === "onchain" || card.source === "nft") && (
          <MarketControls card={card} />
        )}

        {card.collection?.attackName || card.collection?.attackText ? (
          <div className="surface-panel rounded-3xl p-6">
            <h2 className="text-2xl text-white">Signature move</h2>
            <p className="mt-4 text-lg font-semibold text-accent-gold-light">
              {card.collection.attackName ?? "Untitled move"}
            </p>
            <p className="mt-3 text-base leading-7 text-text-secondary">
              {card.collection.attackText ?? "Sin texto adicional."}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface InfoPanelProps {
  title: string;
  children: React.ReactNode;
}

function InfoPanel({ title, children }: InfoPanelProps) {
  return (
    <div className="surface-panel rounded-3xl p-6">
      <h2 className="text-2xl text-white">{title}</h2>
      <div className="mt-4 space-y-3 text-sm text-text-secondary">{children}</div>
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt>{label}</dt>
      <dd className="text-right text-white">{value}</dd>
    </div>
  );
}
