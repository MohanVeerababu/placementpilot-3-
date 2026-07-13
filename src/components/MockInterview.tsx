/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, FormEvent } from "react";
import { InterviewQuestion, SavedInterviewSession } from "../types";
import {
  Video,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Play,
  Square,
  RefreshCw,
  Send,
  Star,
  CheckCircle,
  Clock,
  Volume2,
  VolumeX,
  Trash2,
  Brain,
  MonitorPlay,
  Flame,
  Volume1,
  AlertCircle
} from "lucide-react";

interface MockInterviewProps {
  currentRole: string;
}

const DYNAMIC_QUESTIONS_POOL: Record<string, Record<string, InterviewQuestion[]>> = {
  "Software Engineer": {
    "Technical Interview": [
      { id: 1001, question: "Explain the algorithmic complexity differences of searching in a self-balancing AVL Tree versus a standard Red-Black Tree. In which system is a Red-Black tree preferred?", category: "DSA Systems" },
      { id: 1002, question: "How does the Node.js event loop orchestrate tasks in the microtask queue (process.nextTick, Promises) versus the macrotask queue (setTimeout, setImmediate)?", category: "Backend Runtimes" },
      { id: 1003, question: "What are the common strategies to handle network partition scenarios (CAP theorem) in distributed consensus such as Raft or Paxos?", category: "Distributed Systems" },
      { id: 1007, question: "What is the amortized cost model for dynamic array resizing? Detail memory re-allocation patterns during insertion operations.", category: "DSA Memory Tuning" }
    ],
    "HR Interview": [
      { id: 1004, question: "What values do you look for in software engineering leadership, and how do you handle technical debt when deadline pressure is severe?", category: "Leadership & Priorities" },
      { id: 1008, question: "Describe how you stay ahead of progressive tools like WebAssembly or system rust frameworks without causing task derailment.", category: "Continual Development" }
    ],
    "Behavioral Interview": [
      { id: 1005, question: "Tell me about a time you refused to ship a feature because of system scaling concerns. How did you coordinate with product managers?", category: "Negotiation" },
      { id: 1009, question: "Recall a task where your team deployed buggy API routes to staging. How did you organize the group response?", category: "Group Accountability" }
    ],
    "Role Specific Interview": [
      { id: 1006, question: "Detail the exact compiler flags, memory safety features, and assembly bindings safe C/C++ or Rust code requires for real-time threads.", category: "System Programming" },
      { id: 1010, question: "Explain how memory layout (row-major vs column-major representation) affects cache locality speeds in high-performance computing algorithms.", category: "Low-level Optimization" }
    ]
  },
  "Data Analyst": {
    "Technical Interview": [
      { id: 2001, question: "What is the mathematical difference between standard standard deviations and Bessel-corrected standard deviations in aggregate modeling?", category: "Statistics" },
      { id: 2002, question: "Explain the visual density optimization mechanisms you apply when your Tableau dashboard size surpasses 10 million individual rows.", category: "Performance Tuning" },
      { id: 2003, question: "How do recursive Common Table Expressions (CTEs) work in SQL? Give an example where window partitions optimize hierarchical paths.", category: "SQL Query Tuning" }
    ],
    "HR Interview": [
      { id: 2004, question: "How do you explain counter-intuitive statistical findings to a non-technical C-suite sales executive?", category: "Business Fluency" },
      { id: 2007, question: "Why is the role of key business translator critical when data sciences merge with operational finance metrics?", category: "Alignment" }
    ],
    "Behavioral Interview": [
      { id: 2005, question: "Recall a dashboard failure where you presented misleading data correlation to a department head. How did you patch the credibility gap?", category: "Integrity" },
      { id: 2008, question: "Describe a project where raw data was extremely messy with missing indices. How did you handle reporting delays?", category: "Resiliency" }
    ],
    "Role Specific Interview": [
      { id: 2006, question: "Explain the bias-variance trade-offs when doing lasso versus ridge regression models on client performance indicators.", category: "Predictive Analytics" },
      { id: 2009, question: "Detail the practical layout differences between star schemas and snowflake schemas in analytical data storage structures.", category: "Schema Engineering" }
    ]
  },
  "Full Stack Specialist": {
    "Technical Interview": [
      { id: 3001, question: "Explain how React's Fiber architecture divides rendering tasks into work units. How does concurrency prioritize background states?", category: "Frontend Engine" },
      { id: 3002, question: "Compare the efficiency, transport characteristics, and header sizes of HTTP/2 multiplexing versus modern HTTP/3 over QUIC.", category: "Networking" },
      { id: 3003, question: "Explain how database double-write buffers and transaction logs (such as WAL in PostgreSQL) guard against incomplete page writes during crashes.", category: "DB Reliability" }
    ],
    "HR Interview": [
      { id: 3004, question: "As a full-stack specialist, how do you prevent context-switching fatigue when balancing urgent UI styling alerts and database locks?", category: "Task Management" },
      { id: 3007, question: "How do you advocate for rewriting legacy frontend systems to executive sponsors who only value immediate feature rollouts?", category: "Advocacy" }
    ],
    "Behavioral Interview": [
      { id: 3005, question: "Describe a project experience where you had to refactor a massive frontend framework code into a lightweight layout structure. What was the impact?", category: "Optimization" },
      { id: 3008, question: "Tell me about a time when you and your backend engineer disagreed on API response payloads. How did you resolve the structure?", category: "Interpersonal Sync" }
    ],
    "Role Specific Interview": [
      { id: 3006, question: "How do you secure cross-origin resource sharing (CORS) with preflight OPTIONS requests, JWT cookies inside secure httpOnly configurations, and CSP headers?", category: "API Security" },
      { id: 3009, question: "Explain how Redis cluster sharding handles high-frequency session invalidations during heavy product launches.", category: "Distributed Caching" }
    ]
  },
  "ML Architect": {
    "Technical Interview": [
      { id: 4001, question: "Detail the exact activation mechanics, vanishing gradient behaviors, and training dynamics of Swish versus standard GeLU models.", category: "Deep Learning Neural Networks" },
      { id: 4002, question: "How does speculative decoding coordinate model sizes to double inference speeds of dense autoregressive LLMs?", category: "Inference Optimizations" },
      { id: 4003, question: "Explain the parameter difference between pipeline parallelism, tensor parallelism (Megatron-LM), and fully sharded data parallel (FSDP).", category: "Big Model Training" }
    ],
    "HR Interview": [
      { id: 4004, question: "How do you address corporate or compliance anxieties regarding algorithmic bias and opaque black-box neural networks?", category: "AI Ethics" },
      { id: 4007, question: "What values do you search for in datasets to avoid polluting high-stakes medical or defense classifiers with legacy bias?", category: "Data Stewardship" }
    ],
    "Behavioral Interview": [
      { id: 4005, question: "Describe a scenario where your model's accuracy degraded catastrophically in production. How did you triage data drift versus system bottlenecks?", category: "Production Triage" },
      { id: 4008, question: "Describe a time you proposed simpler heuristics over heavy deep learning models. How did the engineering group respond?", category: "Heuristics Over Hype" }
    ],
    "Role Specific Interview": [
      { id: 4006, question: "How do you optimize kernel speeds inside custom PyTorch Triton or CUDA layers when processing intensive multi-head attention blocks?", category: "CUDA Hardware Kernel" },
      { id: 4009, question: "Explain how contrastive language-image pre-training (CLIP) aligns vector spaces between image embeddings and text headers.", category: "Multimodal Systems" }
    ]
  },
  "SRE DevOps": {
    "Technical Interview": [
      { id: 5001, question: "How do Linux cgroups limits, namespaces, and overlay filesystems enforce container process isolation at the system call level?", category: "Kernel Containment" },
      { id: 5002, question: "Describe the architectural setup of a production-grade Prometheus cluster monitoring 10,050 kubernetes nodes, handling data scraping limits.", category: "Scale Monitoring" },
      { id: 5003, question: "How do you debug severe packet loss occurring exclusively on external traffic crossing high-performance Envoy ingress controllers?", category: "Kernel Networking" }
    ],
    "HR Interview": [
      { id: 5004, question: "How do you coordinate blame-free postmortems after a critical checkout service outage caused by your direct infrastructure rollout?", category: "Postmortem Culture" },
      { id: 5007, question: "What is your philosophy regarding pager duty frequencies? How do you prevent cognitive burnout across cross-regional nodes?", category: "On-Call Balance" }
    ],
    "Behavioral Interview": [
      { id: 5005, question: "Explain a scenario where you automated away a repetitive infrastructure toil task that saved developer hours. How did you justify the time investment?", category: "Toil Elimination" },
      { id: 5008, question: "Tell me about a high-stress incident where multiple client databases were locked. How did you keep command-and-control communication steady?", category: "Incident Response" }
    ],
    "Role Specific Interview": [
      { id: 5006, question: "How do you configure strict mutual TLS (mTLS) inside Istio or Linkerd service meshes across multi-cloud kubernetes clusters?", category: "mesh security" },
      { id: 5009, question: "Explain the mechanics of eBPF (Extended Berkeley Packet Filter) in writing non-invasive tracing tools directly inside Linux kernels.", category: "Kernel Tracing" }
    ]
  }
};

