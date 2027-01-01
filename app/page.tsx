import Desk from "./Desk";
export default function Page() {
  return (
    <Desk
      groqAvailable={Boolean(process.env.GROQ_API_KEY?.trim())}
      geminiAvailable={Boolean(process.env.GEMINI_API_KEY?.trim())}
    />
  );
}
