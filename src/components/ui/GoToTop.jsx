import { useState, useEffect } from "react";

function GoToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 200);
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Go to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`
        fixed bottom-6 right-6 z-50
        w-12 h-12 rounded-full
        flex items-center justify-center
        bg-yellow-500 text-white text-xl
        shadow-lg cursor-pointer
        transition-all duration-300
        hover:bg-gray-900
        border-2 border-white rounded-full
        focus-visible:outline focus-visible:outline-3 focus-visible:outline-emerald-400
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"}
      `}
    >
      ▴
    </button>
  );
}

export default GoToTop;