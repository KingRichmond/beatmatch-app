import Link from "next/link"

export default function BeatCard({ beat }: any) {
  return (
    <Link href={`/beats/${beat.id}`}>
      <div className="cursor-pointer border border-gray-800 p-4 rounded-lg hover:bg-gray-900 transition">
        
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
    </Link>
  )
}