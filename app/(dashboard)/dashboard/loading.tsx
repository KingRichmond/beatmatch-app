import Navbar from "@/components/Navbar"
import Skeleton from "@/components/ui/Skeleton"

export default function Loading() {
  return (
    <main className="min-h-screen bg-black text-white">
      <Navbar />

      <div className="p-6">
        <div className="flex justify-between mb-8">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-gray-800 p-4 rounded-lg">
              <Skeleton className="h-5 w-3/4 mb-3" />
              <Skeleton className="h-4 w-1/2 mb-2" />
              <Skeleton className="h-4 w-1/3 mb-2" />
              <Skeleton className="h-5 w-20 mt-4" />
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}