import type { Metadata } from "next";
import Room from "@/components/Room";
import { person, rooms } from "@/data/site";
import "@/styles/room-monitor.css";

export const metadata: Metadata = {
  title: `${rooms["ai-platform"].meta} — ${person.name}`,
  description: rooms["ai-platform"].intro,
};

export default function Page() {
  return <Room slug="ai-platform" />;
}
