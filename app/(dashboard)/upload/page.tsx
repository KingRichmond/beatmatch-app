"use client"

import { useState } from "react"
import Navbar from "@/components/Navbar"
import { supabase } from "@/lib/supabase"

export default function UploadPage() {
  const [title, setTitle] = useState("")
  const [genre, setGenre] = useState("")
  const [bpm, setBpm] = useState("")
  const [price, setPrice] = useState("")
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)

  const [successMsg, setSuccessMsg] = useState("")
  const [errorMsg, setErrorMsg] = useState("")
  const [loading, setLoading] = useState(false)

  const handleUpload = async () => {
    setLoading(true)
    setSuccessMsg("")
    setErrorMsg("")

    try {
      if (!audioFile) {
        setErrorMsg("Please select an audio file")
        setLoading(false)
        return
      }

      const { data: userData } = await supabase.auth.getUser()
      const user = userData.user

      if (!user) {
        setErrorMsg("You must be logged in")
        setLoading(false)
        return
      }

      // 🔊 Upload audio
      const audioName = `${Date.now()}-${audioFile.name}`

      const { error: audioError } = await supabase.storage
        .from("beats")
        .upload(audioName, audioFile)

      if (audioError) {
        console.log(audioError)
        setErrorMsg(audioError.message || "Audio upload failed ❌")
        setLoading(false)
        return
      }

      const { data: audioUrlData } = supabase.storage
        .from("beats")
        .getPublicUrl(audioName)

      let coverUrl = null

      // 🖼 Upload cover (optional)
      if (coverFile) {
        const coverName = `${Date.now()}-${coverFile.name}`

        const { error: coverError } = await supabase.storage
          .from("beats")
          .upload(coverName, coverFile)

        if (coverError) {
          console.log(coverError)
          setErrorMsg("Cover upload failed ❌")
          setLoading(false)
          return
        }

        const { data } = supabase.storage
          .from("beats")
          .getPublicUrl(coverName)

        coverUrl = data.publicUrl
      }

      // 💾 Save to DB
      const { error: dbError } = await supabase.from("beats").insert({
        title,
        genre,
        bpm: Number(bpm),
        price: Number(price),
        audio_url: audioUrlData.publicUrl,
        cover_url: coverUrl,
        user_id: user.id,
      })

      if (dbError) {
        console.log(dbError)
        setErrorMsg(dbError.message || "Failed to save beat ❌")
        setLoading(false)
        return
      }

      // ✅ SUCCESS
      setSuccessMsg("Beat uploaded successfully 🎧")

      // reset form
      setTitle("")
      setGenre("")
      setBpm("")
      setPrice("")
      setAudioFile(null)
      setCoverFile(null)

    } catch (err) {
      console.log(err)
      setErrorMsg("Something went wrong ❌")
    }

    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Upload Beat 🎧</h1>

        {/* ✅ SUCCESS */}
        {successMsg && (
          <p className="text-green-500 mb-4">{successMsg}</p>
        )}

        {/* ❌ ERROR */}
        {errorMsg && (
          <p className="text-red-500 mb-4">{errorMsg}</p>
        )}

        <input
          type="text"
          placeholder="Beat Title"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Genre"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        />

        <input
          type="number"
          placeholder="BPM"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={bpm}
          onChange={(e) => setBpm(e.target.value)}
        />

        <input
          type="number"
          placeholder="Price ($)"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <div className="mb-4">
          <label className="block mb-2 text-sm text-gray-400">
            Upload Audio File
          </label>
          <input
            type="file"
            accept="*"
            onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
          />
        </div>

        <div className="mb-6">
          <label className="block mb-2 text-sm text-gray-400">
            Upload Cover Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
          />
        </div>

        <button
          onClick={handleUpload}
          disabled={loading}
          className="w-full bg-white text-black py-3 rounded font-medium disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Upload Beat"}
        </button>
      </div>
    </main>
  )
}