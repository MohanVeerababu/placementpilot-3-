/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { KnowledgePage, VideoTopic } from "../types";
import {
  BookOpen,
  ArrowLeft,
  Youtube,
  Clock,
  ExternalLink,
  Code,
  CheckCircle,
  Play,
  Bookmark,
  ChevronRight
} from "lucide-react";

const KNOWLEDGE_PAGES_DATA: Record<string, Omit<KnowledgePage, "completed">> = {
  arrays: {
    slug: "arrays",
    title: "Arrays & Contiguous Memory Lists",
    category: "DSA Depth",
    overview: "Arrays are fundamentals of computer science storage, allocating continuous blocks of system memory addresses. Understanding sliding windows, two pointers, and memory offsets is required for Big Tech screening gates.",
    topics: [
      "Memory offsets and contiguous block allocations",
      "Two-pointer techniques for sorting and validation",
      "Sliding window algorithms for maximum elements",
      "Prefix sum tables for range queries"
    ],
    resources: [
      "LeetCode Easy & Medium arrays index",
      "GeeksForGeeks Array Theory and Memory maps",
      "University of California Arrays Lecture PDF"
    ],
    practiceProblems: [
      "Two Sum in O(N) runtime",
      "3Sum closest element optimization",
      "Subarray Product less than K query",
      "Rotate Array by K elements safely"
    ],
    videos: [
      {
        title: "Arrays & Two Pointers Complete Guide",
        youtubeUrl: "https://www.youtube.com/results?search_query=arrays+two+pointers+tutorial",
        duration: "24 mins"
      },
      {
        title: "Sliding Window Maximum Code Walkthrough",
        youtubeUrl: "https://www.youtube.com/results?search_query=sliding+window+maximum+leetcode",
        duration: "18 mins"
      }
    ]
  },
  sql: {
    slug: "sql",
    title: "SQL Query Optimization & Database Schemas",
    category: "Database Engineering",
    overview: "Relational queries determine service performance. Recruiting exams check outer join limits, indexing types, query analyzer speeds, and concurrency issues.",
    topics: [
      "Inner joints versus outer bounds",
      "B-Tree index maps vs Hash indexes",
      "Analytical window partition rank clauses",
      "ACID transactions isolation protocols"
    ],
    resources: [
      "SQLBolt Interactive Query sandbox",
      "Use The Index, Luke! - Index Guide",
      "PostgreSQL isolation documentation files"
    ],
    practiceProblems: [
      "Calculate 3rd Highest salary using partitioning",
      "Construct multi-join user metrics summaries",
      "Implement incremental aggregate indexes",
      "Resolve deadlock simulation templates"
    ],
    videos: [
      {
        title: "SQL Joins and Window Functions Visualized",
        youtubeUrl: "https://www.youtube.com/results?search_query=sql+joins+tutorial+advanced",
        duration: "30 mins"
      },
      {
        title: "How Database Indexes Work - Deep Dive",
        youtubeUrl: "https://www.youtube.com/results?search_query=database+indexes+system+explained",
        duration: "25 mins"
      }
    ]
  },
  python: {
    slug: "python",
    title: "Python Memory & OOP Structures",
    category: "Languages Core",
    overview: "Python is favored for analytics and core servers. Standard interviews evaluate list comprehension performance, garbage collector rules, multi-threading GIL bounds, and custom decorators.",
    topics: [
      "Global Interpreter Lock (GIL) and process sync",
      "List, dict, and set generator functions",
      "Class inheritance and MRO sequence",
      "Custom decorator factories wrappers"
    ],
    resources: [
      "RealPython Deep Dives on memory",
      "Python standard MRO evaluation files",
      "PEP-8 standard compliance checklist"
    ],
    practiceProblems: [
      "Build a rate limiter using decorators",
      "Optimize data filtering using generators",
      "Resolve reference count memory leaks",
      "Create custom meta-classes for validators"
    ],
    videos: [
      {
        title: "Python Decorators from Beginner to Advanced",
        youtubeUrl: "https://www.youtube.com/results?search_query=python+decorators+explained",
        duration: "15 mins"
      },
      {
        title: "The Python GIL and AsyncIO concurrency model",
        youtubeUrl: "https://www.youtube.com/results?search_query=python+gil+asyncio+tutorial",
        duration: "22 mins"
      }
    ]
  },
  java: {
    slug: "java",
    title: "Java Virtal Machine (JVM) & Collection Framework",
    category: "Languages Core",
    overview: "Java drives enterprise backends. Placement tests challenge candidates on Heap vs Stack allocation, garbage collectors, collections safety, and Spring IoC models.",
    topics: [
      "JVM execution, Heap spaces, and stack frames",
      "Garbage collection algorithms (G1, ZGC)",
      "Sync HashMap vs ConcurrentHashMap structures",
      "Spring boot dependency injection & auto-config"
    ],
    resources: [
      "Baeldung Spring Boot guides",
      "Oracle JVM spec index documentation",
      "Effective Java by Joshua Bloch pointers list"
    ],
    practiceProblems: [
      "Implement a thread-safe Singleton cache",
      "Design spring database repository layers",
      "Optimize memory profiling on heap sizes",
      "Construct collection filters using Streams"
    ],
    videos: [
      {
        title: "How Java Virtual Machine Works Under the Hood",
        youtubeUrl: "https://www.youtube.com/results?search_query=jvm+architecture+tutorial",
        duration: "20 mins"
      },
      {
        title: "Comprehensive Spring Boot Architecture Complete Course",
        youtubeUrl: "https://www.youtube.com/results?search_query=spring+boot+architecture+guide",
        duration: "35 mins"
      }
    ]
  },
  react: {
    slug: "react",
    title: "React Web Performance & Fiber Reconciliation",
    category: "Full Stack Design",
    overview: "Modern full-stack builds rely on component architectures. Knowing how reconciliation operates, when virtual DOM diffs occur, and how state memoizations work, avoids rendering bottlenecks.",
    topics: [
      "React Fiber reconciler commit lifecycle steps",
      "Memoization optimizations with useMemo & useCallback",
      "State preservation and keys management",
      "Server-sent events web socket client states"
    ],
    resources: [
      "React official docs on reconciliation and Fiber",
      "React-spec rendering hooks profiling tools",
      "Dan Abramov blog files on state synchronization"
    ],
    practiceProblems: [
      "Debug infinite render loop in custom state hooks",
      "Optimize long scroll list with virtual nodes",
      "Form state controller with debounced filters",
      "Build real-time chat websocket connection wrapper"
    ],
    videos: [
      {
        title: "React Fiber Architecture Visualized and Explained",
        youtubeUrl: "https://www.youtube.com/results?search_query=react+fiber+reconciliation",
        duration: "18 mins"
      },
      {
        title: "useMemo, useCallback, and React.memo Common Mistakes",
        youtubeUrl: "https://www.youtube.com/results?search_query=usememo+usecallback+react+memo",
        duration: "24 mins"
      }
    ]
  }
};

