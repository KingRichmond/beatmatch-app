"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { supabase } from "@/lib/supabase"
import Navbar from "@/components/Navbar"

export default function BeatPage() {
  const params = useParams()
  const id = params?.id as string

  const [beat, setBeat] = useState<any>(null)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // ❤️ Likes
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(0)

  // 💬 Comments
  const [comments, setComments] = useState<any[]>([])
  const [profilesMap, setProfilesMap] = useState<any>({})
  const [newComment, setNewComment] = useState("")
  const [commentMsg, setCommentMsg] = useState("")

  useEffect(() => {
    if (!id) return

    const fetchData = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const currentUser = userData.user
      setUser(currentUser)

      // 🎧 Beat
      const { data: beatData } = await supabase
        .from("beats")
        .select(`
          *,
          profiles:profiles!beats_user_id_fkey (
            full_name,
            username
          )
        `)
        .eq("id", id)
        .single()

      setBeat(beatData)

      // ❤️ Likes count
      const { count } = await supabase
        .from("likes")
        .select("*", { count: "exact", head: true })
        .eq("beat_id", id)

      setLikesCount(count || 0)

      // ❤️ Check liked
      if (currentUser) {
        const { data } = await supabase
          .from("likes")
          .select("*")
          .eq("beat_id", id)
          .eq("user_id", currentUser.id)
          .maybeSingle()

        setLiked(!!data)
      }

      await fetchComments()

      setLoading(false)
    }

    fetchData()

    // 🔥 REALTIME SUBSCRIPTION
    const channel = supabase
      .channel("comments-channel")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `beat_id=eq.${id}`,
        },
        () => {
          console.log("⚡ Real-time update triggered")
          fetchComments()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id])

  // 💬 FETCH COMMENTS + PROFILES
  const fetchComments = async () => {
    // get comments
    const { data: commentsData } = await supabase
      .from("comments")
      .select("*")
      .eq("beat_id", id)
      .order("created_at", { ascending: false })

    setComments(commentsData || [])

    // get unique user ids
    const userIds = [
      ...new Set((commentsData || []).map((c) => c.user_id)),
    ]

    if (userIds.length === 0) return

    // fetch profiles
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, username")
      .in("id", userIds)

    // map profiles
    const map: any = {}
    profiles?.forEach((p) => {
      map[p.id] = p
    })

    setProfilesMap(map)
  }

  // ❤️ LIKE
  const handleLike = async () => {
    if (!user) return alert("Login to like")

    if (liked) {
      await supabase
        .from("likes")
        .delete()
        .eq("beat_id", id)
        .eq("user_id", user.id)

      setLiked(false)
      setLikesCount((prev) => prev - 1)
    } else {
      await supabase.from("likes").insert({
        beat_id: id,
        user_id: user.id,
      })

      setLiked(true)
      setLikesCount((prev) => prev + 1)
    }
  }

  // 💬 ADD COMMENT
  const handleComment = async () => {
    setCommentMsg("")

    if (!user) {
      setCommentMsg("Login to comment ❌")
      return
    }

    if (!newComment.trim()) {
      setCommentMsg("Comment cannot be empty ❌")
      return
    }

    const { error } = await supabase.from("comments").insert({
      beat_id: id,
      user_id: user.id,
      content: newComment,
    })

    if (error) {
      setCommentMsg("Failed to post ❌")
      return
    }

    setNewComment("")
    setCommentMsg("Comment added ✅")

    setTimeout(() => setCommentMsg(""), 3000)
  }

  // ❌ DELETE
  const handleDeleteComment = async (commentId: string) => {
    const confirmDelete = confirm("Delete this comment?")
    if (!confirmDelete) return

    await supabase.from("comments").delete().eq("id", commentId)
  }

  if (loading) return <p className="text-white p-6">Loading...</p>
  if (!beat) return <p className="text-white p-6">Beat not found</p>

  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-3xl mx-auto p-6">
        {/* COVER */}
        {beat.cover_url && (
          <img
            src={beat.cover_url}
            className="w-full h-64 object-contain bg-black rounded mb-6"
          />
        )}

        <h1 className="text-3xl font-bold">{beat.title}</h1>

        <p className="text-gray-400 mb-2">
          By {beat.profiles?.full_name || beat.profiles?.username || "Unknown"}
        </p>

        <p className="text-gray-400 mb-4">
          {beat.genre} • {beat.bpm} BPM
        </p>

        <audio controls src={beat.audio_url} className="w-full mb-6" />

        <p className="text-xl font-semibold mb-4">${beat.price}</p>

        <button className="bg-white text-black px-6 py-3 rounded font-medium mb-6">
          Buy Beat
        </button>

        {/* LIKE */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={handleLike}
            className={`px-4 py-2 rounded ${
              liked ? "bg-red-500" : "bg-gray-800"
            }`}
          >
            {liked ? "❤️ Liked" : "🤍 Like"}
          </button>

          <p className="text-gray-400">{likesCount} likes</p>
        </div>

        {/* COMMENT INPUT */}
        <div className="mb-6">
          <textarea
            placeholder="Write a comment..."
            className="w-full p-3 bg-black border border-gray-700 rounded mb-3"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />

          <button
            onClick={handleComment}
            className="bg-white text-black px-4 py-2 rounded"
          >
            Post Comment
          </button>

          {commentMsg && (
            <p className="mt-2 text-sm text-gray-400">{commentMsg}</p>
          )}
        </div>

        {/* COMMENTS */}
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold">Comments</h2>

          {comments.length === 0 ? (
            <p className="text-gray-500">No comments yet.</p>
          ) : (
            comments.map((c) => {
              const profile = profilesMap[c.user_id]

              return (
                <div key={c.id} className="border border-gray-800 p-3 rounded">
                  <p className="text-sm text-gray-400 mb-1">
                    {profile?.full_name ||
                      profile?.username ||
                      "User"}
                  </p>

                  <p>{c.content}</p>

                  {user?.id === c.user_id && (
                    <button
                      onClick={() => handleDeleteComment(c.id)}
                      className="text-red-500 text-sm mt-2"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </main>
  )
}