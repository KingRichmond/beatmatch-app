import Navbar from "@/components/Navbar"
import Skeleton from "@/components/ui/Skeleton"

export default function Loading() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="max-w-3xl mx-auto p-6">
        <Skeleton className="w-full h-64 mb-6" />
        <Skeleton className="h-8 w-2/3 mb-4" />
        <Skeleton className="h-4 w-1/3 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-6" />
        <Skeleton className="h-10 w-full mb-6" />
        <Skeleton className="h-6 w-24" />
      </div>
    </main>
  )
}