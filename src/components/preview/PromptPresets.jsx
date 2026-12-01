import { useState, useRef, useEffect } from 'react';

const PRESETS = [
  {
    id: 'bug_security_audit',
    category: 'Security & Quality',
    title: 'Security Audit & Vulnerability Scan',
    desc: 'OWASP Top 10, sanitization, auth leaks & race conditions',
    prompt: `You are a Principal Security Engineer and AppSec Specialist. Perform a rigorous vulnerability and code quality audit on the attached repository codebase.

Audit Directives:
1. Identify high-severity vulnerabilities (injection, XSS, broken access control, CSRF, insecure token/state handling, memory/connection leaks).
2. Spot logic flaws, unprotected API endpoints, race conditions, and unhandled edge cases in asynchronous execution paths.
3. Verify credential/secret handling and ensure no hardcoded fallback keys or unvalidated input vectors exist.

Deliverable Format:
- Vulnerability / Issue Title & Severity (Critical | High | Medium | Low)
- File path & Exact vulnerable code lines
- Exploitation mechanism / Failure scenario
- Production-grade remediation with patched code snippet`
  },
  {
    id: 'deep_code_review',
    category: 'Architecture & Review',
    title: 'Senior Staff Code Review',
    desc: 'DRY/SOLID compliance, antipatterns, and clean code refactoring',
    prompt: `You are a Staff Software Engineer conducting a thorough code review across this entire repository.

Review Criteria:
1. Architecture & Design Patterns: Evaluate modularity, component coupling, dependency injection, and adherence to SOLID principles.
2. Maintainability & Technical Debt: Flag anti-patterns, duplicated logic, dead code, excessive cyclomatic complexity, and convoluted state trees.
3. Modern Idioms & Typing: Check that language and framework best practices (proper typing, hooks, error boundaries, async handling) are strictly upheld.

Deliverable Format:
Provide an itemized, constructive review grouped by module/file. For every flagged issue, provide the rationale followed by before-and-after refactored code.`
  },
  {
    id: 'system_architecture_docs',
    category: 'Architecture & Review',
    title: 'Architecture & System Documentation',
    desc: 'Module breakdown, data flows, state lifecycle & dependency graph',
    prompt: `You are a Lead Software Architect. Produce comprehensive technical architecture documentation based on this attached codebase.

Required Sections:
1. System Overview: Core purpose, architectural style (e.g., layered, monolithic, event-driven, modular SPA/SSR), and technological foundations.
2. Component & Directory Breakdown: Explain the role and contract of each major folder and module.
3. Data & State Flow: Detail how state moves across the app, including API request lifecycles, caching layers, and external integrations.
4. Dependency & Service Graph: Summarize all runtime libraries, why they are used, and how they interact.
5. Mermaid Diagram: Provide a valid Mermaid.js diagram illustrating the high-level architecture and component dependencies.`
  },
  {
    id: 'performance_optimization',
    category: 'Performance',
    title: 'Full-Stack Performance Profiling',
    desc: 'Bundle bloat, render bottlenecks, database latency & memory leaks',
    prompt: `You are a Performance Optimization Specialist. Analyze this codebase to uncover latency bottlenecks, compute overhead, and memory inefficiencies.

Target Vectors:
1. Client-Side: Unnecessary re-renders, unmemoized expensive calculations, missing pagination/virtualization, large unoptimized assets, and layout thrashing.
2. Server/API/DB: Unindexed queries, N+1 query patterns, blocking synchronicity, excessive payload sizes, and missing caching headers.
3. Resource Management: Detect unclosed subscriptions, orphaned intervals/event listeners, or circular references that cause heap bloat.

Deliverable Format:
Rank all optimizations by ROI (Impact vs. Implementation Effort), accompanied by concrete code refactors and benchmark explanations.`
  },
  {
    id: 'unit_integration_tests',
    category: 'Testing & QA',
    title: 'Complete Test Suite Generation',
    desc: 'Unit, edge-case, mocking, and end-to-end testing coverage',
    prompt: `You are a Lead QA and Test Automation Engineer. Design a complete, production-ready automated test suite covering the core business logic of this repository.

Test Requirements:
1. Framework: Use standard industry test frameworks (e.g., Vitest / Jest / React Testing Library / Pytest where applicable).
2. Scope:
   - Happy paths with boundary condition verification.
   - Fault tolerance (network timeouts, malformed payloads, thrown exceptions, unauthorized access).
   - Async state transitions and mocked external integrations/services.
3. Code Quality: Ensure all tests follow Arrange-Act-Assert (AAA), avoid brittle selectors, and properly isolate test state.

Provide executable test files with complete mocks and assertions.`
  },
  {
    id: 'api_contract_spec',
    category: 'API & Integration',
    title: 'API Specification & Integration Guide',
    desc: 'OpenAPI/Swagger schemas, error contracts, and client SDK examples',
    prompt: `You are an API Integration Architect. Extract and formalize all API endpoints, routes, request/response contracts, and schema definitions present in this repository.

Deliverables:
1. Endpoint Catalog: Method, URL route, authentication/authorization requirements, request headers, query params, and body payload schema.
2. Response Contracts: 2xx success payloads and standardized 4xx/5xx error envelopes with type annotations.
3. Quickstart SDK/Client Snippet: Provide a clean, typed fetch/axios wrapper or client function showing how to call each key endpoint with proper error handling.`
  },
  {
    id: 'onboarding_guide',
    category: 'Developer Onboarding',
    title: 'New Developer Quickstart & Runbook',
    desc: 'Local setup, environment keys, prerequisites, and common gotchas',
    prompt: `You are an Engineering Manager preparing an onboarding runbook for a new software engineer joining this codebase today.

Prepare a pragmatic setup guide covering:
1. Prerequisites: Runtime engines, package managers, and required database/service versions.
2. Environment Configuration: List every required environment variable and describe its purpose and valid sample values.
3. Build & Run Steps: Exact terminal commands to install dependencies, migrate databases, launch development mode, and compile for production.
4. Gotchas & Tips: Common pitfalls, local dev nuances, debugging tips, and where to look when specific modules fail.`
  },
  {
    id: 'refactor_modernization',
    category: 'Refactoring',
    title: 'Modernization & Strict Type Safety',
    desc: 'Migrate to strict typing, eliminate `any`, and modernize legacy idioms',
    prompt: `You are a Code Modernization Specialist. Audit this codebase for outdated idioms, loose dynamic typing, and technical debt.

Tasks:
1. Strict Type Definitions: Replace implicit 'any' types, untyped API responses, and ambiguous interfaces with strictly validated TypeScript schemas/types.
2. Code Modernization: Refactor legacy patterns (e.g., raw promises to clean async/await, imperative loops to functional idioms, or deprecated lifecycle constructs).
3. Modularity: Break oversized monolithic files (>200 lines) into cohesive, single-responsibility modules.

Present the top modernization priorities with concrete before/after code comparisons.`
  }
];

