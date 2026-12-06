import type { Metadata } from "next";
import Room from "@/components/Room";
import { person, rooms } from "@/data/site";
import "@/styles/room-monitor.css";

export const metadata: Metadata = {
  title: `${rooms["web-developer"].meta} — ${person.name}`,
  description: rooms["web-developer"].intro,
};

export default function Page() {
  return <Room slug="web-developer" />;
}
