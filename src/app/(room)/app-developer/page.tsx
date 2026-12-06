import type { Metadata } from "next";
import Room from "@/components/Room";
import { person, rooms } from "@/data/site";
import "@/styles/room-phone.css";

export const metadata: Metadata = {
  title: `${rooms["app-developer"].meta} — ${person.name}`,
  description: rooms["app-developer"].intro,
};

export default function Page() {
  return <Room slug="app-developer" />;
}
