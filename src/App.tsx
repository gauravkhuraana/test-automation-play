import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Toaster } from '@/components/ui/sonner'
import { TestTube, Mouse, Lightning, Building, Globe, Cpu, Bug } from '@phosphor-icons/react'
import BasicElements from './components/BasicElements'
import IntermediateScenarios from './components/IntermediateScenarios'
import AdvancedFeatures from './components/AdvancedFeatures'
import BusinessFlows from './components/BusinessFlows'
import SystemFeatures from './components/SystemFeatures'
import ComplexScenarios from './components/ComplexScenarios'
import BuggyPage from './components/BuggyPage'
import WebMcpGuide from './components/WebMcpGuide'
import PracticePanel from './components/PracticePanel'
import { challenges } from './practice/challenges'
import { site, categoryById, useSeo } from './seo/useSeo'
import { challengeTools } from './webmcp/challengeTools'
import { useWebMcpTools } from './webmcp/useWebMcpTools'

// Route-based pages for FLAKES demo
import BasicPage from './pages/BasicPage'
import BusinessCheckoutPage from './pages/BusinessCheckoutPage'
import BusinessPage from './pages/BusinessPage'
import BusinessBookingPage from './pages/BusinessBookingPage'
import BuggyPageNew from './pages/BuggyPageNew'
import BuggyDashboardPage from './pages/BuggyDashboardPage'

type CategoryId = 'basic' | 'intermediate' | 'advanced' | 'business' | 'system' | 'complex' | 'buggy'

const categories = [
  {
    id: "basic",
    title: "Basic Elements",
    icon: TestTube,
    description: "Fundamental form controls and basic interactions",
    scenarios: ["Text inputs", "Dropdowns", "Radio buttons", "Checkboxes", "Buttons", "Links"],
    difficulty: "Beginner",
    component: BasicElements,
  },
  {
    id: "intermediate",
    title: "Intermediate UI",
    icon: Mouse,
    description: "Complex user interactions and dynamic behaviors",
    scenarios: ["Drag & drop", "File upload", "Date pickers", "Sliders", "Hover menus", "Auto-suggestions"],
    difficulty: "Intermediate",
    component: IntermediateScenarios,
  },
  {
    id: "advanced",
    title: "Advanced Features",
    icon: Lightning,
    description: "Challenging scenarios that break many automation scripts",
    scenarios: ["iFrames", "Shadow DOM", "Multiple windows", "Dynamic IDs", "Canvas", "Charts"],
    difficulty: "Advanced",
    component: AdvancedFeatures,
  },
  {
    id: "business",
    title: "Business Flows",
    icon: Building,
    description: "End-to-end user journeys and complete workflows",
    scenarios: ["User registration", "E-commerce checkout", "Search & filters", "Profile management"],
    difficulty: "Intermediate",
    component: BusinessFlows,
  },
  {
    id: "system",
    title: "System Features",
    icon: Globe,
    description: "Browser APIs and system-level functionality",
    scenarios: ["Geolocation", "Notifications", "Storage", "Multi-language", "Cookies"],
    difficulty: "Advanced",
    component: SystemFeatures,
  },
  {
    id: "complex",
    title: "Complex Scenarios",
    icon: Cpu,
    description: "Real-time updates and challenging edge cases",
    scenarios: ["Delayed loading", "WebSocket updates", "Retry logic", "Hidden elements", "API-driven content"],
    difficulty: "Expert",
    component: ComplexScenarios,
  },
  {
    id: "buggy",
    title: "Buggy Page",
    icon: Bug,
    description: "Common automation problems and pitfalls to practice",
    scenarios: ["Dynamic IDs", "Stale elements", "Race conditions", "Overlapping elements", "Hidden inputs", "Disabled buttons"],
    difficulty: "Advanced",
    component: BuggyPage,
  },
] as const

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "Beginner": return "bg-green-100 text-green-800"
    case "Intermediate": return "bg-yellow-100 text-yellow-800"
    case "Advanced": return "bg-orange-100 text-orange-800"
    case "Expert": return "bg-red-100 text-red-800"
    default: return "bg-gray-100 text-gray-800"
  }
}

const pathFor = (id: string) => {
  if (id === 'webmcp') return `/${site.webmcp.slug}/`
  const meta = categoryById(id)
  return meta ? `/${meta.slug}/` : '/'
}

