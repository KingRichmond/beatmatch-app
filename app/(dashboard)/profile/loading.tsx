import Navbar from "@/components/Navbar"
import Skeleton from "@/components/ui/Skeleton"

export default function Loading() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-xl mx-auto p-6">
        <Skeleton className="h-8 w-40 mb-6" />

        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-24 w-full mb-4" />

        <Skeleton className="h-12 w-full" />
      </div>
    </main>
  )
}