
import { useState, useEffect } from "react"

function ImprovePost({ selectedPost, onClearSelectedPost }) {
  const [originalPost, setOriginalPost] = useState("")
  const [requirements, setRequirements] = useState("")
  const [improvedPost, setImprovedPost] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const emptyMetadata = {
    topic: "",
    tone: "",
    length: "",
    language: "",
    audience: "",
  }

  const [metadata, setMetadata] = useState(emptyMetadata)

  // Load selected post
  useEffect(() => {
    if (selectedPost) {
      setOriginalPost(selectedPost.content || "")

      setMetadata({
        topic: selectedPost.topic || "",
        tone: selectedPost.tone || "",
        length: selectedPost.length || "",
        language: selectedPost.language || "",
        audience: selectedPost.audience || "",
      })

      setRequirements("")
      setImprovedPost("")
      setError("")
      setCopied(false)
      setSaved(false)
    }
  }, [selectedPost])

  // Clear the entire page
  const handleClearRequirements = () => {
    setOriginalPost("")
    setRequirements("")
    setImprovedPost("")
    setError("")
    setCopied(false)
    setSaved(false)
    setLoading(false)
    setSaving(false)
    setMetadata({ ...emptyMetadata })

    // Clear selected post in parent component too
    if (onClearSelectedPost) {
      onClearSelectedPost()
    }
  }

  // Improve post
  const handleImprove = async () => {
    if (!originalPost.trim()) {
      setError("Please select a generated post first.")
      return
    }

    setLoading(true)
    setError("")
    setImprovedPost("")
    setSaved(false)

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/improve-post",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            post: originalPost,
            requirements: requirements.trim(),
            model_name: "Gemini",
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to improve the post.")
      }

      const data = await response.json()

      const result =
        typeof data === "string"
          ? data
          : data.improved_post ||
            data.improved_content ||
            data.result ||
            ""

      if (!result) {
        throw new Error("No improved post was returned by the server.")
      }

      setImprovedPost(result)
    } catch (err) {
      setError(err.message || "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  // Copy post
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(improvedPost)
      setCopied(true)

      setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      setError("Unable to copy the post.")
    }
  }

  // Save post
  const handleSave = async () => {
    if (!improvedPost.trim()) return

    setSaving(true)
    setError("")

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/saved-posts/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: improvedPost,
            post_type: "improved",
            topic: metadata.topic,
            tone: metadata.tone,
            length: metadata.length,
            language: metadata.language,
            audience: metadata.audience,
            requirements: requirements.trim(),
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to save the post.")
      }

      setSaved(true)
    } catch (err) {
      setError(err.message || "Unable to save the post.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm p-6 md:p-8">

      <h1 className="text-2xl font-bold text-gray-900">
        AI Content Improvement
      </h1>

      <p className="text-gray-500 mt-2 mb-5">
        Improve your previously generated LinkedIn post with AI.
      </p>

      {/* Original post metadata */}
      {originalPost && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">

          <h3 className="font-semibold text-gray-900 mb-3">
            Original Post Requirements
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">

            <p>
              <strong>Topic:</strong> {metadata.topic || "Not specified"}
            </p>

            <p>
              <strong>Tone:</strong> {metadata.tone || "Not specified"}
            </p>

            <p>
              <strong>Length:</strong> {metadata.length || "Not specified"}
            </p>

            <p>
              <strong>Language:</strong> {metadata.language || "Not specified"}
            </p>

            <p>
              <strong>Audience:</strong> {metadata.audience || "Not specified"}
            </p>

          </div>
        </div>
      )}

      {/* Original post */}
      <div className="mb-5">

        <label className="block font-semibold text-gray-900 mb-2">
          Previously Generated LinkedIn Post
        </label>

        <textarea
          value={originalPost}
          onChange={(e) => setOriginalPost(e.target.value)}
          placeholder="Select Improve on a generated post to load it here."
          rows={7}
          className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

      </div>

      {/* Improvement requirements */}
      <div className="mb-5">

        <label className="block font-semibold text-gray-900 mb-2">
          What changes would you like?
          <span className="text-gray-400 font-normal"> (Optional)</span>
        </label>

        <textarea
          value={requirements}
          onChange={(e) => {
            setRequirements(e.target.value)
            setSaved(false)
          }}
          placeholder="Example: Make it more professional, improve the opening hook, correct grammar, and add relevant hashtags..."
          rows={4}
          className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        <div className="flex justify-end mt-3">

          <button
            type="button"
            onClick={handleClearRequirements}
            className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700"
          >
            Clear Requirements
          </button>

        </div>
      </div>

      {/* Improve button */}
      <button
        type="button"
        onClick={handleImprove}
        disabled={loading || !originalPost.trim()}
        className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? "Improving Your Post..." : "Improve My Post"}
      </button>

      {/* Error */}
      {error && (
        <p className="mt-4 text-red-600 text-sm">
          {error}
        </p>
      )}

      {/* Improved post */}
      {improvedPost && (
        <div className="mt-6 bg-purple-50 border border-purple-200 rounded-xl p-5">

          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

            <h2 className="text-lg font-bold text-gray-900">
              Improved LinkedIn Post
            </h2>

            <div className="flex gap-2">

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || saved}
                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 disabled:bg-gray-400"
              >
                {saving ? "Saving..." : saved ? "Saved" : "Save Post"}
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-800"
              >
                {copied ? "Copied!" : "Copy Post"}
              </button>

            </div>
          </div>

          <div className="whitespace-pre-wrap text-gray-700 leading-7">
            {improvedPost}
          </div>

          <button
            type="button"
            onClick={handleImprove}
            disabled={loading}
            className="mt-5 bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
          >
            Improve Again
          </button>

        </div>
      )}

    </div>
  )
}

export default ImprovePost
