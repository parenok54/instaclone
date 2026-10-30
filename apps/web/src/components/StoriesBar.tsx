"use client";

const MOCK_STORIES = [
  {
    username: "kuba_duis...",
    avatar: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150&auto=format&fit=crop&q=80",
  },
  {
    username: "exile_music",
    avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80",
  },
  {
    username: "alanwalker...",
    avatar: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=80",
  },
  {
    username: "k391army",
    avatar: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=150&auto=format&fit=crop&q=80",
  },
  {
    username: "eva.binewsky",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  },
  {
    username: "tungevaag",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  },
  {
    username: "mangoo",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  },
];

export default function StoriesBar() {
  return (
    <div className="flex items-center gap-4 overflow-x-auto py-4 scrollbar-none select-none">
      {MOCK_STORIES.map((s, idx) => (
        <div
          key={idx}
          className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 transition-transform active:scale-95"
        >
          {/* Gradient Story Ring */}
          <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]">
            <div className="rounded-full bg-black p-[2px]">
              <img
                src={s.avatar}
                alt={s.username}
                className="h-16 w-16 rounded-full object-cover bg-neutral-900"
              />
            </div>
          </div>
          {/* Username label */}
          <span className="w-18 truncate text-center text-xs text-neutral-200 font-normal">
            {s.username}
          </span>
        </div>
      ))}
    </div>
  );
}
