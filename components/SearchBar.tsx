"use client"

type Props = {
  search: string
  setSearch: (value: string) => void
  minPrice: string
  setMinPrice: (value: string) => void
  maxPrice: string
  setMaxPrice: (value: string) => void
}

export default function SearchBar({
  search,
  setSearch,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
}: Props) {
  return (
    <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
      
      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search beats..."
        className="w-full md:w-64 p-2 rounded bg-black border border-gray-700"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* MIN PRICE */}
      <input
        type="number"
        placeholder="Min $"
        className="w-full md:w-24 p-2 rounded bg-black border border-gray-700"
        value={minPrice}
        onChange={(e) => setMinPrice(e.target.value)}
      />

      {/* MAX PRICE */}
      <input
        type="number"
        placeholder="Max $"
        className="w-full md:w-24 p-2 rounded bg-black border border-gray-700"
        value={maxPrice}
        onChange={(e) => setMaxPrice(e.target.value)}
      />
    </div>
  )
}