import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function StudyTopic({ title }: { title: string }) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title + " | Study Room";
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  return (
    <main className="min-h-screen bg-[#F8F6F2] text-[#1c1d1f]">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <Link to="/blogs" className="font-mono text-sm hover:underline">
          ← Study Room
        </Link>
        <h1 className="mt-16 border-b border-black/20 pb-6 font-pixel-square text-4xl sm:text-7xl">
          {title}
        </h1>
      </div>
    </main>
  );
}
