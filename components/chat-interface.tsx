'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Loader2, Sparkles, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const MOCK_RESPONSES = [
  "I'll help you design a website! Could you tell me more about what kind of website you're looking for? For example:\n\n- **Purpose**: Business, portfolio, e-commerce, blog, etc.\n- **Style**: Minimal, bold, modern, classic, playful\n- **Key features**: Contact forms, galleries, booking, payments\n- **Target audience**: Who are you building this for?\n\nThe more details you share, the better I can help!",
  "Great! Based on what you've described, here's a concept for your website:\n\n**Layout Structure:**\n- **Hero section** with compelling headline and CTA\n- **Features/Benefits** grid (3-4 columns)\n- **Social proof** with testimonials or case studies\n- **Footer** with contact info and links\n\n**Design Direction:**\n- Clean typography with good hierarchy\n- Generous whitespace for readability\n- Accent color for CTAs and highlights\n- Subtle animations on scroll\n\nWould you like me to elaborate on any section or adjust the direction?",
  "Here's a more detailed breakdown of the homepage structure:\n\n```html\n<!-- Hero -->\n<section class=\"hero\">\n  <h1>Your Headline Here</h1>\n  <p>Supporting subheadline that explains the value</p>\n  <button>Get Started</button>\n</section>\n\n<!-- Features -->\n<section class=\"features\">\n  <div class=\"feature-card\">...</div>\n  <div class=\"feature-card\">...</div>\n  <div class=\"feature-card\">...</div>\n</section>\n```\n\n**Color Palette Suggestion:**\n- Primary: `#20211D` (dark charcoal)\n- Accent: `#B0341E` (terracotta)\n- Background: `#FAF9F6` (warm off-white)\n- Text: `#5C5A50` (muted gray)\n\nWant me to generate actual code for any section?",
  "I can help you refine that! Some ideas:\n\n1. **Add interactivity**: Hover effects, micro-animations, scroll-triggered reveals\n2. **Mobile-first**: Ensure responsive breakpoints work smoothly\n3. **Accessibility**: Semantic HTML, proper contrast, keyboard navigation\n4. **Performance**: Optimize images, lazy loading, minimal JS\n\nWould you like me to:\n- Create a specific component (navbar, footer, card)?\n- Show a complete page structure?\n- Discuss a particular design pattern?",
  "Here's a complete page example tailored to your needs:\n\n```tsx\n// app/page.tsx\nimport { Header } from '@/components/header'\nimport { Hero } from '@/components/hero'\nimport { Features } from '@/components/features'\nimport { Testimonials } from '@/components/testimonials'\nimport { Footer } from '@/components/footer'\n\nexport default function HomePage() {\n  return (\n    <main>\n      <Header />\n      <Hero headline=\"Your Headline\" subhead=\"Your subhead\" />\n      <Features items={features} />\n      <Testimonials items={testimonials} />\n      <Footer />\n    </main>\n  )\n}\n```\n\nEach component would be in `components/` with proper TypeScript types. Want me to create any specific component?",
]

function getRandomResponse(): string {
  return MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)]
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm your website design assistant. Describe how you'd like your website to look, and I'll help you plan and design it.",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Simulate AI response with streaming effect
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200))

    const assistantMessage: Message = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: getRandomResponse(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, assistantMessage])
    setIsLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const adjustHeight = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`
  }

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto bg-background">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 border-b border-border px-6 py-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground">Design Assistant</h1>
            <p className="text-xs text-muted-foreground">Describe your ideal website</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <MessageSquare className="size-5" />
        </Button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6" role="log" aria-live="polite" aria-label="Chat messages">
        {messages.map((message) => (
          <div key={message.id} className={cn('flex gap-3', message.role === 'user' && 'flex-row-reverse')}>
            <div
              className={cn(
                'flex-shrink-0 size-9 rounded-full flex items-center justify-center',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground'
              )}
              aria-hidden="true"
            >
              {message.role === 'user' ? (
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              ) : (
                <Sparkles className="size-4" />
              )}
            </div>
            <div
              className={cn(
                'flex-1 max-w-[85%] px-4 py-3 rounded-2xl',
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground rounded-br-md'
                  : 'bg-muted text-foreground rounded-bl-md'
              )}
            >
              <div className="prose prose-sm max-w-none">
                {message.content.split('\n').map((line, i) => (
                  <p key={i} className="whitespace-pre-wrap">{line}</p>
                ))}
              </div>
              <time className={cn('text-xs mt-1 block opacity-60', message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                {formatTime(message.timestamp)}
              </time>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 animate-pulse">
            <div className="flex-shrink-0 size-9 rounded-full bg-muted flex items-center justify-center">
              <Sparkles className="size-4 text-muted-foreground" />
            </div>
            <div className="flex-1 max-w-[85%] px-4 py-3 bg-muted rounded-2xl rounded-bl-md">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="border-t border-border p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex items-end gap-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={adjustHeight}
            placeholder="Describe your website idea..."
            className="flex-1 min-h-[48px] max-h-[200px] px-4 py-3 bg-muted border border-border rounded-2xl resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            disabled={isLoading}
            aria-label="Your message"
            rows={1}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || isLoading}
            className="h-11 w-11 rounded-full"
            aria-label="Send message"
          >
            {isLoading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <Send className="size-5" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Press Enter to send • Shift+Enter for new line
        </p>
      </form>
    </div>
  )
}