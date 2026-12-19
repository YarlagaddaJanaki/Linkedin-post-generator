
import { useState, useEffect } from "react"

function PostAnalyzer({ postToAnalyze }) {
  const [post, setPost] = useState("")
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [metadata, setMetadata] = useState(null)

  // Automatically receive the selected generated post
  useEffect(() => {
    if (postToAnalyze) {
      setPost(postToAnalyze.content || "")

      setMetadata({
        topic: postToAnalyze.topic || "",
        tone: postToAnalyze.tone || "",
        length: postToAnalyze.length || "",
        language: postToAnalyze.language || "",
        audience: postToAnalyze.audience || ""
      })

      setAnalysis(null)
      setError("")
    }
  }, [postToAnalyze])

  const handleAnalyze = async () => {
    if (!post.trim()) {
      setError("Please enter a LinkedIn post first.")
      return
    }

    setLoading(true)
    setError("")
    setAnalysis(null)

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyze-post",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            post: post.trim(),
            requirements: "",
            model_name: "Gemini"
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to analyze the post."
        )
      }

      setAnalysis(data.analysis)

    } catch (err) {
      setError(err.message || "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  const scoreItems = [
    { key: "hook_strength", label: "Hook Strength" },
    { key: "readability", label: "Readability" },
    { key: "engagement", label: "Engagement" },
    { key: "structure", label: "Structure & Clarity" },
    { key: "hashtags", label: "Hashtag Relevance" }
  ]

  const getScoreColor = (score) => {
    if (score >= 80) return "bg-green-500"
    if (score >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getScoreLabel = (score) => {
    if (score >= 80) return "Excellent"
    if (score >= 60) return "Good"
    if (score >= 40) return "Needs Improvement"
    return "Poor"
  }

  return (
    <div className="max-w-5xl mx-auto">

      {/* Input Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8">

        <h2 className="text-lg font-bold text-slate-900 mb-5">
          Post Details
        </h2>

        {/* Original Metadata */}
        {metadata && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">

            <h3 className="font-semibold text-blue-800 mb-3">
              Original Generation Settings
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {Object.entries(metadata).map(([key, value]) => (
                <div key={key}>
                  <p className="text-xs text-slate-500 capitalize">
                    {key}
                  </p>

                  <p className="text-sm font-medium text-slate-800">
                    {value || "Not provided"}
                  </p>
                </div>
              ))}

            </div>
          </div>
        )}

        {/* LinkedIn Post */}
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Your LinkedIn Post
        </label>

        <textarea
          value={post}
          onChange={(e) => setPost(e.target.value)}
          placeholder="Paste your LinkedIn post here..."
          rows={8}
          maxLength={10000}
          className="w-full border border-slate-300 rounded-xl p-4 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
        />

        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-slate-400">
            AI-powered content evaluation
          </p>

          <p className="text-xs text-slate-400">
            {post.length}/10000
          </p>
        </div>

        {error && (
          <p className="text-sm text-red-600 mt-3">
            {error}
          </p>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold px-6 py-3 rounded-xl transition"
        >
          {loading ? "Analyzing..." : "Analyze My Post"}
        </button>

      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6">

          {/* Overall Score */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7">

            <h2 className="text-lg font-bold text-slate-900 mb-5">
              Overall Post Analysis
            </h2>

            <div className="flex items-center gap-6 flex-wrap">

              <div className="w-28 h-28 rounded-full border-8 border-blue-100 flex items-center justify-center shrink-0">

                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">
                    {analysis.overall_score}
                  </p>

                  <p className="text-xs text-slate-500">
                    out of 100
                  </p>
                </div>

              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800">
                  {getScoreLabel(analysis.overall_score)}
                </p>

                <p className="text-sm text-slate-500 mt-2">
                  {analysis.summary}
                </p>
              </div>

            </div>
          </div>

          {/* Quality and Requirement Scores */}
          <div className={`grid grid-cols-1 ${
            analysis.requirement_score !== null &&
            analysis.requirement_score !== undefined
              ? "md:grid-cols-2"
              : ""
          } gap-6`}>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

              <h2 className="font-bold text-slate-900 mb-3">
                General Quality Score
              </h2>

              <p className="text-3xl font-bold text-blue-600">
                {analysis.quality_score}/100
              </p>

              <p className="text-sm text-slate-500 mt-2">
                Based on the overall quality of your LinkedIn content.
              </p>

            </div>

            {analysis.requirement_score !== null &&
              analysis.requirement_score !== undefined && (

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

                <h2 className="font-bold text-slate-900 mb-3">
                  Requirement Match Score
                </h2>

                <p className="text-3xl font-bold text-purple-600">
                  {analysis.requirement_score}/100
                </p>

                <p className="text-sm text-slate-500 mt-2">
                  Measures how closely your post follows your original requirements.
                </p>

              </div>
            )}

          </div>

          {/* Individual Scores */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7">

            <h2 className="text-lg font-bold text-slate-900 mb-6">
              General Quality Breakdown
            </h2>

            <div className="space-y-5">

              {scoreItems.map((item) => {

                const score = analysis.scores?.[item.key] ?? 0

                return (
                  <div key={item.key}>

                    <div className="flex justify-between mb-2">

                      <span className="text-sm font-medium text-slate-700">
                        {item.label}
                      </span>

                      <span className="text-sm font-bold text-slate-800">
                        {score}/100
                      </span>

                    </div>

                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">

                      <div
                        className={`h-full rounded-full transition-all ${getScoreColor(score)}`}
                        style={{
                          width: `${Math.max(0, Math.min(100, score))}%`
                        }}
                      />

                    </div>

                  </div>
                )
              })}

            </div>
          </div>

          {/* Requirement Feedback */}
          {analysis.requirement_score !== null &&
            analysis.requirement_score !== undefined && (

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

              <h2 className="font-bold text-purple-700 mb-4">
                Requirement Evaluation
              </h2>

              <ul className="space-y-3">
                {(analysis.requirement_feedback || []).map((item, index) => (
                  <li key={index} className="text-sm text-slate-600">
                    • {item}
                  </li>
                ))}
              </ul>

            </div>
          )}

          {/* Strengths and Improvements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div className="bg-white rounded-2xl border border-slate-200 p-6">

              <h2 className="font-bold text-green-700 mb-4">
                ✓ What You Did Well
              </h2>

              <ul className="space-y-3">
                {(analysis.strengths || []).map((item, index) => (
                  <li key={index} className="text-sm text-slate-600">
                    • {item}
                  </li>
                ))}
              </ul>

            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">

              <h2 className="font-bold text-orange-600 mb-4">
                ✦ Areas to Improve
              </h2>

              <ul className="space-y-3">
                {(analysis.improvements || []).map((item, index) => (
                  <li key={index} className="text-sm text-slate-600">
                    • {item}
                  </li>
                ))}
              </ul>

            </div>

          </div>

          <button
            onClick={() => {
              setAnalysis(null)
              setPost("")
              setMetadata(null)
              setError("")
            }}
            className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
          >
            Analyze Another Post →
          </button>

        </div>
      )}

    </div>
  )
}

export default PostAnalyzer
