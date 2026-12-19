import React, { useRef, useState } from "react";
import { MapPin, X } from "lucide-react";

// Fictional, read-only examples. Never send these IDs to member APIs.
const travelers = [
  { id: "demo-nila", name: "Nila Ahmed", city: "Dhaka", place: "Sreemangal", interest: "Photography", bio: "I like slow train rides, early walks through tea gardens and taking portraits in natural light." },
  { id: "demo-rafi", name: "Rafi Hasan", city: "Chattogram", place: "Bandarban", interest: "Hiking", bio: "A light backpack, a hill trail and a flask of tea are my idea of a perfect weekend." },
  { id: "demo-tasnim", name: "Tasnim Noor", city: "Sylhet", place: "Cox’s Bazar", interest: "Beach trips", bio: "I plan my coastal trips around morning walks on the beach and a fresh seafood lunch." },
  { id: "demo-sami", name: "Sami Rahman", city: "Barishal", place: "Tanguar Haor", interest: "River journeys", bio: "I sketch boats and riverside markets. My travel notebook always has room for another sunrise." },
  { id: "demo-megha", name: "Megha Das", city: "Rajshahi", place: "Sonargaon", interest: "Heritage", bio: "I spend weekends exploring old streets, terracotta buildings and the stories behind local crafts." },
  { id: "demo-fahim", name: "Fahim Islam", city: "Khulna", place: "Lawachara", interest: "Birdwatching", bio: "I carry binoculars on every forest walk and keep a list of the birds I hear along the way." },
];

function Portrait({ index, large = false }: { index: number; large?: boolean }) {
  return <span aria-hidden="true" className="block shrink-0 rounded-full bg-mist ring-1 ring-black/5"
    style={{
      width: large ? 112 : 40, height: large ? 112 : 40,
      backgroundImage: "url(/images/buddy-demos.webp)", backgroundSize: "300% 200%",
      backgroundPosition: (index % 3) * 50 + "% " + Math.floor(index / 3) * 100 + "%",
    }} />;
}

function DemoBadge() {
  return <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
    <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />Demo
  </span>;
}

export function DemoTravelers() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const current = travelers[index];
  return (
    <>
      {travelers.map((p, i) => (
        <button key={p.id} type="button" aria-haspopup="dialog"
          onClick={() => { select(i); dialog.current?.showModal(); }}
          className="min-w-0 flex items-center gap-2 p-2 rounded-xl bg-mist hover:bg-sky-100 text-left">
          <Portrait index={i} />
          <span className="min-w-0 flex flex-col">
            <span className="text-sm font-semibold leading-tight break-words">{p.name}</span>
            <DemoBadge />
          </span>
        </button>
      ))}
      <dialog ref={dialog} className="tb-dialog text-center" aria-labelledby="demo-traveler">
        <button type="button" aria-label="Close demo profile" className="absolute top-2 right-2 grid place-items-center"
          onClick={() => dialog.current?.close()}><X size={20} /></button>
        <div className="flex flex-col items-center gap-2">
          <Portrait index={index} large />
          <DemoBadge />
          <h2 id="demo-traveler" className="text-xl font-bold">{current.name}</h2>
          <p className="flex items-center gap-1 text-sm text-slate-600"><MapPin size={16} />{current.city}, Bangladesh</p>
          <p className="text-sm leading-relaxed my-2">{current.bio}</p>
          <div className="bg-mist rounded-xl p-3 w-full text-sm font-medium">{current.interest} · {current.place}</div>
          <p className="text-xs text-slate-600 mt-2">Fictional demo profile with an AI-generated portrait.</p>
        </div>
      </dialog>
    </>
  );
}
