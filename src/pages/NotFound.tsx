import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-500">That link doesn't match any course, lesson or tool.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white">
        Back to the hub
      </Link>
    </div>
  );
}
