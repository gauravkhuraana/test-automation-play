import { useEffect, useLayoutEffect, useRef } from 'react'
import { announcePendingTools, registerTool, type WebMcpTool } from './adapter'

/**
 * Offers tools to AI agents while the component is on the page. Tools are registered
 * once, but always run the code from the latest render, so they see current state.
 * The set of tool names must not change between renders.
 */
export function useWebMcpTools(tools: WebMcpTool[]) {
  const latest = useRef(tools)
  useLayoutEffect(() => {
    latest.current = tools
  })

  useEffect(() => {
    const controller = new AbortController()
    const registrations = latest.current.map((tool, index) =>
      registerTool({ ...tool, execute: input => latest.current[index].execute(input) }, controller.signal),
    )
    announcePendingTools(Promise.all(registrations))
    return () => controller.abort()
  }, [])
}

/** Waits for React to show a change, so a tool only reports success once the UI has it. */
export async function waitUntil(condition: () => boolean, timeoutMs = 2000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (!condition()) {
    if (Date.now() > deadline) return false
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  return true
}
