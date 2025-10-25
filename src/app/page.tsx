import { Chat } from '@/components/bahlil/chat';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-black">
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <Chat />
      </main>
    </div>
  );
}
