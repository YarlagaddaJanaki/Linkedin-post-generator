
import ImprovePost from "../components/ImprovePost"

function ImprovePage() {

  return (
    <div className="max-w-5xl mx-auto">

      <div className="mb-8">

        <p className="text-purple-600 text-sm font-semibold mb-2">
          CONTENT ENHANCEMENT
        </p>

        <h1 className="text-3xl font-bold text-slate-900">
          Improve Your Content
        </h1>

        <p className="text-slate-500 mt-2">
          Transform your existing LinkedIn post with AI.
        </p>

      </div>

      <ImprovePost />

    </div>
  )
}

export default ImprovePage