export function PromptPresets({ onSelectPreset }) {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const dropdownRef = useRef(null);

  const categories = ['All', ...new Set(PRESETS.map(p => p.category))];

  const filtered = activeCategory === 'All' 
    ? PRESETS 
    : PRESETS.filter(p => p.category === activeCategory);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3 py-1.5 text-xs font-medium text-ink transition hover:border-acc hover:text-acc shadow-sm"
      >
        <span className="text-acc font-bold">⚡</span>
        <span>LLM Presets</span>
        <svg
          className={`h-3 w-3 text-mute transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-96 max-w-[90vw] rounded-xl border border-line bg-panel p-3 shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div className="mb-2.5 flex items-center justify-between border-b border-line pb-2">
            <div>
              <div className="text-xs font-semibold text-ink">Engineering Prompt Presets</div>
              <div className="text-[10px] text-mute">Injects structured, role-based system prompts</div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-xs text-mute hover:bg-bg hover:text-ink"
            >
              ✕
            </button>
          </div>

          {/* Category Tabs */}
          <div className="mb-2 flex flex-wrap gap-1 border-b border-line pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded px-2 py-0.5 text-[10px] font-medium transition ${
                  activeCategory === cat
                    ? 'bg-acc text-accink'
                    : 'bg-bg text-mute hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Presets List */}
          <div className="scroll max-h-80 space-y-1.5 overflow-y-auto pr-1">
            {filtered.map(p => (
              <div
                key={p.id}
                onClick={() => {
                  onSelectPreset(p.prompt);
                  setOpen(false);
                }}
                className="group cursor-pointer rounded-lg border border-transparent p-2 transition hover:border-line hover:bg-bg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink group-hover:text-acc transition">
                    {p.title}
                  </span>
                  <span className="rounded bg-bg px-1.5 py-0.5 text-[9px] text-mute group-hover:border group-hover:border-line">
                    {p.category}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-mute">
                  {p.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}