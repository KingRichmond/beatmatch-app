"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"
import Navbar from "@/components/Navbar"

export default function SavedPage() {
  const [beats, setBeats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSaved = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const user = userData.user

      if (!user) {
        window.location.href = "/login"
        return
      }

      // 🔥 GET LIKED BEATS
      const { data, error } = await supabase
        .from("likes")
        .select(`
          beat:beats (
            id,
            title,
            genre,
            bpm,
            price,
            cover_url,
            profiles:profiles!beats_user_id_fkey (
              full_name,
              username
            )
          )
        `)
        .eq("user_id", user.id)

      if (error) {
        console.log("❌ Error fetching saved:", error)
      } else {
        // flatten beats
        const formatted = data.map((item: any) => item.beat)
        setBeats(formatted)
      }

      setLoading(false)
    }

    fetchSaved()
  }, [])

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Saved Beats ❤️</h1>

        {loading ? (
          <p>Loading saved beats...</p>
        ) : beats.length === 0 ? (
          <p>No saved beats yet.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {beats.map((beat) => (
              <Link key={beat.id} href={`/beats/${beat.id}`}>
                <div className="cursor-pointer border border-gray-800 rounded-lg overflow-hidden hover:bg-gray-900 transition">
                  
                  {/* COVER */}
                  {beat.cover_url && (
                    <img
                      src={beat.cover_url}
                      className="w-full h-40 object-cover"
                    />
                  )}

                  <div className="p-4">
                    <h2 className="font-semibold">{beat.title}</h2>

                    <p className="text-sm text-gray-500 mt-1">
                      By{" "}
                      {beat.profiles?.full_name ||
                        beat.profiles?.username ||
                        "Unknown"}
                    </p>

                    <p className="text-sm text-gray-400">
                      {beat.genre} • {beat.bpm} BPM
                    </p>

                    <p className="mt-2 font-medium">${beat.price}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}