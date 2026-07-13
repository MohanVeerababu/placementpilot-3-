/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Check, AlertCircle, RefreshCw, BarChart2, Star, CheckSquare, Target, Award, ListFilter } from "lucide-react";

interface AssessmentProps {
  onComplete: (score: number) => void;
  savedScore?: number;
  currentRole: string;
}

interface Question {
  id: number;
  question: string;
  category: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

// Stately Question Bank per Career Role Trace
const QUESTIONS_DATABASE: Record<string, Question[]> = {
  "Software Engineer": [
    {
      id: 101,
      question: "What is the worst-case space complexity of finding an element in a balanced BST (Binary Search Tree)?",
      category: "DSA Depth",
      options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
      correctAnswer: 1,
      explanation: "In a balanced Binary Search Tree, the recursive call stack height is logarithmic, yielding O(log N) auxiliary space complexity.",
    },
    {
      id: 102,
      question: "Which index type is optimal for high-cardinality equality-based column search lookups in modern DBMS architectures?",
      category: "Database Engineering",
      options: ["B-Tree Index", "Hash Index", "Bitmap Index", "Inverted Index"],
      correctAnswer: 1,
      explanation: "Hash indexes offer O(1) average-case time complexity specifically for key equality partitions compared to logarithmic B-Trees.",
    },
    {
      id: 103,
      question: "What is the worst-case time complexity of quicksort, and how does choosing a random pivot mathematically mitigate this?",
      category: "Algorithms Theory",
      options: ["O(N log N), prevents unbalanced partitions", "O(N^2), reduces probability of highly skewing partitions to near 0", "O(N), secures quick linear runtime", "O(N^2 log N), helps scale multithreads"],
      correctAnswer: 1,
      explanation: "Quicksort worst case is O(N^2) if partitions are extremely skewed. Randomizing the pivot guarantees balanced expected splits (average O(N log N) with high probability).",
    },
    {
      id: 104,
      question: "In distributed system design, what are the primary trade-offs of using write-ahead logging (WAL) versus write-through cache protocols?",
      category: "Distributed Systems",
      options: [
        "WAL trade-offs are slower recovery speeds",
        "WAL ensures high durability by appending logs before mutation, while write-through cache slows down writes but speeds up reads",
        "Write-through cache is completely prone to unrecoverable silent data corruption",
        "There are no functional performance differences and they are interchangeable"
      ],
      correctAnswer: 1,
      explanation: "Write-Ahead Logging ensures database transaction durability by committing logs to disk ahead of memory changes, whereas write-through caches focus immediately on sync speeds.",
    },
    {
      id: 105,
      question: "Which pattern prevents race conditions when multiple microservices update the same high-frequency billing ledger database concurrently?",
      category: "Systems Concurrency",
      options: ["Stateless JWT validation", "Optimistic Concurrency Control (OCC) using version ticks", "Linear execution loops", "Direct dirty read isolation levels"],
      correctAnswer: 1,
      explanation: "OCC with version counters restricts writes if another thread updated the row since read time, avoiding race locks without heavy database row-locking overhead.",
    },
    {
      id: 106,
      question: "Explain the architectural difference between a Hash map lookup and an AVL Tree range search representation.",
      category: "Data Structures",
      options: [
        "Hash map lookup is O(1) but lacks ordering, while AVL Trees maintain sorted keys enabling O(log N) range searches",
        "AVL Trees require O(N^2) space complexity",
        "Hash maps operate on balanced tree roots only",
        "Both are identical in terms of ordering capability"
      ],
      correctAnswer: 0,
      explanation: "Hash maps use buckets for key-value slots bringing O(1) lookup but lose key order. Balanced BSTs like AVL Trees maintain strict binary order, facilitating fast range retrieval.",
    }
  ],
  "Data Analyst": [
    {
      id: 201,
      question: "What is the mathematical difference between standard standard deviation and Bessel-corrected standard deviation (n-1) in demographic forecasting?",
      category: "Advanced Statistics",
      options: [
        "Bessel's correction acts to inflate sample estimates to adjust for unrepresentative narrow-range sample selections",
        "Bessel's correction eliminates random data correlation entirely",
        "Standard standard deviation calculates over n-1, whereas Bessel uses raw parameter boundaries",
        "There is no difference in mathematical output"
      ],
      correctAnswer: 0,
      explanation: "Bessel's correction uses n-1 instead of n in sample variance to correct the bias of underestimate of the true population variance.",
    },
    {
      id: 202,
      question: "When parsing hierarchical organizational datasets inside a standard database system, which keyword handles multi-level parent-child tree layouts?",
      category: "SQL Engineering",
      options: ["SELECT DISTINCT", "RECURSIVE Common Table Expressions (CTEs)", "WINDOW PARTITION BY ROWS", "GROUP BY CUBE"],
      correctAnswer: 1,
      explanation: "WITH RECURSIVE allows queries to reference their own output iteratively, which is ideal for computing paths or hierarchies in records.",
    },
    {
      id: 203,
      question: "What is the consequence of applying multiple high-density charts to a Tableau dashboard pulling from more than 15 million rows of cold data?",
      category: "Visualization Systems",
      options: [
        "Tableau will crash natively with memory exceptions",
        "Performance degrades significantly due to real-time client-side coordinate rendering and unindexed SQL query scanning",
        "It will perform lightning fast as long as you use pie charts",
        "Data transforms to null parameters automatically"
      ],
      correctAnswer: 1,
      explanation: "Millions of raw data rows require high client-side CPU consumption if not pre-aggregated, causing rendering freezes and unindexed query load in DBMS backends.",
    },
    {
      id: 204,
      question: "What does a high positive coefficient discrepancy mean when interpreting multivariate linear regressions?",
      category: "Predictive Analytics",
      options: [
        "The model is guaranteed to have zero prediction errors",
        "Strong positive relation of the independent variable with the dependent response, holding other variables constant",
        "High correlation with errors only",
        "The variables are perfectly collinear making estimation impossible"
      ],
      correctAnswer: 1,
      explanation: "The coefficient represents the change in the dependent parameter per unit difference in the independent option, assuming other features remain constant.",
    },
    {
      id: 205,
      question: "How should you clean up skewed outliers in an experimental user metric dataset before preparing a regression line plot?",
      category: "Data Wrangling",
      options: [
        "Delete all values above the average threshold manually",
        "Use robust scaling, winsorization, or IQR (Interquartile Range) boundary trimming to clamp extreme outliers safely",
        "Multiply the dataset by log multipliers blindly",
        "No cleanup is required as linear regressions ignore high outliers"
      ],
      correctAnswer: 1,
      explanation: "Trimming via IQR (1.5x threshold) or winsorizing limits extreme skewness, preventing regression models from warping parameters toward non-representative clusters.",
    }
  ],
  "Full Stack Specialist": [
    {
      id: 301,
      question: "In React's modern Fiber architecture, how are rendering tasks scheduled and executed safely without blocking main UI threads?",
      category: "Frontend Core",
      options: [
        "React uses direct multithreading inside web browsers",
        "Fiber breaks rendering execution into incremental time-sliced work units, prioritizing urgent user inputs",
        "Fiber forces sync compilation in the background",
        "Fiber is a simulated server-side mechanism irrelevant to browser threads"
      ],
      correctAnswer: 1,
      explanation: "React Fiber coordinates concurrent re-evaluations. It can pause, resume, or abort low-priority rendering chunks to prevent frame-drops during complex UI calculations.",
    },
    {
      id: 302,
      question: "What is the core benefit of the HTTP/2 protocol over the traditional HTTP/1.1 protocol when retrieving multiple front-end assets?",
      category: "Web Networking",
      options: [
        "Complete removal of TCP protocols",
        "Multiplexing multiple requests and responses concurrently over a single TCP connection",
        "Mandatory encryption at the client-side binary compiler level",
        "Faster server database execution speeds"
      ],
      correctAnswer: 1,
      explanation: "HTTP/2 introduces request multiplexing on a single persistent TCP loop, eliminating the HOL (Head-of-Line) blocking common in HTTP/1's sequential transport channels.",
    },
    {
      id: 303,
      question: "How do you protect JSON Web Token (JWT) credentials from Cross-Site Scripting (XSS) extraction in modern browser client systems?",
      category: "API Security",
      options: [
        "Store the JWT token strictly in localStorage keys",
        "Store the token inside an httpOnly, Secure, and SameSite=Strict cookie configuration",
        "Encrypt the token inside local session cookies using standard Base64 layouts",
        "Expose the JWT token via global window objects"
      ],
      correctAnswer: 1,
      explanation: "httpOnly flags prevent client-side JavaScript from reading cookie contents, making it exceptionally resilient against XSS scripts attempting token extraction.",
    },
    {
      id: 304,
      question: "Which pattern handles database double-write buffer errors and WAL logs when full-stack database engines crash mid-commit?",
      category: "Backend Databases",
      options: [
        "Immediate auto-restoration via backup zip archives",
        "Two-Phase Commit (2PC) or Write-Ahead Log recovery phases during database instance boot initialization",
        "System forces user to repeat the API request",
        "Full-stack engines ignore partial commits automatically"
      ],
      correctAnswer: 1,
      explanation: "Write-Ahead Logs (WAL) are written sequentially to disk before data modification, allowing the database engine's recovery cycle to roll back uncommitted nodes.",
    },
    {
      id: 305,
      question: "What does the Cross-Origin Resource Sharing (CORS) preflight request execute under the hood?",
      category: "Network Security",
      options: [
        "An HTTP POST containing encrypted secret headers",
        "An HTTP OPTIONS handshake validating allowed origins, headers, and methods with the server before actual delivery",
        "A background websocket initialization",
        "An HTML validation frame inside child iframe components"
      ],
      correctAnswer: 1,
      explanation: "For non-simple requests, browsers send an OPTIONS fallback check to confirm server allowance. High-performance CORS policies prevent cross-site parameter hijacking.",
    }
  ],
  "ML Architect": [
    {
      id: 401,
      question: "What are the core activation function differences between a standard GeLU (Gaussian Error Linear Unit) and Swish?",
      category: "Deep Learning Neural Networks",
      options: [
        "GeLU is strict zero below baseline limits, while Swish is perfectly linear",
        "GeLU uses stochastic Gaussian weights whereas Swish operates as a self-gated sigmoidal shape",
        "Both functions represent simple step-limits and lack derivative calculations",
        "GeLU requires deep recurrent recurrent loops to evaluate"
      ],
      correctAnswer: 1,
      explanation: "GeLU weights inputs by their probability value under a normal distribution, while Swish represents x * sigmoid(beta * x), a closely related self-gated non-linear curve.",
    },
    {
      id: 402,
      question: "How does speculative decoding safely speed up the inference process of massive language models?",
      category: "Inference Optimization",
      options: [
        "By running fewer steps inside the self-attention block",
        "By using a small, lightweight draft model to generate candidate tokens which are verified in parallel by the large oracle model",
        "By discarding the system prompt parameters",
        "By quantizing all float parameters to single-bit layers"
      ],
      correctAnswer: 1,
      explanation: "Speculatory structures run high-speed drafting. A larger oracle model assesses multiple drafted token sequences in a single forward pass, providing high acceleration while preserving exact output.",
    },
    {
      id: 403,
      question: "Which sharding technique describes splitting model weights and state tensors across multi-GPU setups during massive LLM training?",
      category: "Distributed Training",
      options: ["Direct weight decay clustering", "Fully Sharded Data Parallel (FSDP)", "Local micro-batch averaging", "Recurrent queue shuffling"],
      correctAnswer: 1,
      explanation: "FSDP shards model parameters, gradients, and optimizer states across data-parallel ranks, reducing memory footprints per accelerator card.",
    },
    {
      id: 404,
      question: "How do you systematically detect and remediate catastrophic covariate shift (data drift) on real-time classification endpoints?",
      category: "MLOps",
      options: [
        "By periodically monitoring feature summary statistics (e.g. via Kolmogorov-Smirnov test) and re-training when distribution gaps widen",
        "By increasing model learning rates inside client containers",
        "By deleting historic analytical indices from PostgreSQL databases",
        "By swapping classification models for standard decision trees"
      ],
      correctAnswer: 0,
      explanation: "Covariate shifts occur when incoming data distribution drifts from training layouts. Analytical tests (KS, PSI) identify variance gaps, marking needed trigger pipelines.",
    }
  ],
  "SRE DevOps": [
    {
      id: 501,
      question: "How do Linux Kernel cgroups and namespaces differ in terms of resource control versus process isolation?",
      category: "Kernel Systems",
      options: [
        "Namespaces impose strict memory usage limits, whereas cgroups control network routing limits",
        "cgroups enforce physical boundary limits (CPU, memory, storage), while namespaces isolate visual system states (PID, network, mounts)",
        "Both are identical and refer to virtualization scripts",
        "They are microservices designed for load balancing only"
      ],
      correctAnswer: 1,
      explanation: "control groups (cgroups) manage resource allocation limits, whereas namespaces isolate what a process can see, together creating containerization foundations.",
    },
    {
      id: 502,
      question: "Which Kubernetes health probe determines if a container must be terminated and immediately spun up as a fresh instance?",
      category: "K8s Orchestration",
      options: ["Readiness Probe", "Liveness Probe", "Startup Probe", "Connectivity Check"],
      correctAnswer: 1,
      explanation: "Liveness probes assess container health. If they fail consecutive counts, the kubelet kills the container and triggers restarting according to policies.",
    },
    {
      id: 503,
      question: "How does strict mutual TLS (mTLS) secure microservices crossing high-performance service meshes like Istio?",
      category: "Network Security",
      options: [
        "By verifying passwords inside HTTP basic auth headers",
        "By establishing dual-direction certificate validation (identity checks and active asymmetric encryption) on both the client and server",
        "By blocking outer internet protocols entirely",
        "By compressing TCP headers inside the transport stream"
      ],
      correctAnswer: 1,
      explanation: "mTLS uses sidecar proxies to perform bidirectional X.509 certificate check validation and wire encryption, isolating system nodes from traffic eavesdropping.",
    },
    {
      id: 504,
      question: "What metric is most vital when monitoring downstream API latency regressions under heavy user load?",
      category: "Site Reliability",
      options: ["Mean Time to Detect (MTTD)", "P99 (99th Percentile) response latency tracking", "Average response speeds of cached files", "Raw byte transport volumes"],
      correctAnswer: 1,
      explanation: "P99 shows tail latency (the worst 1% of transactions). Averages mask massive spikes of delays encountered by users, making P99 the standard metric.",
    }
  ]
};

export default function Assessment({ onComplete, savedScore, currentRole }: AssessmentProps) {
  // Safe default matching of target career tracks
  const normalizedRole = QUESTIONS_DATABASE[currentRole] ? currentRole : "Software Engineer";
  const rawQuestionsPool = QUESTIONS_DATABASE[normalizedRole];

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [scoreAchieved, setScoreAchieved] = useState<number | null>(savedScore || null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(savedScore !== undefined && savedScore > 0);

  // Initialize and select dynamic, unique question diversity layout
  useEffect(() => {
    // 1. Load previously answered questions list from localStorage
    const savedAnsweredKey = `placement_pilot_answered_qids_${normalizedRole}`;
    let answeredIds: number[] = [];
    try {
      const stored = localStorage.getItem(savedAnsweredKey);
      if (stored) {
        answeredIds = JSON.parse(stored);
      }
    } catch (e) {
      console.warn("Error parsing answered questions database:", e);
    }

    // 2. Filter questions pool to avoid repeating questions
    let filtered = rawQuestionsPool.filter((q) => !answeredIds.includes(q.id));

    // If we've answered all or don't have enough, clear history for this track and draw from full list
    if (filtered.length < 3) {
      filtered = [...rawQuestionsPool];
      localStorage.setItem(savedAnsweredKey, JSON.stringify([]));
    }

    // 3. Shuffle selection randomly & pick up to 5 questions
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const selectedBatch = shuffled.slice(0, 5);

    setQuestions(selectedBatch);
    setCurrentStep(0);
    setSelectedAnswers({});
    setShowExplanation(false);
  }, [normalizedRole]);

  const handleSelectAnswer = (optionIdx: number) => {
    if (showExplanation) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentStep]: optionIdx
    }));
  };

  const handleNext = () => {
    setShowExplanation(false);
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Calculate final score
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctAnswer) {
          correctCount++;
        }
      });
      const calculatedScore = Math.round((correctCount / questions.length) * 100);
      
      // Save answered IDs in localStorage history to maintain diversity
      const savedAnsweredKey = `placement_pilot_answered_qids_${normalizedRole}`;
      let answeredIds: number[] = [];
      try {
        const stored = localStorage.getItem(savedAnsweredKey);
        if (stored) answeredIds = JSON.parse(stored);
      } catch (e) {}

      const newlyAnswered = questions.map(q => q.id);
      const updatedAnswered = Array.from(new Set([...answeredIds, ...newlyAnswered]));
      localStorage.setItem(savedAnsweredKey, JSON.stringify(updatedAnswered));

      setScoreAchieved(calculatedScore);
      setIsSubmitted(true);
      onComplete(calculatedScore);
    }
  };

  const handleReset = () => {
    // Trigger reshuffle & dynamic draw for next attempt
    const savedAnsweredKey = `placement_pilot_answered_qids_${normalizedRole}`;
    let answeredIds: number[] = [];
    try {
      const stored = localStorage.getItem(savedAnsweredKey);
      if (stored) answeredIds = JSON.parse(stored);
    } catch (e) {}

    let filtered = rawQuestionsPool.filter((q) => !answeredIds.includes(q.id));
    if (filtered.length < 3) {
      filtered = [...rawQuestionsPool];
      localStorage.setItem(savedAnsweredKey, JSON.stringify([]));
    }

    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    const selectedBatch = shuffled.slice(0, 5);

    setQuestions(selectedBatch);
    setSelectedAnswers({});
    setCurrentStep(0);
    setShowExplanation(false);
    setScoreAchieved(null);
    setIsSubmitted(false);
  };

  if (questions.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center" id="assessment_loading">
        <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin mx-auto mb-2" />
        <span className="text-sm text-slate-400 font-mono">Assembling Dynamic Question Framework...</span>
      </div>
    );
  }

  const currentQuestion = questions[currentStep];
  const isAnswered = selectedAnswers[currentStep] !== undefined;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl text-slate-100" id="assessment_widget">
      
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 mb-6 gap-3" id="assessment_heading">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-indigo-400" />
          <div>
            <h3 className="text-lg font-mono font-bold text-white tracking-wide">
              {normalizedRole} Assessment
            </h3>
            <p className="text-[10px] text-slate-500 font-mono capitalize">
              Domain-Specific Skill Mapping • Track: {normalizedRole}
            </p>
          </div>
        </div>
        {isSubmitted && scoreAchieved !== null && (
          <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-lg font-mono font-semibold" id="saved_score_lbl">
            Acquired Placement Readiness: {scoreAchieved}%
          </span>
        )}
      </div>

      {!isSubmitted ? (
        <div id="quiz_step_layout">
          
          {/* Progress Tracker Bar */}
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-2">
            <span>Concept evaluation {currentStep + 1} of {questions.length}</span>
            <span>{Math.round(((currentStep + 1) / questions.length) * 100)}% Complete</span>
          </div>
          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden mb-6">
            <div
              className="bg-indigo-500 h-1.5 transition-all duration-300"
              style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
            ></div>
          </div>

          {/* Question Segment */}
          <div className="mb-6">
            <span className="text-xs font-mono bg-indigo-900/40 text-indigo-300 border border-indigo-700/30 px-2 py-1 rounded-md">
              {currentQuestion.category}
            </span>
            <h4 className="text-base text-white font-medium mt-3 leading-relaxed" id="assess_question_text">
              {currentQuestion.question}
            </h4>
          </div>

          {/* Options grid */}
          <div className="grid grid-cols-1 gap-3 mb-6" id="assess_options">
            {currentQuestion.options.map((option, idx) => {
              const selected = selectedAnswers[currentStep] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectAnswer(idx)}
                  disabled={showExplanation}
                  className={`w-full text-left p-4 rounded-xl text-sm border transition-all ${
                    selected
                      ? "bg-indigo-600/20 border-indigo-500 text-white font-semibold shadow-lg shadow-indigo-950/20"
                      : "bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-950/90 hover:border-slate-705"
                  }`}
                  id={`opt_btn_${idx}`}
                >
                  <div className="flex justify-between items-center gap-3">
                    <span className="font-sans">{option}</span>
                    <div className={`h-4 w-4 rounded-full flex items-center justify-center text-white shrink-0 ${
                      selected ? "bg-indigo-500" : "border border-slate-800"
                    }`}>
                      {selected && <Check className="h-2.5 w-2.5" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Explanation Banner */}
          {showExplanation && (
            <div className="p-4 bg-slate-950/90 border border-slate-800 rounded-lg text-sm text-slate-300 mb-6 flex gap-3 leading-relaxed" id="assess_explanation_box">
              <AlertCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-[10px] text-indigo-300 mb-1 font-bold uppercase tracking-wider">Solution Justification</p>
                <p className="text-slate-400 text-xs">{currentQuestion.explanation}</p>
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="flex gap-3 justify-end border-t border-slate-850 pt-4 mt-6">
            {isAnswered && !showExplanation && (
              <button
                onClick={() => setShowExplanation(true)}
                className="px-4 py-2 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg text-xs font-mono uppercase tracking-wider font-semibold transition-all"
                id="show_expl_btn"
              >
                Inspect Solution Explanation
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!isAnswered}
              className={`px-6 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all ${
                isAnswered
                  ? "bg-indigo-500 hover:bg-indigo-400 text-white"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
              id="next_step_btn"
            >
              {currentStep === questions.length - 1 ? "Compile & Submit" : "Advance Question"}
            </button>
          </div>
        </div>
      ) : (
        /* Dynamic Scoring Post-Assessment Summary View */
        <div className="py-2" id="assessment_result_layout">
          <div className="text-center max-w-xl mx-auto mb-8 space-y-3">
            <div className="inline-flex p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 shadow-xl shadow-indigo-950/40">
              <Star className="h-8 w-8 fill-indigo-400" />
            </div>
            <h4 className="text-xl font-bold font-mono tracking-tight text-white uppercase">
              Assessment Summary Compiled!
            </h4>
            <p className="text-xs text-slate-400">
              Your domain readiness scores have been evaluated across core conceptual benchmarks. Storing your placement competence metrics to generate your learning path.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            
            {/* Score Circle Panel */}
            <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">
                Evaluation Score
              </span>
              <div className="relative flex items-center justify-center">
                <div className="text-4xl font-extrabold text-indigo-400 tracking-tight">
                  {scoreAchieved}%
                </div>
              </div>
              <span className="text-[10px] font-mono text-indigo-300 bg-indigo-900/10 px-2 py-0.5 rounded border border-indigo-800/20 mt-1">
                {scoreAchieved && scoreAchieved >= 80 ? "Level: Advanced" : scoreAchieved && scoreAchieved >= 50 ? "Level: Intermediate" : "Level: Initial Foundations"}
              </span>
            </div>

            {/* Performance Review Status */}
            <div className="bg-slate-950 border border-slate-850 p-5 rounded-2xl md:col-span-2 space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-900 pb-2">
                <Target className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">Placement Readiness Checklist</span>
              </div>
              
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Verified <strong>{normalizedRole}</strong> track competencies.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Calculated dynamic response intervals to align correct concepts.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Filtered questions history (tracked answered list with zero repeats).</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Breakdown / Review Answers Panel */}
          <div className="border border-slate-850 bg-slate-950/40 rounded-xl p-5 mb-8 space-y-4">
            <h5 className="text-xs font-mono font-bold text-white uppercase tracking-wider border-b border-slate-850 pb-2 flex items-center gap-2">
              <ListFilter className="h-3.5 w-3.5 text-indigo-400" />
              Detailed Analytical Breakdown
            </h5>
            
            <div className="space-y-4 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
              {questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.correctAnswer;
                return (
                  <div key={q.id} className="border-b border-slate-900 last:border-0 pb-3 last:pb-0 text-xs">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-slate-300 font-medium">
                        Q{idx + 1}: {q.question}
                      </p>
                      <span className={`px-2 py-0.5 rounded font-mono text-[9px] shrink-0 ${
                        isCorrect ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                        {isCorrect ? "Correct" : "Incorrect"}
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-500 leading-relaxed pl-3 border-l border-slate-800">
                      <strong className="text-indigo-400 font-medium">Justification:</strong> {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 justify-center border-t border-slate-850 pt-6">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-mono uppercase tracking-widest font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-950/40"
              id="retake_assess_btn"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Recalibrate and Draw New Questions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