function MainApp({ activeTab }: { activeTab: 'overview' | 'webmcp' | CategoryId }) {
  const navigate = useNavigate()
  const meta = activeTab === 'overview' ? undefined : activeTab === 'webmcp' ? site.webmcp : categoryById(activeTab)
  const page = meta ?? { ...site.home, slug: '' }
  useSeo(page.slug, page.title, page.description)
  useWebMcpTools(challengeTools)

  const isHome = activeTab === 'overview'

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <Link to="/" className="flex items-center gap-3 w-fit">
            <TestTube size={32} className="text-primary" />
            {isHome ? (
              <h1 className="text-2xl font-bold text-foreground">{site.home.heading}</h1>
            ) : (
              <span className="text-2xl font-bold text-foreground">{site.home.heading}</span>
            )}
          </Link>
          <p className="text-muted-foreground mt-2 max-w-3xl">
            Free practice website for Selenium, Playwright, Cypress and other UI test automation tools. Real elements
            to automate, plus guided challenges with hints and solutions.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 flex-1">
        <Tabs value={activeTab} onValueChange={v => navigate(v === 'overview' ? '/' : pathFor(v))} className="w-full">
          <TabsList className="flex w-full justify-start overflow-x-auto lg:grid lg:grid-cols-9">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            {site.categories.map(c => (
              <TabsTrigger key={c.id} value={c.id}>{c.label}</TabsTrigger>
            ))}
            <TabsTrigger value="webmcp">{site.webmcp.label}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <p className="mb-6 max-w-3xl text-muted-foreground">{site.home.intro}</p>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => {
                const Icon = category.icon
                const count = challenges.filter(c => c.category === category.id).length
                return (
                  <Link key={category.id} to={pathFor(category.id)} className="block">
                    <Card className="h-full transition-all hover:shadow-lg hover:scale-105">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <Icon size={24} className="text-primary" />
                          <Badge className={getDifficultyColor(category.difficulty)}>
                            {category.difficulty}
                          </Badge>
                        </div>
                        <CardTitle className="text-lg">{category.title}</CardTitle>
                        <CardDescription>{category.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex flex-wrap gap-1">
                          {category.scenarios.slice(0, 4).map((scenario) => (
                            <Badge key={scenario} variant="outline" className="text-xs">
                              {scenario}
                            </Badge>
                          ))}
                          {category.scenarios.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{category.scenarios.length - 4} more
                            </Badge>
                          )}
                        </div>
                        {count > 0 && (
                          <p className="text-xs text-primary font-medium">{count} guided challenges with solutions</p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>

            <p className="mt-8 rounded-md border bg-card p-4 text-sm" data-testid="webmcp-note">
              <strong>New, experimental:</strong> this site also offers WebMCP tools for AI agents.{' '}
              <Link className="text-primary hover:underline" to={pathFor('webmcp')}>How to turn it on and what to try</Link>
            </p>

            <Card className="mt-8">
              <CardHeader>
                <CardTitle>How to use this practice hub</CardTitle>
                <CardDescription>
                  A training ground for test automation engineers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
                  <li>Pick a section that matches your level, from Basic to Complex.</li>
                  <li>Open a challenge in the "Practice this" panel at the top of the section.</li>
                  <li>Automate it against this site with your tool of choice. Most elements have a stable <code>data-testid</code>.</li>
                  <li>Compare with the solution in Playwright, Selenium (Python) or Cypress, and tick it off.</li>
                </ol>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h2 className="font-medium mb-2">🎯 Perfect for:</h2>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Learning automation frameworks</li>
                      <li>• Testing framework capabilities</li>
                      <li>• Interview preparation</li>
                      <li>• Debugging flaky tests</li>
                    </ul>
                  </div>
                  <div>
                    <h2 className="font-medium mb-2">🔧 Works with:</h2>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Playwright</li>
                      <li>• Selenium WebDriver</li>
                      <li>• Cypress</li>
                      <li>• WebdriverIO, TestCafe and others</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {categories.map(category => {
            const Component = category.component
            const m = categoryById(category.id)!
            return (
              <TabsContent key={category.id} value={category.id} className="mt-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-bold mb-2">{m.heading}</h1>
                  <p className="text-muted-foreground max-w-3xl">{m.intro}</p>
                </div>
                <PracticePanel category={category.id} />
                <Component />
              </TabsContent>
            )
          })}

          <TabsContent value="webmcp" className="mt-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">{site.webmcp.heading}</h1>
              <p className="text-muted-foreground max-w-3xl">{site.webmcp.intro}</p>
            </div>
            <WebMcpGuide />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t bg-card">
        <div className="container mx-auto px-4 py-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span>Built by <a className="text-primary hover:underline" href={site.homeUrl}>{site.author}</a></span>
          <a className="text-primary hover:underline" href={site.repoUrl}>Source on GitHub</a>
          <a className="text-primary hover:underline" href={`${site.repoUrl}/tree/main/tests`}>Example Playwright tests</a>
          <a className="text-primary hover:underline" href={`${site.repoUrl}/issues`}>Suggest a scenario</a>
        </div>
      </footer>
    </div>
  );
}

// Placeholder for intermediate page route
function IntermediatePage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Intermediate</h1>
        <p className="text-muted-foreground">Intermediate scenarios page.</p>
      </div>
    </div>
  )
}

// Placeholder for cart page route
function CartPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Cart</h1>
        <p className="text-muted-foreground">Shopping cart page.</p>
      </div>
    </div>
  )
}

function NotFound() {
  useSeo('', 'Page not found', site.home.description)
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="container mx-auto max-w-4xl space-y-4">
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="text-muted-foreground">
          This page does not exist. <Link className="text-primary hover:underline" to="/">Go to the practice hub</Link>.
        </p>
      </div>
    </div>
  )
}

function App() {
  const basename = import.meta.env.BASE_URL || '/test-automation-play/'

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<MainApp activeTab="overview" />} />
        {site.categories.map(c => (
          <Route key={c.id} path={`/${c.slug}`} element={<MainApp activeTab={c.id as CategoryId} />} />
        ))}
        <Route path={`/${site.webmcp.slug}`} element={<MainApp activeTab="webmcp" />} />
        <Route path="/basic" element={<BasicPage />} />
        <Route path="/intermediate" element={<IntermediatePage />} />
        <Route path="/business" element={<BusinessPage />} />
        <Route path="/business/checkout" element={<BusinessCheckoutPage />} />
        <Route path="/business/booking" element={<BusinessBookingPage />} />
        <Route path="/buggy" element={<BuggyPageNew />} />
        <Route path="/buggy/dashboard" element={<BuggyDashboardPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toaster richColors closeButton />
    </BrowserRouter>
  )
}

export default App
