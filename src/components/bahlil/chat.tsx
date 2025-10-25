'use client';

import { useEffect, useRef, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getAiResponse } from '@/app/actions';
import type { Message } from '@/lib/types';
import { nanoid } from 'nanoid';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { SendHorizonal, BrainCircuit, User, Sprout, LoaderCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const initialMessages: Message[] = [
  {
    id: nanoid(),
    role: 'assistant',
    content: "Halo! Saya Bahlil AI. Tanyakan apa saja tentang Indonesia, dan saya akan berusaha memberikan informasi yang ringkas dan terstruktur.",
  },
];

const initialState = {
  answer: null,
  topics: [],
  error: null,
};

function BahlilIcon({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center size-10 bg-primary text-primary-foreground rounded-full", className)}>
      <Sprout className="size-6" />
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" aria-label="Kirim pesan" disabled={pending}>
      {pending ? <LoaderCircle className="size-5 animate-spin" /> : <SendHorizonal className="size-5" />}
    </Button>
  );
}

function ChatMessage({ message }: { message: Message }) {
  return (
    <div className={cn(
      'flex items-start gap-4 p-4',
      message.role === 'user' ? 'justify-end' : ''
    )}>
      {message.role === 'assistant' && <BahlilIcon />}
      <div className={cn(
        'max-w-[80%] rounded-xl px-4 py-3 text-sm shadow-md',
        message.role === 'user' 
          ? 'bg-primary text-primary-foreground'
          : 'bg-card'
      )}>
        {message.content}
      </div>
      {message.role === 'user' && (
        <Avatar>
          <AvatarFallback><User /></AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}

function SuggestedTopics({ topics, setQuestion }: { topics: string[], setQuestion: (q: string) => void }) {
  if (topics.length === 0) return null;

  return (
    <div className="mb-4 px-4">
      <p className="text-sm text-muted-foreground mb-2">Topik yang disarankan:</p>
      <div className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <Button key={topic} variant="outline" size="sm" onClick={() => setQuestion(topic)}>
            {topic}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function Chat() {
  const [formState, formAction] = useActionState(getAiResponse, initialState);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { pending } = useFormStatus();

  useEffect(() => {
    try {
      const storedMessages = localStorage.getItem('chatHistory');
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else {
        setMessages(initialMessages);
      }
    } catch (error) {
      console.error("Failed to load messages from localStorage", error);
      setMessages(initialMessages);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem('chatHistory', JSON.stringify(messages));
      } catch (error) {
        console.error("Failed to save messages to localStorage", error);
      }
    }
  }, [messages]);

  useEffect(() => {
    if (formState.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: formState.error,
      });
      setMessages(prev => prev.filter(msg => msg.content !== 'Sedang berpikir...'));
    }

    if (formState.answer) {
      setMessages(prev =>
        prev.map(msg =>
          msg.content === 'Sedang berpikir...'
            ? { ...msg, content: formState.answer }
            : msg
        )
      );
      setSuggestedTopics(formState.topics);
    }
  }, [formState, toast]);

  useEffect(() => {
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!question.trim()) return;

    setMessages(prev => [
      ...prev,
      { id: nanoid(), role: 'user', content: question },
      { id: nanoid(), role: 'assistant', content: 'Sedang berpikir...' },
    ]);
    
    const formData = new FormData(e.currentTarget);
    formAction(formData);
    setQuestion('');
  };

  const handleTopicClick = (topic: string) => {
    setQuestion(topic);
    setTimeout(() => {
        formRef.current?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 0);
  };

  return (
    <Card className="w-full max-w-3xl h-[90vh] flex flex-col shadow-2xl rounded-2xl">
      <CardHeader className="flex flex-row items-center gap-3 border-b p-4">
        <BrainCircuit className="size-8 text-primary" />
        <div>
          <h1 className="text-xl font-headline font-semibold">Bahlil AI</h1>
          <p className="text-sm text-muted-foreground">Bot Info Indonesia Anda</p>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full" viewportRef={viewportRef}>
          <div className="p-4 space-y-4">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {pending && messages[messages.length-1]?.content !== 'Sedang berpikir...' && <ChatMessage message={{id: 'thinking', role: 'assistant', content: 'Sedang berpikir...'}}/>}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="p-4 border-t">
        <div className="w-full space-y-4">
          <SuggestedTopics topics={suggestedTopics} setQuestion={handleTopicClick} />
          <form
            ref={formRef}
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2"
          >
            <Input
              name="question"
              placeholder="Tanya tentang Indonesia..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="flex-1"
              disabled={pending}
            />
            <SubmitButton />
          </form>
        </div>
      </CardFooter>
    </Card>
  );
}
