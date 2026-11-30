import { useEffect, useRef, useState } from "react";
import { requestAssistantReply } from "./lib/ai";
import { handleDeviceAction } from "./lib/device-actions";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";

type Message = { id: number; role: "assistant" | "user"; text: string };
type OrbState = "idle" | "listening" | "thinking" | "speaking";

function Orb({ state, onClick }: { state: OrbState; onClick: () => void }) {
  return (
    <button className={`orb-stage orb-${state}`} onClick={onClick} aria-label={state === "listening" ? "Stop listening" : "Talk to Darapet"}>
      <span className="orb-aura" />
      <span className="orb-ring ring-one" />
      <span className="orb-ring ring-two" />
      <span className="orb-ring ring-three" />
      <span className="orb-core"><span className="orb-glint" /><span className="orb-core-inner" /></span>
      <span className="orb-spark spark-one" />
      <span className="orb-spark spark-two" />
      <span className="orb-spark spark-three" />
    </button>
  );
}

export default function App() {
  const [state, setState] = useState<OrbState>("idle");
  const [input, setInput] = useState("");
  const [lastReply, setLastReply] = useState("I'm Darapet. Tap the orb and let's talk.");
  const [messages, setMessages] = useState<Message[]>(() => {
    try { return JSON.parse(localStorage.getItem("darapet-messages") || "[]"); }
    catch { return []; }
  });
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState("");
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef<OrbState>("idle");

  useEffect(() => { localStorage.setItem("darapet-messages", JSON.stringify(messages)); }, [messages]);
  useEffect(() => { stateRef.current = state; }, [state]);

  function say(text: string) {
    if (muted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1.02;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.toLowerCase().startsWith("en-ng")) || voices.find(v => v.lang.toLowerCase().startsWith("en"));
    if (voice) utterance.voice = voice;
    utterance.onstart = () => setState("speaking");
    utterance.onend = () => setState("idle");
    utterance.onerror = () => setState("idle");
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(value: string) {
    const clean = value.trim();
    if (!clean || stateRef.current === "thinking") return;
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
    setInput("");
    setNotice("");
    setState("thinking");
    setLastReply("Give me a moment. I'm thinking...");
    const userMessage: Message = { id: Date.now(), role: "user", text: clean };
    const history = [...messages, userMessage];
    setMessages(history);
    try {
      const deviceAction = await handleDeviceAction(clean);
      if (deviceAction.handled) {
        const answer = deviceAction.message;
        setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", text: answer }]);
        setLastReply(answer);
        setState("idle");
        say(answer);
        return;
      }

      const result = await requestAssistantReply(history.slice(-12).map(m => ({ role: m.role, content: m.text })));
      const answer = result || "Your message has been saved on this device, but my AI brain is not connected yet. Connect the secure DARAPET AI service to enable live answers.";
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", text: answer }]);
      setLastReply(answer);
      setState("idle");
      say(answer);
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Connection error";
      const answer = `I couldn't reach my AI service. ${detail}`;
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", text: answer }]);
      setLastReply(answer);
      setState("idle");
      say(answer);
    }
  }

  function startListening() {
    if (stateRef.current === "listening") {
      recognitionRef.current?.stop();
      setState("idle");
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setNotice("Voice input isn't supported here. Type below or open this page in Chrome.");
      inputRef.current?.focus();
      return;
    }
    window.speechSynthesis?.cancel();
    const recognition = new SpeechRecognition();
    recognition.lang = "en-NG";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      setInput(transcript);
      const last = event.results[event.results.length - 1];
      if (last?.isFinal && transcript.trim()) {
        void sendMessage(transcript);
      }
    };
    recognition.onerror = () => {
      setState("idle");
      setNotice("Microphone unavailable. Check browser microphone permission.");
    };
    recognition.onend = () => {
      if (stateRef.current === "listening") setState("idle");
    };
    recognitionRef.current = recognition;
    try { recognition.start(); setState("listening"); setNotice(""); }
    catch { setState("idle"); setNotice("Couldn't start the microphone. Please try again."); }
  }

  function toggleSound() {
    if (!("speechSynthesis" in window)) {
      setNotice("Speech output isn't supported in this browser.");
      return;
    }
    if (!muted) window.speechSynthesis.cancel();
    setMuted(v => !v);
  }

  return (
    <main className="orb-only-app">
      <div className="orb-topline"><span className="brand-symbol">D</span><span>DARAPET <b>AI</b></span><i className="connection-light" /></div>
      <section className="orb-experience">
        <div className="orb-heading">YOUR PERSONAL AI</div>
        <Orb state={state} onClick={startListening} />
        <div className={`orb-status status-${state}`}>
          {state === "idle" && "READY WHEN YOU ARE"}
          {state === "listening" && "I'M LISTENING"}
          {state === "thinking" && "LET ME THINK"}
          {state === "speaking" && "I'M SPEAKING"}
        </div>
        <p className="orb-reply" aria-live="polite">{lastReply}</p>
        <div className="orb-controls">
          <button className={`orb-mic-button ${state === "listening" ? "active" : ""}`} onClick={startListening} aria-label={state === "listening" ? "Stop listening" : "Start voice conversation"}>
            {state === "listening" ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <button className="orb-sound-button" onClick={toggleSound} aria-label={muted ? "Enable voice" : "Mute voice"}>
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
        </div>
        <form className="orb-text-entry" onSubmit={e => { e.preventDefault(); void sendMessage(input); }}>
          <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder="Or type a message..." aria-label="Type a message" />
          <button type="submit" disabled={!input.trim() || state === "thinking"} aria-label="Send message"><Send size={17} /></button>
        </form>
        {notice && <div className="orb-notice" role="status">{notice}</div>}
        <div className="orb-hint">TAP THE ORB OR MICROPHONE TO SPEAK</div>
      </section>
      <footer className="orb-footer"><span>PRIVATE BY DESIGN</span><span> DARAPET AI · 0.2</span></footer>
    </main>
  );
}
