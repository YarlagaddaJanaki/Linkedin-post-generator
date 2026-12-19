
import { useState, useEffect } from "react"

function PostForm({
  variations,
  setVariations,
  onClearPosts,
  onImprove,
  onAnalyze
}) {

  const defaultFormData = {
    topic: "",
    tone: "Professional",
    length: "Medium",
    language: "English",
    audience: "Students",
    requirements: "",
    variationCount: 3
  }

  const [formData, setFormData] = useState(() => {
    try {
      const savedData = sessionStorage.getItem("postFormData")
      return savedData
        ? { ...defaultFormData, ...JSON.parse(savedData) }
        : defaultFormData
    } catch {
      return defaultFormData
    }
  })

  useEffect(() => {
    sessionStorage.setItem("postFormData", JSON.stringify(formData))
  }, [formData])

  const updateFormField = (field, value) => {
    setFormData(previous => ({
      ...previous,
      [field]: value
    }))
  }

  const {
    topic,
    tone,
    length,
    language,
    audience,
    requirements,
    variationCount
  } = formData

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [savingIndex, setSavingIndex] = useState(null)

  const [savedIndices, setSavedIndices] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("savedPostIndices") || "{}"
      )
    } catch {
      return {}
    }
  })

  useEffect(() => {
    sessionStorage.setItem(
      "savedPostIndices",
      JSON.stringify(savedIndices)
    )
  }, [savedIndices])

  // Create a shared object containing post and original metadata
  const getSelectedPostData = (content) => ({
    content,
    topic: topic.trim(),
    tone,
    length,
    language,
    audience,
    requirements: requirements.trim()
  })

  // Generate variations
  const generateVariations = async (event) => {
    if (event) event.preventDefault()

    if (!topic.trim()) {
      setError("Please enter a topic.")
      return
    }

    setLoading(true)
    setError("")
    setCopiedIndex(null)

    const requestData = {
      topic: topic.trim(),
      tone,
      length,
      language,
      audience,
      emoji: "Low",
      cta: true,
      model_name: "Gemini",
      retrieved_context: "",
      variation_count: Number(variationCount)
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/generate-variations",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || "Variation generation failed."
        )
      }

      setVariations(data.variations)
      setSavedIndices({})

    } catch (err) {
      setError(err.message || "Something went wrong.")
    } finally {
      setLoading(false)
    }
  }

  // Copy post
  const handleCopy = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedIndex(index)
    } catch {
      setError("Unable to copy the post.")
    }
  }

  // Save generated post
  const handleSave = async (content, index) => {
    setSavingIndex(index)
    setError("")

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/saved-posts/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...getSelectedPostData(content),
            post_type: "generated"
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to save post."
        )
      }

      setSavedIndices(previous => ({
        ...previous,
        [index]: true
      }))

    } catch (err) {
      setError(err.message || "Unable to save post.")
    } finally {
      setSavingIndex(null)
    }
  }

  // Improve selected post
  const handleImprove = (content) => {
    if (typeof onImprove === "function") {
      onImprove(getSelectedPostData(content))
    } else {
      setError("Improve Content navigation is not connected yet.")
    }
  }

  // Analyze selected post and transfer original requirements
  const handleAnalyze = (content) => {
    if (typeof onAnalyze === "function") {
      onAnalyze(getSelectedPostData(content))
    } else {
      setError("Post Analyzer navigation is not connected yet.")
    }
  }

  // Clear generated posts
  const handleClearResults = () => {
    onClearPosts()
    setSavedIndices({})
    setCopiedIndex(null)
    setError("")

    sessionStorage.removeItem("savedPostIndices")
  }

  // Clear form requirements
  const handleClearRequirements = () => {
    setFormData({ ...defaultFormData })
    sessionStorage.removeItem("postFormData")
    setError("")
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">

      <h2 className="text-xl font-semibold mb-5">
        Create Your LinkedIn Posts
      </h2>

      <form onSubmit={generateVariations}>

        <label className="block font-medium mb-2">
          What would you like to write about?
        </label>

        <textarea
          value={topic}
          onChange={(event) =>
            updateFormField("topic", event.target.value)
          }
          className="w-full border rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows="4"
          placeholder="Enter your topic..."
          required
        />

        <div className="grid grid-cols-2 gap-4">

          <div>
            <label className="block font-medium mb-2">
              Tone
            </label>

            <select
              value={tone}
              onChange={(event) =>
                updateFormField("tone", event.target.value)
              }
              className="w-full border rounded-lg p-3"
            >
              <option>Professional</option>
              <option>Casual</option>
              <option>Inspirational</option>
              <option>Educational</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">
              Length
            </label>

            <select
              value={length}
              onChange={(event) =>
                updateFormField("length", event.target.value)
              }
              className="w-full border rounded-lg p-3"
            >
              <option>Short</option>
              <option>Medium</option>
              <option>Long</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">
              Language
            </label>

            <select
              value={language}
              onChange={(event) =>
                updateFormField("language", event.target.value)
              }
              className="w-full border rounded-lg p-3"
            >
              <option>English</option>
              <option>Hindi</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">
              Audience
            </label>

            <select
              value={audience}
              onChange={(event) =>
                updateFormField("audience", event.target.value)
              }
              className="w-full border rounded-lg p-3"
            >
              <option>Students</option>
              <option>Software Engineers</option>
              <option>Recruiters</option>
              <option>General Audience</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="block font-medium mb-2">
              Number of Post Variations
            </label>

            <select
              value={variationCount}
              onChange={(event) =>
                updateFormField("variationCount", event.target.value)
              }
              className="w-full border rounded-lg p-3"
            >
              <option value={1}>1 Variation</option>
              <option value={2}>2 Variations</option>
              <option value={3}>3 Variations</option>
            </select>
          </div>

        </div>

        <div className="mt-5">
          <label className="block font-medium mb-2">
            Additional Requirements
            <span className="text-gray-400 font-normal">
              {" "}(Optional)
            </span>
          </label>

          <textarea
            value={requirements}
            onChange={(event) =>
              updateFormField("requirements", event.target.value)
            }
            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
            placeholder="Example: Include practical examples, use an engaging hook, and add a call to action..."
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">

          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Generating Posts..." : "Generate Post Variations"}
          </button>

          <button
            type="button"
            onClick={handleClearRequirements}
            disabled={loading}
            className="flex-1 border border-red-500 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-50 disabled:opacity-50"
          >
            Clear Requirements
          </button>

        </div>

      </form>

      {error && (
        <p className="mt-5 text-red-600">
          {error}
        </p>
      )}

      {variations.length > 0 && (
        <div className="mt-8">

          <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">

            <h2 className="text-xl font-semibold">
              Your Generated Posts
            </h2>

            <button
              type="button"
              onClick={handleClearResults}
              disabled={loading}
              className="border border-red-500 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 disabled:opacity-50"
            >
              Clear Results
            </button>

          </div>

          <div className="space-y-5">

            {variations.map((variation, index) => (

              <div
                key={variation.variation_number ?? index}
                className="p-5 bg-gray-50 border rounded-xl"
              >

                <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">

                  <div>
                    <h3 className="font-semibold text-lg">
                      Variation {variation.variation_number}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      {variation.style}
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0 flex-wrap">

                    <button
                      type="button"
                      onClick={() =>
                        handleSave(variation.content, index)
                      }
                      disabled={
                        savingIndex === index ||
                        savedIndices[index]
                      }
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
                    >
                      {savedIndices[index]
                        ? "Saved ✓"
                        : savingIndex === index
                        ? "Saving..."
                        : "Save"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(variation.content, index)
                      }
                      className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                    >
                      {copiedIndex === index
                        ? "Copied!"
                        : "Copy"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleImprove(variation.content)
                      }
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      Improve
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleAnalyze(variation.content)
                      }
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                    >
                      Analyze
                    </button>

                  </div>

                </div>

                <p className="whitespace-pre-wrap text-gray-700 leading-7">
                  {variation.content}
                </p>

              </div>

            ))}

          </div>

          <button
            type="button"
            onClick={() => generateVariations()}
            disabled={loading}
            className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Generating..." : "Regenerate Variations"}
          </button>

        </div>
      )}

    </div>
  )
}

export default PostForm
