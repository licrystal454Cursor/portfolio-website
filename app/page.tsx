import { Terminal } from "@/components/Terminal";
import { getSiteProps } from "@/lib/site";

export default function Home() {
  return <Terminal {...getSiteProps()} />;
}
