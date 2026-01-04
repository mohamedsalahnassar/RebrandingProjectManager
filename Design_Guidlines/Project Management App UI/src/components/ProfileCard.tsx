export function ProfileCard() {
  return (
    <div className="relative bg-gray-200 rounded-[28px] overflow-hidden h-[380px] shadow-md transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] group">
      <img 
        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop"
        alt="Lora Piterson"
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500"></div>
      <div className="absolute bottom-0 left-0 right-0 p-6 transform transition-transform duration-500 group-hover:translate-y-[-4px]">
        <h3 className="text-white text-xl mb-1 tracking-tight">Lora Piterson</h3>
        <p className="text-white/90 text-sm mb-4">UX UI Designer</p>
        <div className="inline-flex items-center gap-2 bg-white/25 backdrop-blur-md px-5 py-2 rounded-full border border-white/20 shadow-lg transition-all duration-300 hover:bg-white/35 hover:scale-105">
          <span className="text-white text-sm font-medium">$1,200</span>
        </div>
      </div>
    </div>
  );
}
