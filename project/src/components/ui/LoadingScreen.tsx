export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-cream-100 flex flex-col items-center justify-center z-[9999]">
      <div className="flex flex-col items-center gap-6 animate-fade-in">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-cream-300" />
          <div className="absolute inset-0 rounded-full border-4 border-t-brown-800 animate-spin" />
          {/* [EDIT] Replace emoji with your school logo:
              <img src="/images/image.png" alt="Logo" className="w-10 h-10 object-contain" /> */}
          <div className="absolute inset-0 flex items-center justify-center">
            <img src="/images/Logo.jpg" alt="Logo" className="w-10 h-10 object-contain" />
          </div>
        </div>
        <div className="text-center">
          {/* [EDIT] Update app name and loading text */}
          <h2 className="font-display text-2xl font-bold text-brown-800">Piket Sadaya</h2>
          <p className="text-sm text-brown-400 mt-1">Tunggu Bentar Yaa...</p>
        </div>
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-brown-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
