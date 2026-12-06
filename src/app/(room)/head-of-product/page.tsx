import type { Metadata } from "next";
import Room from "@/components/Room";
import { person, rooms } from "@/data/site";
import "@/styles/room-monitor.css";

export const metadata: Metadata = {
  title: `${rooms["head-of-product"].meta} — ${person.name}`,
  description: rooms["head-of-product"].intro,
};

export default function Page() {
  return <Room slug="head-of-product" />;
}
