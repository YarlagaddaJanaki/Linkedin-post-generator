
import PostAnalyzer from "../components/PostAnalyzer"

function AnalyzerPage({ postToAnalyze }) {
  return (
    <div className="max-w-5xl mx-auto">

      <div className="mb-8">
        <p className="text-blue-600 text-sm font-semibold mb-2">
          CONTENT INTELLIGENCE
        </p>

        <h1 className="text-3xl font-bold text-slate-900">
          LinkedIn Post Analyzer
        </h1>

        <p className="text-slate-500 mt-2">
          Evaluate your post quality and discover ways to improve engagement.
        </p>
      </div>

      <PostAnalyzer postToAnalyze={postToAnalyze} />

    </div>
  )
}

export default AnalyzerPage
