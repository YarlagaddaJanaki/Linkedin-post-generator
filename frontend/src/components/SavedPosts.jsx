
import { useEffect, useState } from "react"

function SavedPosts() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [copiedPostId, setCopiedPostId] = useState(null)

  // Fetch saved posts
  const fetchSavedPosts = async () => {
    try {
      setLoading(true)
      setError("")

      const response = await fetch(
        "http://127.0.0.1:8000/saved-posts/"
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to fetch saved posts."
        )
      }

      setPosts(data)

    } catch (err) {
      setError(err.message || "Unable to load saved posts.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSavedPosts()
  }, [])

  // Delete saved post
  const handleDelete = async (postId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?"
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/saved-posts/${postId}`,
        { method: "DELETE" }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to delete post."
        )
      }

      setPosts(previous =>
        previous.filter(post => post.id !== postId)
      )

    } catch (err) {
      setError(err.message || "Unable to delete post.")
    }
  }

  // Copy post
  const handleCopy = async (content, postId) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(content)
      } else {
        const textArea = document.createElement("textarea")

        textArea.value = content
        textArea.style.position = "fixed"
        textArea.style.left = "-9999px"
        textArea.style.top = "0"

        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()

        const successful = document.execCommand("copy")
        document.body.removeChild(textArea)

        if (!successful) {
          throw new Error("Copy operation failed.")
        }
      }

      setCopiedPostId(postId)
      setError("")

    } catch {
      setCopiedPostId(null)
      setError(
        "Unable to copy the post. Please check browser permissions."
      )
    }
  }

  if (loading) {
    return (
      <p className="text-gray-500">
        Loading saved posts...
      </p>
    )
  }

  return (
    <div>

      {/* Page Header */}
      <div className="flex justify-between items-center mb-6 gap-4">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Saved Posts
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your saved LinkedIn posts.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSavedPosts}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Refresh
        </button>

      </div>

      {/* Error */}
      {error && (
        <p className="text-red-600 mb-4">
          {error}
        </p>
      )}

      {/* Empty State */}
      {posts.length === 0 ? (

        <div className="bg-white rounded-xl p-10 text-center shadow-sm">

          <h2 className="text-xl font-semibold text-gray-700">
            No saved posts yet
          </h2>

          <p className="text-gray-500 mt-2">
            Generate a LinkedIn post and save it to see it here.
          </p>

        </div>

      ) : (

        <div className="space-y-5">

          {posts.map(post => (

            <div
              key={post.id}
              className="bg-white rounded-xl shadow-sm border p-5"
            >

              {/* Post Header */}
              <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">

                <div>
                  <span className="text-sm font-semibold text-blue-600">
                    {post.post_type === "generated"
                      ? "Generated Post"
                      : "Improved Post"}
                  </span>

                  <p className="text-xs text-gray-500 mt-1">
                    Saved on:{" "}
                    {new Date(post.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(post.content, post.id)
                    }
                    className={`px-3 py-2 rounded-lg text-white ${
                      copiedPostId === post.id
                        ? "bg-green-600"
                        : "bg-gray-800 hover:bg-gray-700"
                    }`}
                  >
                    {copiedPostId === post.id
                      ? "Copied ✓"
                      : "Copy"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(post.id)}
                    className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700"
                  >
                    Delete
                  </button>

                </div>

              </div>

              {/* Original Requirements */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-5">

                <h3 className="font-semibold text-slate-800 mb-3">
                  Original Requirements
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">

                  <div>
                    <span className="font-medium text-gray-600">
                      Topic:
                    </span>
                    <p className="text-gray-800">
                      {post.topic || "Not available"}
                    </p>
                  </div>

                  <div>
                    <span className="font-medium text-gray-600">
                      Tone:
                    </span>
                    <p className="text-gray-800">
                      {post.tone || "Not available"}
                    </p>
                  </div>

                  <div>
                    <span className="font-medium text-gray-600">
                      Length:
                    </span>
                    <p className="text-gray-800">
                      {post.length || "Not available"}
                    </p>
                  </div>

                  <div>
                    <span className="font-medium text-gray-600">
                      Language:
                    </span>
                    <p className="text-gray-800">
                      {post.language || "Not available"}
                    </p>
                  </div>

                  <div>
                    <span className="font-medium text-gray-600">
                      Target Audience:
                    </span>
                    <p className="text-gray-800">
                      {post.audience || "Not available"}
                    </p>
                  </div>

                </div>

                {post.requirements && (
                  <div className="mt-4 pt-3 border-t border-blue-200">

                    <p className="font-medium text-gray-600 text-sm mb-1">
                      Additional Requirements:
                    </p>

                    <p className="text-gray-800 text-sm whitespace-pre-wrap">
                      {post.requirements}
                    </p>

                  </div>
                )}

              </div>

              {/* Post Content */}
              <div>
                <h3 className="font-semibold text-slate-800 mb-3">
                  Generated Post
                </h3>

                <p className="whitespace-pre-wrap text-gray-700 leading-7">
                  {post.content}
                </p>
              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  )
}

export default SavedPosts
