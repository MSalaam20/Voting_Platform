
export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-linear-to-br from-blue-100 to-blue-300 p-6">
      <header className="w-full max-w-xl flex flex-col items-center mb-10">
        <img src="/logo.png" alt="Project Logo" className="h-20 mb-4" />
        <h1 className="text-4xl font-extrabold text-blue-900 mb-3 text-center">Official Voter Access Portal</h1>
        <p className="text-lg text-gray-700 text-center mb-6 max-w-lg">Empowering voters with transparency, security, and information. Open, accessible, and trustworthy digital voting for all.</p>
        <nav className="flex flex-wrap gap-4 justify-center">
          <a href="#how" className="text-blue-700 font-medium hover:underline">How it works</a>
          <a href="#demo" className="text-blue-700 font-medium hover:underline">Try Demo</a>
          <a href="/app/access/login" className="bg-blue-700 text-white px-5 py-2 rounded shadow hover:bg-blue-800 transition font-semibold">Login</a>
        </nav>
      </header>
      <main className="w-full max-w-xl flex flex-col gap-8">
        <section id="how" className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-3 text-blue-800">How it works</h2>
          <ol className="list-decimal list-inside text-gray-700 space-y-1">
            <li>Learn about upcoming elections and candidates.</li>
            <li>Securely log in with your invitation or OTP.</li>
            <li>Review election details and cast your vote.</li>
            <li>Track your ballot and participation history.</li>
            <li>Access transparency and audit information anytime.</li>
          </ol>
        </section>
        <section id="demo" className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-3 text-blue-800">Try Demo</h2>
          <p className="text-gray-700 mb-3">Experience the voting process in a safe, simulated environment.</p>
          <a href="/app/voter/demo" className="text-blue-700 underline font-medium">Start Demo</a>
        </section>
      </main>
      <footer className="w-full max-w-xl mt-10 flex flex-col items-center text-xs text-gray-500">
        <div className="flex gap-4 mb-2">
          <a href="/app/access/transparency" className="hover:underline">Transparency</a>
          <a href="/app/access/privacy" className="hover:underline">Privacy Notice</a>
        </div>
        <div>&copy; {new Date().getFullYear()} Open Voting Platform. All rights reserved.</div>
      </footer>
    </div>
  );
}
