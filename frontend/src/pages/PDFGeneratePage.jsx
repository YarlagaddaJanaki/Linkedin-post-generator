
import { useState, useEffect } from "react"

function PDFGeneratePage({ onImprove, onAnalyze }) {

  const [file, setFile] = useState(null)

  const [documentInfo, setDocumentInfo] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("pdfDocumentInfo")
      ) || null
    } catch {
      return null
    }
  })

  const [formData, setFormData] = useState({
    topic: "",
    tone: "Professional",
    length: "Medium",
    language: "English",
    audience: "Students",
    variationCount: 3,
    requirements: ""
  })

  const [variations, setVariations] = useState(() => {
    try {
      const saved = sessionStorage.getItem(
        "pdfGeneratedVariations"
      )

      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [savingIndex, setSavingIndex] = useState(null)

  const [savedIndices, setSavedIndices] = useState({})
  const [copiedIndex, setCopiedIndex] = useState(null)

  const [error, setError] = useState("")
  const [message, setMessage] = useState("")


  // Preserve generated posts across navigation and refresh
  useEffect(() => {

    sessionStorage.setItem(
      "pdfGeneratedVariations",
      JSON.stringify(variations)
    )

  }, [variations])


  // Update form fields
  const updateField = (field, value) => {

    setFormData(previous => ({
      ...previous,
      [field]: value
    }))

  }


  // ---------------- PDF UPLOAD ---------------- //

  const handleUpload = async (event) => {

    event.preventDefault()

    if (!file) {
      setError("Please select a PDF file.")
      return
    }

    setUploading(true)
    setError("")
    setMessage("")

    try {

      const uploadData = new FormData()

      uploadData.append("file", file)

      const response = await fetch(
        "http://127.0.0.1:8000/pdf/upload",
        {
          method: "POST",
          body: uploadData
        }
      )

      const data = await response.json()

      if (!response.ok) {

        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || "PDF upload failed.")
        )

      }

      const info = {
        document_id: data.document_id,
        filename: data.filename,
        total_chunks: data.total_chunks
      }

      setDocumentInfo(info)

      sessionStorage.setItem(
        "pdfDocumentInfo",
        JSON.stringify(info)
      )

      // Preserve previously generated posts
      setMessage("PDF uploaded and processed successfully!")

    } catch (err) {

      setError(err.message || "Unable to upload PDF.")

    } finally {

      setUploading(false)

    }

  }


  // ---------------- GENERATE POSTS ---------------- //

  const generatePosts = async (event) => {

    if (event) event.preventDefault()

    if (!documentInfo?.document_id) {
      setError("Please upload a PDF first.")
      return
    }

    if (!formData.topic.trim()) {
      setError("Please enter a topic.")
      return
    }

    setLoading(true)
    setError("")
    setMessage("")
    setCopiedIndex(null)

    // Additional requirements are now included
    const requestData = {

      document_id: documentInfo.document_id,

      topic: formData.topic.trim(),

      tone: formData.tone,

      length: formData.length,

      language: formData.language,

      audience: formData.audience,

      emoji: "Low",

      cta: true,

      model_name: "Gemini",

      variation_count: Number(formData.variationCount),

      requirements: formData.requirements.trim()

    }

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/pdf/generate-variations",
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
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || "Post generation failed.")
        )

      }

      setVariations(data.variations)

      setSavedIndices({})

      setMessage(
        `Successfully generated posts using ${data.retrieved_chunks} PDF chunks.`
      )

    } catch (err) {

      setError(err.message || "Something went wrong.")

    } finally {

      setLoading(false)

    }

  }


  // ---------------- POST METADATA ---------------- //

  const getPostData = (content) => ({

    content,

    topic: formData.topic.trim(),

    tone: formData.tone,

    length: formData.length,

    language: formData.language,

    audience: formData.audience,

    requirements: formData.requirements.trim()

  })


  // ---------------- SAVE POST ---------------- //

  const handleSave = async (content, index) => {

    setSavingIndex(index)
    setError("")
    setMessage("")

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/saved-posts/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({

            ...getPostData(content),

            post_type: "generated"

          })
        }
      )

      const data = await response.json()

      if (!response.ok) {

        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || "Failed to save post.")
        )

      }

      setSavedIndices(previous => ({
        ...previous,
        [index]: true
      }))

      setMessage("Post saved successfully!")

    } catch (err) {

      setError(err.message || "Unable to save post.")

    } finally {

      setSavingIndex(null)

    }

  }


  // ---------------- COPY POST ---------------- //

  const handleCopy = async (content, index) => {

    try {

      await navigator.clipboard.writeText(content)

      setCopiedIndex(index)

    } catch {

      setError("Unable to copy the post.")

    }

  }


  // ---------------- IMPROVE POST ---------------- //

  const handleImprove = (content) => {

    if (typeof onImprove === "function") {

      onImprove(getPostData(content))

    }

  }


  // ---------------- ANALYZE POST ---------------- //

  const handleAnalyze = (content) => {

    if (typeof onAnalyze === "function") {

      onAnalyze(getPostData(content))

    }

  }


  // ---------------- CLEAR REQUIREMENTS ---------------- //

  const handleClearForm = () => {

    setFormData({

      topic: "",

      tone: "Professional",

      length: "Medium",

      language: "English",

      audience: "Students",

      variationCount: 3,

      requirements: ""

    })

    setVariations([])

    sessionStorage.removeItem("pdfGeneratedVariations")

    setSavedIndices({})
    setCopiedIndex(null)

    setError("")
    setMessage("")

  }


  // ---------------- REMOVE PDF ---------------- //

  const handleRemovePDF = () => {

    setDocumentInfo(null)
    setFile(null)

    // Keep generated posts
    sessionStorage.removeItem("pdfDocumentInfo")

    setError("")
    setMessage("")

  }


  // ---------------- UI ---------------- //

  return (

    <div className="max-w-5xl mx-auto">

      {/* Page Heading */}

      <div className="mb-8">

        <p className="text-blue-600 text-sm font-semibold mb-2">
          AI-POWERED CONTENT CREATION
        </p>

        <h1 className="text-3xl font-bold text-slate-900">
          PDF-Based LinkedIn Generator
        </h1>

        <p className="text-slate-500 mt-2">
          Upload your document and generate personalized LinkedIn posts
          using its content.
        </p>

      </div>


      {/* PDF Upload Section */}

      <div className="bg-white rounded-2xl shadow-md p-6 mb-6">

        <h2 className="text-xl font-semibold mb-4">
          1. Upload Your PDF
        </h2>

        {!documentInfo ? (

          <form onSubmit={handleUpload}>

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) => {

                setFile(event.target.files[0] || null)

                setError("")

              }}
              className="w-full border rounded-lg p-3 mb-4"
            />

            <button
              type="submit"
              disabled={uploading || !file}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
            >

              {uploading
                ? "Uploading and Processing..."
                : "Upload PDF"}

            </button>

          </form>

        ) : (

          <div className="border border-green-200 bg-green-50 rounded-xl p-4">

            <div className="flex items-center justify-between gap-3 flex-wrap">

              <div>

                <p className="font-semibold text-green-800">
                  PDF Processed Successfully ✓
                </p>

                <p className="text-sm text-gray-700 mt-1">
                  {documentInfo.filename}
                </p>

                <p className="text-sm text-gray-600 mt-1">
                  Total chunks: {documentInfo.total_chunks}
                </p>

              </div>

              <button
                type="button"
                onClick={handleRemovePDF}
                className="border border-red-500 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50"
              >
                Remove PDF
              </button>

            </div>

          </div>

        )}

      </div>


      {/* Generation Form */}

      <div className="bg-white rounded-2xl shadow-md p-6">

        <h2 className="text-xl font-semibold mb-5">
          2. Generate Posts from Your PDF
        </h2>

        <form onSubmit={generatePosts}>

          <label className="block font-medium mb-2">
            What topic would you like to generate a post about?
          </label>

          <textarea
            value={formData.topic}
            onChange={(event) =>
              updateField("topic", event.target.value)
            }
            rows="4"
            placeholder="Example: My AI/ML projects and technical achievements..."
            className="w-full border rounded-lg p-3 mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />


          <div className="grid grid-cols-2 gap-4">

            {/* Tone */}

            <div>

              <label className="block font-medium mb-2">
                Tone
              </label>

              <select
                value={formData.tone}
                onChange={(event) =>
                  updateField("tone", event.target.value)
                }
                className="w-full border rounded-lg p-3"
              >

                <option>Professional</option>
                <option>Casual</option>
                <option>Inspirational</option>
                <option>Educational</option>

              </select>

            </div>


            {/* Length */}

            <div>

              <label className="block font-medium mb-2">
                Length
              </label>

              <select
                value={formData.length}
                onChange={(event) =>
                  updateField("length", event.target.value)
                }
                className="w-full border rounded-lg p-3"
              >

                <option>Short</option>
                <option>Medium</option>
                <option>Long</option>

              </select>

            </div>


            {/* Language */}

            <div>

              <label className="block font-medium mb-2">
                Language
              </label>

              <select
                value={formData.language}
                onChange={(event) =>
                  updateField("language", event.target.value)
                }
                className="w-full border rounded-lg p-3"
              >

                <option>English</option>
                <option>Hindi</option>

              </select>

            </div>


            {/* Audience */}

            <div>

              <label className="block font-medium mb-2">
                Audience
              </label>

              <select
                value={formData.audience}
                onChange={(event) =>
                  updateField("audience", event.target.value)
                }
                className="w-full border rounded-lg p-3"
              >

                <option>Students</option>
                <option>Software Engineers</option>
                <option>Recruiters</option>
                <option>General Audience</option>

              </select>

            </div>


            {/* Variation Count */}

            <div className="col-span-2">

              <label className="block font-medium mb-2">
                Number of Post Variations
              </label>

              <select
                value={formData.variationCount}
                onChange={(event) =>
                  updateField("variationCount", event.target.value)
                }
                className="w-full border rounded-lg p-3"
              >

                <option value={1}>1 Variation</option>
                <option value={2}>2 Variations</option>
                <option value={3}>3 Variations</option>

              </select>

            </div>

          </div>


          {/* Additional Requirements */}

          <div className="mt-5">

            <label className="block font-medium mb-2">
              Additional Requirements (Optional)
            </label>

            <textarea
              value={formData.requirements}
              onChange={(event) =>
                updateField("requirements", event.target.value)
              }
              rows="3"
              placeholder="Example: Highlight my AI/ML projects, technical skills and achievements. Make it recruiter-friendly."
              className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>


          {/* Buttons */}

          <div className="flex flex-col sm:flex-row gap-3 mt-6">

            <button
              type="submit"
              disabled={loading || uploading || !documentInfo}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
            >

              {loading
                ? "Generating Posts..."
                : "Generate Post Variations"}

            </button>


            <button
              type="button"
              onClick={handleClearForm}
              disabled={loading}
              className="flex-1 border border-red-500 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-50 disabled:opacity-50"
            >

              Clear Requirements

            </button>

          </div>

        </form>


        {/* Messages */}

        {error && (

          <p className="mt-5 text-red-600">
            {error}
          </p>

        )}

        {message && (

          <p className="mt-5 text-green-700">
            {message}
          </p>

        )}

      </div>


      {/* Generated Posts */}

      {variations.length > 0 && (

        <div className="bg-white rounded-2xl shadow-md p-6 mt-6">

          <h2 className="text-xl font-semibold mb-5">
            Your Generated Posts
          </h2>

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


                  <div className="flex gap-2 flex-wrap">

                    <button
                      type="button"
                      onClick={() =>
                        handleSave(variation.content, index)
                      }
                      disabled={
                        savingIndex === index || savedIndices[index]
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
            onClick={() => generatePosts()}
            disabled={loading}
            className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >

            {loading
              ? "Generating..."
              : "Regenerate Variations"}

          </button>

        </div>

      )}

    </div>

  )

}

export default PDFGeneratePage
