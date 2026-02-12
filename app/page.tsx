'use client'

import { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Send, Search, Star, GitFork, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react'

// Agent ID
const AGENT_ID = '698d82e73a7a3697b746d4fc'

// Theme colors - GitHub Dark palette
const THEME_VARS = {
  '--background': '215 28% 9%',
  '--foreground': '210 14% 83%',
  '--card': '215 28% 12%',
  '--card-foreground': '210 14% 83%',
  '--popover': '215 28% 15%',
  '--popover-foreground': '210 14% 83%',
  '--primary': '210 14% 93%',
  '--primary-foreground': '215 28% 12%',
  '--secondary': '215 24% 16%',
  '--secondary-foreground': '210 14% 83%',
  '--muted': '215 22% 20%',
  '--muted-foreground': '210 10% 55%',
  '--accent': '212 92% 45%',
  '--accent-foreground': '0 0% 100%',
  '--destructive': '0 72% 45%',
  '--destructive-foreground': '0 0% 100%',
  '--border': '215 22% 18%',
  '--input': '215 22% 24%',
  '--ring': '212 92% 45%',
  '--radius': '0.375rem'
} as React.CSSProperties

// TypeScript interfaces from actual response
interface Repository {
  repo_name: string
  description: string
  stars: number
  forks: number
  language: string
  last_updated: string
}

interface AgentResponse {
  status: string
  result: {
    summary: string
    data: {
      repositories: Repository[]
      total_count: number
      query_type: string
    }
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface ChatMessage {
  role: 'user' | 'agent'
  content: string
  repositories?: Repository[]
  timestamp: string
}

// Sample data for demo mode
const SAMPLE_REPOSITORIES: Repository[] = [
  {
    repo_name: 'awesome-project',
    description: 'An awesome project that does amazing things with modern web technologies.',
    stars: 1500,
    forks: 300,
    language: 'JavaScript',
    last_updated: '2023-10-25T14:48:00Z'
  },
  {
    repo_name: 'cool-library',
    description: 'A library that offers cool features for building scalable applications.',
    stars: 2500,
    forks: 420,
    language: 'Python',
    last_updated: '2023-09-15T10:20:00Z'
  },
  {
    repo_name: 'innovative-tool',
    description: 'A tool that innovates in a new space with cutting-edge algorithms.',
    stars: 980,
    forks: 110,
    language: 'Go',
    last_updated: '2023-08-05T08:30:00Z'
  },
  {
    repo_name: 'data-pipeline',
    description: 'Enterprise-grade data pipeline for real-time analytics.',
    stars: 3200,
    forks: 680,
    language: 'TypeScript',
    last_updated: '2023-11-01T09:15:00Z'
  },
  {
    repo_name: 'ml-framework',
    description: 'Machine learning framework with state-of-the-art models.',
    stars: 4500,
    forks: 890,
    language: 'Python',
    last_updated: '2023-10-30T16:22:00Z'
  }
]

const SAMPLE_MESSAGES: ChatMessage[] = [
  {
    role: 'user',
    content: 'Show me my top repositories',
    timestamp: new Date(Date.now() - 3600000).toISOString()
  },
  {
    role: 'agent',
    content: 'Fetched information about 5 repositories.',
    repositories: SAMPLE_REPOSITORIES,
    timestamp: new Date(Date.now() - 3500000).toISOString()
  }
]

// Language color mapping (GitHub style)
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: 'bg-yellow-500',
  TypeScript: 'bg-blue-500',
  Python: 'bg-blue-600',
  Go: 'bg-cyan-500',
  Java: 'bg-orange-600',
  Rust: 'bg-orange-500',
  Ruby: 'bg-red-500',
  PHP: 'bg-indigo-500',
  'C++': 'bg-pink-500',
  C: 'bg-gray-500',
  Swift: 'bg-orange-400',
  Kotlin: 'bg-purple-500'
}

function formatTimestamp(timestamp: string) {
  try {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
    return `${Math.floor(diffDays / 365)} years ago`
  } catch {
    return 'Unknown'
  }
}

function RepositoryCard({ repo, onClick }: { repo: Repository; onClick: () => void }) {
  const languageColor = LANGUAGE_COLORS[repo.language] || 'bg-gray-500'

  return (
    <Card className="bg-card border-border hover:border-accent transition-all duration-300 cursor-pointer group" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-semibold text-foreground group-hover:text-accent transition-colors flex items-center gap-2">
            {repo.repo_name}
            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
          </CardTitle>
          <Badge variant="secondary" className={`${languageColor} text-white text-xs px-2 py-0.5`}>
            {repo.language}
          </Badge>
        </div>
        <CardDescription className="text-sm text-muted-foreground line-clamp-2">
          {repo.description || 'No description available'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
            <span className="font-medium">{repo.stars.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <GitFork className="h-4 w-4" />
            <span className="font-medium">{repo.forks.toLocaleString()}</span>
          </div>
          <div className="ml-auto text-xs">
            {formatTimestamp(repo.last_updated)}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[80%] ${isUser ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground'} rounded-lg p-3`}>
        <p className="text-sm">{message.content}</p>
        {message.repositories && Array.isArray(message.repositories) && message.repositories.length > 0 && (
          <div className="mt-3 space-y-2">
            {message.repositories.map((repo, idx) => (
              <div key={idx} className="bg-background/50 rounded p-2 text-xs">
                <div className="font-semibold text-foreground">{repo.repo_name}</div>
                <div className="text-muted-foreground text-[11px] line-clamp-1">{repo.description}</div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                    {repo.stars.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork className="h-3 w-3" />
                    {repo.forks.toLocaleString()}
                  </span>
                  <Badge variant="secondary" className={`${LANGUAGE_COLORS[repo.language] || 'bg-gray-500'} text-white text-[10px] px-1.5 py-0`}>
                    {repo.language}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="text-[10px] opacity-60 mt-1">
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const [sampleMode, setSampleMode] = useState(false)
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [filteredRepos, setFilteredRepos] = useState<Repository[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [languageFilter, setLanguageFilter] = useState<string>('all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null)

  // Handle sample mode toggle
  useEffect(() => {
    if (sampleMode) {
      setRepositories(SAMPLE_REPOSITORIES)
      setChatMessages(SAMPLE_MESSAGES)
      setChatInput('What are my most starred projects?')
      setError(null)
    } else {
      setRepositories([])
      setChatMessages([])
      setChatInput('')
      setSearchQuery('')
      setLanguageFilter('all')
      setSelectedRepo(null)
      setError(null)
    }
  }, [sampleMode])

  // Filter repositories based on search and language
  useEffect(() => {
    let filtered = repositories

    if (searchQuery) {
      filtered = filtered.filter(repo =>
        repo.repo_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (repo.description && repo.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    if (languageFilter !== 'all') {
      filtered = filtered.filter(repo => repo.language === languageFilter)
    }

    setFilteredRepos(filtered)
  }, [repositories, searchQuery, languageFilter])

  // Get unique languages from repositories
  const availableLanguages = Array.from(new Set(repositories.map(r => r.language))).sort()

  // Calculate stats
  const totalStars = repositories.reduce((sum, repo) => sum + (repo.stars || 0), 0)
  const totalForks = repositories.reduce((sum, repo) => sum + (repo.forks || 0), 0)
  const topLanguage = availableLanguages.length > 0 ? availableLanguages[0] : 'N/A'

  // Handle chat submission
  const handleSendMessage = async () => {
    if (!chatInput.trim() || loading) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString()
    }

    setChatMessages(prev => [...prev, userMessage])
    setLoading(true)
    setError(null)
    setChatInput('')

    try {
      const result = await callAIAgent(chatInput, AGENT_ID)

      if (result.success && result.response) {
        const agentData = result.response as AgentResponse

        const agentMessage: ChatMessage = {
          role: 'agent',
          content: agentData?.result?.summary ?? 'Request completed.',
          repositories: Array.isArray(agentData?.result?.data?.repositories)
            ? agentData.result.data.repositories
            : [],
          timestamp: agentData?.metadata?.timestamp ?? new Date().toISOString()
        }

        setChatMessages(prev => [...prev, agentMessage])

        // Update repositories list
        if (Array.isArray(agentData?.result?.data?.repositories) && agentData.result.data.repositories.length > 0) {
          setRepositories(agentData.result.data.repositories)
        }
      } else {
        setError('Failed to get response from agent')
        const errorMessage: ChatMessage = {
          role: 'agent',
          content: 'Sorry, I encountered an error processing your request.',
          timestamp: new Date().toISOString()
        }
        setChatMessages(prev => [...prev, errorMessage])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      const errorMessage: ChatMessage = {
        role: 'agent',
        content: 'Sorry, I encountered an error processing your request.',
        timestamp: new Date().toISOString()
      }
      setChatMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  // Handle refresh
  const handleRefresh = async () => {
    setChatInput('Show me my repositories')
    await handleSendMessage()
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-accent text-accent-foreground rounded-lg p-2">
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold">Repository Explorer</h1>
                <p className="text-xs text-muted-foreground">Powered by AI Agent</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="sample-mode"
                  checked={sampleMode}
                  onCheckedChange={setSampleMode}
                />
                <Label htmlFor="sample-mode" className="text-sm cursor-pointer">
                  Sample Data
                </Label>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      {repositories.length > 0 && (
        <div className="border-b border-border bg-secondary/50">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Total Repositories:</span>
                  <Badge variant="secondary" className="bg-accent text-accent-foreground font-semibold">
                    {repositories.length}
                  </Badge>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="font-semibold">{totalStars.toLocaleString()}</span>
                  <span className="text-muted-foreground text-xs">stars</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-2">
                  <GitFork className="h-4 w-4" />
                  <span className="font-semibold">{totalForks.toLocaleString()}</span>
                  <span className="text-muted-foreground text-xs">forks</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Top Language:</span>
                  <Badge variant="secondary" className={`${LANGUAGE_COLORS[topLanguage] || 'bg-gray-500'} text-white`}>
                    {topLanguage}
                  </Badge>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={loading}
                className="border-border hover:bg-muted"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Repository Grid */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search and Filter */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search repositories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-input border-border"
                />
              </div>
              <Select value={languageFilter} onValueChange={setLanguageFilter}>
                <SelectTrigger className="w-[180px] bg-input border-border">
                  <SelectValue placeholder="All Languages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {availableLanguages.map(lang => (
                    <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Repository Grid */}
            {!sampleMode && repositories.length === 0 && !loading && (
              <Card className="bg-card border-border">
                <CardContent className="py-12 text-center">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Repositories Yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Ask the AI agent to fetch your GitHub repositories using the chat.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Try: "Show me my repositories" or "What are my top starred projects?"
                  </p>
                </CardContent>
              </Card>
            )}

            {filteredRepos.length > 0 && (
              <ScrollArea className="h-[calc(100vh-320px)]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
                  {filteredRepos.map((repo, idx) => (
                    <RepositoryCard
                      key={idx}
                      repo={repo}
                      onClick={() => setSelectedRepo(repo)}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}

            {searchQuery && filteredRepos.length === 0 && repositories.length > 0 && (
              <Card className="bg-card border-border">
                <CardContent className="py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    No repositories match your search criteria.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Chat Interface */}
          <div className="lg:col-span-1">
            <Card className="bg-card border-border h-[calc(100vh-200px)] flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">AI Assistant</CardTitle>
                <CardDescription className="text-xs">
                  Ask questions about your repositories
                </CardDescription>
              </CardHeader>
              <Separator />

              {/* Chat Messages */}
              <ScrollArea className="flex-1 p-4">
                {chatMessages.length === 0 && !sampleMode && (
                  <div className="text-center py-8 text-sm text-muted-foreground">
                    <p className="mb-2">No messages yet.</p>
                    <p className="text-xs">Start by asking about your repositories!</p>
                  </div>
                )}
                {chatMessages.map((msg, idx) => (
                  <ChatMessageBubble key={idx} message={msg} />
                ))}
                {loading && (
                  <div className="flex justify-start mb-4">
                    <div className="bg-secondary text-secondary-foreground rounded-lg p-3">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </ScrollArea>

              <Separator />

              {/* Chat Input */}
              <div className="p-4">
                {error && (
                  <div className="mb-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
                    {error}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    placeholder="Ask about your repositories..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage()
                      }
                    }}
                    className="bg-input border-border"
                    disabled={loading}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={loading || !chatInput.trim()}
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Repository Detail Modal */}
      {selectedRepo && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedRepo(null)}
        >
          <Card
            className="bg-card border-border max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl font-bold">{selectedRepo.repo_name}</CardTitle>
                  <CardDescription className="mt-2">{selectedRepo.description}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedRepo(null)}
                  className="hover:bg-muted"
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Stars</div>
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 fill-yellow-500 text-yellow-500" />
                    <span className="text-2xl font-bold">{selectedRepo.stars.toLocaleString()}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">Forks</div>
                  <div className="flex items-center gap-2">
                    <GitFork className="h-5 w-5" />
                    <span className="text-2xl font-bold">{selectedRepo.forks.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Language</div>
                <Badge className={`${LANGUAGE_COLORS[selectedRepo.language] || 'bg-gray-500'} text-white`}>
                  {selectedRepo.language}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="text-sm text-muted-foreground">Last Updated</div>
                <div className="text-sm">{formatTimestamp(selectedRepo.last_updated)}</div>
                <div className="text-xs text-muted-foreground">
                  {new Date(selectedRepo.last_updated).toLocaleString()}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Agent Status Footer */}
      <div className="fixed bottom-4 right-4">
        <Card className="bg-card border-border">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 text-xs">
              <div className={`h-2 w-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
              <span className="text-muted-foreground">
                {loading ? 'Agent Processing...' : 'Repository Explorer Active'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
