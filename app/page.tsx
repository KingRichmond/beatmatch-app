"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"

export default function Home() {
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      setUser(data.user)
    }

    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  return (
    <main className="bg-black text-white min-h-screen">
      
      {/* NAVBAR */}
      <nav className="flex justify-between p-6 border-b border-gray-800">
      <Link href="/" className="font-bold text-lg cursor-pointer">
  BeatMatch 🎧
</Link>

        <div className="flex gap-4">
          {user ? (
            <>
              <a href="/dashboard">Dashboard</a>
              <button onClick={handleLogout}>Sign Out</button>
            </>
          ) : (
            <>
              <a href="/login">Login</a>
              <a href="/signup">Get Started</a>
            </>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section className="flex flex-col items-center text-center px-6 py-24">
        <h2 className="text-4xl md:text-6xl font-bold max-w-3xl leading-tight">
          Find the Perfect Beat for Your Sound
        </h2>

        <p className="mt-6 text-gray-400 max-w-xl">
          Upload your vocals, discover matching beats, and connect with top
          producers worldwide.
        </p>

        <div className="mt-8 flex gap-4">
  <a
    href={user ? "/beats" : "/signup"}
    className="bg-white text-black px-6 py-3 rounded-lg font-medium"
  >
    Explore Beats
  </a>

  <a
    href={user ? "/upload" : "/signup"}
    className="border border-gray-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-900"
  >
    Upload Beat
  </a>
</div>
      </section>

      {/* FEATURES */}
      <section className="px-6 py-16 border-t border-gray-800">
        <div className="grid md:grid-cols-3 gap-8 text-center max-w-5xl mx-auto">
          
          <div>
            <h3 className="text-lg font-semibold">Upload & Sell</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Producers can upload beats and start earning instantly.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">Discover Beats</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Browse a wide range of beats by genre, mood, and BPM.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold">AI Beat Match</h3>
            <p className="text-gray-400 mt-2 text-sm">
              Upload vocals and find beats that match your sound.
            </p>
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-20 border-t border-gray-800">
        <h2 className="text-2xl md:text-3xl font-bold">
          Start Creating Hits Today
        </h2>

        <a
          href="/signup"
          className="inline-block mt-6 bg-white text-black px-6 py-3 rounded-lg font-medium"
        >
          Join BeatMatch
        </a>
      </section>

      {/* FOOTER */}
      <footer className="text-center text-gray-500 text-sm py-6 border-t border-gray-800">
        © {new Date().getFullYear()} BeatMatch. All rights reserved.
      </footer>

    </main>
  );
} 