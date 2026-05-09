"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import Navbar from "@/components/Navbar"

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [fullName, setFullName] = useState("")
  const [username, setUsername] = useState("")
  const [bio, setBio] = useState("")
  const [loading, setLoading] = useState(true)

  const [successMsg, setSuccessMsg] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  useEffect(() => {
    const getProfile = async () => {
      const { data: userData } = await supabase.auth.getUser()

      if (!userData.user) {
        window.location.href = "/login"
        return
      }

      setUser(userData.user)

      // 🔥 Try to get profile
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userData.user.id)
        .single()

      // 🔥 If no profile exists → create one
      if (!data) {
        await supabase.from("profiles").insert({
          id: userData.user.id,
        })
      } else {
        setFullName(data.full_name || "")
        setUsername(data.username || "")
        setBio(data.bio || "")
      }

      setLoading(false)
    }

    getProfile()
  }, [])

  const handleUpdate = async () => {
    if (!user) return

    setSuccessMsg("")
    setErrorMsg("")

    const { error } = await supabase
      .from("profiles")
      .upsert({
        id: user.id,
        full_name: fullName,
        username: username,
        bio: bio,
      })

    if (error) {
      console.log(error)
      setErrorMsg("Error updating profile ❌")
    } else {
      setSuccessMsg("Profile updated successfully ✅")

      setTimeout(() => {
        setSuccessMsg("")
      }, 3000)
    }
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">Edit Profile</h1>

        {successMsg && (
          <p className="text-green-500 mb-4">{successMsg}</p>
        )}

        {errorMsg && (
          <p className="text-red-500 mb-4">{errorMsg}</p>
        )}

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            <input
              type="text"
              placeholder="Full Name"
              className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Username"
              className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

            <textarea
              placeholder="Bio"
              className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />

            <button
              onClick={handleUpdate}
              className="bg-white text-black px-6 py-3 rounded font-medium"
            >
              Save Changes
            </button>
          </>
        )}
      </div>
    </main>
  )
}