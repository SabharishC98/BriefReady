import Desk from "./Desk";
export default function Page() {
  return <Desk geminiAvailable={Boolean(process.env.GEMINI_API_KEY?.trim())} />;
}
