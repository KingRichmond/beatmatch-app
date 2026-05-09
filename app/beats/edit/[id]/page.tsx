"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import Navbar from "@/components/Navbar"

export default function EditBeatPage() {
  const { id } = useParams()
  const router = useRouter()

  const [title, setTitle] = useState("")
  const [genre, setGenre] = useState("")
  const [bpm, setBpm] = useState("")
  const [price, setPrice] = useState("")
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)

  const [existingAudio, setExistingAudio] = useState("")
  const [existingCover, setExistingCover] = useState("")

  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const [successMsg, setSuccessMsg] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  // ✅ Load beat
  useEffect(() => {
    const loadBeat = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const currentUser = userData.user

      if (!currentUser) {
        router.push("/login")
        return
      }

      setUser(currentUser)

      const { data, error } = await supabase
        .from("beats")
        .select("*")
        .eq("id", id)
        .single()

      if (error || !data) {
        setErrorMsg("Beat not found ❌")
        setLoading(false)
        return
      }

      // 🔒 Only owner
      if (data.user_id !== currentUser.id) {
        router.push("/dashboard")
        return
      }

      setTitle(data.title || "")
      setGenre(data.genre || "")
      setBpm(String(data.bpm || ""))
      setPrice(String(data.price || ""))

      setExistingAudio(data.audio_url)
      setExistingCover(data.cover_url)

      setLoading(false)
    }

    loadBeat()
  }, [id, router])

  // ✅ Update beat (with file replacement)
  const handleUpdate = async () => {
    setSuccessMsg("")
    setErrorMsg("")

    let audioUrl = existingAudio
    let coverUrl = existingCover

    // 🔊 Upload new audio if selected
    if (audioFile) {
      const audioName = `${Date.now()}-${audioFile.name}`

      const { error } = await supabase.storage
        .from("beats")
        .upload(audioName, audioFile)

      if (error) {
        setErrorMsg("Audio upload failed ❌")
        return
      }

      const { data } = supabase.storage
        .from("beats")
        .getPublicUrl(audioName)

      audioUrl = data.publicUrl
    }

    // 🖼 Upload new cover if selected
    if (coverFile) {
      const coverName = `${Date.now()}-${coverFile.name}`

      const { error } = await supabase.storage
        .from("beats")
        .upload(coverName, coverFile)

      if (error) {
        setErrorMsg("Cover upload failed ❌")
        return
      }

      const { data } = supabase.storage
        .from("beats")
        .getPublicUrl(coverName)

      coverUrl = data.publicUrl
    }

    // 💾 Update DB
    const { error } = await supabase
      .from("beats")
      .update({
        title,
        genre,
        bpm: Number(bpm),
        price: Number(price),
        audio_url: audioUrl,
        cover_url: coverUrl,
      })
      .eq("id", id)

    if (error) {
      setErrorMsg("Failed to update beat ❌")
    } else {
      setSuccessMsg("Updated successfully ✅")

      // 🚀 redirect after short delay
      setTimeout(() => {
        router.push(`/beats/${id}`)
      }, 1200)
    }
  }

  if (loading) return <p className="text-white p-6">Loading...</p>

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Edit Beat ✏️</h1>

        {successMsg && (
          <p className="text-green-500 mb-4">{successMsg}</p>
        )}

        {errorMsg && (
          <p className="text-red-500 mb-4">{errorMsg}</p>
        )}

        <input
          type="text"
          placeholder="Title"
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
          placeholder="Price"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        {/* AUDIO */}
        <div className="mb-4">
          <p className="text-sm text-gray-400 mb-2">Replace Audio (optional)</p>
          <input
            type="file"
            accept="*"
            onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
          />
        </div>

        {/* COVER */}
        <div className="mb-6">
          <p className="text-sm text-gray-400 mb-2">Replace Cover (optional)</p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
          />
        </div>

        <button
          onClick={handleUpdate}
          className="w-full bg-white text-black py-3 rounded font-medium"
        >
          Save Changes
        </button>
      </div>
    </main>
  )
}