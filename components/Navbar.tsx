"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"

export default function Navbar() {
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
    window.location.href = "/login"
  }

  return (
    <nav className="flex justify-between items-center px-6 py-4 border-b border-gray-800 bg-black text-white">
      <Link href="/" className="font-bold text-lg cursor-pointer">
  BeatMatch 🎧
</Link>

      <div className="flex gap-4 items-center">
        {user ? (
          <>
          <a href="/saved" className="text-white">
  Saved
</a>
            <a href="/dashboard">Dashboard</a>
            <a href="/profile">Profile</a>
            <button
              onClick={handleLogout}
              className="bg-white text-black px-3 py-1 rounded"
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <a href="/login">Login</a>
            <a
              href="/signup"
              className="bg-white text-black px-3 py-1 rounded"
            >
              Get Started
            </a>
          </>
        )}
      </div>
    </nav>
  )
}