interface KnowledgeBaseProps {
  currentRole: string;
  currentDomain: string;
}

const KNOWLEDGE_FILTER_MAP: Record<string, { roles: string[], skills: string[] }> = {
  arrays: {
    roles: ["Software Engineer", "ML Architect"],
    skills: ["DSA"]
  },
  sql: {
    roles: ["Data Analyst", "Full Stack Specialist", "ML Architect", "SRE DevOps"],
    skills: ["SQL"]
  },
  python: {
    roles: ["ML Architect", "SRE DevOps", "Data Analyst"],
    skills: ["Python"]
  },
  java: {
    roles: ["Software Engineer"],
    skills: ["Java", "C++", "C"]
  },
  react: {
    roles: ["Full Stack Specialist"],
    skills: ["Full Stack", "TypeScript"]
  }
};

export default function KnowledgeBase({ currentRole, currentDomain }: KnowledgeBaseProps) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [practiceStatus, setPracticeStatus] = useState<Record<string, boolean>>({});

  // Sync completed states on mount
  useEffect(() => {
    const saved = localStorage.getItem("placement_completed_knowledge");
    if (saved) {
      try {
        setCompletedSlugs(JSON.parse(saved));
      } catch (e) {}
    }

    const savedPractice = localStorage.getItem("placement_practice_problems");
    if (savedPractice) {
      try {
        setPracticeStatus(JSON.parse(savedPractice));
      } catch (e) {}
    }
  }, []);

  const handleToggleComplete = (slug: string) => {
    const updated = completedSlugs.includes(slug)
      ? completedSlugs.filter(s => s !== slug)
      : [...completedSlugs, slug];

    setCompletedSlugs(updated);
    localStorage.setItem("placement_completed_knowledge", JSON.stringify(updated));
  };

  const handleTogglePractice = (problemId: string) => {
    const updated = {
      ...practiceStatus,
      [problemId]: !practiceStatus[problemId]
    };
    setPracticeStatus(updated);
    localStorage.setItem("placement_practice_problems", JSON.stringify(updated));
  };

  const handleVideoClick = (video: VideoTopic) => {
    window.open(video.youtubeUrl, "_blank");
  };

  if (activeSlug) {
    const page = KNOWLEDGE_PAGES_DATA[activeSlug];
    if (!page) {
      setActiveSlug(null);
      return null;
    }

    const isPageCompleted = completedSlugs.includes(activeSlug);

    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl text-slate-100 font-sans" id={`knowledge_page_${activeSlug}`}>
        
        {/* Detail page Actions */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <button
            onClick={() => setActiveSlug(null)}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-all bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800/80 hover:border-slate-700"
            id="back_to_kb_list_btn"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Library Index
          </button>

          <button
            onClick={() => handleToggleComplete(activeSlug)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono border transition-all flex items-center gap-2 shadow ${
              isPageCompleted
                ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400"
                : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500"
            }`}
            id={`toggle_kb_complete_${activeSlug}`}
          >
            <CheckCircle className="h-4 w-4" />
            {isPageCompleted ? "Capability Acquired!" : "Identify as Complete"}
          </button>
        </div>

        {/* Hero Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2.5 text-xs text-indigo-400 font-mono font-semibold uppercase tracking-wider mb-2">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{page.category} Core Syllabus</span>
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-white">{page.title}</h3>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed max-w-3xl">{page.overview}</p>
        </div>

        {/* Detail Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Topics and Resources */}
          <div className="space-y-6">
            
            <div className="bg-slate-950/40 border border-slate-800/80 p-5 rounded-xl">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider mb-3">Core Technical Topics</h4>
              <ul className="space-y-2.5 text-sm text-slate-300">
                {page.topics.map((t, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start">
                    <ChevronRight className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/40 border border-slate-800/80 p-5 rounded-xl">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider mb-3">University Resources</h4>
              <ul className="space-y-2.5 text-sm text-slate-300">
                {page.resources.map((r, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start">
                    <Bookmark className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                    <span className="cursor-pointer hover:underline text-indigo-400">{r}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Interactive practice and Videos */}
          <div className="space-y-6">
            
            <div className="bg-slate-950/40 border border-slate-800/80 p-5 rounded-xl">
              <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider mb-3">Gateway Practice Problems</h4>
              <div className="space-y-2.5 text-sm text-slate-300">
                {page.practiceProblems.map((p, idx) => {
                  const probId = `${activeSlug}_prob_${idx}`;
                  const isDone = practiceStatus[probId];
                  return (
                    <div
                      key={idx}
                      onClick={() => handleTogglePractice(probId)}
                      className={`p-3 rounded-lg border cursor-pointer hover:border-slate-700 transition-all flex items-center justify-between gap-3 ${
                        isDone ? "bg-slate-950/80 border-slate-800/80 opacity-60 text-slate-500" : "bg-slate-900 border-slate-800"
                      }`}
                      id={`prob_row_${idx}`}
                    >
                      <span className={isDone ? "line-through" : ""}>{p}</span>
                      <button
                        type="button"
                        className={`h-4.5 w-4.5 rounded text-xs flex items-center justify-center transition-all border ${
                          isDone ? "bg-emerald-500 border-emerald-400 text-slate-950" : "border-slate-800 bg-slate-950"
                        }`}
                        id={`prob_checkbox_${idx}`}
                      >
                        {isDone && <CheckCircle className="h-3 w-3" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Videos Section */}
            <div className="bg-slate-950/40 border border-slate-800/80 p-5 rounded-xl">
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-3">
                <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider">Syllabus Video Support</h4>
                <span className="text-[10px] text-slate-500 uppercase font-mono">YouTube Handlers</span>
              </div>
              <div className="space-y-3">
                {page.videos.map((vid, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleVideoClick(vid)}
                    className="group bg-slate-950/60 hover:bg-slate-950 p-3.5 rounded-lg border border-slate-850 hover:border-slate-750 transition-all cursor-pointer flex items-center justify-between gap-4"
                    id={`vid_card_${idx}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="p-2 bg-red-500/10 text-red-500 group-hover:bg-red-500/20 rounded-lg transition-all shrink-0">
                        <Youtube className="h-5 w-5" />
                      </span>
                      <div>
                        <h5 className="text-sm font-semibold text-slate-200 group-hover:text-white transition-all line-clamp-1">{vid.title}</h5>
                        <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5 font-mono">
                          <Clock className="h-3 w-3" />
                          <span>{vid.duration} duration</span>
                        </div>
                      </div>
                    </div>
                    <Play className="h-4.5 w-4.5 text-slate-600 group-hover:text-white transition-all shrink-0" />
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    );
  }

  const filteredPages = Object.values(KNOWLEDGE_PAGES_DATA).filter((page) => {
    const meta = KNOWLEDGE_FILTER_MAP[page.slug];
    if (!meta) return false;

    const roleMatches = meta.roles.includes(currentRole);
    const domainMatches = meta.skills.includes(currentDomain);

    const hasIntersection = Object.values(KNOWLEDGE_PAGES_DATA).some((p) => {
      const m = KNOWLEDGE_FILTER_MAP[p.slug];
      return m && m.roles.includes(currentRole) && m.skills.includes(currentDomain);
    });

    if (hasIntersection) {
      return roleMatches && domainMatches;
    }

    return roleMatches || domainMatches;
  });

  return (
    <div className="space-y-6 text-slate-100 font-sans" id="kb_grid_index">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-xl font-mono font-bold text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-400" />
          Gateway Curriculum Library
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Access high-impact detailed modules for placement screening and coding structures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="kb_cards_container">
        {filteredPages.map((page) => {
          const isDone = completedSlugs.includes(page.slug);
          return (
            <div
              key={page.slug}
              onClick={() => setActiveSlug(page.slug)}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-500/30 p-5 rounded-xl cursor-pointer hover:shadow-lg transition-all flex flex-col justify-between relative overflow-hidden group"
              id={`kb_card_${page.slug}`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest font-semibold">
                    {page.category}
                  </span>
                  {isDone && <CheckCircle className="h-4.5 w-4.5 text-emerald-400" />}
                </div>

                <h4 className="text-base font-bold text-white group-hover:text-indigo-400 transition-all font-mono leading-tight">
                  {page.title}
                </h4>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {page.overview}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs font-mono pt-4 mt-6 border-t border-slate-850 text-indigo-400 group-hover:text-indigo-300">
                <span className="text-slate-600 group-hover:text-slate-500 transition-all">Syllabus overview</span>
                <span className="flex items-center gap-0.5 font-bold">
                  Open Module
                  <ChevronRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
