"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import Navbar from "@/components/Navbar"
import SearchBar from "@/components/SearchBar"
import BeatCard from "@/components/BeatCard"

/* =========================
   SKELETON COMPONENT
========================= */
function BeatCardSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border border-white/10 p-4">
      {/* image */}
      <div className="relative overflow-hidden rounded-lg bg-white/10 h-40">
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent blur-[1px]" />
      </div>

      {/* title */}
      <div className="h-4 w-2/3 bg-white/10 rounded relative overflow-hidden">
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[1px]" />
      </div>

      {/* subtitle */}
      <div className="h-3 w-1/2 bg-white/10 rounded relative overflow-hidden">
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[1px]" />
      </div>

      {/* price */}
      <div className="h-3 w-1/4 bg-white/10 rounded relative overflow-hidden">
        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent blur-[1px]" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [beats, setBeats] = useState<any[]>([])
  const [filteredBeats, setFilteredBeats] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      const { data: userData } = await supabase.auth.getUser()

      if (!userData.user) {
        window.location.href = "/login"
        return
      }

      const { data, error } = await supabase
        .from("beats")
        .select(`
          id,
          title,
          genre,
          bpm,
          price,
          profiles:profiles!beats_user_id_fkey (
            full_name,
            username
          )
        `)
        .order("created_at", { ascending: false })

      if (!error) {
        setBeats(data || [])
        setFilteredBeats(data || [])
      }

      setLoading(false)
    }

    loadData()
  }, [])

  useEffect(() => {
    const filtered = beats.filter((beat) => {
      const query = search.toLowerCase()

      const matchesSearch =
        beat.title?.toLowerCase().includes(query) ||
        beat.genre?.toLowerCase().includes(query) ||
        beat.profiles?.full_name?.toLowerCase().includes(query) ||
        beat.profiles?.username?.toLowerCase().includes(query)

      const matchesMin =
        minPrice === "" || beat.price >= Number(minPrice)

      const matchesMax =
        maxPrice === "" || beat.price <= Number(maxPrice)

      return matchesSearch && matchesMin && matchesMax
    })

    setFilteredBeats(filtered)
  }, [search, minPrice, maxPrice, beats])

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="p-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h1 className="text-2xl font-bold">Dashboard</h1>

          <SearchBar
            search={search}
            setSearch={setSearch}
            minPrice={minPrice}
            setMinPrice={setMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
          />

          <a
            href="/upload"
            className="bg-white text-black px-4 py-2 rounded-md font-medium"
          >
            Upload Beat
          </a>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <BeatCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredBeats.length === 0 ? (
          <p>No beats found.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {filteredBeats.map((beat) => (
              <BeatCard key={beat.id} beat={beat} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}