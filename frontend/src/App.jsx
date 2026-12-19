
import { useState, useEffect } from "react"

import Sidebar from "./components/Sidebar"
import GeneratePage from "./pages/GeneratePage"
import PDFGeneratePage from "./pages/PDFGeneratePage"
import ImprovePost from "./components/ImprovePost"
import AnalyzerPage from "./pages/AnalyzerPage"
import SavedPosts from "./components/SavedPosts"

function App() {
  const [activePage, setActivePage] = useState("generate")

  const [selectedPost, setSelectedPost] = useState(null)
  const [postToAnalyze, setPostToAnalyze] = useState(null)

  const [generatedVariations, setGeneratedVariations] = useState(() => {
    try {
      const savedVariations = sessionStorage.getItem("generatedVariations")
      return savedVariations ? JSON.parse(savedVariations) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    sessionStorage.setItem(
      "generatedVariations",
      JSON.stringify(generatedVariations)
    )
  }, [generatedVariations])

  const handleClearPosts = () => {
    setGeneratedVariations([])
    sessionStorage.removeItem("generatedVariations")
  }

  const handleImprovePost = (postData) => {
    setSelectedPost(postData)
    setActivePage("improve")
  }

  const handleClearSelectedPost = () => {
    setSelectedPost(null)
  }

  const handleAnalyzePost = (postData) => {
    setPostToAnalyze(postData)
    setActivePage("analyzer")
  }

  const renderPage = () => {
    switch (activePage) {
      case "generate":
        return (
          <GeneratePage
            generatedVariations={generatedVariations}
            setGeneratedVariations={setGeneratedVariations}
            onClearPosts={handleClearPosts}
            onImprove={handleImprovePost}
            onAnalyze={handleAnalyzePost}
          />
        )

      case "pdf-generator":
        return (
          <PDFGeneratePage
            onImprove={handleImprovePost}
            onAnalyze={handleAnalyzePost}
          />
        )

      case "improve":
        return (
          <ImprovePost
            selectedPost={selectedPost}
            onClearSelectedPost={handleClearSelectedPost}
          />
        )

      case "analyzer":
        return <AnalyzerPage postToAnalyze={postToAnalyze} />

      case "saved":
        return <SavedPosts />

      default:
        return (
          <GeneratePage
            generatedVariations={generatedVariations}
            setGeneratedVariations={setGeneratedVariations}
            onClearPosts={handleClearPosts}
            onImprove={handleImprovePost}
            onAnalyze={handleAnalyzePost}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
        {renderPage()}
      </main>
    </div>
  )
}

export default App
