import { useEffect, useMemo, useRef, useState } from "react";
import {
  AudioLines, Bot, BrainCircuit, Check, ChevronDown, CircleHelp, Command,
  FileText, Globe2, Headphones, Image as ImageIcon, Languages, Menu,
  Mic, MicOff, MoreHorizontal, Music2, Plus, Send, Settings2, ShieldCheck,
  Sparkles, Volume2, WandSparkles, X, MessageCircle, PanelLeftClose
} from "lucide-react";

type View = "home" | "chat" | "music" | "vision" | "studio" | "settings";
type Message = { id: number; role: "assistant" | "user"; text: string; time: string };

const navItems: { id: View; label: string; icon: typeof Bot }[] = [
  { id: "home", label: "Home", icon: Bot },
  { id: "chat", label: "Conversations", icon: MessageCircle },
  { id: "music", label: "Music studio", icon: Music2 },
  { id: "vision", label: "Vision", icon: ImageIcon },
  { id: "studio", label: "Document studio", icon: FileText },
];

const initialMessages: Message[] = [
  { id: 1, role: "assistant", text: "Hello! I'm Darapet. What would you like us to work on today?", time: "Just now" },
];

function Orb({ state = "idle", compact = false }: { state?: string; compact?: boolean }) {
  return (
    <div className={`orb-stage ${compact ? "orb-stage-small" : ""} orb-${state}`} aria-label={state === "listening" ? "Listening" : "DARAPET AI holographic orb"}>
      <div className="orb-aura" />
      <div className="orb-ring ring-one" />
      <div className="orb-ring ring-two" />
      <div className="orb-ring ring-three" />
      <div className="orb-core">
        <div className="orb-glint" />
        <div className="orb-core-inner" />
      </div>
      <div className="orb-spark spark-one" />
      <div className="orb-spark spark-two" />
      <div className="orb-spark spark-three" />
    </div>
  );
}

