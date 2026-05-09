import Navbar from "@/components/Navbar"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="bg-black text-white min-h-screen">
      <Navbar />
      {children}
    </div>
  )
}