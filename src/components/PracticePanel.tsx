import { useEffect, useState } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Challenge, challengesFor } from '@/practice/challenges'

const DONE_KEY = 'tap-practice-done'
const LANGS = [
  { id: 'playwright', label: 'Playwright (TS)' },
  { id: 'selenium', label: 'Selenium (Python)' },
  { id: 'cypress', label: 'Cypress' },
] as const

function readDone(): string[] {
  try {
    return JSON.parse(window.localStorage.getItem(DONE_KEY) || '[]')
  } catch {
    return []
  }
}

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard can be blocked (e.g. insecure context); the code is still selectable.
    }
  }
  return (
    <div className="relative">
      <Button
        size="sm"
        variant="outline"
        className="absolute right-2 top-2 h-7 text-xs"
        onClick={copy}
        aria-label="Copy code"
      >
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <pre className="overflow-x-auto rounded-md bg-muted p-4 pr-20 text-xs leading-relaxed">
        <code style={{ fontFamily: "'Fira Code', monospace" }}>{code}</code>
      </pre>
    </div>
  )
}

function ChallengeBody({ challenge }: { challenge: Challenge }) {
  const [showHints, setShowHints] = useState(false)
  const [showSolution, setShowSolution] = useState(false)

  return (
    <div className="space-y-4 text-sm">
      <div>
        <h4 className="font-medium mb-1">Your task</h4>
        <p>{challenge.task}</p>
      </div>
      <div>
        <h4 className="font-medium mb-1">Why it's tricky</h4>
        <p className="text-muted-foreground">{challenge.whyTricky}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setShowHints(v => !v)} aria-expanded={showHints}>
          {showHints ? 'Hide hints' : `Show hints (${challenge.hints.length})`}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setShowSolution(v => !v)} aria-expanded={showSolution}>
          {showSolution ? 'Hide solution' : 'Show solution'}
        </Button>
      </div>

      {showHints && (
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          {challenge.hints.map(h => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}

      {showSolution && (
        <Tabs defaultValue="playwright">
          <TabsList>
            {LANGS.map(l => (
              <TabsTrigger key={l.id} value={l.id}>
                {l.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {LANGS.map(l => (
            <TabsContent key={l.id} value={l.id}>
              <CodeBlock code={challenge.solutions[l.id]} />
            </TabsContent>
          ))}
          <p className="mt-2 text-xs text-muted-foreground">
            The Playwright solution runs as a test on every change to this site. Selenium snippets assume{' '}
            <code>from selenium.webdriver.common.by import By</code>, <code>WebDriverWait</code> and{' '}
            <code>expected_conditions as EC</code> are imported.
          </p>
        </Tabs>
      )}
    </div>
  )
}

export default function PracticePanel({ category }: { category: Challenge['category'] }) {
  const items = challengesFor(category)
  const [done, setDone] = useState<string[]>([])

  useEffect(() => setDone(readDone()), [])

  const toggleDone = (id: string, value: boolean) => {
    const next = value ? [...new Set([...done, id])] : done.filter(d => d !== id)
    setDone(next)
    window.localStorage.setItem(DONE_KEY, JSON.stringify(next))
  }

  if (items.length === 0) return null
  const doneHere = items.filter(i => done.includes(i.id)).length

  return (
    <Card className="mb-6 border-primary/30" data-testid="practice-panel">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">Practice this: guided challenges</CardTitle>
          <Badge variant="outline">
            {doneHere} / {items.length} done
          </Badge>
        </div>
        <CardDescription>
          Pick a challenge, automate it with your tool of choice using the elements further down this page, then
          compare with the solution.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible>
          {items.map(c => (
            <AccordionItem key={c.id} value={c.id}>
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={done.includes(c.id)}
                  onCheckedChange={v => toggleDone(c.id, v === true)}
                  aria-label={`Mark "${c.title}" as done`}
                />
                <AccordionTrigger className="flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-left">
                    <span className={done.includes(c.id) ? 'line-through text-muted-foreground' : ''}>
                      {c.title}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {c.level}
                    </Badge>
                    <span className="text-xs text-muted-foreground">~{c.minutes} min</span>
                  </span>
                </AccordionTrigger>
              </div>
              <AccordionContent>
                <ChallengeBody challenge={c} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  )
}
