"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function SignupPage() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("") // 👈 added

  const handleSignup = async () => {
    setLoading(true)
    setErrorMsg("") // clear old error

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setErrorMsg(error.message) // 👈 show error in UI
    } else {
      router.push("/login")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="w-full max-w-md p-6 border border-gray-800 rounded-lg">
        <h1 className="text-2xl font-bold mb-6">Create Account</h1>

        {/* 👇 Error UI */}
        {errorMsg && (
          <p className="text-red-500 text-sm mb-3">
            {errorMsg}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-4 p-3 bg-black border border-gray-700 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleSignup}
          disabled={loading}
          className="w-full bg-white text-black py-3 rounded font-medium"
        >
          {loading ? "Creating..." : "Sign Up"}
        </button>

        <p className="mt-4 text-sm text-gray-400">
          Already have an account? <a href="/login">Login</a>
        </p>
      </div>
    </div>
  )
}