function App() {
  const [view, setView] = useState<View>("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>(() => {
    try { return JSON.parse(localStorage.getItem("darapet-messages") || "null") || initialMessages; }
    catch { return initialMessages; }
  });
  const [language, setLanguage] = useState("Automatic");
  const [voiceStyle, setVoiceStyle] = useState("Adaptive");
  const [activeMode, setActiveMode] = useState("Companion");
  const [toast, setToast] = useState("");
  const [micSupported, setMicSupported] = useState(true);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { localStorage.setItem("darapet-messages", JSON.stringify(messages)); }, [messages]);
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setMicSupported(Boolean(SpeechRecognition));
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  }, []);

  function notify(text: string) {
    setToast(text);
    window.setTimeout(() => setToast(""), 2600);
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) { notify("Speech output isn't available in this browser."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = voiceStyle === "Calm" ? 0.88 : 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    const voices = window.speechSynthesis.getVoices();
    const english = voices.find(v => v.lang.toLowerCase().startsWith("en"));
    if (english) utterance.voice = english;
    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { notify("Voice input isn't supported in this browser. Try Chrome or use the keyboard."); return; }
    if (listening) { recognitionRef.current?.stop(); setListening(false); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-NG";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join("");
      setInput(transcript);
      if (event.results[event.results.length - 1].isFinal) setListening(false);
    };
    recognition.onerror = () => { setListening(false); notify("Couldn't access voice input. Check microphone permission."); };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try { recognition.start(); setListening(true); } catch { notify("Voice input could not start."); }
  }

  function replyTo(text: string) {
    const clean = text.trim();
    if (!clean) return;
    const userMessage: Message = { id: Date.now(), role: "user", text: clean, time: "Now" };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setView("chat");
    const lower = clean.toLowerCase();
    let answer = "I have your request. My conversation interface is ready, but the AI provider connection is not configured yet. We'll connect a real provider in the next development stage.";
    if (lower.includes("hello") || lower.includes("hi darapet") || lower === "hi") answer = "Hello! I'm here. What shall we explore together?";
    else if (lower.includes("sing") || lower.includes("music")) answer = "Let's open Music Studio. We can design original songs and melodies there. Live AI singing will need a suitable voice-generation engine.";
    else if (lower.includes("yoruba") || lower.includes("translate")) answer = "I can help plan the translation workflow. Reliable Yoruba speech and translation will depend on the language engine we connect.";
    else if (lower.includes("study")) answer = "Let's organise your study session. Tell me the subject and the time you want to begin.";
    else if (lower.includes("image") || lower.includes("picture")) answer = "Open Vision Studio to choose an image. Image understanding will become active when we connect a vision-capable AI provider.";
    const assistantMessage: Message = { id: Date.now() + 1, role: "assistant", text: answer, time: "Now" };
    window.setTimeout(() => setMessages(prev => [...prev, assistantMessage]), 420);
  }

  function changeView(next: View) {
    setView(next);
    setSidebarOpen(false);
  }

  const pageTitle = navItems.find(item => item.id === view)?.label || "Settings";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><span>D</span><i /></div>
          <div className="brand-copy"><strong>DARAPET<span>AI</span></strong><small>PERSONAL INTELLIGENCE</small></div>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><PanelLeftClose size={18}/></button>
        </div>
        <button className="new-chat" onClick={() => { setMessages(initialMessages); changeView("chat"); }}><Plus size={17}/> New conversation <span>⌘ K</span></button>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-item ${view === item.id ? "active" : ""}`} onClick={() => changeView(item.id)}><Icon size={18}/><span>{item.label}</span>{item.id === "music" && <span className="nav-pill">NEW</span>}</button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="local-card"><div className="local-icon"><ShieldCheck size={16}/></div><div><strong>Privacy first</strong><small>Your chats stay on this device</small></div><span className="online-dot"/></div>
          <button className={`nav-item ${view === "settings" ? "active" : ""}`} onClick={() => changeView("settings")}><Settings2 size={18}/><span>Settings</span></button>
          <div className="profile-row"><div className="profile-avatar">D</div><div><strong>My DARAPET</strong><small>Personal workspace</small></div><MoreHorizontal size={18} className="muted-icon"/></div>
        </div>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-right"><div className="system-status"><span className="online-dot"/> Local interface ready</div><button className="icon-button" onClick={() => notify("You're all caught up.")} aria-label="Notifications"><AudioLines size={18}/></button><div className="top-avatar">D</div></div>
        </header>

        {view === "home" && <section className="page-content home-page">
          <div className="welcome-line"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR PERSONAL AI COMPANION</div><h1>{greeting}, <span>Peter.</span></h1><p className="subheading">A little space for big ideas. What shall we make happen today?</p></div><div className="date-chip"><div className="date-dot"/>{new Intl.DateTimeFormat("en", { weekday: "long", month: "short", day: "numeric" }).format(new Date())}</div></div>
          <div className="hero-card">
            <div className="hero-copy"><div className="live-label"><span className="pulse-dot"/> READY WHEN YOU ARE</div><h2>Think freely.<br/><em>Make it happen.</em></h2><p>Your ideas, questions and next big projects — let's work through them together.</p><div className="hero-actions"><button className="primary-button" onClick={() => changeView("chat")}><MessageCircle size={17}/> Start a conversation <span>↗</span></button><button className="text-button" onClick={startListening}><Mic size={17}/> Speak to Darapet</button></div></div>
            <div className="hero-orb-wrap"><div className="orb-caption top-caption">D • PERSONAL INTELLIGENCE</div><Orb state={listening ? "listening" : speaking ? "speaking" : "idle"}/><div className="orb-caption bottom-caption"><span className="tiny-wave"><i/><i/><i/><i/><i/></span> {listening ? "LISTENING" : speaking ? "SPEAKING" : "AWAITING YOUR VOICE"}</div></div>
            <div className="hero-grid-glow"/>
          </div>
          <div className="section-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h3>What are we working on?</h3></div><button className="subtle-link" onClick={() => changeView("settings")}>Personalise <ChevronDown size={15}/></button></div>
          <div className="feature-grid">
            <button className="feature-card feature-chat" onClick={() => changeView("chat")}><div className="feature-icon violet"><MessageCircle size={19}/></div><div className="feature-top"><span>01 / CONVERSATION</span><span className="arrow">↗</span></div><h4>Talk it through</h4><p>Think out loud, ask questions and keep your ideas moving.</p><div className="feature-foot">OPEN CONVERSATIONS <span>→</span></div></button>
            <button className="feature-card" onClick={() => changeView("music")}><div className="feature-icon blue"><Music2 size={19}/></div><div className="feature-top"><span>02 / CREATIVITY</span><span className="arrow">↗</span></div><h4>Music studio</h4><p>Explore original songs, melodies and creative ideas.</p><div className="feature-foot">ENTER STUDIO <span>→</span></div></button>
            <button className="feature-card" onClick={() => changeView("vision")}><div className="feature-icon cyan"><ImageIcon size={19}/></div><div className="feature-top"><span>03 / VISION</span><span className="arrow">↗</span></div><h4>See & understand</h4><p>Bring an image or document into the conversation.</p><div className="feature-foot">OPEN VISION <span>→</span></div></button>
            <button className="feature-card" onClick={() => changeView("studio")}><div className="feature-icon amber"><FileText size={19}/></div><div className="feature-top"><span>04 / PRODUCTIVITY</span><span className="arrow">↗</span></div><h4>Document studio</h4><p>Plan, draft and prepare files for your workflow.</p><div className="feature-foot">CREATE A DOCUMENT <span>→</span></div></button>
          </div>
          <div className="bottom-insight"><div className="insight-icon"><Sparkles size={18}/></div><div><strong>Built around the way you think.</strong><p>Voice-first, multilingual and designed to grow with your workflow.</p></div><span className="insight-tag">DARAPET AI · 0.1</span></div>
        </section>}

        {view === "chat" && <section className="page-content chat-page">
          <div className="chat-heading"><div><div className="eyebrow">YOUR PRIVATE WORKSPACE</div><h1>Let's talk<span>.</span></h1><p className="subheading">A clear mind starts with a good conversation.</p></div><button className="outline-button" onClick={() => { setMessages(initialMessages); notify("New conversation started."); }}><Plus size={16}/> New chat</button></div>
          <div className="chat-layout"><div className="conversation-panel"><div className="conversation-top"><div className="mini-orb"><Orb compact/></div><div><strong>Darapet</strong><small><span className="online-dot"/> Personal assistant interface</small></div><button className="icon-button" onClick={() => notify("Conversation options coming with history management.")}><MoreHorizontal size={19}/></button></div><div className="message-list">{messages.map(message => <div key={message.id} className={`message-row ${message.role}`}>{message.role === "assistant" && <div className="message-avatar"><Sparkles size={15}/></div>}<div className="message-bubble"><p>{message.text}</p><small>{message.time}</small></div>{message.role === "user" && <div className="user-avatar">D</div>}</div>)}</div><div className="composer-wrap"><div className="composer"><button className={`composer-mic ${listening ? "is-listening" : ""}`} onClick={startListening} aria-label="Voice input">{listening ? <MicOff size={19}/> : <Mic size={19}/>}</button><input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && replyTo(input)} placeholder="Message Darapet..." /><button className="send-button" onClick={() => replyTo(input)} aria-label="Send message"><Send size={17}/></button></div><div className="composer-note">DARAPET AI CAN MAKE MISTAKES. CHECK IMPORTANT INFORMATION.</div></div></div><aside className="chat-side"><div className="side-orb-card"><Orb compact/><strong>Your thinking partner.</strong><p>Bring a question, an idea or a challenge. We'll take it one step at a time.</p></div><div className="suggestions"><span className="eyebrow">TRY ASKING</span>{["Help me plan my day","Let's practise Yoruba","Explain a difficult topic","Help me develop an idea"].map(s => <button key={s} onClick={() => replyTo(s)}>{s}<span>↗</span></button>)}</div></aside></div>
        </section>}

        {view === "music" && <section className="page-content tool-page"><div className="eyebrow">CREATIVE PLAYGROUND</div><h1>Music, <span>together.</span></h1><p className="subheading">A space for melodies, lyrics and original ideas.</p><div className="music-feature"><div className="music-visual"><div className="music-disc"><div/><span>DA</span></div><div className="music-bars">{Array.from({length:32},(_,i)=><i key={i} style={{height:`${18 + ((i*17)%48)}px`}}/>)}</div></div><div className="music-copy"><div className="live-label"><span className="pulse-dot"/> CREATIVE MODE</div><h2>Find your<br/><em>own rhythm.</em></h2><p>Start with a feeling, a story or a simple line. Build an original song idea with Darapet.</p><button className="primary-button" onClick={() => { setActiveMode("Creative"); changeView("chat"); setInput("Help me create an original song."); }}>Create a song idea <WandSparkles size={17}/></button></div></div><div className="section-heading"><div><div className="eyebrow">CHOOSE A STARTING POINT</div><h3>What sounds good?</h3></div></div><div className="feature-grid three-grid">{[{icon:Music2,title:"Write lyrics",desc:"Turn a thought into an original song."},{icon:AudioLines,title:"Explore melodies",desc:"Shape a tune, mood and musical direction."},{icon:Headphones,title:"Singing practice",desc:"Work on rhythm, phrasing and confidence."}].map((x,i)=>{const Icon=x.icon;return <button className="feature-card" key={x.title} onClick={() => { setView("chat"); replyTo(x.title + ": " + x.desc); }}><div className="feature-icon violet"><Icon size={19}/></div><h4>{x.title}</h4><p>{x.desc}</p><div className="feature-foot">EXPLORE <span>→</span></div></button>;})}</div><p className="capability-note"><CircleHelp size={15}/> Live generated singing and audio creation require a compatible voice or music engine; this screen is the creative workspace foundation.</p></section>}

        {view === "vision" && <section className="page-content tool-page"><div className="eyebrow">VISUAL INTELLIGENCE</div><h1>Bring it into <span>view.</span></h1><p className="subheading">Choose an image or document to prepare it for AI analysis.</p><label className="upload-zone"><input type="file" accept="image/*,.pdf,.txt" onChange={e => e.target.files?.[0] && notify(`${e.target.files[0].name} selected. AI image analysis will activate after provider integration.`)} /><div className="upload-icon"><ImageIcon size={26}/></div><h3>Drop something in.</h3><p>Choose an image or supported document from your device.</p><span className="outline-button">Browse files <Plus size={16}/></span><small>IMAGE · PDF · TEXT FILES</small></label><div className="vision-tips"><div><Languages size={18}/><strong>Translate & understand</strong><p>Prepare image text for translation and explanation.</p></div><div><BrainCircuit size={18}/><strong>Read & interpret</strong><p>Extract visible text and discuss diagrams or notes.</p></div><div><ShieldCheck size={18}/><strong>You choose what to share</strong><p>Files are not uploaded by this prototype screen.</p></div></div></section>}

        {view === "studio" && <section className="page-content tool-page"><div className="eyebrow">YOUR CREATION DESK</div><h1>Make something <span>clear.</span></h1><p className="subheading">A thoughtful workspace for documents and useful files.</p><div className="format-grid">{[{name:"PDF",desc:"Share-ready documents",icon:"PDF"},{name:"Word",desc:"Editable written work",icon:"DOCX"},{name:"Spreadsheet",desc:"Tables and calculations",icon:"XLSX"},{name:"Presentation",desc:"Ideas into slides",icon:"PPTX"},{name:"Plain text",desc:"Lightweight notes",icon:"TXT"},{name:"CSV",desc:"Structured data",icon:"CSV"}].map(f=><button className="format-card" key={f.name} onClick={() => notify(`${f.name} workspace selected. File generation is scheduled for the document engine milestone.`)}><div className="format-icon"><FileText size={20}/><b>{f.icon}</b></div><strong>{f.name}</strong><small>{f.desc}</small><span>↗</span></button>)}</div><div className="document-note"><Sparkles size={18}/><div><strong>From a simple brief to a finished file.</strong><p>The document workspace is designed for PDF, DOCX, XLSX, PPTX, TXT and CSV. Export tools will be connected in a later build.</p></div></div></section>}

        {view === "settings" && <section className="page-content tool-page settings-page"><div className="eyebrow">MAKE IT YOURS</div><h1>Your assistant, <span>your way.</span></h1><p className="subheading">Personalise how DARAPET AI looks, sounds and works.</p><div className="settings-group"><div className="settings-title"><div><h3>Voice & language</h3><p>Set how your assistant communicates.</p></div><Volume2 size={20}/></div><label className="setting-row"><span><strong>Language detection</strong><small>Choose the language automatically when supported.</small></span><select value={language} onChange={e => setLanguage(e.target.value)}><option>Automatic</option><option>English</option><option>Yoruba</option></select></label><label className="setting-row"><span><strong>Voice style</strong><small>Adaptive voice style for different activities.</small></span><select value={voiceStyle} onChange={e => setVoiceStyle(e.target.value)}><option>Adaptive</option><option>Natural</option><option>Calm</option></select></label><label className="setting-row"><span><strong>Assistant mode</strong><small>Choose the conversation style.</small></span><select value={activeMode} onChange={e => setActiveMode(e.target.value)}><option>Companion</option><option>Teacher</option><option>Professional</option><option>Creative</option></select></label></div><div className="settings-group"><div className="settings-title"><div><h3>Privacy & device</h3><p>Understand what this prototype can access.</p></div><ShieldCheck size={20}/></div><div className="setting-row"><span><strong>Conversation storage</strong><small>Saved locally in this browser on this device.</small></span><span className="status-tag"><Check size={13}/> Local</span></div><div className="setting-row"><span><strong>AI provider connection</strong><small>No external AI provider is connected yet.</small></span><span className="status-tag pending">Not connected</span></div></div><button className="danger-text" onClick={() => { localStorage.removeItem("darapet-messages"); setMessages(initialMessages); notify("Local conversation history cleared."); }}>Clear local conversation history</button></section>}

        <footer className="app-footer"><span>© 2026 DARAPET AI</span><span>BUILT TO THINK WITH YOU <i>✦</i></span><span>VERSION 0.1.0 · PROTOTYPE</span></footer>
      </main>
      {toast && <div className="toast"><Check size={16}/>{toast}</div>}
    </div>
  );
}

export default App;