
import PostForm from "../components/PostForm"

function GeneratePage({
  generatedVariations,
  setGeneratedVariations,
  onClearPosts,
  onImprove,
  onAnalyze
}) {

  return (
    <div className="max-w-5xl mx-auto">

      <div className="mb-8">

        <p className="text-blue-600 text-sm font-semibold mb-2">
          CONTENT CREATION
        </p>

        <h1 className="text-3xl font-bold text-slate-900">
          Generate LinkedIn Posts
        </h1>

        <p className="text-slate-500 mt-2">
          Turn your ideas into engaging LinkedIn content.
        </p>

      </div>

      <PostForm
        variations={generatedVariations}
        setVariations={setGeneratedVariations}
        onClearPosts={onClearPosts}
        onImprove={onImprove}
        onAnalyze={onAnalyze}
      />

    </div>
  )
}

export default GeneratePage
