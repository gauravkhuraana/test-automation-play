import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CodeBlock } from './PracticePanel'
import { categoryBySlug } from '@/seo/useSeo'
import { isWebMcpAvailable } from '@/webmcp/adapter'
import { enableSteps, guideExamples, guidePlaywright, runSteps } from '@/webmcp/guide'

function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-5 text-sm">
      {steps.map(step => <li key={step}>{step}</li>)}
    </ol>
  )
}

export default function WebMcpGuide() {
  const available = isWebMcpAvailable()

  return (
    <div className="space-y-6">
      <div
        className={`rounded-md border p-4 text-sm ${
          available ? 'border-green-200 bg-green-50 text-green-800' : 'border-yellow-200 bg-yellow-50 text-yellow-800'
        }`}
        data-testid="webmcp-status"
      >
        {available
          ? 'WebMCP is on in this browser. You can run the examples below.'
          : 'WebMCP is off or not supported in this browser. The rest of the site works as usual.'}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg"><h2>1. Turn it on</h2></CardTitle>
            <CardDescription>Experimental: names and steps may change with Chrome updates</CardDescription>
          </CardHeader>
          <CardContent><Steps steps={enableSteps} /></CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg"><h2>2. Run a tool by hand</h2></CardTitle>
            <CardDescription>With Chrome DevTools</CardDescription>
          </CardHeader>
          <CardContent><Steps steps={runSteps} /></CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">3. Things to try</h2>
        <p className="text-sm text-muted-foreground">
          Reload the page before each one. If you are still logged in or have items in the cart, log out first.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {guideExamples.map(example => (
            <Card key={example.id} data-testid={`webmcp-example-${example.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base"><h3>{example.title}</h3></CardTitle>
                  <Badge variant="outline">{example.succeeds ? 'Should work' : 'Should be refused'}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>
                  On{' '}
                  <Link className="text-primary hover:underline" to={`/${example.slug}/`}>
                    {categoryBySlug(example.slug)?.heading}
                  </Link>
                  , run:
                </p>
                <ol className="space-y-1">
                  {example.calls.map(({ tool, input }) => (
                    <li key={tool} className="break-words rounded bg-muted px-2 py-1 font-mono text-xs">
                      {tool} {JSON.stringify(input)}
                    </li>
                  ))}
                </ol>
                <p><strong>Check:</strong> {example.check}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">4. Automate it with Playwright</h2>
        <CodeBlock code={guidePlaywright} />
        <p className="text-sm text-muted-foreground">
          Calling a tool skips the button, so it does not replace your UI tests. A broken button would go unnoticed.
        </p>
      </section>
    </div>
  )
}