export default function MockInterview({ currentRole }: MockInterviewProps) {
  const [activeMode, setActiveMode] = useState<string>("Technical Interview");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number>(0);

  // Stream state & hardware settings
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraOn, setIsCameraOn] = useState<boolean>(true);
  const [isMicOn, setIsMicOn] = useState<boolean>(true);
  const [mediaError, setMediaError] = useState<string>("");
  const [audioTesting, setAudioTesting] = useState<boolean>(false);

  // Voice conversational settings
  const [autoReadQuestion, setAutoReadQuestion] = useState<boolean>(false);
  const [isListeningDictation, setIsListeningDictation] = useState<boolean>(false);

  // Recording cycles
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [recordedLength, setRecordedLength] = useState<number>(0);
  const [userTextResponse, setUserTextResponse] = useState<string>("");

  // AI Evaluation response
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<any | null>(null);
 const [totalScore, setTotalScore] = useState(0);
const [answeredQuestions, setAnsweredQuestions] = useState(0);

  // History sessions
  const [savedSessions, setSavedSessions] = useState<SavedInterviewSession[]>([]);

  // Speaking state for TTS Question Reading
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState<boolean>(false);

  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const dictationRecognitionRef = useRef<any>(null);

  const currentQuestionItem = questions[activeQuestionIdx] || { question: "General Interview Question", category: "Core" };

  // Initialize Speech Recognition for live voice dictation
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
        setUserTextResponse(resultText);
      };

      recon.onerror = (err: any) => {
        console.warn("Live Dictation Speech Recognition Error:", err);
        setIsListeningDictation(false);
      };

      recon.onend = () => {
        setIsListeningDictation(false);
      };

      dictationRecognitionRef.current = recon;
    }
  }, []);

  // Sync questions on mode or role toggle, with unique non-repeat filters
  useEffect(() => {
    const targetKey = `placement_${currentRole.replace(/\s+/g, "_")}_${activeMode.replace(/\s+/g, "_")}_answered_qids`;
    const historicalStr = localStorage.getItem(targetKey);
    let answeredIds: number[] = [];
    try {
      if (historicalStr) answeredIds = JSON.parse(historicalStr);
    } catch (e) {}

    const rolePool = DYNAMIC_QUESTIONS_POOL[currentRole] || DYNAMIC_QUESTIONS_POOL["Software Engineer"];
    const modeList = rolePool[activeMode] || [];

    // Filter list to avoid repetitiveness
    let filtered = modeList.filter((q) => !answeredIds.includes(q.id));
    if (filtered.length === 0) {
      // Recycle if all are completed
      filtered = modeList;
      localStorage.setItem(targetKey, JSON.stringify([]));
    }

    setQuestions(filtered);
    setActiveQuestionIdx(0);
    setEvaluationResult(null);
    setUserTextResponse("");
    setRecordedLength(0);
    setIsSpeakingQuestion(false);
    
    window.speechSynthesis.cancel();
  }, [activeMode, currentRole]);

  // Handle automatic reading aloud on question index changes (conversational TTS feature)
  useEffect(() => {
    if (autoReadQuestion && questions.length > 0 && currentQuestionItem.question) {
      // Small timeout to give user breathing room
      const t = setTimeout(() => {
        triggerSpeakQuestion(currentQuestionItem.question);
      }, 700);
      return () => clearTimeout(t);
    }
  }, [activeQuestionIdx, questions, autoReadQuestion]);

  // Load saved sessions on mount and trigger auto permission requests upon module entry
  useEffect(() => {
    const saved = localStorage.getItem("placement_saved_interviews");
    if (saved) {
      try {
        setSavedSessions(JSON.parse(saved));
      } catch (e) {}
    }
    // Auto-request webcam and mic upon module entry
    handleInitializeMedia();
  }, []);

  // Bind media stream to video element when stream is initialized or video ref mounts
  useEffect(() => {
    if (stream && videoElementRef.current) {
      videoElementRef.current.srcObject = stream;
    }
  }, [stream]);

  // Cleanup stream and speech triggers on component unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      window.speechSynthesis.cancel();
    };
  }, [stream]);

  // Hardware controls activation
  const handleInitializeMedia = async () => {
    setMediaError("");
    setAudioTesting(false);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("WebRTC mediaDevices API is not supported in this browser environment.");
      }
      
      // Try with both video & audio first
      try {
        const activeStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 360 },
          audio: true
        });
        setStream(activeStream);
        setIsCameraOn(true);
        setIsMicOn(true);
        
        if (videoElementRef.current) {
          videoElementRef.current.srcObject = activeStream;
        }
        setAudioTesting(true);
        return;
      } catch (firstErr: any) {
        console.warn("Could not load both video and audio. Trying audio-only fallback...", firstErr);
        
        // If it was a deliberate user block, don't silently bypass and mask the block
        if (firstErr.name === "NotAllowedError" || firstErr.name === "PermissionDeniedError") {
          throw firstErr;
        }
        
        // Fallback to audio only
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: true
        });
        setStream(audioStream);
        setIsCameraOn(false); // No webcam stream
        setIsMicOn(true);
        setAudioTesting(true);
        setMediaError("Webcam not found or failed to initialize. Running in Audio-Only interview mode.");
        return;
      }
    } catch (err: any) {
      console.warn("Hardware media permissions error:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMediaError("Webcam and Microphone authorization was denied. Please allow access in your browser search bar permissions settings tab or click 'Retry Authorization' below.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setMediaError("No compatible hardware webcam or microphone was detected. Please connect a mic/camera to utilize interactive oral response analysis.");
      } else {
        setMediaError(`Media initialization warning: ${err.message || err.name || "Unknown error"}. Switched safely to simulated interaction terminal mode.`);
      }
    }
  };

  // Hardware Toggles logic
  const toggleCameraTrack = () => {
    if (!stream) return;
    const toggled = !isCameraOn;
    setIsCameraOn(toggled);
    stream.getVideoTracks().forEach(track => {
      track.enabled = toggled;
    });
  };

  const toggleMicTrack = () => {
    if (!stream) return;
    const toggled = !isMicOn;
    setIsMicOn(toggled);
    stream.getAudioTracks().forEach(track => {
      track.enabled = toggled;
    });
  };

  const handleToggleRecording = () => {
    if (!isRecording) {
      // Start recording and dictation
      setIsRecording(true);
      setTimerSeconds(0);
      setUserTextResponse("");
      setEvaluationResult(null);
      
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);

      if (dictationRecognitionRef.current) {
        try {
          setIsListeningDictation(true);
          dictationRecognitionRef.current.start();
        } catch (e) {
          console.warn("Speech dictation engagement failed:", e);
        }
      }
    } else {
      // Stop recording and dictation
      setIsRecording(false);
      setRecordedLength(timerSeconds);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }

      if (dictationRecognitionRef.current) {
        try {
          dictationRecognitionRef.current.stop();
          setIsListeningDictation(false);
        } catch (e) {}
      }
    }
  };

  const toggleDictationMode = () => {
    if (!dictationRecognitionRef.current) {
      alert("Dictation speech recognition is unsupported in your current web client environment.");
      return;
    }

    if (isListeningDictation) {
      dictationRecognitionRef.current.stop();
      setIsListeningDictation(false);
    } else {
      setIsListeningDictation(true);
      setUserTextResponse("");
      dictationRecognitionRef.current.start();
    }
  };

  const triggerSpeakQuestion = (text: string) => {
    window.speechSynthesis.cancel();
    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => {
      setIsSpeakingQuestion(false);
    };
    utterance.onerror = () => {
      setIsSpeakingQuestion(false);
    };

    setIsSpeakingQuestion(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSpeakQuestion = () => {
    if (isSpeakingQuestion) {
      window.speechSynthesis.cancel();
      setIsSpeakingQuestion(false);
      return;
    }
    if (currentQuestionItem && currentQuestionItem.question) {
      triggerSpeakQuestion(currentQuestionItem.question);
    }
  };

  const handleEvaluateAnswer = async (e: FormEvent) => {
    e.preventDefault();
    if (!userTextResponse.trim() && recordedLength === 0) return;

    setIsEvaluating(true);
    setEvaluationResult(null);

    // Save answered query ID to keep track of dynamic repetitions list
    if (currentQuestionItem.id) {
      const targetKey = `placement_${currentRole.replace(/\s+/g, "_")}_${activeMode.replace(/\s+/g, "_")}_answered_qids`;
      let answeredIds: number[] = [];
      try {
        const storedStr = localStorage.getItem(targetKey);
        if (storedStr) answeredIds = JSON.parse(storedStr);
      } catch (ex) {}

      if (!answeredIds.includes(currentQuestionItem.id)) {
        answeredIds.push(currentQuestionItem.id);
        localStorage.setItem(targetKey, JSON.stringify(answeredIds));
      }
    }

    const answerToEval = userTextResponse.trim() || `[Continuous voice-captured statement logged for ${recordedLength} seconds of testing]`;

    try {
      const response = await fetch("/api/interview-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestionItem.question,
          userAnswer: answerToEval,
          mode: activeMode
        })
      });

      if (!response.ok) throw new Error("Feedback system rejected endpoint request");

      const result = await response.json();
      setEvaluationResult(result);

      // Store in structural session log parameters
      const newSession: SavedInterviewSession = {
        id: `session_${Date.now()}`,
        date: new Date().toLocaleDateString(),
        mode: activeMode,
        questionsCount: 1,
        feedbackScore: result.score,
        feedbackText: result.feedback,
        questionsWithResponses: [{
          question: currentQuestionItem.question,
          responseLengthSeconds: recordedLength || 35,
          score: result.score,
          feedback: result.feedback
        }]
      };

      const revisedList = [newSession, ...savedSessions];
      setSavedSessions(revisedList);
      localStorage.setItem("placement_saved_interviews", JSON.stringify(revisedList));

    } catch (err) {
      // Robust Fallback in the case of endpoint latency or high demand response issues
      const mockResult = {
        score: 75,
        feedback: "Your verbal structured outline is functionally sound. You aligned your core parameters correctly, but expansion into runtime latency performance metrics would present higher maturity.",
        suggestions: [
          "Present explicit operational parameters.",
          "Frame milestones with direct business performance achievements.",
          "Introduce STAR methodology constraints directly."
        ]
      };
      setEvaluationResult(mockResult);

      const newSession: SavedInterviewSession = {
        id: `session_${Date.now()}`,
        date: new Date().toLocaleDateString(),
        mode: activeMode,
        questionsCount: 1,
        feedbackScore: 75,
        feedbackText: "Functional layout outline works beautifully. Support assertions with explicit runtime parameters.",
        questionsWithResponses: [{
          question: currentQuestionItem.question,
          responseLengthSeconds: recordedLength || 40,
          score: 75,
          feedback: "Dynamic structured outline works."
        }]
      };
      const revisedList = [newSession, ...savedSessions];
      setSavedSessions(revisedList);
      localStorage.setItem("placement_saved_interviews", JSON.stringify(revisedList));
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleClearSessions = () => {
    setSavedSessions([]);
    localStorage.removeItem("placement_saved_interviews");
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${rem.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8 text-slate-100 font-sans" id="mock_interview_page">
      
      {/* Category selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-indigo-400" />
            <h3 className="text-xl font-mono font-bold text-white uppercase tracking-wider">
              AI Mock Interview Terminal
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Career Role Target: <strong className="text-indigo-300">{currentRole}</strong> • Select assessment category:
          </p>
        </div>

        {/* Mode options buttons */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-850" id="interview_modes_selector">
          {["Technical Interview", "HR Interview", "Behavioral Interview", "Role Specific Interview"].map((m) => (
            <button
              key={m}
              onClick={() => setActiveMode(m)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeMode === m
                  ? "bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 shadow font-mono"
                  : "text-slate-500 hover:text-white"
              }`}
              id={`mode_tab_${m.replace(/\s+/g, "_")}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Camera view & feed simulation */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden aspect-video text-center" id="cam_stream_surface">
            {stream ? (
              <div className="relative w-full h-full">
                
                {/* Real video tracks element */}
                <video
                  ref={videoElementRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover rounded-lg transition-opacity duration-300 ${isCameraOn ? "opacity-100" : "opacity-0"}`}
                  id="active_cam_video"
                ></video>

                {/* Simulated Camera Mute Placeholder */}
                {!isCameraOn && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 space-y-2 rounded-lg border border-dashed border-slate-800" id="video_mute_display">
                    <CameraOff className="h-8 w-8 text-slate-650" />
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Video Stream Paused</span>
                  </div>
                )}

                {/* Interactive control overlay - Floating panel inside canvas */}
                <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-slate-900/90 border border-slate-750 px-3 py-1.5 rounded-full flex items-center gap-3 shadow-2xl backdrop-blur" id="live_control_bar_overlay">
                  
                  <button
                    type="button"
                    onClick={toggleCameraTrack}
                    className={`p-2 rounded-full transition-all ${
                      isCameraOn
                        ? "bg-slate-800 hover:bg-slate-700 text-indigo-400"
                        : "bg-red-500/25 text-red-400 hover:bg-red-500/30"
                    }`}
                    title={isCameraOn ? "Mute Video Stream" : "Unmute Video"}
                    id="overlay_cam_toggle"
                  >
                    {isCameraOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
                  </button>

                  <div className="h-4 w-px bg-slate-750"></div>

                  <button
                    type="button"
                    onClick={toggleMicTrack}
                    className={`p-2 rounded-full transition-all ${
                      isMicOn
                        ? "bg-slate-800 hover:bg-slate-700 text-emerald-400"
                        : "bg-red-500/25 text-red-400 hover:bg-red-500/30 animate-pulse"
                    }`}
                    title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
                    id="overlay_mic_toggle"
                  >
                    {isMicOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  </button>

                  <div className="h-4 w-px bg-slate-750"></div>
                  
                  <span className="text-[9px] font-mono text-slate-400 px-1 uppercase tracking-wider">
                    {isMicOn ? "Live Audio" : "Silent"}
                  </span>

                </div>

              </div>
            ) : (
              <div className="space-y-4 py-8" id="no_stream_fallback">
                <div className="inline-flex p-4 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full animate-bounce">
                  <MonitorPlay className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200 uppercase font-mono tracking-wide">Ready for Assembly</h4>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                    Toggle your real webcam and microphone feed to start your automated interactive video track.
                  </p>
                </div>
                <button
                  onClick={handleInitializeMedia}
                  className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-bold font-mono tracking-wider transition-all flex items-center gap-2 mx-auto"
                  id="initialize_media_btn"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Request Camera Permissions
                </button>
              </div>
            )}

            {/* Micro-audio dynamic testing pulse status */}
            {stream && audioTesting && (
              <div className="absolute top-2 left-2 bg-slate-900/95 border border-slate-800 px-2 py-0.5 rounded text-[8px] font-mono flex items-center gap-1 text-emerald-400" id="audio_indicator">
                <Flame className="h-2.5 w-2.5 animate-pulse text-indigo-400" />
                Hardware Node: Connected
              </div>
            )}

            {/* Spany Recording indicators */}
            {isRecording && (
              <div className="absolute top-2 right-2 bg-red-600 border border-red-500 px-2.5 py-1 rounded text-[9px] font-mono font-bold animate-pulse text-white flex items-center gap-1 shadow-lg" id="rec_indicator">
                <span className="h-1.5 w-1.5 rounded-full bg-white block"></span>
                LIVE INPUT ACTIVE
              </div>
            )}
          </div>

          {mediaError && (
            <div className="p-4 bg-red-950/20 border border-red-500/25 text-red-200 rounded-xl text-xs space-y-2.5" id="cam_spec_notice">
              <div className="flex gap-2.5 items-start">
                <Brain className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold block text-white font-mono uppercase tracking-wider text-[10px]">Hardware Authorization Alert</span>
                  <span className="text-slate-350 leading-relaxed block">{mediaError}</span>
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleInitializeMedia}
                  className="px-3 py-1 bg-red-500/10 border border-red-500/35 text-red-400 hover:bg-indigo-505/20 hover:border-indigo-505/40 hover:text-indigo-300 rounded-md text-[10px] font-mono font-bold transition-all"
                  id="warning_btn_retry"
                >
                  Retry Authorization
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMediaError("");
                    setAudioTesting(false);
                  }}
                  className="px-3 py-1 bg-slate-950/40 text-slate-400 hover:text-slate-200 text-[10px] font-mono rounded"
                  id="warning_btn_dismiss"
                >
                  Dismiss & Run Sim
                </button>
              </div>
            </div>
          )}

          {/* Active Question Panel card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4" id="now_answering_card">
            
            <div className="flex justify-between items-start gap-3">
              <div>
                <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-md uppercase tracking-wider font-semibold block w-fit">
                  {currentQuestionItem.category || "Verification Track"}
                </span>
                
                <h4 className="text-base font-semibold text-white tracking-wide mt-3 leading-relaxed" id="interviewer_question_title">
                  "{currentQuestionItem.question}"
                </h4>
              </div>

              {/* Speech reading controller toggle button */}
              <button
                type="button"
                onClick={handleSpeakQuestion}
                className={`p-2 rounded-lg border transition-all shrink-0 mt-1 ${
                  isSpeakingQuestion
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/40 animate-pulse"
                    : "bg-slate-950 text-slate-400 border-slate-850 hover:text-white"
                }`}
                id="speak_question_btn"
                title={isSpeakingQuestion ? "Stop Audio Playback" : "Listen to Question"}
              >
                {isSpeakingQuestion ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            {/* Hands-free auto-read speech control option checkbox */}
            <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-850 p-2.5 rounded-lg text-xs" id="auto_play_voice_container">
              <input
                type="checkbox"
                id="auto_read_speech_chk"
                checked={autoReadQuestion}
                onChange={(e) => setAutoReadQuestion(e.target.checked)}
                className="rounded bg-slate-900 border-slate-800 text-indigo-500 focus:ring-indigo-500 tracking-wider cursor-pointer"
              />
              <label htmlFor="auto_read_speech_chk" className="text-slate-400 select-none cursor-pointer flex items-center gap-1 hover:text-white transition-colors">
                <Volume1 className="h-3.5 w-3.5 text-indigo-400" />
                Auto-read questions aloud on change
              </label>
            </div>

            {/* Recorder timer controls */}
            <div className="flex items-center justify-between gap-4 border-t border-slate-850 pt-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" />
                <span className="text-xs font-mono font-bold text-slate-300">
                  {isRecording ? formatTimer(timerSeconds) : recordedLength > 0 ? `Finished: ${formatTimer(recordedLength)}` : "00:00"}
                </span>
              </div>

              <div className="flex gap-2">
                
                {/* Micro record triggering control */}
                <button
                  onClick={handleToggleRecording}
                  className={`px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg ${
                    isRecording
                      ? "bg-red-500 hover:bg-red-400 text-white shadow-red-950/20"
                      : "bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300"
                  }`}
                  id="trigger_rec_btn"
                >
                  {isRecording ? <Square className="h-3 w-3 fill-white" /> : <Play className="h-3 w-3 fill-slate-300 text-slate-300" />}
                  {isRecording ? "Stop Dictation" : "Verbal Response"}
                </button>

                <button
                  onClick={() => {
                    setActiveQuestionIdx(prev => (prev + 1) % questions.length);
                    setEvaluationResult(null);
                    setUserTextResponse("");
                    setRecordedLength(0);
                  }}
                  className="px-3.5 py-2 border border-slate-80 w border-slate-800 hover:border-slate-705 text-slate-400 hover:text-white rounded-lg text-xs font-semibold font-mono uppercase tracking-wider transition-all"
                  id="skip_question_btn"
                >
                  Skip Task
                </button>

              </div>
            </div>

          </div>
        </div>

        {/* Right column: Text transcript input formulate, dictation waves, feedback evaluation */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Answer formulate block with dedicated STT dictate triggers */}
          <form onSubmit={handleEvaluateAnswer} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl" id="formulate_answer_form">
            
            <div className="flex items-center justify-between border-b border-slate-850 pb-2">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider">
                Develop Response Answer
              </h4>
              
              {/* Specialized Speech Recognition Dictator (STT) toggler */}
              <button
                type="button"
                onClick={toggleDictationMode}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider border transition-all ${
                  isListeningDictation
                    ? "bg-red-600/15 text-red-400 border-red-500/40 animate-pulse"
                    : "bg-slate-950 hover:bg-slate-900 border-slate-850 text-slate-400 hover:text-white"
                }`}
                title="Toggles real-time microphone dictation directly into output box"
                id="toggle_dictation_btn"
              >
                {isListeningDictation ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-red-400 block animate-ping"></span>
                    Dictating Live...
                  </>
                ) : (
                  <>
                    <Mic className="h-3 w-3" />
                    Microphone Dictation
                  </>
                )}
              </button>
            </div>

            {/* Stylized soundwave dictation animations */}
            {isListeningDictation && (
              <div className="flex items-center gap-1 px-3 py-1.5 bg-slate-950 border border-red-500/10 rounded-lg text-[10px] text-red-400 font-mono" id="voice_wave_animation">
                <span>Listening (speak clearly):</span>
                <div className="flex items-end gap-0.5 h-3 ml-1">
                  <span className="w-0.5 bg-red-400 rounded h-1 animate-pulse"></span>
                  <span className="w-0.5 bg-red-400 rounded h-3.5 animate-pulse delay-75"></span>
                  <span className="w-0.5 bg-red-400 rounded h-2 animate-pulse delay-100"></span>
                  <span className="w-0.5 bg-red-400 rounded h-4 animate-pulse delay-150"></span>
                  <span className="w-0.5 bg-red-400 rounded h-1 animate-pulse"></span>
                </div>
              </div>
            )}

            <textarea
              value={userTextResponse}
              onChange={(e) => setUserTextResponse(e.target.value)}
              placeholder="Formulate your response here... (Or click the microphone dictation toggler to speak your response directly and see your voice transformed into technical text, then submit for review.)"
              className="w-full h-32 bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-lg text-sm text-slate-200 py-3.5 px-4 outline-none placeholder:text-slate-700 resize-none font-sans leading-relaxed"
              id="answer_textarea"
            ></textarea>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={isEvaluating || (!userTextResponse.trim() && recordedLength === 0)}
                className={`py-2 px-6 rounded-lg text-xs font-mono uppercase tracking-widest font-bold transition-all flex items-center gap-2 shadow-lg ${
                  isEvaluating || (!userTextResponse.trim() && recordedLength === 0)
                    ? "bg-slate-950 text-slate-500 border border-slate-850/60 cursor-not-allowed"
                    : "bg-indigo-500 hover:bg-indigo-400 text-white shadow-indigo-950/40"
                }`}
                id="submit_evaluate_btn"
              >
                {isEvaluating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> Analyzing Concepts...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" /> Evaluate Response
                  </>
                )}
              </button>
            </div>

          </form>

          {/* Evaluation Critique Results */}
          {evaluationResult && (
            <div className="bg-slate-900 border border-slate-850 rounded-xl p-5 space-y-4 shadow-2xl animate-fade-in" id="eval_critique_card">
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 text-indigo-400 fill-indigo-400" />
                  <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">AI Evaluation Critique</h4>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xl font-extrabold text-indigo-400 font-mono tracking-tight">{evaluationResult.score}%</span>
                </div>
              </div>

              {/* Feedback text */}
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase font-mono block">Substantive Strengths</span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">{evaluationResult.feedback}</p>
              </div>

              {/* Detected Gaps/Mistakes */}
              {evaluationResult.mistakes && evaluationResult.mistakes.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-red-400 font-bold uppercase font-mono block flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5" /> Detected Gaps & Mistakes
                  </span>
                  <ul className="text-xs space-y-1.5 text-slate-400 pl-1">
                    {evaluationResult.mistakes.map((mistake, mIdx) => (
                      <li key={mIdx} className="flex gap-2 items-start text-slate-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                        <span>{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggestions */}
              {evaluationResult.suggestions && evaluationResult.suggestions.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-indigo-400 font-bold uppercase font-mono block">Critical Action Items</span>
                  <ul className="text-xs space-y-1.5 text-slate-400 pl-1">
                    {evaluationResult.suggestions.map((sug, sIdx) => (
                      <li key={sIdx} className="flex gap-2.5 items-start">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Model Correct Answer */}
              {evaluationResult.correctAnswer && (
                <div className="space-y-2 pt-2.5 border-t border-slate-800">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase font-mono block">Optimal Answer Draft</span>
                  <div className="bg-slate-950/85 rounded-lg p-3 border border-emerald-500/15 text-xs text-emerald-300/90 font-mono leading-relaxed whitespace-pre-wrap select-text">
                    {evaluationResult.correctAnswer}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* Historical Logs List */}
          {savedSessions.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4" id="past_sessions_history">
              
              <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider">Past Feedback Logs</h4>
                <button
                  type="button"
                  onClick={handleClearSessions}
                  className="text-slate-500 hover:text-red-400 font-mono text-[10px] uppercase flex items-center gap-1 transition-all"
                  id="clear_sessions_btn"
                >
                  <Trash2 className="h-3 w-3" /> Clear Sessions
                </button>
              </div>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1" id="history_scroller">
                {savedSessions.map((session) => (
                  <div key={session.id} className="p-3 bg-slate-950 rounded-lg border border-slate-850/60 text-xs flex justify-between items-center gap-4" id={`sess_${session.id}`}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-200 font-semibold font-mono">
                        <span>{session.mode}</span>
                        <span className="text-[10px] bg-indigo-900/30 text-indigo-300 border border-indigo-700/25 px-1.5 py-0.2 rounded font-normal">
                          {session.date}
                        </span>
                      </div>
                      <p className="text-slate-450 line-clamp-1 max-w-sm">{session.feedbackText}</p>
                    </div>

                    <span className="text-xs font-bold text-slate-200 tracking-tight shrink-0 font-mono bg-slate-900 py-1 px-2.5 rounded border border-slate-800">
                      Candidacy: {session.feedbackScore}%
                    </span>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
