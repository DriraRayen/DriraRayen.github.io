import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <main className="grid min-h-screen place-items-center bg-elden-dark px-4">
      <div className="border border-elden-gold/40 bg-card p-10 text-center">
        <h1 className="mb-4 font-cinzel text-3xl font-bold text-gold">Page not found</h1>
        <Link to="/" className="inline-flex min-h-11 items-center font-garamond text-lg text-gold-light underline underline-offset-4 hover:text-gold">
          Return home
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
