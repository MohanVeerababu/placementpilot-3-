/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, FormEvent } from "react";
import { ChatMessage, UserSession } from "../types";
import { Send, GraduationCap, RefreshCw, Sparkles, Brain, Mic, MicOff, Volume2, VolumeX } from "lucide-react";

interface MentorChatProps {
  userSession: UserSession;
  currentRole: string;
  currentDomain: string;
}

export default function MentorChat({ userSession, currentRole, currentDomain }: MentorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Audio / Voice Interaction Speech states
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition once
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recon = new SpeechRecognition();
      recon.continuous = true;
      recon.interimResults = true;
      recon.lang = "en-US";

      recon.onresult = (event: any) => {
        const resultText = Array.from(event.results)
          .map((res: any) => res[0].transcript)
          .join("");
        setInputValue(resultText);
      };

      recon.onerror = (err: any) => {
        console.warn("Speech Recognition Error inside Mentor Chat:", err);
        setIsListening(false);
      };

      recon.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recon;
    }
  }, []);

  // Cleanup Speech on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current && isListening) {
        recognitionRef.current.stop();
      }
      window.speechSynthesis.cancel();
    };
  }, [isListening]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice speech recognition is unsupported in your current browser interface.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleSpeakText = (text: string, msgId: string) => {
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanSpeech = text.replace(/[*_#`\-]/g, " ");
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    
    utterance.onend = () => {
      setSpeakingMsgId(null);
    };
    utterance.onerror = () => {
      setSpeakingMsgId(null);
    };

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Load default welcome message on mount
  useEffect(() => {
    const nameToGreet = userSession.name || userSession.username;
    const prefLang = userSession.preferredLanguage || "English";
    setMessages([
      {
        id: "wel_01",
        sender: "bot",
        text: `Salutations, **${nameToGreet}**! I am your AI Placement Coach and Recruiter Mentor.
I am fully configured to accelerate your training in **${currentDomain}** for **${currentRole}** placements.
Your learning language is set as: **${prefLang}**.

Ask me anything regarding algorithmic optimization, mock interview loops, system design, or company hiring targets.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
    ]);
  }, [userSession, currentDomain, currentRole]);

  // Scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: "user",
      text: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      const savedAtt = localStorage.getItem("placement_pilot_attendance");
      let attendanceData = { presentDays: [], streak: 0 };
      if (savedAtt) {
        try {
          attendanceData = JSON.parse(savedAtt);
        } catch (e) {}
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          history: messages,
          context: {
            role: currentRole,
            userRole: currentRole,
            domain: currentDomain,
            selectedDomain: currentDomain,
            skill: currentDomain,
            userTargetTimeline: userSession.learnDuration || "Balanced Plan",
            timeline: userSession.learnDuration || "Balanced Plan",
            hoursPerDay: userSession.hoursPerDay || "3-4 Hours",
            registrationDate: userSession.registrationDate || new Date().toISOString(),
            attendanceDays: attendanceData.presentDays || [],
            attendanceStreak: attendanceData.streak || 0
          }
        })
      });

      if (!response.ok) {
        throw new Error("Chat bot endpoint failed");
      }

      const result = await response.json();
      
      const botMsg: ChatMessage = {
        id: `msg_bot_${Date.now()}`,
        sender: "bot",
        text: result.response,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (err: any) {
      // Fallback response for offline status
      const fallbackMsg: ChatMessage = {
        id: `msg_bot_err_${Date.now()}`,
        sender: "bot",
        text: `Based on your target **${currentDomain}** path: Keep practicing complex problems. Study daily parameters, trace memory allocations, and resolve all missing resume keywords. Let me know what specific algorithm to construct next!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputValue(prompt);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl flex flex-col h-[520px] text-slate-100 font-sans" id="mentor_chatbox_container">
      
      {/* Bot Chat Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-950/40 rounded-t-xl">
        <div className="flex items-center gap-2.5">
          <span className="p-2 bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 rounded-xl shrink-0">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div>
            <h4 className="text-sm font-bold text-white font-mono leading-tight">AI Academic Adviser</h4>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold tracking-wider flex items-center gap-1 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
              PlacementPilot Live Mentor
            </span>
          </div>
        </div>
        <Brain className="h-4.5 w-4.5 text-slate-500" />
      </div>

      {/* Messages listing box */}
      <div className="grow overflow-y-auto p-4 space-y-4" id="messages_area">
        {messages.map((msg) => {
          const isUser = msg.sender === "user";
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"} space-y-1 animate-fade-in`}
              id={`msg_wrap_${msg.id}`}
            >
              <div
                className={`p-3 rounded-2xl max-w-[85%] text-sm leading-relaxed font-sans ${
                  isUser
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-md"
                    : "bg-slate-950/80 border border-slate-850 text-slate-200 rounded-tl-none pr-4"
                }`}
                id={`msg_bubble_${msg.id}`}
              >
                {/* Simplified markdown converter helper */}
                <p className="whitespace-pre-wrap">
                  {msg.text.split("\n\n").map((para, pIdx) => (
                    <span key={pIdx} className="block mb-2 last:mb-0">
                      {para.includes("- ") ? (
                        <ul className="list-disc pl-4 space-y-1 my-1">
                          {para.split("\n").map((li, liIdx) => (
                            <li key={liIdx}>{li.replace("- ", "").replace(/\*\*/g, "")}</li>
                          ))}
                        </ul>
                      ) : (
                        para.split("**").map((chunk, cIdx) => (
                          cIdx % 2 === 1 ? <strong key={cIdx} className="text-white font-bold">{chunk}</strong> : chunk
                        ))
                      )}
                    </span>
                  ))}
                </p>
              </div>

              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[9px] font-mono text-slate-605 px-1">{msg.timestamp}</span>
                <button
                  type="button"
                  onClick={() => handleSpeakText(msg.text, msg.id)}
                  className={`p-1 rounded hover:bg-slate-850/80 transition-all ${
                    speakingMsgId === msg.id ? "text-emerald-400" : "text-slate-505 hover:text-slate-300"
                  }`}
                  id={`speak_btn_${msg.id}`}
                  title={speakingMsgId === msg.id ? "Cancel Speech Reading" : "Read Aloud"}
                >
                  {speakingMsgId === msg.id ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                </button>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-1.5 text-slate-500 text-xs font-mono py-1 select-none" id="bot_typing_indicator">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            AI Coach formulation in progress...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions triggers bar */}
      {messages.length < 3 && (
        <div className="px-4 py-2 border-t border-slate-850 bg-slate-950/30 overflow-x-auto whitespace-nowrap flex gap-2 shrink-0 scrollbar-none" id="quick_prompts_rail">
          {[
            "Optimize recursive tree algorithms",
            `Syllabus resources for ${currentDomain}`,
            "Behavioral interview STAR outline tips",
            `Resume missing keywords for ${currentRole}`
          ].map((prompt, prIdx) => (
            <button
              key={prIdx}
              onClick={() => handleQuickPrompt(prompt)}
              className="px-3 py-1 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-full text-xs transition-all flex items-center gap-1"
              id={`quick_prompt_${prIdx}`}
            >
              <Sparkles className="h-3 w-3 text-indigo-400 fill-indigo-400" />
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Chat controller footer input forms */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-850 flex gap-2 shrink-0 bg-slate-950/60" id="chat_input_form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={`Submit message to Recruiter Mentor regarding ${currentDomain}...`}
          className="grow bg-slate-950 border border-slate-800/80 rounded-lg text-sm text-slate-100 py-1.5 px-3.5 focus:border-indigo-500 outline-none placeholder:text-slate-650"
          id="chat_input_text"
        />

        <button
          type="button"
          onClick={toggleListening}
          className={`p-2.5 rounded-lg text-sm border transition-all ${
            isListening
              ? "bg-red-500/15 text-red-400 border-red-500/40 animate-pulse"
              : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
          }`}
          id="chat_mic_btn"
          title={isListening ? "Hearing... Click to stop" : "Speak Message"}
        >
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>

        <button
          type="submit"
          disabled={!inputValue.trim()}
          className={`p-2.5 rounded-lg text-sm transition-all focus:ring-1 focus:ring-indigo-500 ${
            inputValue.trim()
              ? "bg-indigo-500 text-white hover:bg-indigo-450"
              : "bg-slate-950 text-slate-500 border border-slate-800"
          }`}
          id="chat_send_btn"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

    </div>
  );
}
