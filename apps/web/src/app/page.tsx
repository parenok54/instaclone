export default function HomePage() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Instagram MVP</h1>
      <p className="mt-2 text-gray-600">Next.js web приложение работает.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a className="rounded bg-black px-4 py-2 text-white" href="/auth/register">Регистрация</a>
        <a className="rounded border px-4 py-2" href="/auth/login">Войти</a>
        <a className="rounded border px-4 py-2" href="/me">Мой профиль</a>
        <a className="rounded border px-4 py-2" href="/feed">Лента</a>
        <a className="rounded border px-4 py-2" href="/posts/new">Новый пост</a>
      </div>
    </main>
  );
}
