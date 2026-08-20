import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-bold text-gray-900">404</h1>
      <p className="text-sm text-gray-500 mt-2">Página não encontrada.</p>
      <Link
        href="/"
        className="mt-4 bg-black text-white px-6 py-2.5 rounded-full text-xs font-semibold"
      >
        Voltar ao Início
      </Link>
    </div>
  );
}
